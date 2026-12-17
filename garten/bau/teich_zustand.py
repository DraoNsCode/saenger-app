# Zustände des Seerosenteichs aus dem fertigen Bild (17.12.2026, Vorschlag von Claude)
#   python garten/bau/teich_zustand.py vorlagen            -> vorgabe/teich-z-leer.webp, teich-z-dinge.webp (grob, zum Übermalen)
#   python garten/bau/teich_zustand.py ebenen <leer> <dinge>  -> geruest-Bilder in teile/teich/
# Das fertige Bild bleibt unangetastet. Aus den Übermalungen wird nur die jeweilige Stelle übernommen, mit weichem Rand.
import json, os, sys
from grundlage import *
VOLL = "garten/bau/blatt/teich/voll.webp"
B, H = 1024, 1856
ZONEN = {"eins": [(590, 1130), (690, 1085), (1024, 1060), (1024, 1580), (880, 1640), (700, 1640), (580, 1500), (590, 1300)],
         "zwei": [(0, 835), (110, 830), (330, 855), (405, 950), (400, 1060), (290, 1130), (90, 1150), (0, 1110)],
         "drei": [(705, 440), (850, 415), (1024, 420), (1024, 650), (860, 655), (720, 610)]}
# junge Blätter, mit denen der Teich am Anfang schwimmt: x, y, halbe Breite, Richtung des Einschnitts
BLAETTER = [(660, 1445, 40, 20), (815, 1290, 30, 140), (905, 1480, 36, 250), (160, 960, 32, 30), (255, 1030, 24, 200), (90, 1065, 22, 100), (815, 535, 28, 60), (925, 590, 22, 190)]
#        Bild        x    Fuß  Breite spiegeln Mindestzahl freiwilliger Übungen
DINGE = [([("ente", 790, 1050, 130, 0)], 1), ([("frosch", 596, 1540, 150, 0)], 2), ([("ente", 34, 1300, 128, 1)], 3), ([("frosch", 298, 985, 108, 1)], 4),
         ([("ente", 12, 1352, 58, 1), ("ente", 84, 1368, 54, 1)], 5), ([("frosch", 792, 1148, 98, 0)], 6), ([("ente", 430, 1440, 118, 0)], 7)]
BOOT = ("boot", 60, 735, 285)

def legen(i, datei, x, fuss, breite, spiegeln=0):
    t = cv2.imread(datei, cv2.IMREAD_UNCHANGED); t = t[:, ::-1] if spiegeln else t
    h = round(t.shape[0] * breite / t.shape[1]); t = cv2.resize(t, (breite, h), interpolation=cv2.INTER_AREA).astype(np.float32)
    y = fuss - h; x0, x1 = max(0, x), min(B, x + breite); t = t[:, x0 - x:x1 - x]; a = t[..., 3:] / 255
    z = cv2.GaussianBlur(np.roll(t[..., 3], (6, 5), (0, 1)), (0, 0), 5)[..., None] / 255 * .4                    # weicher Schatten im Wasser
    i[y:fuss, x0:x1] = i[y:fuss, x0:x1] * (1 - z) + np.array([58, 44, 26]) * z
    t[..., :3] = t[..., :3] * .84 + cv2.GaussianBlur(i, (0, 0), 40)[y:fuss, x0:x1] * .16      # etwas Licht der Umgebung
    i[y:fuss, x0:x1] = i[y:fuss, x0:x1] * (1 - a) + t[..., :3] * a
    m = np.zeros((H, B), np.float32); m[y:fuss, x0:x1] = a[..., 0]
    return m

def vorlagen():
    voll = cv2.imread(VOLL); i = voll.copy()
    for k, f in ZONEN.items(): i = wasser(i, vieleck(i.shape, f), 10)
    for x, y, q, w in BLAETTER:
        cv2.ellipse(i, (x + 5, y + 7), (q, int(q * .62)), 0, 0, 360, (74, 60, 44), -1, cv2.LINE_AA)
        cv2.ellipse(i, (x, y), (q, int(q * .62)), 0, w + 18, w + 342, (84, 150, 136), -1, cv2.LINE_AA)
        cv2.ellipse(i, (x - q // 5, y - q // 6), (int(q * .55), int(q * .3)), 0, 0, 360, (112, 176, 160), -1, cv2.LINE_AA)
    cv2.imwrite("garten/bau/vorgabe/teich-z-leer.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
    i = voll.copy(); masken = []
    for stuecke, ab in DINGE: masken.append(np.maximum.reduce([legen(i, f"garten/bau/teile/stile/g-{n}.webp", x, f, b, s) for n, x, f, b, s in stuecke]))
    masken.append(legen(i, "garten/bau/teile/stile/g-boot.webp", *BOOT[1:]))
    r = np.random.default_rng(3); m = np.zeros((H, B), np.float32)                        # Blumenkästen außen an beiden Geländern
    for x0, y0, x1, y1 in [(432, 285, 444, 520), (606, 285, 634, 520)]:
        for k in range(150):
            t = r.uniform(); s = -1 if x0 < 500 else 1; x = x0 + (x1 - x0) * t + s * r.uniform(0, 30); y = y0 + (y1 - y0) * t + r.normal() * 8
            farbe = (60, 118, 70) if k < 95 else ((62, 62, 214) if r.random() < .7 else (140, 130, 238)); q = r.uniform(6, 11) if k < 95 else r.uniform(5, 8)
            farbe = [int(np.clip(v + r.normal() * 14, 0, 255)) for v in farbe]
            cv2.ellipse(i, (int(x), int(y)), (int(q), int(q * .8)), r.uniform(0, 180), 0, 360, farbe, -1, cv2.LINE_AA); cv2.circle(m, (int(x), int(y)), int(q) + 4, 1, -1)
    masken.append(m)
    cv2.imwrite("garten/bau/vorgabe/teich-z-dinge.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
    np.savez_compressed("garten/bau/vorgabe/teich-z-masken.npz", *[(m > .3) for m in masken])

if __name__ == "__main__" and sys.argv[1] == "vorlagen": vorlagen()
