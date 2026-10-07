/**
 * Hamster: a wire wheel on a stand, a hamster sitting at its bottom. While
 * the pointer is on the wheel the hamster runs, slowly at first and faster
 * the longer it stays, up to the top speed the slider sets; it rides a little
 * up the front of the wheel as it speeds up. When the pointer leaves, the
 * wheel coasts down and the hamster sits again.
 *
 * The hamster is convex hulls of ellipsoids: rump, head and snout as one
 * body, then ears and paws, each a filled plate painted back to front, so the
 * far ear and the paws hide behind the body; the paws only peek out below. The rungs are sorted round it
 * every frame: those nearer the viewer than the hamster are painted after it.
 */
const {
  Cam, clamp, fit, hull, open, poly, proj, rad, seg, spring, stepS,
  rings, prism, solid, put, facing, reducedMotion, disposer, mk, pointer, register,
} = HL;

const R = 34, Wd = 12, Z = 40, N = 16;   // drum radius, half its width, axle height, rungs
const PACE = 3;                         // stride cycles per turn of the wheel

const ell = (cx, cy, cz, a, b, c, n = 8) => {
  const o = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j < 2 * n; j++) {
    const t = (Math.PI * i) / n, f = (Math.PI * j) / n;
    o.push([cx + a * Math.sin(t) * Math.cos(f), cy + b * Math.sin(t) * Math.sin(f), cz + c * Math.cos(t)]);
  }
  return o;
};
// The hamster, feet on z 0, facing +x: a round body, and a big head with a snout painted over it.
const BODY = [...ell(-3, 0, 9, 11.5, 9, 9), ...ell(5, 0, 8.5, 6, 7, 7.5)];
const HEAD = [...ell(9, 0, 12, 7, 6.8, 6.6), ...ell(14.2, 0, 10.2, 4.2, 4.8, 3.8)];   // the snout wide: cheek pouches
const EAR = (s) => ell(7.5, 4.6 * s, 19, 1.3, 2.6, 2.9, 6);
// Paws: [x, y, half length, phase]; a trot, the diagonal pairs together.
const PAWS = [[8.5, 3.6, 2.2, 0], [8.5, -3.6, 2.2, Math.PI], [-7, 5, 3.4, Math.PI], [-7, -5, 3.4, 0]];
const near = (p) => 0.612 * (p[0] + p[1]) + 0.5 * p[2];   // toward the 2:1 camera

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let H = value, over = false, th = rad(-8);
  // The pace: a soft, critically damped spring, so speed builds over a few seconds and coasts down as long.
  const sp = spring(0, { k: 1.4, c: 2.4 });

  const C = Cam(45, 0.5, 2.9);
  const rim = (y) => Array.from({ length: 64 }, (_, i) => { const a = (Math.PI * i) / 32; return [R * Math.cos(a), y, Z + R * Math.sin(a)]; });
  const [foot, footIn] = rings(-30, -Wd - 9, 30, Wd + 7, 6, 1.4);
  fit(C, [...rim(-Wd), ...rim(Wd), ...foot.map((q) => [q.u, q.v, 0])], 200, 166);
  const P = proj(C), front = facing(C), pts = (L) => L.map((p) => P(...p));

  // Back to front: foot, stand, back plate and its spokes, rungs behind, hamster, rungs in front, front rim.
  put(solid(svg), prism(P, front, foot, footIn, 0, 2.5));
  const ys = -Wd - 4;
  mk("path", { class: "nf sil", d: open(pts([[0, ys, 2.5], [0, ys, Z]])) }, svg);
  mk("path", { class: "sil", d: poly(pts(rim(-Wd))) }, svg);
  const spokes = mk("path", { class: "nf lo" }, svg);
  mk("path", { class: "sil", d: poly(pts(rim(-Wd).map(([x, y, z]) => [x * 0.1, y, Z + (z - Z) * 0.1]))) }, svg);
  const rungsBack = mk("path", { class: "nf" }, svg);
  const ham = mk("g", {}, svg);
  const rungsFront = mk("path", { class: "nf" }, svg);
  mk("path", { class: "nf sil", d: poly(pts(rim(Wd))) }, svg);

  const paws = PAWS.map(() => mk("path", { class: "sil" }, ham));
  const farEar = mk("path", { class: "sil" }, ham);
  const body = mk("path", { class: "sil" }, ham);
  const head = mk("path", { class: "sil" }, ham);
  const nearEar = mk("path", { class: "sil" }, ham);
  const lines = mk("path", { class: "nf lo" }, ham);
  const eye = mk("ellipse", { class: "dot", rx: 1.5, ry: 1.7 }, ham);
  const nose = mk("ellipse", { class: "dot m", rx: 1.1, ry: 1 }, ham);

  // Hits test the wheel where it stands, which never moves (rule 01).
  const all = pts([...rim(-Wd), ...rim(Wd)]);
  const box = [0, 1].map((k) => [Math.min(...all.map((p) => p[k])), Math.max(...all.map((p) => p[k]))]);

  function draw() {
    const run = clamp(sp.x / 0.6, 0, 1), phi = -th * PACE;
    const a = rad(4) + rad(18) * clamp(sp.x / 1.6, 0, 1), ca = Math.cos(a), sa = Math.sin(a);
    const bob = 0.9 * run * Math.abs(Math.sin(phi));
    // Local to world: feet on the rungs, turned about the axle by how far it has ridden up.
    const T = ([x, y, z], b = bob) => { const zz = z + b - (R - 1.2); return [x * ca - zz * sa, y, Z + x * sa + zz * ca]; };
    const S = (L, b) => poly(hull(L.map((p) => P(...T(p, b)))));
    body.setAttribute("d", S(BODY));
    head.setAttribute("d", S(HEAD));
    farEar.setAttribute("d", S(EAR(-1)));
    nearEar.setAttribute("d", S(EAR(1)));
    PAWS.forEach(([x, y, l, ph], i) => {
      const s = phi + ph, dx = 2.4 * run * Math.sin(s), dz = 1.8 * run * Math.max(0, Math.cos(s));
      paws[i].setAttribute("d", S(ell(x + dx, y, 1.6 + dz, l, 1.8, 1.6, 6), 0));
    });
    const e = P(...T([12.8, 5.1, 13.8])), n = P(...T([18.3, 0.6, 10.6]));
    eye.setAttribute("cx", e[0]); eye.setAttribute("cy", e[1]);
    nose.setAttribute("cx", n[0]); nose.setAttribute("cy", n[1]);
    lines.setAttribute("d", [[22, 9, 12.5], [22.5, 8.5, 9]].map((w) => seg(P(...T([16.8, 3.6, 10.5])), P(...T(w)))).join(""));

    const mid = near(T([3, 0, 10])), back = [], fwd = [];
    for (let k = 0; k < N; k++) {
      const g = th + (2 * Math.PI * k) / N, x = R * Math.cos(g), z = Z + R * Math.sin(g);
      (near([x, 0, z]) > mid ? fwd : back).push(seg(P(x, -Wd, z), P(x, Wd, z)));
    }
    rungsBack.setAttribute("d", back.join(""));
    rungsFront.setAttribute("d", fwd.join(""));
    spokes.setAttribute("d", Array.from({ length: 6 }, (_, k) => {
      const g = th + (Math.PI * k) / 3;
      return seg(P(3 * Math.cos(g), -Wd, Z + 3 * Math.sin(g)), P((R - 1) * Math.cos(g), -Wd, Z + (R - 1) * Math.sin(g)));
    }).join(""));
    read.textContent = sp.x < 0.02 ? "rest" : `${Math.round(sp.x * 60)} rpm`;
  }

  const loop = register(stage, (dt) => {
    const m = stepS(sp, dt);
    th -= 2 * Math.PI * sp.x * dt;   // the bottom runs back under the hamster
    draw();
    return m || sp.x > 0;
  });
  bag.add(loop.unregister);
  draw();

  bag.add(pointer(stage, {
    move: (p) => {
      over = p[0] > box[0][0] && p[0] < box[0][1] && p[1] > box[1][0] && p[1] < box[1][1];
      sp.t = over && !reducedMotion() ? H : 0;
      loop.wake();
    },
    leave: () => { over = false; sp.t = 0; loop.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (x) => { H = x; if (over) { sp.t = H; loop.wake(); } }, destroy: bag.dispose };
}

hairline({
  name: "hamster",
  means: "A hamster in its wheel: on the pointer it runs, faster the longer you stay, and coasts to a stop when you leave.",
  rules: [1, 5, 6, 8],
  range: [0.6, 1, 1.6],
  mount,
});
