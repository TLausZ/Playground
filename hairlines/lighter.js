/**
 * Lighter: a disposable lighter as an exploded drawing. At rest it is put
 * together; its parts come apart along their assembly axes: the tank, the flint's spring,
 * the flint, the gas valve, the lever that lifts it, the knurled striker wheel
 * and the hood. Each has a callout, an empty circle on a leader, as a
 * draughtsman's sketch would. The pointer on it pulls the parts apart around
 * the lever, which stays put; the part under the pointer and its callout take
 * the bright edge, and the read-out names it. The slider is the gap.
 *
 * Parts are painted from the lowest up, so a higher part covers the top of
 * the one below; a part still inside the tank goes behind it. The dashed axes
 * and the leaders are painted first: they show only where no part covers them.
 */
const {
  Cam, circ, clamp, fit, hull, lerp, open, poly, proj, prism, ringAt, rings, rrect, seg, spring, stepS,
  facing, solid, put, mk, reducedMotion, disposer, pointer, register,
} = HL;

const FX = 6, VX = -6, REST = 0, FAR = 10;   // the flint's axis, the valve's, the gap at rest, the widest gap
// [name, height, the point on its right that the leader touches]
const PARTS = [["tank", 40, [13, -6]], ["spring", 8, [7.6, 0]], ["flint", 4, [7.4, 0]], ["valve", 6, [-3.8, 0]],
  ["lever", 2.5, [-1, -4]], ["wheel", 8, [10, 0]], ["hood", 8, [13, -6]]];
const HOLD = 4;
/** The bottom of every part at gap g, the lever held at 0. */
const stack = (g) => {
  const z = [];
  PARTS.reduce((s, [, h]) => (z.push(s), s + h + g), 0);
  return z.map((v) => v - z[HOLD]);
};
// Put together, the lever held at 0: spring, flint and valve sunk in the tank, the wheel on the hood's roof.
const ASM = [-40, -11, -3, -4, 0, 7, 0];
/** Every part's bottom at gap g: put together at 0, coming out of each other over the first 4, then stacked. */
const pos = (g) => stack(g).map((v, i) => lerp(ASM[i], v, clamp(g / 4, 0, 1)));
const at = (ring, dx) => ring.map((q) => ({ ...q, u: q.u + dx }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let H = value, over = false, pick = -1, drawn = NaN;

  const C = Cam(45, 0.5, 2.1), front = facing(C);
  const ext = [];
  for (const g of [REST, FAR]) {
    const z = pos(g), hi = Math.max(...z.map((v, i) => v + PARTS[i][1]));
    for (const [x, y] of [[-27, -6], [13, -6], [-27, 6], [13, 6]]) ext.push([x, y, z[0]], [x, y, hi]);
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
  const groups = PARTS.map(() => mk("g", {}, svg));
  const [tank, coil, flint, valve, jet, lever, discFar, drum, discNear, hood] = [0, 1, 2, 3, 3, 4, 5, 5, 5, 6]
    .map((i, k) => (k === 1 ? mk("path", { class: "nf sil" }, groups[i]) : solid(groups[i])));
  let order = "";
  const lit = [[tank.sil], [coil], [flint.sil], [valve.sil, jet.sil], [lever.sil], [discFar.sil, drum.sil, discNear.sil], [hood.sil]];

  /** A disc of the wheel, on an axle along y: its two faces' hull, and its near face. */
  const disc = (r, y0, y1, zc) => {
    const ring = (y) => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 2 * Math.PI; return P(FX + r * Math.cos(a), y, zc + r * Math.sin(a)); });
    return { sil: poly(hull(ring(y0).concat(ring(y1)))), crease: poly(ring(y1)) };
  };

  function draw(g) {
    const z = pos(g), top = (i) => z[i] + PARTS[i][1], hi = Math.max(...PARTS.map((_, i) => top(i)));
    // Lowest first; spring, flint and valve while still in the tank go behind it. Moved, not redrawn (rule 06).
    const now = PARTS.map((_, i) => i).sort((a, b) => key(a) - key(b) || a - b);
    function key(i) { return i >= 1 && i <= 3 && z[i] < top(0) ? -1e9 : z[i]; }
    if (now.join() !== order) { order = now.join(); now.forEach((i) => svg.append(groups[i])); }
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

    guide.setAttribute("d", g < 0.5 ? "" : seg(P(FX, 0, z[0] + 30), P(FX, 0, hi + 6)) + seg(P(VX, 0, z[0] + 30), P(VX, 0, hi + 6)));
    // Callouts down a column on the right, where they stand when the drawing is open; put together, the leaders fan in.
    const calls = target(H).calls;
    PARTS.forEach(([, hh, [ax, ay]], i) => {
      const cy = calls[i];
      rounds[i].setAttribute("d", poly(Array.from({ length: 20 }, (_, k) => [COL + 6 * Math.cos((k / 20) * 2 * Math.PI), cy + 6 * Math.sin((k / 20) * 2 * Math.PI)])));
      leads[i].setAttribute("d", seg(P(ax, ay, z[i] + hh / 2), [COL - 6, cy]));
    });
  }

  /** Where each callout sits at gap g, and the box the drawing and its callouts fill. */
  const target = (g) => {
    const z = pos(g), hi = Math.max(...z.map((v, i) => v + PARTS[i][1])), y0 = P(0, 0, hi)[1], y1 = P(0, 0, z[0])[1];
    return { calls: PARTS.map((_, i) => lerp(y1, y0, (i + 0.5) / PARTS.length)), x0: P(-27, 6, 0)[0], x1: COL + 8, y0: P(-13, -6, hi)[1], y1: P(13, 6, z[0])[1] };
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

  return { set: (x) => { H = clamp(x, REST, FAR); drawn = NaN; gap.t = over ? H : REST; loop.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "lighter",
  means: "A disposable lighter as an exploded drawing: the pointer pulls its parts apart and names the one it is on.",
  rules: [1, 4, 6, 9],
  range: [5, 7.5, 10],
  mount,
});
