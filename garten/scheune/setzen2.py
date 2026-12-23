"""Zweite Fassung (23.12.2026): die Dinge als Skizze in die gemalte leere Scheune setzen.
  python garten/scheune/setzen2.py <ziel.png> <1|2> [ids…]
Jedes Ding nimmt Helligkeit und Farbe seines Platzes an (Schatten kühl, Lichtbahn warm). Danach übermalt die KI das Bild."""
import sys, os
import cv2
import numpy as np
RAUM, M = "garten/scheune/blatt/v2/leer.webp", "garten/scheune/motive/"
# Mitte x, Fuß y (haengt: Oberkante), Breite (Ernte: Stufe 1, Stufe 2), Art
P = {
 "wimpelkette": (262, 118, 440, "haengt"), "glocke": (655, 118, 250, "haengt"), "schwalben": (425, 470, 190, "steht"), "eule": (850, 470, 112, "steht"),
 "laterne": (455, 535, 92, "haengt"), "chorblatt": (268, 535, (76, 236), "haengt"), "erntekrone": (608, 535, 196, "haengt"), "neues-lied": (72, 640, (150, 176), "haengt"),
 "teil-a": (752, 592, 92, "haengt"), "teil-b": (860, 592, 92, "haengt"), "teil-c": (966, 592, 92, "haengt"),
 "amsel": (112, 446, 124, "steht"), "esel": (250, 1084, 172, "tuer"),
 "achtel": (566, 898, (82, 122), "steht"), "stimme-chor": (726, 900, (44, 128), "steht"), "schnell": (890, 902, (92, 142), "steht"),
 "punkt-bogen": (566, 1104, (74, 132), "steht"), "dreiklang": (726, 1106, (88, 128), "steht"), "floete": (886, 1108, 106, "steht"),
 "hoch-tief": (566, 1322, (150, 184), "steht"), "spruenge": (762, 1326, (150, 196), "steht"), "schlag": (938, 1312, (92, 134), "steht"),
 "geige": (442, 1575, 138, "steht"), "katze": (112, 1610, 232, "steht"), "trommel": (876, 1640, 176, "steht"), "akkordeon": (650, 1645, 224, "steht"),
 "ziffern": (330, 1800, (166, 232), "steht"), "kreuz-be": (548, 1935, (160, 190), "steht"), "notennamen": (118, 1960, (160, 226), "steht"),
 "takt": (878, 1935, (190, 268), "steht"), "hahn": (702, 2020, 200, "steht"),
}
TUER = (128, 786, 370, 1084)
def leer(): return cv2.imread(RAUM).astype(np.float32)
def platz(n, stufe):
    x, y, b, art = P[n]
    if isinstance(b, tuple): b = b[stufe - 1]; n = f"{n}-{stufe}"
    o = cv2.imread(f"{M}{n}.webp", -1).astype(np.float32); o[..., :3] *= o[..., 3:] / 255
    o = cv2.resize(o, (b, round(o.shape[0] * b / o.shape[1])), interpolation=cv2.INTER_AREA)
    y0 = {"haengt": y, "tuer": y - round(o.shape[0] * .82)}.get(art, y - o.shape[0])
    return o, round(x - b / 2), y0, art
_licht = {}
def licht(raum):
    k = id(raum)
    if k not in _licht: _licht[k] = cv2.resize(cv2.GaussianBlur(cv2.resize(raum, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), (0, 0), 11), raum.shape[1::-1], interpolation=cv2.INTER_CUBIC)
    return _licht[k]
def setze(r, raum, n, stufe, nur_schatten=False):
    o, x0, y0, art = platz(n, stufe); H, B = r.shape[:2]; h, b = o.shape[:2]
    e = np.zeros((H, B, 4), np.float32); a, c = max(0, -x0), min(b, B - x0); d = min(h, H - y0)
    e[y0:y0 + d, x0 + a:x0 + c] = o[:d, a:c]
    if art == "tuer":
        m = np.zeros((H, B), np.float32); m[TUER[1]:TUER[3], TUER[0]:TUER[2]] = 1; e *= cv2.GaussianBlur(m, (0, 0), 1)[..., None]
    al = e[..., 3:] / 255
    # Licht am Platz: grob geglätteter Raum, gegen die mittlere Helligkeit der Szene
    li = licht(raum); g = li.mean(2, keepdims=True)
    st = np.clip((g / 118) ** .55, .66, 1.12); ton = (li / np.maximum(g, 1)) ** .5
    farb = e[..., :3] * st * ton
    gr = farb.mean(2, keepdims=True); farb = gr + (farb - gr) * .92
    if art != "tuer":
        # Seite zum Licht (links oben) heller, abgewandte Seite dunkler
        sch = lambda q, dx, dy: cv2.warpAffine(q, np.float32([[1, 0, dx], [0, 1, dy]]), (B, H)); a1 = al[..., 0]
        innen = cv2.GaussianBlur(a1, (0, 0), b * .09)
        seite = np.clip((sch(innen, -b * .12, -b * .1) - sch(innen, b * .12, b * .1)), -1, 1)[..., None]
        farb *= 1 + .34 * seite
        if art == "haengt": s = .55 * cv2.GaussianBlur(sch(a1, b * .1 + 6, b * .06 + 8), (0, 0), 6)
        else:
            fu = np.where(o[int(h * .9):int(h * .985), :, 3].max(0) > 90)[0]; l, re = x0 + fu.min(), x0 + fu.max(); w = re - l; y = y0 + h
            q = np.zeros((H, B), np.float32); cv2.ellipse(q, (int((l + re) / 2 + w * .06), int(y - w * .05)), (int(w * .56), max(5, int(w * .13))), 0, 0, 360, 1, -1, cv2.LINE_AA)
            s = .75 * cv2.GaussianBlur(q, (0, 0), max(3, w * .03))
            # Schlagschatten: das Ding flach nach rechts auf den Boden gelegt
            if y > 1390:
                k = np.float32([[1, -.95, .95 * y], [0, -.30, 1.30 * y]]); s = np.maximum(s, .6 * cv2.GaussianBlur(cv2.warpAffine(a1, np.float32([[1, .95, -.95 * y + 0], [0, .34, .66 * y]]) * np.float32([[1, -1, -1], [1, 1, 1]]), (B, H)), (0, 0), 5))
            else: s = np.maximum(s, .42 * cv2.GaussianBlur(sch(a1, 22, 8), (0, 0), 7))
        if nur_schatten: return s
        s = (s * (1 - a1))[..., None]; r = r * (1 - s * (1 - np.array((.52, .36, .36), np.float32)))
    if nur_schatten: return np.zeros((H, B), np.float32)
    return r * (1 - al) + farb
def bild(stufe, nur=None):
    raum = leer(); r = raum.copy()
    for n in sorted(nur or P, key=lambda n: P[n][1]): r = setze(r, raum, n, stufe)
    return np.clip(r, 0, 255).astype(np.uint8)
# Ausschnitte zum Übermalen, groß genug, dass auch kleine Dinge ihre Form behalten
AUS = {
 "dach": (30, 60, 520, 490), "glocke": (500, 60, 960, 500), "balken": (0, 500, 520, 870), "kranz": (500, 500, 1024, 780), "brett1": (470, 730, 1024, 960),
 "brett2": (470, 930, 1024, 1150), "bank": (440, 1110, 1024, 1390), "tuer": (90, 770, 410, 1120), "links": (0, 1400, 470, 1980), "mitte": (380, 1270, 1024, 1690), "vorn": (430, 1590, 1024, 2048),
}
EINFACH = ("balken", "brett1", "brett2", "bank", "links", "vorn")  # dort gibt es auch die einfache Ernte
def ziel(k):
    x0, y0, x1, y1 = AUS[k]; f = (1.6e6 / ((x1 - x0) * (y1 - y0))) ** .5
    return round((x1 - x0) * f / 16) * 16, round((y1 - y0) * f / 16) * 16
if __name__ == "__main__" and sys.argv[1] == "vorlagen":
    for st in (2, 1):
        b = bild(st)
        for k in AUS if st == 2 else EINFACH:
            x0, y0, x1, y1 = AUS[k]; cv2.imwrite(f"garten/scheune/vorgabe/{k}-{st}.webp", cv2.resize(b[y0:y1, x0:x1], ziel(k), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 95]); print(k, st, ziel(k))
elif __name__ == "__main__": cv2.imwrite(sys.argv[1], bild(int(sys.argv[2]), sys.argv[3:] or None))
