# Leere Zustände und Ebenen der letzten fünf Bereiche (22.12.2026, Vorschlag von Claude)
#   python garten/bau/gruppe3_zustand.py <bereich> vorlagen   -> vorgabe/<bereich>-z-<k>.webp, Ausschnitte zum Übermalen (img2img, etwa 0,5)
#   python garten/bau/gruppe3_zustand.py <bereich> ebenen     -> teile/<bereich>/ aus den Übermalungen in blatt/<bereich>/z-<k>.webp
# Danach details.py ebenen, imbild.py, verbinden.py und lauf.py. Der leere Boden kommt aus der Zeichnung der Unterlage, was im Gemälde schon zu sehen ist (Mauern, Kübel, Einfassungen), bleibt gemalt.
# „zw“ ist ein Zwischenstand: Blumen schon voll, das Stück für „Alles gemischt“ noch nicht. Ohne ihn fehlten hinter der Holunderkrone und den Garben Blumen und Ähren.
import sys
from gruppe3_grund import *
from ablauf import zone, stempel, fuellen, erde, heller, QUAL
import zustand as Z
bild = lambda n: cv2.imread(f"garten/bau/blatt/{n}/voll-roh.webp")
unterlage = lambda n: cv2.imread(f"garten/bau/vorgabe/{n}-grund-leer.webp")
R = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
oval = lambda x, y, a, b: [(x + a * np.cos(w), y + b * np.sin(w)) for w in np.arange(0, 6.28, .2)]

def anpassen(u, i, wo):
    """Helligkeit und Farbe der Unterlage an das Gemälde angleichen, gemessen auf gleichartigen Stellen (y0, y1, x0, x1)."""
    a, z = lab(u), lab(i); y0, y1, x0, x1 = wo; o = np.s_[y0:y1, x0:x1]; a += np.median(z[o], (0, 1)) - np.median(a[o], (0, 1)); return np.clip(bgr(a), 0, 255).astype(np.uint8)

def sand(i, m, von=None):
    f = np.array(von if von is not None else (100, 152, 198), float); r = np.random.default_rng(int(m.sum()) % 99); i = weich(i, m, np.full_like(i, f), 5); ys, xs = np.where(m > 0)
    for n in r.integers(0, len(ys), max(1, len(ys) // 700)): g = r.uniform(10, 30); blatt(i, xs[n], ys[n], g, g * .24, r.normal(80, 24), f * r.uniform(.95, 1.05))
    return i

def kahler_baum(i, x, fuss, gabel, krone, seed, dick=36, f=(48, 62, 88), hell=1.5):
    """Astgerüst in der Form der späteren Krone: krone = Mitte x, y, halbe Breite, halbe Höhe."""
    r = np.random.default_rng(seed); f = np.array(f, float); cx, cy, a, b = krone
    def ast(p, q, d0, d1, bogen):
        p, q = np.array(p, float), np.array(q, float); n = np.array([-(q - p)[1], (q - p)[0]]) * bogen; t = np.linspace(0, 1, 18)[:, None]; l = p * (1 - t) ** 2 + 2 * t * (1 - t) * ((p + q) / 2 + n) + q * t ** 2
        for k in range(17): d = max(2, int(d0 + (d1 - d0) * k / 17)); cv2.line(i, tuple(np.int32(l[k])), tuple(np.int32(l[k + 1])), f.tolist(), d, cv2.LINE_AA)
        for k in range(17):
            d = d0 + (d1 - d0) * k / 17
            if d > 4: v = [d * .22, d * .1]; cv2.line(i, tuple(np.int32(l[k] - v)), tuple(np.int32(l[k + 1] - v)), np.clip(f * hell, 0, 255).tolist(), max(1, int(d * .3)), cv2.LINE_AA)
        return l
    for s in (-1, 1): ast((x + s * dick * .3, fuss - 8), (x + s * dick * 1.1, fuss + 5), dick * .5, 6, 0)
    ast((x, fuss), (x + r.normal() * 6, gabel), dick * 1.12, dick * .74, .02); w = np.linspace(-172, -8, 7) + r.normal(0, 5, 7)
    for n, g in enumerate(w):
        z = (cx + a * .82 * np.cos(np.radians(g)), cy + b * .84 * np.sin(np.radians(g)) + b * .1); l = ast((x, gabel + 6 + 4 * (n % 2)), z, dick * r.uniform(.42, .56), 4, r.uniform(-.16, .16))
        for t in (6, 9, 12, 15):
            p = l[t]; g2 = g + r.choice((-1, 1)) * r.uniform(24, 58); q = p + np.array([np.cos(np.radians(g2)), np.sin(np.radians(g2))]) * r.uniform(.26, .42) * a * (1.2 - t / 24); k = ast(p, q, 7 - t * .22, 2, r.uniform(-.12, .12)); ast(k[9], k[9] + (q - p) * .4 + r.normal(0, 10, 2), 3, 2, .1)
    return i

# ---------- Obstwiese ----------
def obst_leer(v):
    i = v.copy(); u = anpassen(unterlage("obst"), v, (1080, 1180, 560, 1000)); gras = fuellen(v.copy(), v, np.ones((H, B), np.uint8), (420, 560, 690, 880), 1); gr = lambda i, p, w=6: weich(i, zone(p), gras, w)
    i = gr(i, [(-5, 430), (90, 410), (100, 330), (240, 318), (440, 330), (450, 440), (470, 480), (440, 560), (330, 618), (180, 616), (60, 630), (-5, 580)]); i = gr(i, [(400, 606), (508, 600), (520, 790), (380, 800), (396, 700)]); i = sand(i, zone([(504, 610), (604, 610), (604, 770), (486, 780), (474, 760), (512, 680)]))     # Pfirsich
    i = gr(i, [(585, 590), (1029, 580), (1029, 880), (960, 890), (870, 888), (690, 892), (585, 850)]); i = gr(i, [(5, 930), (360, 925), (430, 1080), (380, 1200), (300, 1196), (90, 1200), (5, 1180)]); i = gr(i, [(385, 1200), (430, 1250), (436, 1400), (360, 1420), (380, 1330)]); i = sand(i, zone([(392, 1190), (560, 1200), (560, 1380), (446, 1400), (432, 1300)]))     # Birne, Apfel
    i = gr(i, [(545, 1190), (1029, 1190), (1029, 1480), (880, 1492), (700, 1488), (545, 1480)])                          # Kirsche
    for p in ([(560, 574), (676, 574), (668, 640), (640, 710), (606, 790), (590, 866), (560, 866)], [(364, 950), (446, 950), (446, 1206), (388, 1206), (362, 1100)], [(536, 1184), (590, 1184), (604, 1290), (594, 1400), (580, 1494), (536, 1494)]): i = sand(i, zone(p))
    for x, f, g, k, s in ((226, 744, 596, (222, 470, 204, 140), 3), (806, 1002, 862, (800, 742, 206, 142), 5), (208, 1308, 1178, (214, 1070, 198, 132), 4), (802, 1600, 1462, (790, 1350, 214, 150), 8)): i = erde(i, zone(oval(x, f - 26, 74, 46)), s, keime=9000); i = kahler_baum(i, x, f, g, k, s)
    # Gatter: Kranz weg, Flügel geschlossen
    i = weich(i, zone(R(340, 26, 436, 66)), np.roll(v, 130, 1), 3); i = weich(i, zone(R(596, 26, 700, 66)), np.roll(v, -112, 1), 3); i = sand(i, zone([(424, 90), (606, 90), (606, 330), (420, 346), (466, 200), (440, 150)]), np.median(v[180:260, 480:580].reshape(-1, 3), 0)); i = weich(i, zone([(404, 92), (432, 92), (412, 150)]) | zone([(626, 92), (690, 90), (690, 130), (628, 150)]), u, 3)
    for x in (406, 620): pf = np.array(HOLZ) * .74; cv2.rectangle(i, (x - 11, 66), (x + 11, 326), (pf * .72).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (x - 11, 66), (x + 3, 324), pf.tolist(), -1, cv2.LINE_AA)
    balken(i, (344, 74), (682, 72), 26, (62, 84, 114)); i = schatten(i, zone([(416, 318), (612, 318), (640, 344), (440, 350)]), .66, 5)
    for y in (206, 286): balken(i, (418, y), (608, y - 2), 16, (62, 84, 112))
    for k, x in enumerate(np.linspace(432, 594, 8)): pf = np.array((66, 90, 118)) * (.92 + .12 * (k % 2)); o = 178 + 6 * (k % 3); cv2.rectangle(i, (int(x - 9), o), (int(x + 9), 326), (pf * .7).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(x - 9), o), (int(x + 4), 324), pf.tolist(), -1, cv2.LINE_AA)
    balken(i, (424, 300), (602, 200), 12, (62, 84, 112)); return i

# ---------- Klosterhof ----------
def rand_kuebel(i, x, y, a, b, seed):
    """Oberer Rand eines Steinkübels mit nackter Erde."""
    f = np.array((150, 176, 192), float); blatt(i, x, y + 14, a, b, 0, f * .7); blatt(i, x, y + 7, a * 1.01, b, 0, f * .86); blatt(i, x, y, a * 1.02, b, 0, f * 1.08); blatt(i, x + 3, y + 3, a * .86, b * .8, 0, f * .62); return erde(i, zone(oval(x + 2, y + 6, a * .83, b * .74)), seed, keime=2600)

def hof_leer(v):
    i = v.copy(); z1 = (412, 622, 655, 1010); z2 = (1450, 1640, 20, 360)
    def ziegel(i, p, vorbild, w=5): return fuellen(i, v, zone(p), vorbild, w)
    i = ziegel(i, [(-5, 470), (60, 420), (380, 410), (440, 500), (452, 700), (420, 720), (345, 760), (345, 690), (85, 690), (85, 760), (-5, 760)], z1); i = sand(i, zone([(440, 500), (500, 520), (548, 700), (520, 880), (430, 880), (462, 740), (452, 620)]))             # Hortensie
    i = ziegel(i, [(580, 760), (640, 640), (780, 620), (930, 630), (1029, 720), (1029, 1000), (970, 1000), (960, 900), (650, 900), (640, 930), (590, 900)], z1); i = sand(i, zone([(560, 730), (640, 700), (630, 800), (596, 900), (560, 900)]) & zone(R(500, 700, 604, 900)))                                                                    # Oleander
    i = ziegel(i, [(30, 860), (400, 860), (400, 1150), (370, 1180), (300, 1160), (80, 1170), (30, 1130)], z1); i = sand(i, zone([(396, 1010), (440, 1020), (440, 1080), (384, 1080)])); i = sand(i, zone([(384, 1150), (560, 1150), (565, 1460), (425, 1470), (398, 1350), (376, 1230)]))                                                       # Zitrone
    i = ziegel(i, [(600, 1330), (720, 1250), (920, 1250), (1029, 1340), (1029, 1590), (930, 1580), (920, 1500), (640, 1500), (630, 1600), (610, 1500), (640, 1420)], z2); i = sand(i, zone([(500, 1400), (600, 1330), (642, 1400), (612, 1500), (622, 1570), (500, 1560)]))                                                                       # Geranien
    i = schatten(i, zone(oval(366, 786, 78, 44)), .72, 12); i = schatten(i, zone(oval(390, 1356, 82, 52)), .72, 12)
    for q in ((212, 688, 130, 62, 3), (806, 916, 163, 78, 4), (226, 1234, 141, 70, 5), (780, 1510, 152, 72, 6)): i = rand_kuebel(i, *q)
    # Bogen: Mauer und Ziegelkrone von daneben, darauf der nackte Steinbogen
    m = zone(R(316, 84, 404, 350)); i = weich(i, m, np.roll(v, 122, 1), 3); m = zone(R(636, 84, 742, 350)); i = weich(i, m, np.roll(v, -110, 1), 3); i = weich(i, zone(R(316, -5, 442, 86)), np.roll(v, 128, 1), 4); i = weich(i, zone(R(594, -5, 740, 86)), np.roll(v, -146, 1), 4); i = sand(i, zone(R(436, -5, 600, 40)), np.median(v[110:240, 450:580].reshape(-1, 3), 0)); i = sand(i, zone(R(430, 60, 604, 240)), np.median(v[110:240, 450:580].reshape(-1, 3), 0))
    r = np.random.default_rng(5); f = np.array((140, 164, 178), float); cx, y0, a = 517, 160, 90
    for x in (cx - a - 20, cx + a + 20):
        for k in range(5): o = 342 - 37 * (k + 1); g = f * r.uniform(.86, 1.08); cv2.rectangle(i, (int(x - 21), o), (int(x + 21), o + 35), (g * .7).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(x - 21), o), (int(x + 12), o + 31), np.clip(g, 0, 255).tolist(), -1, cv2.LINE_AA)
    for k in range(9):
        w0, w1 = np.pi + k * np.pi / 9 + .02, np.pi + (k + 1) * np.pi / 9 - .02; g = f * r.uniform(.88, 1.12); p = np.array([(cx + q * np.cos(w), y0 + q * .98 * np.sin(w)) for q, w in ((a - 2, w0), (a + 44, w0), (a + 44, w1), (a - 2, w1))]); cv2.fillPoly(i, [np.int32(p + [0, 5])], (g * .66).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(p)], np.clip(g, 0, 255).tolist(), cv2.LINE_AA)
    return i

# ---------- Gemüsegarten ----------
GEM = {"vier": [(-5, 566), (440, 566), (462, 620), (500, 690), (500, 910), (424, 910), (424, 852), (-5, 844)], "zwei": [(-5, 980), (420, 980), (480, 1090), (480, 1200), (566, 1210), (566, 1450), (440, 1460), (410, 1428), (-5, 1424)],
       "drei": [(540, 1100), (580, 930), (700, 890), (980, 896), (1029, 960), (1029, 1200), (996, 1206), (850, 1204), (836, 1262), (720, 1262), (712, 1206), (604, 1206), (590, 1140)], "eins": [(560, 1410), (985, 1410), (985, 1674), (580, 1672), (560, 1560)]}
def gemuese_leer(v):
    i = v.copy(); u = anpassen(unterlage("gemuese"), v, (1310, 1400, 700, 980)); s = np.median(v[430:560, 440:560].reshape(-1, 3), 0)
    for k, p in GEM.items(): i = weich(i, zone(p), u, 4)
    i = sand(i, zone([(462, 640), (506, 660), (506, 930), (452, 930), (470, 800)]), s); i = sand(i, zone([(452, 1200), (570, 1200), (570, 1470), (452, 1470)]), s)
    i = weich(i, zone(R(712, 1200, 846, 1262)), np.roll(v, -112, 1), 2)                                  # Brett unter dem Zucchiniblatt
    m = zone([(346, 60), (404, 60), (404, 340), (346, 340)]); i = weich(i, m, np.roll(v, 92, 1), 3); m = zone([(632, 60), (700, 60), (700, 340), (632, 340)]); i = weich(i, m, np.roll(v, -92, 1), 3)
    m = zone([(346, -5), (436, -5), (436, 100), (346, 100)]); i = weich(i, m, np.roll(v, 124, 1), 4); m = zone([(598, -5), (700, -5), (700, 100), (598, 100)]); i = weich(i, m, np.roll(v, -110, 1), 4); i = sand(i, zone([(430, -5), (604, -5), (642, 90), (640, 330), (612, 370), (416, 370), (406, 300), (406, 120)]), np.median(v[120:260, 450:580].reshape(-1, 3), 0)); return bohnenbogen(i)

# ---------- Kräutergarten ----------
KR = {"eins": [(84, 900), (180, 862), (320, 866), (424, 990), (450, 1080), (436, 1200), (412, 1250), (350, 1258), (276, 1234), (206, 1192), (124, 1104), (82, 1010)], "zwei": [(585, 960), (680, 920), (700, 790), (760, 760), (900, 762), (950, 830), (950, 960), (910, 1060), (800, 1160), (640, 1210), (600, 1140)],
      "drei": [(78, 800), (130, 660), (250, 560), (330, 530), (400, 560), (400, 700), (340, 800), (300, 880), (150, 886), (84, 860)], "vier": [(596, 560), (640, 520), (720, 526), (850, 610), (910, 700), (905, 770), (840, 800), (700, 800), (640, 740), (600, 640)]}
KRONE = [(338, 700), (352, 640), (384, 590), (440, 552), (520, 536), (590, 556), (640, 604), (662, 660), (660, 740), (640, 790), (590, 806), (540, 822), (470, 816), (400, 790), (352, 750)]
KRONE_KAHL = [(400, 526), (612, 526), (640, 720), (650, 800), (600, 900), (420, 900), (370, 800), (350, 760)]
def kraeuter_zw(v):
    i = v.copy(); s = np.median(v[1250:1400, 470:600].reshape(-1, 3), 0); m = zone(KRONE); i = weich(i, m & zone([(320, 530), (398, 530), (392, 640), (372, 730), (330, 800)]), np.roll(v, (24, 74), (0, 1)), 4); i = weich(i, m & zone([(600, 530), (680, 530), (690, 800), (648, 740), (606, 640)]), np.roll(v, (-20, -66), (0, 1)), 4)
    i = sand(i, zone([(402, 540), (596, 540), (604, 640), (650, 760), (640, 820), (380, 820), (366, 780), (392, 660)]), s); i = einfassung(i, [(402, 560), (400, 620), (388, 680), (366, 740), (340, 790)], 5, 14, GRUENGRAU[:3]); i = einfassung(i, [(600, 560), (604, 620), (626, 690), (662, 750)], 6, 14, GRUENGRAU[:3])
    i = weich(i, zone(oval(513, 800, 96, 40)), np.full_like(i, (52, 70, 98)), 3); i = einfassung(i, [(420, 838), (436, 806), (470, 784), (514, 776), (560, 784), (594, 806), (610, 838)], 7, 15, GRUENGRAU[:3]); i = erde(i, zone(oval(513, 862, 92, 62)), 5, keime=9000); return kahler_baum(i, 512, 888, 776, (508, 690, 112, 118), 6, 24, (52, 78, 104), 1.4)

def kraeuter_leer(v):
    i = kraeuter_zw(v); u = anpassen(unterlage("kraeuter"), v, (1260, 1380, 660, 980))
    for k in ("drei", "vier", "eins", "zwei"): i = weich(i, zone(KR[k]) & (1 - zone([(404, 540), (598, 540), (606, 640), (664, 770), (640, 960), (400, 960), (350, 800), (394, 660)])), u, 3)
    return i

# ---------- Kornfeld ----------
KO = {"eins": [[(-5, 1244), (330, 1240), (420, 1290), (520, 1340), (586, 1430), (590, 1640), (520, 1700), (400, 1716), (-5, 1716)], [(700, 1200), (800, 1150), (1029, 1150), (1029, 1440), (850, 1440), (740, 1400), (694, 1300)]],
      "zwei": [[(424, 900), (520, 780), (640, 710), (800, 690), (1029, 696), (1029, 1200), (900, 1196), (700, 1190), (540, 1140), (440, 1080)], [(-5, 770), (180, 770), (250, 850), (250, 1000), (290, 1130), (280, 1210), (-5, 1210)]],
      "drei": [[(-5, 284), (430, 290), (470, 360), (590, 430), (600, 560), (640, 660), (500, 720), (380, 700), (380, 790), (240, 800), (190, 770), (60, 744), (-5, 750)], [(706, 420), (664, 384), (700, 288), (900, 270), (1029, 270), (1029, 690), (760, 700), (700, 660), (690, 540)]]}
GARBEN = [[(244, 392), (262, 330), (300, 290), (256, 200), (290, 170), (340, 160), (400, 176), (400, 220), (356, 290), (384, 340), (402, 410), (330, 412)], [(670, 370), (706, 290), (680, 236), (720, 206), (752, 176), (790, 176), (806, 206), (850, 244), (838, 292), (880, 350), (884, 384), (790, 392), (700, 394)], oval(524, 132, 70, 62)]
def korn_zw(v):
    i = v.copy(); m = zone(GARBEN); i = weich(i, m & zone(R(0, 0, 470, 296)), np.roll(v, 190, 1), 3); i = weich(i, m & zone(R(620, 0, 1024, 296)), np.roll(v, -186, 1), 3); i = weich(i, m & zone(R(0, 290, 470, 430)), np.roll(v, 190, 1), 5); i = weich(i, m & zone(R(620, 290, 1024, 430)), np.roll(v, (20, -140), (0, 1)), 5); i = weich(i, m & zone(R(640, 290, 740, 430)), np.full_like(i, np.median(v[430:640, 696:720].reshape(-1, 3), 0)), 8)
    return sand(i, zone(R(438, 92, 606, 200)), np.median(v[205:290, 450:590].reshape(-1, 3), 0))

def korn_leer(v):
    i = korn_zw(v); u = anpassen(unterlage("korn"), v, (1500, 1700, 780, 1000)); w = v.copy(); s = np.median(v[880:1080, 270:400].reshape(-1, 3), 0); busch_ = lab(cv2.GaussianBlur(v, (0, 0), 2)); busch_ = ((busch_[..., 1] < -5) & (busch_[..., 0] < 58)).astype(np.uint8); m = {k: zone(p) for k, p in KO.items()}
    for k in ("drei", "zwei", "eins"): i = weich(i, m[k], u, 4)
    rot = lab(cv2.GaussianBlur(v, (0, 0), 1.5)); rest = zone([(376, 690), (470, 690), (640, 720), (640, 800), (370, 800)]) & (rot[..., 1] < 30).astype(np.uint8) & (rot[..., 2] < 46).astype(np.uint8); i = sand(i, zone([(440, 640), (640, 640), (640, 800), (440, 800)]), s); i = weich(i, rest, v, 2)            # die gemalten Stämme bleiben
    for p in ([(530, 420), (604, 430), (640, 660), (540, 690), (560, 560)], [(546, 1420), (596, 1430), (596, 1640), (530, 1690), (556, 1560)], [(236, 860), (262, 1000), (300, 1140), (270, 1100), (244, 990)]): i = sand(i, zone(p), s)
    return i

FERTIG = dict(obst=dict(leer=obst_leer, licht=heller(.24, .3, .012, 1.06), aus={"vier": (0, 290, 610), "drei": (560, 560, 464), "zwei": (0, 900, 560), "eins": (520, 1170, 504), "tor": (330, 20, 360)},
    zonen={"vier": [[(-5, 420), (90, 400), (100, 326), (240, 314), (440, 326), (456, 440), (474, 480), (440, 570), (330, 622), (296, 640), (300, 770), (150, 770), (170, 640), (150, 622), (60, 634), (-5, 590)], [(400, 604), (608, 604), (608, 776), (490, 796), (380, 800), (396, 700)]],
           "drei": [(580, 580), (1029, 574), (1029, 884), (890, 892), (884, 1022), (730, 1022), (734, 892), (580, 860)], "zwei": [[(-5, 924), (360, 918), (434, 1080), (390, 1206), (282, 1206), (284, 1334), (134, 1334), (150, 1206), (-5, 1190)], [(385, 1186), (564, 1196), (564, 1386), (446, 1410), (360, 1424), (384, 1330)]],
           "eins": [(540, 1184), (1029, 1184), (1029, 1486), (890, 1496), (884, 1626), (726, 1626), (730, 1496), (540, 1486)], "tor": [(336, 28), (694, 28), (694, 134), (634, 140), (634, 330), (650, 352), (396, 356), (396, 140), (336, 134)]}),
  hof=dict(leer=hof_leer, licht=heller(.24, .3, .012, 1.06), aus={"vier": (0, 390, 560), "drei": (564, 600, 460), "zwei": (0, 850, 610), "eins": (484, 1230, 540), "tor": (306, 0, 444)},
    zonen={"vier": [[(-5, 466), (60, 412), (380, 404), (446, 490), (500, 510), (552, 700), (524, 886), (426, 886), (440, 780), (356, 780), (90, 770), (70, 760), (-5, 766)]], "drei": [(556, 720), (636, 632), (780, 612), (930, 622), (1029, 710), (1029, 1010), (900, 1012), (710, 1010), (630, 940), (580, 910), (556, 860)],
           "zwei": [(20, 850), (404, 850), (446, 1010), (446, 1086), (400, 1146), (566, 1146), (570, 1466), (424, 1476), (380, 1330), (300, 1318), (140, 1318), (76, 1250), (76, 1174), (20, 1136)], "eins": [(494, 1400), (600, 1320), (720, 1240), (920, 1240), (1029, 1330), (1029, 1600), (900, 1606), (680, 1606), (600, 1580), (494, 1566)],
           "tor": [(310, -5), (746, -5), (746, 356), (610, 356), (606, 250), (430, 250), (426, 356), (270, 356), (310, 290)]}),
  gemuese=dict(leer=gemuese_leer, licht=heller(.3, .3, .024, 1.1), aus={"vier": (0, 520, 520), "zwei": (0, 960, 580), "drei": (520, 860, 504), "eins": (530, 1370, 480), "tor": (330, 0, 390)},
    zonen={**GEM, "tor": [(340, -5), (706, -5), (706, 346), (650, 380), (380, 380), (340, 340)]}),
  kraeuter=dict(leer=kraeuter_leer, zw=kraeuter_zw, licht=heller(.26, .3, .014, 1.14), aus={"drei": (60, 500, 400), "vier": (580, 490, 380), "eins": (60, 840, 420), "zwei": (550, 730, 520), "zw": (310, 510, 400)},
    zonen={**KR, "tor": KRONE}),
  korn=dict(leer=korn_leer, zw=korn_zw, licht=heller(.2, .3, .006, 1.02), aus={"drei": (0, 250, 660), "drei2": (650, 260, 374, 460), "zwei": (400, 670, 624), "zwei2": (0, 740, 480), "eins": (0, 1210, 610), "eins2": (660, 1130, 364), "zw": (200, 0, 704, 448)},
    zonen={**KO, "tor": GARBEN}))
TEIL = {"drei2": ("drei", 1), "zwei2": ("zwei", 1), "eins2": ("eins", 1)}                               # zweites Feld derselben Station

def vorlagen(n):
    d = FERTIG[n]; v = bild(n); l = d["leer"](v.copy()); cv2.imwrite(f"garten/bau/vorgabe/{n}-z-leer.webp", l, QUAL)
    for k, q in d["aus"].items(): Z.ablegen(f"{n}-z-{k}", d["zw"](v.copy()) if k == "zw" else l, *q)

def lies(n, k):
    """Übermalten Ausschnitt laden, einzelne helle Farbspritzer wegnehmen."""
    q = cv2.imread(f"garten/bau/blatt/{n}/z-{k}.webp"); m = cv2.medianBlur(q, 21); d = lab(q)[..., 0].astype(np.float32) - lab(m)[..., 0]; punkt = (d > 20).astype(np.uint8); c, l, st, _ = cv2.connectedComponentsWithStats(punkt)
    weg_ = np.isin(l, [j for j in range(1, c) if st[j, 4] < 260 and max(st[j, 2:4]) < 22 and st[j, 4] > .5 * st[j, 2] * st[j, 3]]).astype(np.uint8); a = cv2.GaussianBlur(cv2.dilate(weg_, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1)[..., None]; return (q * (1 - a) + m * a).astype(np.uint8)

def farbmaske(b): return lambda v: cv2.GaussianBlur(cv2.morphologyEx(b(*np.moveaxis(lab(cv2.GaussianBlur(v, (0, 0), 1)), 2, 0)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1)
# An Überlappungen gehört jede Blüte nur zu ihrer eigenen Ebene: hier wird abgezogen, was zum Nachbarn gehört (Bereich, Ebene) -> (Farbe, wo)
FREMD = {("korn", "eins"): (farbmaske(lambda L, a, b: a > 26), [R(0, 1140, 300, 1262), R(690, 1100, 1024, 1216)]), ("korn", "zwei"): (farbmaske(lambda L, a, b: b < -14), [R(0, 1160, 300, 1260), R(690, 1120, 1024, 1260)]),
         ("kraeuter", "zwei"): (farbmaske(lambda L, a, b: (b > 34) & (a > 6)), [R(600, 700, 960, 860)]), ("kraeuter", "vier"): (farbmaske(lambda L, a, b: b < -9), [R(600, 700, 960, 860)])}

def flick(i, x, y, b, h, dx, dy=0):
    """Kleine Stelle (Mitte x, y) mit dem gleichen Bild um dx, dy daneben überdecken."""
    a = Z.rand(zone(oval(x, y, b, h)), 1, 3)[..., None]; return i * (1 - a) + np.roll(i, (-dy, -dx), (0, 1)) * a

def sauber(n, neu):
    """Was die KI im Ausschnitt dazuerfunden oder stehen gelassen hat, wieder wegnehmen."""
    if n == "obst": neu["tor"] = flick(neu["tor"], 369, 108, 20, 18, -34, 6)                             # gelber Fleck neben dem Gatter
    if n == "korn":
        i = neu["zw"]; a = Z.rand(zone(R(636, 60, 1024, 286)), 1, 3)[..., None]; i = i * (1 - a) + korn_zw(bild(n)) * a; i = flick(i, 826, 214, 34, 26, -84)
        for f in ((556, 83, 34, 15, -84), (584, 152, 26, 14, -70), (588, 270, 18, 16, -60), (692, 337, 20, 20, -24, 34)): i = flick(i, *f)
        neu["zw"] = i; neu["drei2"] = flick(neu["drei2"], 822, 286, 60, 28, 10, 46)
    if n == "gemuese":
        neu["tor"] = flick(neu["tor"], 411, 89, 11, 10, -2, 24)
        i = neu["eins"]; erd = cv2.resize(lies(n, "vier")[272:606, 96:770], (400, 236), interpolation=cv2.INTER_AREA).astype(np.float32); w = i.copy(); w[1440:1676, 584:984] = erd   # Klumpen sahen aus wie Kohl: Erde aus dem Nachbarkasten
        a = Z.rand(zone([(606, 1476), (958, 1452), (972, 1648), (616, 1662)]), 1, 4)[..., None]; neu["eins"] = i * (1 - a) + w * a
    if n == "kraeuter":                                                                                # Rosa der übermalten Blüten so kräftig wie im Bild
        z, v = lab(np.clip(neu["zw"], 0, 255).astype(np.uint8)), lab(bild(n)); rosa = lambda q: (q[..., 1] > 18) & (q[..., 2] < 14); a = cv2.GaussianBlur(rosa(z).astype(np.float32), (0, 0), 1.2)[..., None]; feld = np.zeros((H, B), bool); feld[540:900, 60:440] = True
        s = np.median(v[feld & rosa(v)], 0) - np.median(z[feld & rosa(z)], 0); neu["zw"] = bgr(z + s * a).astype(np.float32)
    return neu

# Über Hecke, Mauer und Zaun liegt der nächste Bereich dahinter: dort dürfen vom Schmuck des Durchgangs nur Blüten, Blätter und Holz mit. Je Bereich: Umriss (am Bild abgelesen), Durchgang, Zeile, ab der wieder die ganze Zone gilt
OBEN = {"obst": ([R(341, 61, 684, 90)] + [oval(x, y, r, r) for x, y, r in ((375, 52, 6), (391, 49, 7), (407, 70, 18), (395, 77, 6), (437, 44, 7), (450, 57, 7), (441, 60, 5), (460, 68, 8), (432, 93, 19), (461, 98, 16), (495, 90, 19), (545, 88, 19), (586, 88, 19), (616, 66, 19), (631, 45, 7), (629, 56, 4), (662, 60, 11), (662, 75, 6), (637, 70, 6))], None, 97),
        "hof": ([[(348, 134), (352, 118), (320, 121), (320, 108), (340, 97), (318, 85), (324, 81), (345, 88), (338, 75), (324, 64), (330, 61), (340, 67), (340, 58), (352, 53), (362, 55), (355, 48), (365, 45), (363, 35), (370, 25), (380, 20), (392, 30), (398, 25), (396, 14), (408, 6), (424, 10), (428, -5), (603, -5), (606, 8), (612, 4), (622, 4), (641, 15), (645, 22), (655, 22), (664, 32), (663, 38), (674, 34), (676, 42), (668, 50), (674, 52), (679, 62), (679, 75), (690, 70), (698, 66), (703, 74), (700, 82), (708, 84), (706, 90), (697, 92), (699, 100), (705, 104), (705, 112), (694, 114), (688, 122), (686, 134)]],
                [(432, 200), (432, 150), (437, 126), (449, 104), (470, 91), (497, 83), (520, 81), (548, 84), (570, 93), (585, 108), (593, 122), (599, 142), (601, 200)], 97),
        "gemuese": ([[(368, 130), (360, 116), (355, 108), (362, 100), (385, 96), (370, 92), (364, 80), (372, 73), (380, 70), (370, 66), (384, 48), (392, 43), (400, 52), (404, 38), (411, 33), (420, 28), (415, 20), (418, 8), (430, 3), (446, 3), (448, 14), (456, 14), (458, 6), (476, 4), (480, -5), (590, -5), (598, 8), (600, 16), (616, 11), (627, 22), (632, 30), (625, 34), (628, 44), (640, 42), (652, 48), (655, 58), (664, 62), (676, 80), (668, 84), (672, 96), (682, 104), (680, 114), (672, 118), (668, 122), (680, 130)]],
                    [(448, 200), (448, 128), (460, 106), (474, 92), (500, 80), (540, 84), (572, 88), (580, 104), (584, 130), (590, 200)], 123)}

def eng(n, v, a):
    from terrassen_zustand import greifen
    p, durch, ab = OBEN[n]; o = greifen(v, zone(p), 5, 7) * cv2.dilate(zone(p).astype(np.uint8), np.ones((5, 5), np.uint8)); o = cv2.GaussianBlur(cv2.erode(o, np.ones((2, 2), np.uint8)).astype(np.float32), (0, 0), .8); y = np.arange(H)[:, None]; w = np.clip((ab + 3 - y) / 6, 0, 1); a = a * (1 - w) + np.minimum(a, o) * w
    if n == "obst":                                                                                      # Wegreste unter dem Balken: dort steht die Hecke des Grundbilds
        q = lab(v[:H]); q = ((q[..., 2] > 24) & (q[..., 1] > 3)).astype(np.uint8); q = cv2.morphologyEx(q, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) * zone([R(343, 92, 394, 128), R(643, 91, 695, 128)]).astype(np.uint8); a = a * (1 - cv2.GaussianBlur(cv2.dilate(q, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 1.5))
    return a if durch is None else a * (1 - cv2.GaussianBlur(zone(durch).astype(np.float32), (0, 0), 2) * np.clip((170 - y) / 40, 0, 1))

# Oben am Bildrand waren Klematis und Bohnen gerade abgeschnitten: ganze Blüten desselben Bilds dorthin setzen, dazwischen Blattbögen statt einer Linie. (Quelle x, y, halbe Breite, halbe Höhe) -> Stellen
BLUETEN = {"hof": ((428, 608), 15, [((449, 37, 18, 17), [(437, 19), (520, 18), (583, 18)]), ((410, 22, 17, 15), [(470, 16), (551, 17)]), ((378, 39, 17, 17), [(497, 19), (606, 19)])]),
           "gemuese": ((468, 604), 12, [((616, 23, 19, 12), [(486, 14), (581, 15)])])}

def oben_fertig(n, v, a):
    (l, r), tief, was = BLUETEN[n]; v = v.copy(); q = v.copy(); z = np.random.default_rng(5); m = np.zeros((60, B), np.uint8); m[tief + 3:] = 1
    for x in range(l - 6, r + 8, 9): cv2.ellipse(m, (x, int(tief + 2 + z.normal() * 2)), (int(z.uniform(8, 12)), int(z.uniform(6, 10))), z.uniform(-50, 50), 0, 360, 1, -1)
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8); a = a.copy(); a[:60, l:r] = np.minimum(a[:60, l:r], m[:, l:r])
    for (x, y, b, h), stellen in was:
        s = q[y - h:y + h + 1, x - b:x + b + 1].astype(np.float32); f = lab(np.clip(s, 0, 255).astype(np.uint8)); f = ((f[..., 1] > 9) & (f[..., 2] < -5) & (f[..., 0] > 42) if n == "hof" else f[..., 1] > 30).astype(np.uint8); f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); k, e, st, _ = cv2.connectedComponentsWithStats(f); f = (e == 1 + st[1:, 4].argmax()).astype(np.uint8); f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        c, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); f = cv2.drawContours(np.zeros_like(f), c, -1, 1, -1); f = cv2.GaussianBlur(f.astype(np.float32), (0, 0), .7)
        for X, Y in stellen:
            w = np.s_[Y - h:Y + h + 1, X - b:X + b + 1]; oben = max(0, h - Y); w = np.s_[Y - h + oben:Y + h + 1, X - b:X + b + 1]; v[w] = v[w] * (1 - f[oben:, :, None]) + s[oben:] * f[oben:, :, None]; a[w] = np.maximum(a[w], f[oben:])
    return v, a

def lueckenweg(g):
    """Kräutergarten: In der Mauerlücke stand ein Busch, oben von der Naht abgeschnitten. Dort läuft jetzt der Weg weiter (gemalter Sand von weiter unten), und sein Ton geht nach oben in den des Kornfelds über."""
    a = cv2.GaussianBlur(zone([(432, -9), (552, -9), (552, 236), (520, 262), (452, 262), (435, 240)]).astype(np.float32), (0, 0), 2)[..., None]; g = g * (1 - a) + np.roll(g, (-340, 27), (0, 1)) * a; w = lab(np.clip(g, 0, 255).astype(np.uint8)); y = np.arange(H)[:, None]
    m = ((w[..., 2] > 15) & (w[..., 1] > 3) & (w[..., 0] > 38)).astype(np.float32); m[:262, :436] = 0; m[:262, 604:] = 0; m[430:] = 0; m = cv2.GaussianBlur(m, (0, 0), 1.5) * np.clip((430 - y) / 330, 0, 1); return bgr((w + np.float32([-5, 2.2, -5.5]) * m[..., None]).astype(np.float32)).astype(np.float32)

def ebenen(n):
    d = FERTIG[n]; v = bild(n); zonen = {k: zone(p) for k, p in d["zonen"].items()}; frei = np.minimum.reduce([1 - cv2.dilate(m, np.ones((45, 45), np.uint8)) for m in zonen.values()]).astype(np.float32); g = v.astype(np.float32); mitte = v.astype(np.float32); neu = {}
    for k, q in d["aus"].items(): x, y, b = q[:3]; neu[k] = Z.ausschnitt(lies(n, k), x, y, b, q[3] if len(q) > 3 else b, v, frei)
    neu = sauber(n, neu); breit = {"tor": (3, 11)} if n == "hof" else {"eins": (3, 5)}                  # Putzwand: breiter Übergang
    if "zw" in neu:                                                                                    # Zwischenstand: volle Beete ohne Krone oder Garben
        tor = zonen["tor"] if n == "korn" else zonen["tor"] | zone(KRONE_KAHL); a = Z.rand(tor, 13, 4)
        if n == "kraeuter": a = a * (1 - farbmaske(lambda L, a, b: (a > 14) & ((b < 12) | (b > 30)))(v))
        mitte = mitte * (1 - a[..., None]) + neu["zw"] * a[..., None]
        innen = Z.rand(tor if n == "kraeuter" else tor & zone(R(0, 0, 1024, 292)), 13, 4)[..., None]; g = g * (1 - innen) + neu["zw"] * innen
    for k in d["aus"]:
        if k == "zw": continue
        name, teil = TEIL.get(k, (k, 0)); p = d["zonen"][name]; viele = not np.isscalar(p[0][0]); m = zone(p[teil] if viele and f"{name}2" in d["aus"] else p); m = Z.rand(m, *breit.get(k, (13, 4)))[..., None]; g = g * (1 - m) + neu[k] * m
    if n == "kraeuter": g = lueckenweg(g)
    e = Z.Ebenen(n, d["licht"]); e.grund(g)
    for k in [q for q in d.get("folge", ("drei", "vier", "zwei", "eins", "tor")) if q in zonen]:
        quelle = v.astype(np.float32) if k == "tor" else mitte; a = Z.rand(zonen[k], 7 if k == "tor" and "zw" in neu else 25, 3 if k == "tor" and "zw" in neu else 4)
        if (n, k) in FREMD: f, wo = FREMD[(n, k)]; a = a * (1 - f(v) * zone(wo))
        if k == "tor" and n in OBEN: a = eng(n, v, a)
        if k == "tor" and n in BLUETEN: quelle, a = oben_fertig(n, quelle, a)
        e.dazu(k, quelle, a, art="pflicht")
    e.fertig()

if __name__ == "__main__": globals()[sys.argv[2]](sys.argv[1])
