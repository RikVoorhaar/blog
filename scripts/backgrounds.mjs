// Generates the tileable background texture in src/assets/backgrounds.
// Run with: bun scripts/backgrounds.mjs
//
// It is used as a CSS mask, so only the alpha channel matters; the colour comes from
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

writeFileSync(out('lattice'), lattice());
