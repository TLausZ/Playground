"""Gratlinien aus view.jpg extrahieren -> ridges.json (Koordinaten im Originalbild).

Pro Ebene eine grobe Fuehrungslinie (Hand, halbe Aufloesung). Im Band darum sucht
Dynamic Programming den Pfad mit maximalem vertikalem Helligkeitsabfall, also die Kante
Himmel/Dunst oben, Berg unten. Ebenen sind von hinten nach vorne sortiert.
"""
import json, numpy as np
from PIL import Image, ImageFilter

SRC, OUT = "view.jpg", "ridges.json"
S = 2          # Analyse in halber Aufloesung
BAND = 18      # Suchband um die Fuehrungslinie, halbe px
MAXDY = 4      # max. Sprung pro Spalte
LAMBDA = 0.6   # Strafe pro px Sprung

# name: [(x, y), ...] in halber Aufloesung, x aufsteigend
GUIDES = {
    "far-right":   [(1152, 622), (1180, 622), (1240, 630), (1280, 628), (1310, 634)],
    "far-peak":    [(790, 700), (850, 662), (900, 640), (980, 605), (1040, 630), (1100, 637), (1125, 642)],
    "far-left":    [(0, 505), (40, 512), (130, 497), (160, 505), (240, 516), (300, 545), (400, 545),
                    (450, 563), (500, 588), (540, 600), (590, 610), (618, 630)],
    "back-hills":  [(1212, 684), (1260, 668), (1350, 652), (1420, 665), (1475, 655), (1530, 680), (1580, 706)],
    "brè":         [(505, 596), (540, 648), (575, 668), (650, 658), (720, 672), (790, 700), (830, 730)],
    "salvatore":   [(1025, 750), (1060, 690), (1100, 650), (1128, 636), (1160, 645), (1200, 668), (1240, 695)],
    "left-dark":   dict(pts=[(0, 506), (40, 518), (90, 535), (150, 545), (200, 580), (288, 645)], band=8),
    "mid-left":    [(285, 645), (350, 628), (400, 630), (450, 648), (530, 720), (600, 745), (700, 775),
                    (750, 795), (770, 810), (820, 812)],
    "near-left":   [(0, 770), (100, 780), (200, 790), (370, 808), (450, 818), (515, 850)],
    "near-center": [(612, 892), (700, 880), (800, 850), (900, 810), (1000, 775), (1020, 757), (1040, 750),
                    (1100, 755), (1200, 772), (1290, 796)],
    "mid-right":   [(1250, 790), (1275, 782), (1325, 780), (1375, 778), (1410, 785)],
    "near-right":  [(1440, 820), (1475, 802), (1530, 762), (1575, 740), (1610, 722),
                    (1700, 690), (1800, 662), (1900, 641), (2015, 637)],
    # Baumkronen im Vordergrund: grob, dient nur zum Platzieren der Tuschebaeume
    "trees":       dict(pts=[(0, 916), (40, 921), (81, 952), (111, 967), (141, 931), (171, 901), (202, 881), (252, 866), (302, 861), (333, 871), (373, 866), (423, 856), (474, 866), (524, 876), (554, 891), (605, 921), (645, 952), (685, 947), (726, 942), (766, 967), (796, 1002), (816, 1022), (837, 1002), (867, 982), (907, 967), (958, 926), (1008, 876), (1058, 861), (1109, 871), (1159, 866), (1210, 861), (1260, 846), (1310, 836), (1361, 821), (1411, 816), (1452, 816), (1492, 810), (1532, 846), (1572, 851), (1613, 881), (1653, 876), (1714, 891), (1764, 896), (1814, 901), (1865, 911), (1915, 952), (1966, 1012), (2015, 1052)],
                        band=25, lam=0.3),
}


def gradient():
    im = Image.open(SRC).convert("RGB")
    im = im.resize((im.width // S, im.height // S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.5))
    L = np.asarray(im).astype(float) @ [0.299, 0.587, 0.114]
    g = np.zeros_like(L)
    g[1:-1] = L[:-2] - L[2:]
    return g


def trace(g, guide, band=BAND, lam=LAMBDA):
    gx, gy = zip(*guide)
    xs = np.arange(gx[0], gx[-1] + 1)
    centre = np.interp(xs, gx, gy).round().astype(int)
    offs = np.arange(-band, band + 1)
    n, m = len(xs), len(offs)
    score = np.full((n, m), -1e9)
    back = np.zeros((n, m), int)
    ys = lambda i: np.clip(centre[i] + offs, 0, g.shape[0] - 1)
    score[0] = g[ys(0), xs[0]]
    for i in range(1, n):
        local = g[ys(i), xs[i]]
        for k in range(m):
            y = centre[i] + offs[k]
            prev_y = centre[i - 1] + offs
            dy = np.abs(prev_y - y)
            cand = np.where(dy <= MAXDY, score[i - 1] - lam * dy, -1e9)
            j = int(cand.argmax())
            score[i, k] = cand[j] + local[k]
            back[i, k] = j
    k = int(score[-1].argmax())
    path = []
    for i in range(n - 1, -1, -1):
        path.append((int(xs[i]), int(centre[i] + offs[k])))
        k = back[i, k]
    return path[::-1]


if __name__ == "__main__":
    g = gradient()
    out = {}
    for name, guide in GUIDES.items():
        opt = guide if isinstance(guide, dict) else dict(pts=guide)
        p = trace(g, opt.pop("pts"), **opt)
        out[name] = [[x * S, y * S] for x, y in p[::2] + ([p[-1]] if len(p) % 2 == 0 else [])]
    # near-left verschwindet rechts hinter Baeumen: gerade bis zum Anfang von near-center durchziehen
    a, b = out["near-left"][-1], out["near-center"][0]
    out["near-left"] += [[a[0] + (b[0] - a[0]) * t, round(a[1] + (b[1] - a[1]) * t)] for t in (0.25, 0.5, 0.75, 1)]
    # Baumkronen duerfen keine Bergkante verdecken
    ridge = {}
    for k in ("near-left", "near-center", "near-right"):
        for x, y in out[k]:
            ridge[x] = y
    rx = sorted(ridge)
    out["trees"] = [[x, max(y, int(np.interp(x, rx, [ridge[v] for v in rx])) + 14)] for x, y in out["trees"]]
    json.dump(out, open(OUT, "w"), ensure_ascii=False)
    print({k: len(v) for k, v in out.items()})
