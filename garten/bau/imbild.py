# Große Stücke direkt im Bild malen lassen und danach ausschneiden (22.12.2026, Daniels Hinweis: „die Elemente nicht einzeln, sondern im Bild“).
#   python garten/bau/imbild.py vorlagen            -> vorgabe/imbild-<stück>-<frei|skizze>.webp: Ausschnitt des Bereichs, die durchsichtige Stelle malt die KI neu (inpaint)
#   python garten/bau/imbild.py einsetzen <stück>   -> blatt/imbild/<stück>.webp gegen das leere Bild vergleichen und nur das Neue als Ebene ablegen
import json
import sys
import cv2
import numpy as np
import zustand as Z
from PIL import Image
STUECK = {"muehle": dict(bereich="stein", x=424, y=230, s=600, stelle=[(738, 392), (842, 388), (872, 344), (1024, 334), (1024, 762), (944, 762), (930, 716), (858, 694), (838, 668), (742, 662)])}

def ohne(k): b = STUECK[k]["bereich"]; return Z.bauen(b, lambda e: e["name"] != k)

def maske(k, weich=0):
    m = np.zeros((1856, 1024), np.uint8); cv2.fillPoly(m, [np.array(STUECK[k]["stelle"])], 255); return cv2.GaussianBlur(m, (0, 0), weich) if weich else m

def skizze_muehle(i):
    """Seitenarm des Bachs, darin ein Rad zwischen zwei Holzstützen. Nur Farbe und Lage, gemalt wird es von der KI."""
    i = i.copy(); w = i[430:640, 925:1024].copy(); see = np.zeros(i.shape[:2], np.uint8); cv2.fillPoly(see, [np.array([(1024, 400), (905, 432), (800, 505), (776, 575), (800, 640), (870, 668), (940, 700), (1024, 700)])], 1)
    kachel = np.tile(np.hstack([w, w[:, ::-1]]), (9, 6, 1))[:1856, :1024]; f = cv2.GaussianBlur(see.astype(np.float32), (0, 0), 2)[..., None]; i = (i * (1 - f) + kachel * f).astype(np.uint8)
    c, a, holz, dunkel, hell = (872, 520), (74, 118), (42, 84, 128), (24, 46, 74), (74, 128, 176)
    for x, y0, y1 in ((930, 505, 610), (800, 525, 655)): cv2.line(i, (x, y0), (x, y1), dunkel, 17, cv2.LINE_AA); cv2.line(i, (x - 3, y0), (x - 3, y1), holz, 10, cv2.LINE_AA)
    cv2.ellipse(i, (c[0] + 24, c[1] - 6), a, 0, 0, 360, dunkel, 22, cv2.LINE_AA)
    for g in range(0, 360, 24): t = np.radians(g); p = (int(c[0] + a[0] * np.cos(t)), int(c[1] + a[1] * np.sin(t))); cv2.line(i, p, (p[0] + 24, p[1] - 6), holz, 7, cv2.LINE_AA)
    cv2.ellipse(i, c, a, 0, 0, 360, holz, 20, cv2.LINE_AA); cv2.ellipse(i, (c[0] - 3, c[1] - 3), a, 0, 150, 300, hell, 6, cv2.LINE_AA)
    for g in range(0, 180, 30): t = np.radians(g); cv2.line(i, (int(c[0] - a[0] * np.cos(t)), int(c[1] - a[1] * np.sin(t))), (int(c[0] + a[0] * np.cos(t)), int(c[1] + a[1] * np.sin(t))), holz, 9, cv2.LINE_AA)
    cv2.line(i, (796, 528), (934, 508), dunkel, 13, cv2.LINE_AA); unten = np.zeros(i.shape[:2], np.float32); cv2.fillPoly(unten, [np.array([(780, 590), (960, 590), (980, 690), (780, 690)])], 1); u = cv2.GaussianBlur(unten * see, (0, 0), 3)[..., None]; i = (i * (1 - u) + kachel * u).astype(np.uint8)
    for x, y, b in ((812, 594, 22), (846, 602, 26), (892, 600, 28), (934, 592, 20)): cv2.ellipse(i, (x, y), (b, 7), 0, 0, 360, (246, 240, 226), -1, cv2.LINE_AA)
    return i

def vorlagen():
    for k, d in STUECK.items():
        x, y, s = d["x"], d["y"], d["s"]; leer = ohne(k); m = cv2.resize(maske(k)[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_LINEAR)
        for art, i in (("frei", leer), ("skizze", globals()["skizze_" + k](leer))): Image.fromarray(np.dstack([cv2.resize(i[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC)[..., ::-1], 255 - m])).save(f"garten/bau/vorgabe/imbild-{k}-{art}.webp", lossless=True, exact=True)      # exact: Farbe unter der durchsichtigen Stelle bleibt erhalten

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])(*sys.argv[2:])
