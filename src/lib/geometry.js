/**
 * Icosahedron data shared by the CSS 3D brand mark (GeoMark) and the WebGL
 * lattice inside the hero orb, so the intro seed and the 3D scene match.
 */

const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_VERTICES = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
];
const FACE_INDICES = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];
const CIRCUMRADIUS = Math.hypot(1, PHI);

/** Unit-circumradius vertices. */
export const ICOSAHEDRON_VERTICES = RAW_VERTICES.map((v) => v.map((c) => c / CIRCUMRADIUS));

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const length = (a) => Math.hypot(a[0], a[1], a[2]);
const normalize = (a) => scale(a, 1 / length(a));
const round = (n) => Math.round(n * 1e4) / 1e4;

/** Unique edges as a flat position array (for THREE.LineSegments). */
export function getIcosahedronEdgePositions(radius = 1) {
  const seen = new Set();
  const positions = [];
  for (const [a, b, c] of FACE_INDICES) {
    for (const [i, j] of [[a, b], [b, c], [c, a]]) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      positions.push(...scale(ICOSAHEDRON_VERTICES[i], radius), ...scale(ICOSAHEDRON_VERTICES[j], radius));
    }
  }
  return new Float32Array(positions);
}

/** Vertex positions as a flat array (for instanced vertex nodes). */
export function getIcosahedronVertexPositions(radius = 1) {
  return new Float32Array(ICOSAHEDRON_VERTICES.flatMap((v) => scale(v, radius)));
}

/* ── CSS faces ───────────────────────────────────────────────────────────
   Each face is an element whose local plane is mapped onto the triangle
   with matrix3d: column 1 = edge AB, column 2 = in-plane perpendicular
   toward C, column 3 = outward normal, column 4 = vertex A.
   CSS space: x right, y down, z toward the viewer. Radius: 100px. */
const CSS_RADIUS = 100;
const LIGHT = normalize([-0.45, -0.75, 0.6]);

export const GEO_FACES = FACE_INDICES.map(([ia, ib, ic]) => {
  const toCss = (v) => [v[0] * CSS_RADIUS, -v[1] * CSS_RADIUS, v[2] * CSS_RADIUS];
  const A = toCss(ICOSAHEDRON_VERTICES[ia]);
  let B = toCss(ICOSAHEDRON_VERTICES[ib]);
  let C = toCss(ICOSAHEDRON_VERTICES[ic]);
  const centroid = scale([A[0] + B[0] + C[0], A[1] + B[1] + C[1], A[2] + B[2] + C[2]], 1 / 3);

  const frame = () => {
    const u = normalize(sub(B, A));
    const w = sub(C, A);
    const v = normalize(sub(w, scale(u, dot(w, u))));
    return { u, v, n: cross(u, v) };
  };

  let { u, v, n } = frame();
  if (dot(n, centroid) < 0) {
    [B, C] = [C, B];
    ({ u, v, n } = frame());
  }

  const edge = length(sub(B, A));
  const height = (edge * Math.sqrt(3)) / 2;
  const shade = Math.min(1, 0.22 + 0.78 * Math.max(0, dot(n, LIGHT)));

  return {
    width: round(edge),
    height: round(height),
    transform: `matrix3d(${[...u, 0, ...v, 0, ...n, 0, ...A, 1].map(round).join(",")})`,
    fill: `linear-gradient(160deg, color-mix(in srgb, var(--accent-3) ${Math.round(5 + shade * 27)}%, transparent), color-mix(in srgb, var(--accent-2) ${Math.round(2 + shade * 12)}%, transparent) 80%)`,
    stroke: `color-mix(in srgb, var(--fg) ${Math.round(28 + shade * 62)}%, transparent)`,
  };
});
