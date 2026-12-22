# Zustände des Steingartens (22.12.2026, Vorschlag von Claude): python garten/bau/stein_zustand.py vorlagen|ebenen, Ablauf in ablauf.py
import sys
from ablauf import *
from stein_grund import fels, GRAU
from grosse_stuecke import muehle
NAME = "stein"
ZONEN = {"vier": [(-5, 610), (20, 540), (60, 516), (120, 540), (230, 584), (330, 624), (420, 650), (440, 700), (476, 720), (470, 800), (430, 850), (330, 860), (200, 872), (60, 862), (-5, 830)],
         "drei": [(478, 880), (520, 810), (640, 776), (720, 760), (830, 806), (950, 824), (1000, 900), (1014, 990), (960, 1030), (880, 1066), (780, 1072), (640, 1056), (560, 1040), (500, 960)],
         "zwei": [(-5, 1180), (60, 1136), (180, 1118), (340, 1122), (430, 1150), (462, 1240), (500, 1270), (500, 1380), (440, 1410), (300, 1410), (180, 1404), (40, 1370), (-5, 1360)],
         "eins": [(464, 1600), (500, 1520), (560, 1440), (650, 1436), (740, 1440), (840, 1476), (930, 1500), (976, 1580), (990, 1680), (930, 1700), (830, 1734), (700, 1740), (580, 1716), (490, 1690)],
         "wasser": [(236, 100), (362, 100), (372, 330), (440, 350), (462, 400), (440, 450), (300, 468), (170, 450), (142, 405), (160, 356), (224, 330)]}
FELSEN = {"vier": [(-5, 500), (100, 478), (230, 472), (330, 530), (395, 570), (402, 680), (392, 800), (350, 860), (230, 892), (90, 880), (-5, 850)],
          "drei": [(550, 800), (620, 720), (760, 668), (850, 690), (930, 770), (948, 860), (945, 926), (960, 1000), (940, 1060), (880, 1092), (760, 1075), (640, 1040), (570, 960)],
          "zwei": [(-5, 1070), (150, 1040), (240, 1022), (360, 1040), (424, 1080), (440, 1190), (450, 1300), (430, 1390), (330, 1440), (200, 1445), (90, 1420), (-5, 1380)],
          "eins": [(565, 1400), (650, 1325), (790, 1318), (850, 1350), (920, 1390), (930, 1480), (925, 1600), (890, 1700), (850, 1790), (700, 1790), (560, 1740), (522, 1660), (530, 1600), (590, 1510)]}
BODEN = {"vier": (196, 762, 182, 70), "drei": (758, 976, 176, 66), "zwei": (226, 1308, 190, 72), "eins": (728, 1650, 172, 66)}
AUS = {"vier": (0, 440, 500), "drei": (470, 640, 554), "zwei": (0, 1000, 530), "eins": (464, 1290, 560), "wasser": (60, 70, 440)}
KLEIN = {"klein1": ("murmeltier", 668, 1356, 74, 0), "klein2": ("steintuermchen", 170, 1548, 64, 0), "klein3": ("murmeltier", 300, 1604, 76, 1), "klein4": ("steintuermchen", 900, 1114, 54, 1), "klein5": ("murmeltier", 262, 988, 72, 0), "klein6": ("steintuermchen", 452, 562, 62, 0)}
GROSS = ("muehle", lambda i, m: muehle(i, m, 805, 646, 215), (640, 306, 384), [(720, 636), (900, 620), (930, 668), (760, 680)])
KALK, KIES, WASSER = (1336, 1440, 640, 800), (1495, 1570, 30, 300), (1190, 1400, 945, 1016)

def bild(): return cv2.imread(f"garten/bau/blatt/{NAME}/voll-roh.webp")

def felsflaeche(i, m, seed):
    """Kalkfels in ruhigen, schrägen Pinselfeldern, oben heller als unten."""
    r = np.random.default_rng(seed); f = np.array((168, 178, 182), float); i = weich(i, m, np.full_like(i, f), 4); n = i.copy(); ys, xs = np.where(m > 0); o = ys.min(); h = np.ptp(ys) + 1; s = r.uniform(-24, 4)
    for q in r.integers(0, len(ys), len(ys) // 330): g = r.uniform(12, 40); blatt(n, xs[q], ys[q], g, g * r.uniform(.3, .6), s + r.normal() * 12, f * (1.1 - .3 * (ys[q] - o) / h) * r.uniform(.88, 1.1) * r.choice([(1, 1, 1), (.9, .98, 1.04), (1.02, 1, .97)]))
    return weich(i, m, n, 4)

def leer_malen(i):
    v = i.copy(); w = weg_maske(v, lambda L, a, b: (b > 22) & (L > 48) & (a < 22)); sand = np.median(v[w > 0], 0); bach = np.zeros((H, B), np.uint8); bach[:, 942:] = 1
    for n in FELSEN:
        z = zone(ZONEN[n]); x, y, a, b = BODEN[n]; r = np.random.default_rng(x); i = fuellen(i, v, z, KIES, 4); i = weich(i, z & w, np.full_like(i, sand), 3)
        if n in ("drei", "eins"): i = fuellen(i, v, z & bach, WASSER, 4)
        f = zone(FELSEN[n]); i = schatten(i, z & np.roll(f, (12, 16), (0, 1)) & (1 - f), .7, 5); i = felsflaeche(i, z & f, x); u = z & f & zone([(0, y - b * .1), (B, y - b * .1), (B, H), (0, H)]); i = schatten(i, u, .9, 14)
        i = schatten(i, rund(x, y - 6, a + 10, b + 8, x, .07), .62, 5); i = erde(i, rund(x, y, a, b, x, .07), x, keime=1900)      # Erdmulde im Fels, darin und am Rand Brocken
        for q, (s, t, g) in enumerate(((-.72, -.62, 50), (.04, -.86, 58), (.7, -.6, 46), (-.3, .1, 27), (.42, .24, 31), (-.8, .5, 26), (.9, .4, 28))): i = fels(i, x + s * a, y + t * b, g, g * .62, 60 + q + x, np.array(GRAU[q % 5]) * 1.02, q % 2 == 0)
    i = i.copy(); f = np.array((150, 164, 170), float); hinten = zone([(226, 96), (372, 96), (380, 372), (220, 372)]); i = weich(i, hinten, np.full_like(i, f * .62), 3); r = np.random.default_rng(2)     # Felsstufen, über die das Wasser später fällt
    for y, b, h in ((112, 56, 62), (172, 64, 62), (232, 60, 62), (292, 72, 70)):
        p = np.array([(298 - b, y + r.normal() * 5), (298 + b, y + r.normal() * 5), (298 + b + 6, y + 26), (298 + b + 2, y + h), (298 - b - 2, y + h), (298 - b - 6, y + 26)]) + r.normal(0, 3, (6, 2)); cv2.fillPoly(i, [np.int32(p)], (f * .7).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(p[[0, 1, 2, 5]])], np.clip(f * 1.12, 0, 255).tolist(), cv2.LINE_AA)
        for _ in range(7): blatt(i, 298 + r.uniform(-.9, .9) * b, y + r.uniform(30, h - 6), r.uniform(8, 20), r.uniform(4, 8), r.normal() * 12, f * r.uniform(.6, .88))
    m = rund(300, 408, 142, 46, 4, .02); i = fuellen(i, v, m, KIES, 3); i = schatten(i, m & (1 - rund(306, 416, 134, 40, 4, .02)), .6, 4)
    for q, (x, y, g) in enumerate(((236, 404, 26), (300, 392, 34), (368, 408, 24), (322, 430, 20), (262, 432, 18))): i = fels(i, x, y + 6, g, g * .56, 90 + q, np.array(GRAU[q % 5]), False)
    return i

def nur_wasser(a, v):
    """An der Oberkante des Wasserfalls keine Kiefern mitnehmen, dahinter liegt der Kreuzgang."""
    g = lab(v); m = (g[..., 0] > 56).astype(np.uint8); m[134:] = 1; m[:, :246] = m[:, :246] * (np.arange(H)[:, None] >= 134); m[:, 352:] = m[:, 352:] * (np.arange(H)[:, None] >= 134); return np.minimum(a, cv2.GaussianBlur(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), .9))

T = Bereich(NAME, bild, leer_malen, ZONEN, AUS, KLEIN, GROSS, heller(.26, .3, .02, 1.16), (62, 54, 56), lage={"wasser": nur_wasser})
if __name__ == "__main__": getattr(T, sys.argv[1])()
