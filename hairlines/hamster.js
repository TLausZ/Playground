/**
 * Hamster: a wire wheel on a stand, a hamster sitting at its bottom. While
 * the pointer is on the wheel the hamster runs, slowly at first and faster
 * the longer it stays, up to the top speed the slider sets; it rides a little
 * up the front of the wheel as it speeds up. When the pointer leaves, the
 * wheel coasts down and the hamster sits again.
 *
 * The hamster is a silhouette, a flat profile cut out and stood in the wheel.
 * Running blends two key poses, gathered and stretched, once a stride; at
 * rest it sits in a third. The rungs are sorted round it every frame: those
 * nearer the viewer than the hamster are painted after it.
 */
const {
  Cam, clamp, fillet, fit, open, poly, proj, rad, seg, spring, stepS,
  rings, prism, solid, put, facing, reducedMotion, disposer, mk, pointer, register,
} = HL;

const R = 34, Wd = 12, Z = 40, N = 16;   // drum radius, half its width, axle height, rungs
const PACE = 3;                         // strides per turn of the wheel

// The profile, facing +x, feet on z 0, as [s, z, corner radius]: nose, over the
// head and back, the stub of a tail, the hind foot, belly, the front paw, chin.
// Then the ear, the eye, and two creases, the cheek and the haunch.
const POSE = {
  sit: {
    o: [[17, 7.5, 1], [13, 14, 5], [7, 17, 6], [-4, 17.5, 10], [-14, 11.5, 7], [-16.5, 9.5, 0.8], [-15, 8, 1], [-15, 4, 3],
      [-13, 0.5, 1], [-8, 0, 1], [-6, 2, 2], [0, 2.5, 6], [6, 0.5, 1], [10, 0, 1], [10, 2.5, 1], [13, 4.5, 3], [15.5, 6, 1]],
    ear: [8, 17], eye: [12.6, 11.4], cheek: [[8.5, 13], [8, 8.5], [11.5, 5.5]], haunch: [[-14, 4], [-11, 10], [-6, 11]],
  },
  gather: {
    o: [[17, 8.5, 1], [13, 15, 5], [7, 18.5, 6], [-3, 20, 10], [-11, 14, 7], [-14, 13, 0.8], [-12.5, 11, 1], [-11, 6, 3],
      [-7, 0.5, 1], [-2, 0, 1], [-1, 3, 2], [3, 4, 5], [4, 0.5, 1], [8, 0, 1], [8, 3, 1], [13, 5.5, 3], [16, 7, 1]],
    ear: [8, 18.5], eye: [12.6, 12.4], cheek: [[8.5, 14], [8, 9.5], [11.5, 6.5]], haunch: [[-10, 5], [-8, 11], [-3, 12]],
  },
  reach: {
    o: [[18, 9, 1], [14, 15, 5], [8, 18.5, 6], [-4, 18.5, 10], [-13.5, 12.5, 7], [-17, 11, 0.8], [-15, 9, 1], [-14, 5.5, 3],
      [-18, 2.5, 1.2], [-16, 0.8, 1], [-11, 3.5, 2], [0, 3.5, 6], [10, 3, 1.5], [15, 1.5, 1.2], [15, 4, 1], [15.5, 6.5, 3], [17, 7.5, 1]],
    ear: [9, 18.5], eye: [13.6, 12.6], cheek: [[9.5, 14], [9, 9.5], [12.5, 6.5]], haunch: [[-13, 4.5], [-10, 10], [-5, 11]],
  },
};
const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === "object" ? Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], t)])) : a + (b - a) * t);
const curve = ([a, b, c]) => Array.from({ length: 7 }, (_, i) => { const t = i / 6, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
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

  const ear = mk("path", { class: "sil" }, ham);   // behind the body, so only its top shows
  const body = mk("path", { class: "sil" }, ham);
  const lines = mk("path", { class: "nf lo" }, ham);
  const eye = mk("ellipse", { class: "dot", rx: 1.5, ry: 1.7 }, ham);
  const nose = mk("ellipse", { class: "dot m", rx: 1.1, ry: 1 }, ham);

  // Hits test the wheel where it stands, which never moves (rule 01).
  const all = pts([...rim(-Wd), ...rim(Wd)]);
  const box = [0, 1].map((k) => [Math.min(...all.map((p) => p[k])), Math.max(...all.map((p) => p[k]))]);

  function draw() {
    const run = clamp(sp.x / 0.6, 0, 1), phi = -th * PACE;
    const a = rad(2) + rad(8) * clamp(sp.x / 1.6, 0, 1), ca = Math.cos(a), sa = Math.sin(a);
    // A gallop: gathered and stretched once a stride, off the ground while stretched.
    const t = (1 - Math.cos(phi)) / 2, k = mix(POSE.sit, mix(POSE.gather, POSE.reach, t), run), lift = 1.6 * run * t;
    // The profile is drawn flat to the screen, a cut-out: in the wheel's plane the 2:1 view shears it into a lump.
    // Its feet stand where the rungs are, turned up by how far it has ridden.
    const f = P((R - 1.2) * sa, 0, Z - (R - 1.2) * ca), u = C.S * 0.95;
    const T = ([s, z]) => [f[0] + u * (s * ca - (z + lift) * sa), f[1] - u * (s * sa + (z + lift) * ca)];
    body.setAttribute("d", poly(fillet(k.o.map((p) => [p[0], p[1]]), k.o.map((p) => p[2]), 3).map(T)));
    ear.setAttribute("d", poly(Array.from({ length: 12 }, (_, i) => T([k.ear[0] + 3 * Math.cos(i * 0.524), k.ear[1] + 3.2 * Math.sin(i * 0.524)]))));
    const e = T(k.eye), n = T(k.o[0]);
    eye.setAttribute("cx", e[0]); eye.setAttribute("cy", e[1]);
    nose.setAttribute("cx", n[0]); nose.setAttribute("cy", n[1]);
    const w = [k.o[0][0] - 1.5, k.o[0][1] - 0.5];
    lines.setAttribute("d", open(curve(k.cheek).map(T)) + open(curve(k.haunch).map(T)) +
      [[5, 2], [5.5, -1]].map(([ds, dz]) => seg(T(w), T([w[0] + ds, w[1] + dz]))).join(""));

    const mid = near([R * sa, 0, Z - R * ca + 10]), back = [], fwd = [];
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
