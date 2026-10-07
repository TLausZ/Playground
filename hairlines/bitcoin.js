/**
 * Bitcoin: a thick, rounded ₿ standing on a round plinth, tilted 14° as the
 * mark is. The pointer over it makes it hop like a rubber ball: it squashes
 * on every landing and springs back with a wobble, and while the pointer
 * stays it keeps hopping. When the pointer leaves, each bounce keeps a little
 * over half its speed until the ₿ lies still. The slider is the hop height.
 *
 * The solid is an extrusion of the glyph's outline. Its silhouette on screen
 * is the outline swept along the depth: each edge that faces the depth is
 * pushed back by it, the vertices where that flips get a joining edge, and
 * the loops a concave corner makes are cut. It is built once; a hop only
 * moves and squashes the group, and strokes do not scale.
 */
const {
  Cam, circ, clamp, facing, fillet, fit, open, poly, prism, proj, rad, spring, stepS,
  reducedMotion, disposer, mk, pointer, put, register, solid,
} = HL;

const PR = 36, PH = 6, PB = 1.8;                  // the plinth: radius, height, crease inset
const D = 7, TURN = 40, TILT = 14, S = 1.95, B = 1.6; // depth, turn off facing the camera, the mark's lean, scale, crease inset
const G = 520, E = 0.56;                          // gravity in units/s²; a rubber ball keeps about half its speed per bounce

const arc = (cx, cz, r, a0, a1, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => { const a = rad(a0 + ((a1 - a0) * i) / n); return [cx + r * Math.cos(a), cz + r * Math.sin(a), 0]; });
// The glyph, s across and z up, [s, z, corner radius]: counter-clockwise outside, clockwise round the counters.
const OUTER = [
  [-4, 0, 4], [2, 0, 1], [2, -9, 3], [8, -9, 3], [8, 0, 1], [12, 0, 1], [12, -9, 3], [18, -9, 3], [18, 0, 1],
  ...arc(20, 18, 18, -90, 80), ...arc(19, 52.5, 16.5, -80, 90),
  [18, 69, 1], [18, 78, 3], [12, 78, 3], [12, 69, 1], [8, 69, 1], [8, 78, 3], [2, 78, 3], [2, 69, 1],
  [-4, 69, 4], [-4, 62, 2], [0, 62, 1], [0, 7, 1], [-4, 7, 2],
];
const HOLES = [
  [[12, 60, 2], ...arc(19, 52.5, 7.5, 90, -90, 10), [12, 45, 2]],
  [[12, 27, 2], ...arc(20.5, 18.5, 8.5, 90, -90, 10), [12, 10, 2]],
];

/** Rounds the corners, drops repeated points, and leans the glyph by TILT about its middle. */
function shape(pts) {
  const r = fillet(pts.map((p) => [p[0], p[1]]), pts.map((p) => p[2]), 3)
    .filter((p, i, a) => Math.hypot(p[0] - a[(i + 1) % a.length][0], p[1] - a[(i + 1) % a.length][1]) > 0.05);
  const c = Math.cos(rad(TILT)), n = Math.sin(rad(TILT));
  return r.map(([s, z]) => [(s - 17) * 1.12 * c + (z - 34.5) * n, -(s - 17) * 1.12 * n + (z - 34.5) * c]);
}
/** Each point moved b into the material, which lies left of the direction of travel in every ring. */
const inset = (R, b) => R.map((p, i) => {
  const a = R[(i + R.length - 1) % R.length], c = R[(i + 1) % R.length];
  const l0 = Math.hypot(p[0] - a[0], p[1] - a[1]), l1 = Math.hypot(c[0] - p[0], c[1] - p[1]);
  const nx = -(p[1] - a[1]) / l0 - (c[1] - p[1]) / l1, ny = (p[0] - a[0]) / l0 + (c[0] - p[0]) / l1, l = Math.hypot(nx, ny) || 1;
  return [p[0] + (nx / l) * b, p[1] + (ny / l) * b];
});
const area = (R) => R.reduce((s, p, i) => { const q = R[(i + 1) % R.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
/** Whether edge i of a screen ring faces d: its outward normal, (dy, −dx) for these orientations, points along d. */
const faces = (R, d) => R.map((p, i) => { const q = R[(i + 1) % R.length]; return (q[1] - p[1]) * d[0] - (q[0] - p[0]) * d[1] > 0; });

function cross(p, q, r, s) {
  const e0 = q[0] - p[0], e1 = q[1] - p[1], f0 = s[0] - r[0], f1 = s[1] - r[1], g0 = r[0] - p[0], g1 = r[1] - p[1], d = e0 * f1 - e1 * f0;
  if (!d) return null;
  const t = (g0 * f1 - g1 * f0) / d, u = (g0 * e1 - g1 * e0) / d;
  return t > 0 && t < 1 && u > 0 && u < 1 ? [p[0] + t * e0, p[1] + t * e1] : null;
}
/** Cuts the loops a swept concave corner makes. */
function untangle(L) {
  for (let i = 0; i < L.length - 3; i++) for (let j = L.length - 2; j > i + 1; j--) {
    const x = j - i < L.length / 2 && cross(L[i], L[i + 1], L[j], L[j + 1]);   // a stray loop is short
    if (x) { L.splice(i + 1, j - i, x); break; }
  }
  return L;
}
/** The ring swept along d: what it covers on screen between the front face and the back. */
function sweep(R, d, hole) {
  const f = faces(R, d), out = [], still = [];
  R.forEach((p, i) => {
    const was = f[(i + R.length - 1) % R.length];
    if (!was) still.push(out.length);
    out.push(add(p, d, was));
    if (f[i] !== was) { if (!f[i]) still.push(out.length); out.push(add(p, d, f[i])); }
  });
  // Start where the result surely passes: the unmoved point farthest back along d for the outline, farthest along it for a counter.
  const dot = (i) => (out[i][0] * d[0] + out[i][1] * d[1]) * (hole ? 1 : -1);
  const k = still.reduce((m, i) => (dot(i) > dot(m) ? i : m), still[0]);
  return untangle(out.slice(k).concat(out.slice(0, k)));
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let H = value, over = false, air = false, z = 0, v = 0, hops = 0, drawn = "";

  const a = rad(-45 + TURN), u = [Math.cos(a), Math.sin(a)], nn = [-Math.sin(a), Math.cos(a)];
  const W = (p, dd, lift = 0) => [p[0] * u[0] + dd * nn[0], p[0] * u[1] + dd * nn[1], PH + p[1] + lift];
  const outer = shape(OUTER), holes = HOLES.map(shape);
  const low = -Math.min(...outer.map((p) => p[1]));
  [outer, ...holes].forEach((R) => R.forEach((p) => { p[1] += low; }));

  const C = Cam(45, 0.5, S), ext = circ(PR, 16).map((q) => [q.u, q.v, 0]);
  for (const p of outer) ext.push(W(p, D / 2), W(p, -D / 2, 40));
  fit(C, ext, 200, 172);
  const P = proj(C), front = facing(C);

  // Screen rings of the front face; outside positive, counters negative.
  const scr = (R, dd) => R.map((p) => P(...W(p, dd)));
  const o0 = P(...W([0, 0], D / 2)), o1 = P(...W([0, 0], -D / 2)), d = [o1[0] - o0[0], o1[1] - o0[1]];
  const rings = [outer, ...holes].map((R, i) => {
    const F = scr(R, D / 2), wrong = i === 0 ? area(F) < 0 : area(F) > 0;
    return wrong ? { F: F.reverse(), I: scr(inset(R, B), D / 2).reverse() } : { F, I: scr(inset(R, B), D / 2) };
  });
  const sil = rings.map((r, i) => poly(sweep(r.F, d, i > 0))).join("");
  // The crease: the front face's edge, inset, wherever the wall runs back from it.
  const crease = rings.map(({ F, I }) => {
    const f = faces(F, d), k = f.findIndex((x) => !x), runs = [];
    let cur = null;
    for (let s = 1; s <= F.length; s++) {
      const i = (k + s) % F.length;
      if (f[i]) { cur = cur || [I[i]]; cur.push(I[(i + 1) % F.length]); } else if (cur) { runs.push(open(cur)); cur = null; }
    }
    return runs.join("");
  }).join("");

  const g = mk("g", {}, svg);
  put(solid(g), prism(P, front, circ(PR, 72), circ(PR - PB, 72), 0, PH));
  const spot = P(0, 0, PH), guide = mk("path", { class: "nf dash", d: poly(circ(15, 48).map((q) => P(q.u, q.v, PH))) }, g);
  const glyph = mk("g", {}, g);
  const body = mk("path", { class: "sil hi", d: sil }, glyph);
  mk("path", { class: "nf lo", d: crease }, glyph);

  // Hits test the ₿ where it stands at rest, which never moves (rule 01).
  const all = rings.flatMap((r) => r.F), box = [0, 1].map((k) => [Math.min(...all.map((p) => p[k])) - 4, Math.max(...all.map((p) => p[k])) + 4]);
  const foot = all.reduce((m, p) => (p[1] > m[1] ? p : m));
  const zy = P(0, 0, 1)[1] - P(0, 0, 0)[1];
  // Rubber rings after it lands: a stiff spring with little damping, so the squash wobbles out.
  const sq = spring(0, { k: 380, c: 9 });

  function kick() { v = Math.sqrt(2 * G * H); air = true; hops++; read.textContent = `hop ${hops}`; }
  function draw() {
    const q = clamp(sq.x - Math.min(Math.abs(v) / 260, 1) * 0.08, -0.12, 0.3);
    const t = `translate(${foot[0]} ${foot[1] + z * zy}) scale(${1 + q * 0.7} ${1 - q}) translate(${-foot[0]} ${-foot[1]})`;
    if (t === drawn) return;
    drawn = t;
    glyph.setAttribute("transform", t);
    const k = 1 - z / 160;
    guide.setAttribute("transform", `translate(${spot[0]} ${spot[1]}) scale(${k}) translate(${-spot[0]} ${-spot[1]})`);
  }

  const loop = register(stage, (dt) => {
    if (air) {
      v -= G * dt; z += v * dt;
      if (z <= 0) {
        z = 0; sq.v += -v * 0.034;
        if (over) kick();
        else { v = -v * E; if (v < 30) { v = 0; air = false; hops = 0; read.textContent = "rest"; } }
      }
    }
    const m = stepS(sq, dt);
    draw();
    return air || m;
  });
  bag.add(loop.unregister);
  read.textContent = "rest";
  draw();

  bag.add(pointer(stage, {
    move: (p) => {
      const was = over;
      over = p[0] > box[0][0] && p[0] < box[0][1] && p[1] > box[1][0] && p[1] < box[1][1];
      if (over && !was && !air && !reducedMotion()) { kick(); loop.wake(); }
    },
    leave: () => { over = false; },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (x) => { H = x; }, destroy: bag.dispose };
}

hairline({
  name: "bitcoin",
  means: "A thick ₿ that hops like a rubber ball while the pointer is on it, and bounces out when it leaves.",
  rules: [1, 5, 8, 9],
  range: [12, 24, 40],
  mount,
});
