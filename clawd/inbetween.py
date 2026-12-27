"""Generate in-between frames for pixel-art animations: 12 fps in, 50 fps out.

    pip install numpy scipy pillow
    python3 inbetween.py                      # all of 12fps/*.webp -> 50fps/
    python3 inbetween.py 12fps/gift.webp -o out

How it works, for each pair of neighbouring poses:
  1. Read both poses as a grid of cells and split them into layers by colour family.
  2. Match the cells of one pose to the other (optimal assignment) and smooth
     the result into a displacement field.
  3. Move both outlines along that field and blend them as signed distance
     fields, so shapes travel instead of shrinking and growing back.
  4. Eyes and buttons are kept out of this and slide as rigid rectangles.
     Small parts without a counterpart scale in or out.

The colour families in family() are tuned to Clawd. Change them for other art.

This script is MIT licensed. Clawd and the artwork are (c) Anthropic and are not.
"""
import argparse
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, label, zoom
from scipy.optimize import linear_sum_assignment

CELL = 10            # pixels per art cell in the input
FPS_IN, FPS_OUT = 12, 50   # GIF delays are whole 1/100 s, so 50 is the ceiling

BODY, BLUE, ICE, GREY, OTHER = 0, 1, 2, 3, 4
BODY_EYES, DARK = 8, 9
DRAW_ORDER = [BODY, BODY_EYES, GREY, ICE, BLUE, OTHER, DARK]


def family(rgb):
    r, g, b = rgb
    if max(rgb) < 60:
        return DARK                                     # eyes, buttons
    if 180 < r < 225 and 95 < g < 125 and 70 < b < 95:
        return BODY
    if max(rgb) - min(rgb) < 40 and max(rgb) < 215:
        return GREY
    if b > r + 25 and r < 130 and g < 190:
        return BLUE
    return ICE if b > r else OTHER


# ---------------------------------------------------------------- input

def read_poses(path):
    """Poses as arrays of colour indices (0 = transparent), plus the colours."""
    img = Image.open(path)
    shown, ends, t = [], [], 0
    for i in range(img.n_frames):
        img.seek(i)
        img.load()
        half = CELL // 2
        shown.append(np.array(img.convert("RGBA"))[half::CELL, half::CELL])
        t += img.info["duration"]
        ends.append(t)
    count = round(t / 1000 * FPS_IN)
    raw = [shown[np.searchsorted(ends, (i + .5) * 1000 / FPS_IN)] for i in range(count)]
    colours = sorted({tuple(map(int, c)) for f in raw for c in f[f[..., 3] > 0][:, :3]}, key=str)
    poses = []
    for f in raw:
        m = np.zeros(f.shape[:2], np.uint8)
        for i, c in enumerate(colours, 1):
            m[(f[..., 3] > 0) & (f[..., :3] == c).all(2)] = i
        poses.append(m)
    return poses, colours


# ---------------------------------------------------------------- helpers

def upscale(m):
    return np.kron(m, np.ones((CELL, CELL), m.dtype))


def parts(m):
    """Connected parts, diagonals included, as lists of (row, column)."""
    lab, n = label(m > 0, np.ones((3, 3)))
    return [np.argwhere(lab == i + 1) for i in range(n)]


def nearest(m, valid):
    """Every cell takes the value of the nearest valid cell."""
    return m[tuple(distance_transform_edt(~valid, return_distances=False, return_indices=True))]


def signed_distance(m):
    if not m.any():
        return np.full((m.shape[0] * CELL, m.shape[1] * CELL), -15, np.float32)
    h = upscale(m)
    return (distance_transform_edt(h) - distance_transform_edt(~h)).astype(np.float32)


def fill_rect(img, x0, y0, x1, y1, colour):
    x0, y0, x1, y1 = (max(0, int(round(v))) for v in (x0, y0, x1, y1))
    img[y0:y1, x0:x1] = colour


# ---------------------------------------------------------------- matching two poses

def displacement(points, vectors, shape, sigma=1.3):
    """Smooth per-cell vectors and extend them over the whole picture, in pixels."""
    weight, field = np.zeros(shape), np.zeros((2, *shape))
    weight[points[:, 0], points[:, 1]] = 1
    field[:, points[:, 0], points[:, 1]] = vectors.T
    norm = np.maximum(gaussian_filter(weight, sigma), 1e-9)
    out = []
    for f in field:
        f = nearest(gaussian_filter(f, sigma) / norm, weight > 0)
        f = zoom(np.pad(f, 1, mode="edge"), CELL, order=1, mode="nearest", grid_mode=True)
        out.append(f[CELL:-CELL, CELL:-CELL])
    return np.stack(out) * CELL


def match_shapes(a, b):
    """One colour family: (parts that scale in or out, flow between the rest)."""
    a, b = a.copy(), b.copy()

    def lonely(m, other):
        dist = distance_transform_edt(other == 0) if other.any() else np.full(m.shape, 99.)
        return [p for p in parts(m) if np.median(dist[tuple(p.T)]) > (3 if len(p) < 40 else 8)]

    gone, born = [], []
    if not len(parts(a)) == len(parts(b)) == 1:         # one part each: they belong together
        gone, born = lonely(a, b), lonely(b, a)
    scaling = [(p, a[tuple(p.T)], False) for p in gone] + [(p, b[tuple(p.T)], True) for p in born]
    for p in gone:
        a[tuple(p.T)] = 0
    for p in born:
        b[tuple(p.T)] = 0
    if a.any() != b.any():                              # what is left has no counterpart
        scaling += [(p, a[tuple(p.T)], False) for p in parts(a)]
        scaling += [(p, b[tuple(p.T)], True) for p in parts(b)]
        a[:] = b[:] = 0
    if not a.any():
        return scaling, None

    pa, pb, ca, cb = np.argwhere(a), np.argwhere(b), a[a > 0], b[b > 0]
    dist = ((pa[:, None] - pb[None]) ** 2).sum(2).astype(float)
    rows, cols = linear_sum_assignment(dist + 2. * (ca[:, None] != cb[None]))
    to_b, to_a = dist.argmin(1), dist.argmin(0)
    to_b[rows], to_a[cols] = cols, rows
    flow_a = displacement(pa, (pb[to_b] - pa).astype(float), a.shape)
    flow_b = displacement(pb, (pa[to_a] - pb).astype(float), b.shape)
    per_colour = [(c, signed_distance(a == c), signed_distance(b == c)) for c in np.union1d(ca, cb)]
    return scaling, (flow_a, flow_b, signed_distance(a > 0), signed_distance(b > 0), per_colour)


def match_rigid(a, b):
    """Eyes and buttons: pairs of (box, cells, colour), None where one side is missing."""
    def describe(m):
        return [(np.array([p[:, 1].min(), p[:, 0].min(), p[:, 1].max() + 1, p[:, 0].max() + 1], float),
                 p, m[tuple(p[0])]) for p in parts(m)]

    ea, eb = describe(a), describe(b)
    free_a, free_b, pairs = set(range(len(ea))), set(range(len(eb))), []
    if ea and eb:
        dist = np.array([[((p[1].mean(0) - q[1].mean(0)) ** 2).sum() for q in eb] for p in ea])
        for i, j in zip(*linear_sum_assignment(dist)):
            if dist[i, j] <= 100:
                pairs.append((ea[i], eb[j]))
                free_a.discard(i)
                free_b.discard(j)
    return pairs + [(ea[i], None) for i in free_a] + [(None, eb[j]) for j in free_b]


def match_poses(a, b, colours):
    fam = np.array([-1] + [family(c) for c in colours])

    def shapes(m, f):                                   # with the area under the eyes filled in
        r, dark = np.where(fam[m] == f, m, 0), fam[m] == DARK
        if dark.any() and r.any():
            under = nearest(m, (m > 0) & ~dark)
            r = np.where(dark & (fam[under] == f), under, r)
        return r

    def darks(m, on_body):                              # Clawd's eyes apart from a snowman's
        e = np.where(fam[m] == DARK, m, 0)
        if not e.any():
            return e
        rest = (m > 0) & (e == 0)
        around = nearest(m, rest) if rest.any() else m
        for p in parts(e):
            if (np.mean(fam[around[tuple(p.T)]] == BODY) >= .5) != on_body:
                e[tuple(p.T)] = 0
        return e

    layers = []
    for f in DRAW_ORDER:
        if f in (BODY_EYES, DARK):
            x, y = darks(a, f == BODY_EYES), darks(b, f == BODY_EYES)
            if x.any() or y.any():
                layers.append(("rigid", f, match_rigid(x, y)))
        elif f in fam[1:]:
            x, y = shapes(a, f), shapes(b, f)
            if (x == y).all():
                layers.append(("still", f, upscale(x)))
            else:
                layers.append(("shape", f, match_shapes(x, y)))
    return layers, upscale((a > 0) & (b > 0))


# ---------------------------------------------------------------- drawing at time u, 0..1

def draw_shape(img, data, u):
    scaling, flow = data
    if flow:
        flow_a, flow_b, dist_a, dist_b, per_colour = flow
        h, w = img.shape
        yy, xx = np.mgrid[0:h, 0:w]

        def source(f, k):
            return (np.clip(np.rint(yy - k * f[0]).astype(int), 0, h - 1),
                    np.clip(np.rint(xx - k * f[1]).astype(int), 0, w - 1))

        def trace(f, k):                                # look the flow up where it came from
            y, x = source(f, k)
            return source(f[:, y, x], k)

        ia, ib = trace(flow_a, u), trace(flow_b, 1 - u)

        def blend(p, q):
            return (1 - u) * p[ia] + u * q[ib]

        inside = blend(dist_a, dist_b) > -4 * u * (1 - u) * .8
        best = np.stack([blend(p, q) for _, p, q in per_colour]).argmax(0)
        img = np.where(inside, np.array([c for c, _, _ in per_colour], np.uint8)[best], img)
    for cells, cols, is_born in scaling:
        k = u if is_born else 1 - u
        centre = (cells.min(0) + cells.max(0) + 1) / 2 * CELL
        for cell, c in zip(cells, cols):
            y, x = centre + (cell * CELL - centre) * k
            fill_rect(img, x, y, x + CELL * k + .5, y + CELL * k + .5, c)
    return img


def draw_rigid(img, pairs, on_body, u):
    def cells_at(cells, dx, dy, c):
        for y, x in cells:
            fill_rect(img, x * CELL + dx, y * CELL + dy, (x + 1) * CELL + dx, (y + 1) * CELL + dy, c)

    def is_rect(e):
        x0, y0, x1, y1 = e[0]
        return len(e[1]) == (x1 - x0) * (y1 - y0)

    for a, b in pairs:
        if a is None or b is None:
            box, cells, c = b if a is None else a
            k = u if a is None else 1 - u
            if on_body:                                 # covered, not gone: switch, don't scale
                if k >= .5:
                    cells_at(cells, 0, 0, c)
            else:
                mid, half = (box[:2] + box[2:]) / 2 * CELL, (box[2:] - box[:2]) * CELL * k / 2
                fill_rect(img, *(mid - half), *(mid + half), c)
            continue
        box = (a[0] + (b[0] - a[0]) * u) * CELL
        now = a if u < .5 else b
        if is_rect(a) and is_rect(b):
            fill_rect(img, *box, now[2])
        else:
            shift = (box[:2] + box[2:]) / 2 - (now[0][:2] + now[0][2:]) / 2 * CELL
            cells_at(now[1], *shift, now[2])


def draw(match, u):
    layers, solid = match
    img = np.zeros(solid.shape, np.uint8)
    for kind, f, data in layers:
        if kind == "still":
            img = np.where(data > 0, data, img)
        elif kind == "rigid":
            draw_rigid(img, data, f == BODY_EYES, u)
        else:
            img = draw_shape(img, data, u)
    holes = (img == 0) & solid                          # filled in both poses, so fill it here
    if holes.any():
        img[holes] = nearest(img, img > 0)[holes]
    return img.astype(np.uint8)


# ---------------------------------------------------------------- whole animation

def convert(job):
    path, out = job
    poses, colours = read_poses(path)
    n = len(poses)
    first, last = poses[0] > 0, poses[-1] > 0
    jumps = (first & last).sum() < .8 * (first | last).sum()    # loop is a cut: keep it one
    pairs = [(poses[i], poses[(i + 1) % n]) for i in range(n)]
    matches = [None if (a == b).all() or (jumps and i == n - 1) else match_poses(a, b, colours)
               for i, (a, b) in enumerate(pairs)]
    total = round(n / FPS_IN * FPS_OUT)
    palette = [255, 0, 255] + [v for c in colours for v in c]
    frames = []
    for j in range(total):
        t = j * n / total
        i, u = int(t), t - int(t)
        still = matches[i] is None or u < 1e-6
        img = Image.fromarray(upscale(poses[i]) if still else draw(matches[i], u))
        img.putpalette(palette)
        img.info["transparency"] = 0
        frames.append(img)
    ms = 1000 // FPS_OUT
    frames[0].save(out / f"{path.stem}.gif", save_all=True, append_images=frames[1:], duration=ms,
                   loop=0, transparency=0, disposal=2, optimize=False)
    rgba = [f.convert("RGBA") for f in frames]
    rgba[0].save(out / f"{path.stem}.webp", save_all=True, append_images=rgba[1:], duration=ms,
                 loop=0, lossless=True, quality=80, method=4, background=(0, 0, 0, 0))
    return f"{path.stem}: {n} poses -> {total} frames"


def main():
    here = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser(description="Generate 50 fps in-betweens for 12 fps pixel art.")
    ap.add_argument("files", nargs="*", type=Path, help="animated WebP or GIF (default: 12fps/*.webp)")
    ap.add_argument("-o", "--out", type=Path, default=here / "50fps")
    args = ap.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    files = args.files or sorted((here / "12fps").glob("*.webp"))
    with Pool() as pool:
        for line in pool.imap_unordered(convert, [(f, args.out) for f in files]):
            print(line, flush=True)


if __name__ == "__main__":
    main()
