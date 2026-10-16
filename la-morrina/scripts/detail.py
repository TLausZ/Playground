"""Details aus detail.jpg (Lago di Lugano, Damm von Melide/Bissone, Turm) und die
Antenne auf dem San Salvatore aus view.jpg -> features.json, Koordinaten in view.jpg.

detail.jpg ist ein Zoom von view.jpg, leicht verdreht. Affintransformation aus sieben
per NCC gematchten Kontrollpunkten (Residuen < 2 px), siehe git-Log fuer das Fit-Skript.
"""
import json, numpy as np
from PIL import Image, ImageFilter
from trace import trace

A = [[0.6487, 0.0098, 1005.33], [-0.0131, 0.6512, 1021.56]]
OUT = "features.json"


def to_view(pts):
    return [[round(A[0][0] * x + A[0][1] * y + A[0][2]), round(A[1][0] * x + A[1][1] * y + A[1][2])] for x, y in pts]


im = Image.open("detail.jpg").convert("L").filter(ImageFilter.GaussianBlur(1))
L = np.asarray(im, float)

# Damm: dunkle Linie auf hellem Wasser, Pfad minimaler Helligkeit im Band
dam = trace(-L, [(1048, 737), (1200, 745), (1400, 755), (1612, 770)], band=8, lam=1.5)
dam = dam[::6]

# Seeflaeche, im Uhrzeigersinn ab Dammanfang (detail.jpg-Koordinaten, von Hand)
lake = dam + [
    (1558, 790), (1510, 830), (1462, 866), (1440, 878),      # Fuss San Salvatore
    (1348, 932), (1252, 950),                                # Vordergrundkamm
    (1150, 946), (1050, 944), (950, 945), (850, 942),        # Skyline Lugano
    (802, 936), (748, 902), (652, 854), (580, 830), (560, 822),  # Hang links
    (652, 788), (850, 776), (958, 758),                      # Ufer oben links
]

tower = [(1014, 945), (1014, 905), (1036, 905), (1036, 945)]

features = {
    "dam": to_view(dam),
    "lake": to_view(lake),
    "tower": to_view(tower),
    "antenna": [[2294, 1288], [2294, 1258]],                  # direkt in view.jpg gemessen
}
json.dump(features, open(OUT, "w"))
print({k: len(v) for k, v in features.items()})
