/**
 * Lighter: a disposable lighter as an exploded drawing. Its parts stand on
 * their assembly axes, a little apart at rest: the tank, the flint's spring,
 * the flint, the gas valve, the lever that lifts it, the knurled striker wheel
 * and the hood. Each has a callout, an empty circle on a leader, as a
 * draughtsman's sketch would. The pointer on it pulls the parts apart around
 * the lever, which stays put; the part under the pointer and its callout take
 * the bright edge, and the read-out names it. The slider is the gap.
 *
 * Parts are stacked bottom to top and painted in that order, so a higher part
 * covers the top of the one below. The dashed axes and the leaders are painted
 * first: they show only where no part covers them.
 */
const {
  Cam, circ, clamp, fit, hull, lerp, open, poly, proj, prism, ringAt, rings, rrect, seg, spring, stepS,
  facing, solid, put, mk, reducedMotion, disposer, pointer, register,
} = HL;

const FX = 6, VX = -6, REST = 2, FAR = 10;   // the flint's axis, the valve's, the gap at rest, the widest gap
// [name, height, the point on its right that the leader touches]
const PARTS = [["tank", 40, [13, -6]], ["spring", 8, [7.6, 0]], ["flint", 4, [7.4, 0]], ["valve", 6, [-3.8, 0]],
  ["lever", 2.5, [-1, -4]], ["wheel", 8, [10, 0]], ["hood", 12, [13, -6]]];
const HOLD = 4;
/** The bottom of every part at gap g, the lever held at 0. */
const stack = (g) => {
  const z = [];
  PARTS.reduce((s, [, h]) => (z.push(s), s + h + g), 0);
  return z.map((v) => v - z[HOLD]);
};
const at = (ring, dx) => ring.map((q) => ({ ...q, u: q.u + dx }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let H = value, over = false, pick = -1, drawn = NaN;

  const C = Cam(45, 0.5, 2.1), front = facing(C);
  const ext = [];
  for (const g of [REST, FAR]) {
    const z = stack(g);
    for (const [x, y] of [[-27, -6], [13, -6], [-27, 6], [13, 6]]) ext.push([x, y, z[0]], [x, y, z[6] + 12]);
  }
  fit(C, ext, 168, 162);
  const P = proj(C), COL = Math.max(...ext.map((p) => P(...p)[0])) + 40;

  const TANK = rings(-13, -6, 13, 6, 5, 1.2), HOOD = rings(-13, -6, 13, 6, 5, 1.4), LEVER = rings(-27, -4, -1, 4, 3.5, 1);
  const TUBE = at(circ(2, 24), FX), SOCKET = at(circ(2.6, 24), VX), VENT = at(circ(2.6, 24), VX), WINDOW = rrect(-22, -2.2, -12, 2.2, 1.5);
  const FLINT = [at(circ(1.4, 24), FX), at(circ(0.8, 24), FX)], VALVE = [at(circ(2.2, 24), VX), at(circ(1.4, 24), VX)], JET = at(circ(0.9, 16), VX);

  // Back to front: axes and leaders, callouts, then the parts from the bottom up.
  const guide = mk("path", { class: "nf dash" }, svg);
  const leads = PARTS.map(() => mk("path", { class: "nf lo" }, svg));
  const rounds = PARTS.map(() => mk("path", { class: "nf lo" }, svg));
  const tank = solid(svg), coil = mk("path", { class: "nf sil" }, svg), flint = solid(svg), valve = solid(svg), jet = solid(svg);
  const lever = solid(svg), discFar = solid(svg), drum = solid(svg), discNear = solid(svg), hood = solid(svg);
  const lit = [[tank.sil], [coil], [flint.sil], [valve.sil, jet.sil], [lever.sil], [discFar.sil, drum.sil, discNear.sil], [hood.sil]];

  /** A disc of the wheel, on an axle along y: its two faces' hull, and its near face. */
  const disc = (r, y0, y1, zc) => {
    const ring = (y) => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 2 * Math.PI; return P(FX + r * Math.cos(a), y, zc + r * Math.sin(a)); });
    return { sil: poly(hull(ring(y0).concat(ring(y1)))), crease: poly(ring(y1)) };
  };

  function draw(g) {
    const z = stack(g), top = (i) => z[i] + PARTS[i][1];
    // The tank shows the two sockets on its shoulder; the hood the vent in its roof.
    const t = prism(P, front, TANK[0], TANK[1], z[0], top(0));
    put(tank, { sil: t.sil, crease: t.crease + poly(ringAt(P, TUBE, top(0))) + poly(ringAt(P, SOCKET, top(0))) });
    coil.setAttribute("d", open(Array.from({ length: 113 }, (_, i) => {
      const a = (i / 112) * 14 * Math.PI;
      return P(FX + 1.6 * Math.cos(a), 1.6 * Math.sin(a), z[1] + (8 * i) / 112);
    })));
    put(flint, prism(P, front, FLINT[0], FLINT[1], z[2], top(2)));
    put(valve, prism(P, front, VALVE[0], VALVE[1], z[3], z[3] + 4));
    put(jet, prism(P, front, JET, null, z[3] + 4, top(3)));
    const l = prism(P, front, LEVER[0], LEVER[1], z[4], top(4));
    put(lever, { sil: l.sil, crease: l.crease + poly(ringAt(P, WINDOW, top(4))) });
    // The wheel: a knurled drum between two toothed discs, painted far to near.
    const zc = z[5] + 4;
    put(discFar, disc(4, -4.5, -3.3, zc));
    const knurl = Array.from({ length: 16 }, (_, i) => (i / 16) * 2 * Math.PI)
      .filter((a) => 0.612 * Math.cos(a) + 0.5 * Math.sin(a) > 0.15)
      .map((a) => seg(P(FX + 2.8 * Math.cos(a), -3.3, zc + 2.8 * Math.sin(a)), P(FX + 2.8 * Math.cos(a), 3.3, zc + 2.8 * Math.sin(a)))).join("");
    put(drum, { sil: disc(2.8, -3.3, 3.3, zc).sil, crease: knurl });
    put(discNear, disc(4, 3.3, 4.5, zc));
    const h = prism(P, front, HOOD[0], HOOD[1], z[6], top(6));
    put(hood, { sil: h.sil, crease: h.crease + poly(ringAt(P, VENT, top(6))) });

    guide.setAttribute("d", seg(P(FX, 0, z[0] + 30), P(FX, 0, top(6) + 6)) + seg(P(VX, 0, z[0] + 30), P(VX, 0, top(6) + 6)));
    // Callouts down a column on the right, spaced evenly over the drawing's height.
    const y0 = P(0, 0, top(6))[1], y1 = P(0, 0, z[0])[1];
    PARTS.forEach(([, hh, [ax, ay]], i) => {
      const cy = lerp(y1, y0, (i + 0.5) / PARTS.length);
      rounds[i].setAttribute("d", poly(Array.from({ length: 20 }, (_, k) => [COL + 6 * Math.cos((k / 20) * 2 * Math.PI), cy + 6 * Math.sin((k / 20) * 2 * Math.PI)])));
      leads[i].setAttribute("d", seg(P(ax, ay, z[i] + hh / 2), [COL - 6, cy]));
    });
  }

  /** Where each callout sits at gap g, and the box the drawing and its callouts fill. */
  const target = (g) => {
    const z = stack(g), y0 = P(0, 0, z[6] + 12)[1], y1 = P(0, 0, z[0])[1];
    return { calls: PARTS.map((_, i) => lerp(y1, y0, (i + 0.5) / PARTS.length)), x0: P(-27, 6, 0)[0], x1: COL + 8, y0: P(-13, -6, z[6] + 12)[1], y1: P(13, 6, z[0])[1] };
  };
  function light() {
    const on = pick < 0 ? 5 : pick;   // at rest the wheel: where a lighter starts
    lit.forEach((els, i) => els.forEach((e) => e.classList.toggle("hi", i === on)));
    // A callout is dim until its part is chosen; dim would win over bright, so it is taken off.
    [rounds, leads].forEach((L) => L.forEach((e, i) => { e.classList.toggle("hi", i === on); e.classList.toggle("lo", i !== on); }));
    read.textContent = pick < 0 ? "rest" : PARTS[pick][0];
  }

  const gap = spring(REST);
  const loop = register(stage, (dt) => {
    const m = stepS(gap, dt);
    if (gap.x !== drawn) { drawn = gap.x; draw(gap.x); }
    return m;
  });
  bag.add(loop.unregister);
  draw(REST);
  light();

  bag.add(pointer(stage, {
    // Hits test the pose the parts are heading for, never the one on screen (rule 01).
    move: (p) => {
      const t = target(over ? H : REST);
      over = p[0] > t.x0 - 6 && p[0] < t.x1 && p[1] > t.y0 - 6 && p[1] < t.y1 + 6;
      // A part is picked by the band its callout holds when the drawing is open.
      const e = target(H).calls;
      pick = over ? e.reduce((b, y, i) => (Math.abs(y - p[1]) < Math.abs(e[b] - p[1]) ? i : b), 0) : -1;
      gap.t = over && !reducedMotion() ? H : REST;
      light();
      loop.wake();
    },
    leave: () => { over = false; pick = -1; gap.t = REST; light(); loop.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (x) => { H = clamp(x, REST, FAR); if (over) { gap.t = H; loop.wake(); } }, destroy: bag.dispose };
}

hairline({
  name: "lighter",
  means: "A disposable lighter as an exploded drawing: the pointer pulls its parts apart and names the one it is on.",
  rules: [1, 4, 6, 9],
  range: [5, 7.5, 10],
  mount,
});
