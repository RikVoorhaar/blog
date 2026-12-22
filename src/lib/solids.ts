type Vec = [number, number, number];

const phi = (1 + Math.sqrt(5)) / 2;

/** All sign combinations of the non-zero coordinates. */
function signs([x, y, z]: Vec): Vec[] {
	const pick = (v: number) => (v === 0 ? [0] : [v, -v]);
	return pick(x).flatMap((a) => pick(y).flatMap((b) => pick(z).map((c): Vec => [a, b, c])));
}
const cyclic = (v: Vec): Vec[] =>
	[v, [v[1], v[2], v[0]] as Vec, [v[2], v[0], v[1]] as Vec].flatMap(signs);

const vertices: Record<string, Vec[]> = {
	tetrahedron: [
		// Standing on a face, apex up.
		[0, 1, 0],
		[Math.sqrt(8) / 3, -1 / 3, 0],
		[-Math.sqrt(2) / 3, -1 / 3, Math.sqrt(6) / 3],
		[-Math.sqrt(2) / 3, -1 / 3, -Math.sqrt(6) / 3]
	],
	cube: signs([1, 1, 1]),
	octahedron: cyclic([1, 0, 0]),
	icosahedron: cyclic([0, 1, phi]),
	dodecahedron: [...signs([1, 1, 1]), ...cyclic([0, 1 / phi, phi])]
};

export interface Solid {
	points: Vec[];
	edges: [number, number][];
}

/** Unit-sphere vertices, and the edges: every pair at the minimal distance. */
export function solid(name: string): Solid {
	const points = vertices[name].map((v): Vec => {
		const r = Math.hypot(...v);
		return [v[0] / r, v[1] / r, v[2] / r];
	});
	const pairs = points.flatMap((p, i) =>
		points.slice(i + 1).map((q, k) => ({
			edge: [i, i + 1 + k] as [number, number],
			d: Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
		}))
	);
	const min = Math.min(...pairs.map((p) => p.d));
	return { points, edges: pairs.filter((p) => p.d < min * 1.01).map((p) => p.edge) };
}

/** The view shown before anything turns (radians). */
export const restAngle = 0.5;

export interface Line {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
	/** 0 at the back, 1 at the front. */
	depth: number;
}

/** Orthographic view after turning `angle` about the vertical axis, with a fixed tilt. */
export function project({ points, edges }: Solid, angle: number): Line[] {
	const [c, s] = [Math.cos(angle), Math.sin(angle)];
	const [ct, st] = [Math.cos(0.42), Math.sin(0.42)];
	const view = points.map(([x, y, z]): Vec => {
		const [x1, z1] = [c * x + s * z, c * z - s * x];
		return [x1, ct * y - st * z1, st * y + ct * z1];
	});
	return edges.map(([a, b]) => ({
		x1: view[a][0],
		y1: -view[a][1],
		x2: view[b][0],
		y2: -view[b][1],
		depth: Math.min(1, Math.max(0, ((view[a][2] + view[b][2]) / 2 + 0.8) / 1.6))
	}));
}
