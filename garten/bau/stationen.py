# Stationen im Garten (23.12.2026, Vorschlag von Claude): gemalte Trittsteine und ihre Plätze auf dem Weg.
#   python garten/bau/stationen.py steine            Bögen blatt/stationen/steine-1/2.webp -> teile/steine/1.webp … (Stein mit weichem Schatten)
#   python garten/bau/stationen.py plaetze ziel.jpg  Steine zur Kontrolle auf alle Bereiche legen, leer und voll
# PLATZ: Mitte des Steins in Bildpunkten des Bereichs (1024 x 1856), in der Reihenfolge des Weges, zuletzt „Alles gemischt“.
# app.mjs übernimmt die Werte in js/garten-daten.js.
import cv2, json, os, sys
import numpy as np
from gesamt import ORDNER
from grundlage import lab
BREIT = 148                                                                                              # Breite eines Steins im Bereich, etwa 56 Punkte auf dem Handy
PLATZ = {
 "obst": [(478, 1560), (505, 1250), (505, 890), (585, 625), (516, 335)],
 "hof": [(520, 1480), (478, 1180), (505, 905), (570, 640), (520, 385)],
 "gemuese": [(480, 1590), (520, 1330), (490, 1090), (540, 800), (515, 400)],
 "kraeuter": [(500, 1340), (490, 1110), (345, 862), (668, 862), (505, 440)],
 "korn": [(640, 1580), (333, 990), (630, 520), (537, 320)],
 "lavendel": [(589, 1434), (430, 1050), (540, 717), (525, 335)],
 "terrassen": [(640, 1690), (330, 895), (465, 500), (526, 300)],
 "rosen": [(345, 1540), (540, 1180), (430, 900), (450, 700)],
 "hecken": [(397, 1540), (590, 1110), (450, 740), (525, 365)],
 "teich": [(269, 1446), (345, 1216), (690, 842), (515, 225)],
 "stein": [(422, 1590), (580, 1290), (425, 950), (578, 640), (535, 335)],
 "kreuzgang": [(490, 1340), (716, 985), (510, 690), (525, 370)],
 "wein": [(415, 1560), (612, 1250), (424, 900), (590, 560), (522, 345)],
 "abend": [(408, 1475), (590, 1025), (445, 685), (512, 325)]}
STEIN = {1: (1, (92, 50, 500, 290)), 2: (1, (500, 165, 910, 410)), 3: (1, (70, 320, 510, 585)), 4: (2, (8, 160, 540, 460)), 5: (2, (500, 325, 1012, 640)), 6: (1, (80, 640, 600, 970))}

def steine():
    os.makedirs("garten/bau/teile/steine", exist_ok=True)
    for n, (bogen, (x0, y0, x1, y1)) in STEIN.items():
        b = cv2.imread(f"garten/bau/blatt/stationen/steine-{bogen}.webp"); q = b[y0:y1, x0:x1]; l = lab(q); rosa = l[..., 1] - .35 * np.abs(l[..., 2])
        d = (rosa < 9).astype(np.uint8); m = np.where(d > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8); m[cv2.erode(d, np.ones((13, 13), np.uint8)) > 0] = cv2.GC_FGD; m[cv2.dilate(d, np.ones((9, 9), np.uint8)) == 0] = cv2.GC_BGD; cv2.setRNGSeed(1)
        cv2.grabCut(q, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); d = np.isin(m, (1, 3)).astype(np.uint8); z, k, st, mi = cv2.connectedComponentsWithStats(d); d = (k == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
        c, _ = cv2.findContours(d, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); d = cv2.drawContours(np.zeros_like(d), c, -1, 1, -1); d = cv2.morphologyEx(d, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8)); d = cv2.erode(d, np.ones((5, 5), np.uint8))
        ys, xs = np.where(d > 0); rand = 46; h, w = np.ptp(ys) + 1, np.ptp(xs) + 1; t = np.zeros((h + 2 * rand, w + 2 * rand, 3), np.float32); a = np.zeros(t.shape[:2], np.float32); f = np.s_[rand:rand + h, rand:rand + w]; u = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        t[f] = q[u]; a[f] = d[u]; w_ = np.array((.90, .985, 1.03)); t = np.clip(t * w_, 0, 255)                                                              # etwas wärmer, passend zum Sandweg
        sch = cv2.GaussianBlur(np.roll(a, (13, 15), (0, 1)), (0, 0), 9) * .52; a = cv2.GaussianBlur(a, (0, 0), 1.3); ga = a + sch * (1 - a); farbe = (t * a[..., None] + np.array((30, 44, 62)) * (sch * (1 - a))[..., None]) / np.maximum(ga, 1e-3)[..., None]
        k = 200 / w; aus = cv2.resize(np.dstack([farbe * ga[..., None], ga * 255]), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); g = np.maximum(aus[..., 3:] / 255, 1e-3); aus[..., :3] /= g                       # Stein genau 200 Punkte breit, dazu der Rand für den Schatten
        cv2.imwrite(f"garten/bau/teile/steine/{n}.webp", np.clip(aus, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); print(n, aus.shape, "Stein", 200, round(h * k), "Rand", round(rand * k))

def auflegen(i, x, y, n):
    t = cv2.imread(f"garten/bau/teile/steine/{n}.webp", -1).astype(np.float32); s = BREIT / 200; t = cv2.resize(t, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); h, w = t.shape[:2]; k = np.s_[y - h // 2:y - h // 2 + h, x - w // 2:x - w // 2 + w]; a = t[..., 3:] / 255; i[k] = i[k] * (1 - a) + t[..., :3] * a

def plaetze(ziel):
    import zustand as Z
    sp = []
    for n in range(1, 15):
        for f in (lambda e: False, lambda e: True):
            i = Z.bauen(ORDNER[n], f).copy()
            for k, (x, y) in enumerate(PLATZ[ORDNER[n]]): auflegen(i, x, y, k % 6 + 1); cv2.putText(i, str(k + 1), (x - 14, y + 14), 0, 1.4, (30, 60, 30), 4)
            sp.append(cv2.resize(i, (276, 500), interpolation=cv2.INTER_AREA))
    for t in range(2): cv2.imwrite(ziel.replace(".jpg", f"{t}.jpg"), np.vstack([np.hstack(sp[t * 14:t * 14 + 7]), np.hstack(sp[t * 14 + 7:t * 14 + 14])]), [1, 90])

if __name__ == "__main__":
    if sys.argv[1] == "steine": steine()
    else: plaetze(sys.argv[2])
