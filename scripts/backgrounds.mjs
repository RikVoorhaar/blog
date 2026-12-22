// Generates the tileable background textures in src/assets/backgrounds.
// Run with: bun scripts/backgrounds.mjs
//
// Both are used as CSS masks, so only the alpha channel matters; the colour comes from
// `--texture-ink`, which lets one file serve the light and the dark theme.
import { writeFileSync } from 'node:fs';

const out = (name) => new URL(`../src/assets/backgrounds/${name}.svg`, import.meta.url);

/** Small seeded PRNG (mulberry32), so reruns give identical files. */
function random(seed) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** A jittered triangular mesh on a torus: organic, but seamless by construction. */
function lattice() {
	const rnd = random(5);
	const cols = 10;
	const rows = 10; // even, so the half-cell row offset wraps
	const cell = 132;
	const rowHeight = 116;
	const W = cols * cell;
	const H = rows * rowHeight;

	const jitter = Array.from({ length: rows * cols }, () => [
		(rnd() - 0.5) * cell * 0.62,
		(rnd() - 0.5) * rowHeight * 0.62
	]);
	const point = (c, r) => {
		const [jx, jy] = jitter[(((r % rows) + rows) % rows) * cols + (((c % cols) + cols) % cols)];
		return [(c + (Math.abs(r) % 2) / 2) * cell + jx, r * rowHeight + jy];
	};
	const f = ([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`;
	const facetTone = Array.from({ length: rows * cols * 2 }, () => rnd());
	const rodTone = Array.from({ length: rows * cols * 3 }, () => rnd());
	const id = (c, r) => ((r + rows) % rows) * cols + ((c + cols) % cols);

	const facets = ['', '', ''];
	const rods = ['', ''];
	for (let r = -1; r <= rows; r++) {
		for (let c = -1; c <= cols; c++) {
			const odd = Math.abs(r) % 2;
			const p = point(c, r);
			const right = point(c + 1, r);
			const downLeft = point(c - 1 + odd, r + 1);
			const downRight = point(c + odd, r + 1);
			[
				[p, right, downRight],
				[p, downRight, downLeft]
			].forEach((tri, k) => {
				const level = Math.floor(facetTone[id(c, r) * 2 + k] * 5);
				if (level < 3) facets[level] += `M${tri.map(f).join('L')}Z`;
			});
			[right, downLeft, downRight].forEach((q, k) => {
				rods[rodTone[id(c, r) * 3 + k] > 0.3 ? 0 : 1] += `M${f(p)}L${f(q)}`;
			});
		}
	}
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${facets
		.map((d, i) => `<path d="${d}" fill-opacity="${[0.12, 0.24, 0.38][i]}"/>`)
		.join(
			''
		)}<g fill="none" stroke="#000" stroke-linecap="round"><path stroke-width="1.5" d="${rods[0]}"/><path stroke-width="3" d="${rods[1]}"/></g></svg>\n`;
}

/** Level sets of a smooth periodic function, plus a gradient-descent run into a minimum. */
function contours() {
	const rnd = random(11);
	const size = 1440;
	const n = 120;
	const step = size / n;
	const waves = [];
	for (let kx = -3; kx <= 3; kx++) {
		for (let ky = 0; ky <= 3; ky++) {
			const k = Math.hypot(kx, ky);
			if (k === 0 || k > 3.2) continue;
			waves.push([kx, ky, (rnd() - 0.5) / k ** 0.9, rnd() * Math.PI * 2]);
		}
	}
	// Shifts the whole landscape so that the descent path stays clear of the tile border.
	const [ox, oy] = [430, 330];
	for (const w of waves) w[3] += ((2 * Math.PI) / size) * (w[0] * ox + w[1] * oy);

	const tau = (2 * Math.PI) / size;
	const value = (x, y) =>
		waves.reduce((s, [kx, ky, a, p]) => s + a * Math.cos(tau * (kx * x + ky * y) + p), 0);
	const gradient = (x, y) =>
		waves.reduce(
			([gx, gy], [kx, ky, a, p]) => {
				const d = -a * tau * Math.sin(tau * (kx * x + ky * y) + p);
				return [gx + d * kx, gy + d * ky];
			},
			[0, 0]
		);

	const grid = Array.from({ length: n + 1 }, (_, j) =>
		Array.from({ length: n + 1 }, (_, i) => value(i * step, j * step))
	);
	const all = grid.flat();
	const lo = Math.min(...all);
	const hi = Math.max(...all);
	const levels = 17;
	const paths = ['', ''];

	for (let l = 1; l < levels; l++) {
		const level = lo + ((hi - lo) * l) / levels;
		// Marching squares: segments keyed by the grid edges they cross, then chained.
		const links = new Map();
		const pos = new Map();
		const cross = (i, j, horizontal) => {
			const a = grid[j][i];
			const b = horizontal ? grid[j][i + 1] : grid[j + 1][i];
			if (a > level === b > level) return null;
			const key = `${i},${j},${horizontal}`;
			const t = (level - a) / (b - a);
			pos.set(key, horizontal ? [(i + t) * step, j * step] : [i * step, (j + t) * step]);
			return key;
		};
		const link = (a, b) => {
			for (const [x, y] of [
				[a, b],
				[b, a]
			]) {
				if (!links.has(x)) links.set(x, []);
				links.get(x).push(y);
			}
		};
		for (let j = 0; j < n; j++) {
			for (let i = 0; i < n; i++) {
				const hits = [
					cross(i, j, true),
					cross(i + 1, j, false),
					cross(i, j + 1, true),
					cross(i, j, false)
				].filter(Boolean);
				if (hits.length >= 2) link(hits[0], hits[1]);
				if (hits.length === 4) link(hits[2], hits[3]);
			}
		}
		const seen = new Set();
		// Open chains (ending on the tile border) first, then closed loops.
		const starts = [...links.keys()].sort((a, b) => links.get(a).length - links.get(b).length);
		for (const start of starts) {
			if (seen.has(start)) continue;
			const chain = [];
			let at = start;
			while (at && !seen.has(at)) {
				seen.add(at);
				chain.push(pos.get(at));
				at = links.get(at).find((k) => !seen.has(k));
			}
			const closed = links.get(start).length === 2;
			// Averaging neighbours removes the kinks where a contour clips a grid corner.
			const len = chain.length;
			const even = chain.map((p, i) => {
				if (!closed && (i === 0 || i === len - 1)) return p;
				const a = chain[(i - 1 + len) % len];
				const b = chain[(i + 1) % len];
				return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
			});
			const kept = even.filter((_, i) => i % 3 === 0 || i === len - 1);
			if (kept.length < 8) continue;
			paths[l % 4 === 0 ? 1 : 0] += smooth(kept, closed);
		}
	}

	// Heavy-ball descent, started just off the highest peak.
	let start = [size / 2, size / 2];
	for (let j = 20; j < n - 20; j++) {
		for (let i = 20; i < n - 20; i++) {
			if (grid[j][i] > value(...start)) start = [i * step, j * step];
		}
	}
	let [x, y] = [start[0] + 14, start[1] + 9];
	let [vx, vy] = [0, 0];
	const trail = [[x, y]];
	for (let i = 0; i < 400; i++) {
		const [gx, gy] = gradient(x, y);
		vx = 0.8 * vx - 2600 * gx;
		vy = 0.8 * vy - 2600 * gy;
		x += vx;
		y += vy;
		const last = trail[trail.length - 1];
		if (Math.hypot(x - last[0], y - last[1]) > 24) trail.push([x, y]);
	}
	const f = (v) => v.toFixed(0);
	const dots = trail.map(([a, b]) => `<circle cx="${f(a)}" cy="${f(b)}" r="4"/>`).join('');
	const end = `<path d="M${f(x - 9)} ${f(y - 9)}l18 18m0-18l-18 18" stroke="#000" stroke-width="3.5"/>`;
	const line = `<path d="M${trail.map(([a, b]) => `${f(a)} ${f(b)}`).join('L')}" fill="none" stroke="#000" stroke-width="1.5"/>`;

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><g fill="none" stroke="#000"><path stroke-opacity=".6" stroke-width="1.3" d="${paths[0]}"/><path stroke-width="2.2" d="${paths[1]}"/></g>${line}${dots}${end}</svg>\n`;
}

/** Quadratic midpoints: passes a smooth curve along the polyline. */
function smooth(points, closed) {
	const f = ([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`;
	const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
	if (closed) {
		const m = points.map((p, i) => mid(p, points[(i + 1) % points.length]));
		return `M${f(m[m.length - 1])}${points.map((p, i) => `Q${f(p)} ${f(m[i])}`).join('')}Z`;
	}
	let d = `M${f(points[0])}`;
	for (let i = 1; i < points.length - 1; i++)
		d += `Q${f(points[i])} ${f(mid(points[i], points[i + 1]))}`;
	return `${d}L${f(points[points.length - 1])}`;
}

writeFileSync(out('lattice'), lattice());
writeFileSync(out('contours'), contours());
