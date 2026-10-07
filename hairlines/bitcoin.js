/**
 * Bitcoin: a thick, rounded ₿ lying flat on the ground, face up, its top
 * away along the floor. The pointer over it makes it hop like a rubber ball: it
 * squashes on every landing, thinner and wider, and springs back with a
 * wobble, and while the pointer stays it keeps hopping. When the pointer
 * leaves, each bounce keeps a little over half its speed until the ₿ lies
 * still. Its outline, dashed on the ground, marks where it lands. The slider
 * is the hop height.
 *
 * The solid is an extrusion of the glyph's outline, straight up. Its
 * silhouette on screen is the top face swept down along the thickness: each
 * edge that faces down is pushed by it, the vertices where that flips get a
 * joining edge, and the loops a concave corner makes are cut. It is rebuilt
 * only while the squash moves; a hop only moves the group.
 */
const {
  Cam, clamp, fillet, fit, open, poly, proj, rad, spring, stepS,
  reducedMotion, disposer, mk, pointer, register,
} = HL;

const D = 7, S = 2.3, B = 1.6;   // thickness, scale, crease inset
const G = 520, E = 0.56;          // gravity in units/s²; a rubber ball keeps about half its speed per bounce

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

/** Rounds the corners, drops repeated points, and centres the glyph, a little wider than a type B. */
function shape(pts) {
  const r = fillet(pts.map((p) => [p[0], p[1]]), pts.map((p) => p[2]), 3)
    .filter((p, i, a) => Math.hypot(p[0] - a[(i + 1) % a.length][0], p[1] - a[(i + 1) % a.length][1]) > 0.05);
  return r.map(([s, z]) => [(s - 17) * 1.12, z - 34.5]);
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
/** What of a convex counter stays open through the solid: the counter cut by itself moved by d (Sutherland–Hodgman). */
function through(R, d) {
  const M = R.map((p) => add(p, d, 1)), side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  let out = R;
  for (let i = 0; i < M.length && out.length; i++) {
    const a0 = M[i], a1 = M[(i + 1) % M.length], src = out;
    out = [];
    src.forEach((p, j) => {
      const q = src[(j + 1) % src.length], sp = side(a0, a1, p), sq = side(a0, a1, q);
      if (sp <= 0) out.push(p);
      if ((sp < 0) !== (sq < 0) && sp !== sq) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    });
  }
  return out;
}
/** The ring swept along d: what it covers on screen between the front face and the back. */
function sweep(R, d) {
  const f = faces(R, d), out = [], still = [];
  R.forEach((p, i) => {
    const was = f[(i + R.length - 1) % R.length];
    if (!was) still.push(out.length);
    out.push(add(p, d, was));
    if (f[i] !== was) { if (!f[i]) still.push(out.length); out.push(add(p, d, f[i])); }
  });
  // Start where the result surely passes: the unmoved point farthest back along d.
  const dot = (i) => -(out[i][0] * d[0] + out[i][1] * d[1]);
  const k = still.reduce((m, i) => (dot(i) > dot(m) ? i : m), still[0]);
  return untangle(out.slice(k).concat(out.slice(0, k)));
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let H = value, over = false, air = false, z = 0, v = 0, hops = 0, sqDrawn = NaN, zDrawn = NaN;

  // Lying face up on the floor's grid: the glyph's right runs along −y, its top along −x, away to the left.
  const W = (p, h, k = 1) => [-p[1], -p[0] * k, h];
  const glyphs = [shape(OUTER), ...HOLES.map(shape)];
  const C = Cam(45, 0.5, S), ext = [];
  for (const p of glyphs[0]) ext.push(W(p, 0, 1.15), W(p, D + 40));
  fit(C, ext, 200, 166);
  const P = proj(C);

  const g = mk("g", {}, svg);
  const c0 = P(0, 0, 0), zy = P(0, 0, 1)[1] - c0[1];
  const guide = mk("path", { class: "nf dash", d: poly(glyphs[0].map((p) => P(...W(p, 0)))) }, g);
  const glyph = mk("g", {}, g);
  const body = mk("path", { class: "sil hi" }, glyph), edge = mk("path", { class: "nf lo" }, glyph);

  /** The solid at squash q, on the ground: thinner by q, wider by a little more than half of it. */
  function build(q) {
    const k = 1 + q * 0.6, h = D * (1 - q), d = [0, -zy * h];
    const rings = glyphs.map((R, i) => {
      const F = R.map((p) => P(...W(p, h, k))), I = inset(R, B).map((p) => P(...W(p, h, k)));
      return (i === 0 ? area(F) < 0 : area(F) > 0) ? { F: F.reverse(), I: I.reverse() } : { F, I };
    });
    body.setAttribute("d", rings.map((r, i) => { const o = i ? through(r.F, d) : sweep(r.F, d); return o.length > 2 ? poly(o) : ""; }).join(""));
    // The crease: the top face's edge, inset, wherever the side runs down from it.
    edge.setAttribute("d", rings.map(({ F, I }) => {
      const f = faces(F, d), s0 = f.findIndex((x) => !x), runs = [];
      let cur = null;
      for (let s = 1; s <= F.length; s++) {
        const i = (s0 + s) % F.length;
        if (f[i]) { cur = cur || [I[i]]; cur.push(I[(i + 1) % F.length]); } else if (cur) { runs.push(open(cur)); cur = null; }
      }
      return runs.join("");
    }).join(""));
    return rings;
  }

  // Hits test the ₿ where it lies at rest, which never moves (rule 01).
  const all = build(0).flatMap((r) => r.F).concat(glyphs[0].map((p) => P(...W(p, 0))));
  const box = [0, 1].map((k) => [Math.min(...all.map((p) => p[k])) - 4, Math.max(...all.map((p) => p[k])) + 4]);
  // Rubber rings after it lands: a stiff spring with little damping, so the squash wobbles out.
  const sq = spring(0, { k: 380, c: 9, eps: 0.001 });

  function kick() { v = Math.sqrt(2 * G * H); air = true; hops++; read.textContent = `hop ${hops}`; }
  function draw() {
    const q = Math.round(clamp(sq.x - Math.min(Math.abs(v) / 260, 1) * 0.08, -0.12, 0.3) * 200) / 200;
    if (q !== sqDrawn) { sqDrawn = q; build(q); }
    if (z === zDrawn) return;
    zDrawn = z;
    glyph.setAttribute("transform", `translate(0 ${z * zy})`);
    const k = 1 - z / 160;
    guide.setAttribute("transform", `translate(${c0[0]} ${c0[1]}) scale(${k}) translate(${-c0[0]} ${-c0[1]})`);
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
  means: "A thick ₿ lying flat that hops like a rubber ball while the pointer is on it, and bounces out when it leaves.",
  rules: [1, 5, 8, 9],
  range: [12, 24, 40],
  mount,
});
