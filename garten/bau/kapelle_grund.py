# Grundlage der Kapelle (22.12.2026, Vorschlag von Claude): python garten/bau/kapelle_grund.py -> vorgabe/kapelle-grund.webp
# Von der Seite vor dem Abendhimmel (Daniel, 01.12.2026, Fassung B). Unten dieselbe dunkle Wiese und derselbe Weg wie oben im Abendgarten,
# nach oben wird es heller und wärmer. Der Weg ist unten so breit wie überall und wird bis zur Tür ruhig schmaler.
from werkzeug import *
from abend_grund import WIESE, SAND, BLAUGRUEN, busch, farn_blau
WEG = [(503, 900), (540, 960), (628, 1060), (640, 1160), (560, 1280), (430, 1390), (378, 1510), (420, 1640), (500, 1750), (514, 1880)]
BREIT = [104, 112, 126, 138, 150, 160, 166, 170, 172, 172]
HIMMEL = [(0, (104, 66, 48)), (260, (142, 92, 84)), (430, (168, 122, 142)), (580, (160, 150, 212)), (700, (146, 178, 238)), (800, (128, 206, 252)), (900, (128, 206, 252))]
def T(x, y): return 430 + (x - 450) * 1.32, 905 + (y - 770) * 1.32
def P(*p): return np.int32([T(*q) for q in p])
WAND_V, WAND_S, DACH = (196, 206, 222), (206, 226, 244), (62, 74, 172)
kuppe = lambda x: 838 + ((x - 470) / 512) ** 2 * 84

def himmel(i, seed=2):
    r = np.random.default_rng(seed); y = np.arange(H); f = np.stack([np.interp(y, [h for h, _ in HIMMEL], [c[k] for _, c in HIMMEL]) for k in range(3)], 1); i[:] = np.clip(f[:, None], 0, 255)
    for n in range(70):                                                                                 # breite Pinselzüge und lange Wolkenstreifen
        x, y = r.integers(-60, B), int(r.uniform(20, 800)); c = f[min(H - 1, max(0, y + int(r.normal() * 46)))] * r.uniform(.96, 1.05); blatt(i, x, y, r.uniform(80, 230), r.uniform(5, 18), r.normal() * 3, c)
    for x, y, a, b, c in ((760, 470, 260, 20, (150, 146, 224)), (900, 520, 220, 16, (140, 176, 246)), (90, 600, 230, 18, (140, 170, 246)), (640, 640, 300, 14, (140, 196, 252)), (60, 380, 160, 14, (164, 128, 168)), (900, 330, 170, 12, (160, 120, 150))): [blatt(i, x + r.normal() * a * .4, y + r.normal() * b, a * r.uniform(.4, .8), b * r.uniform(.4, .8), r.normal() * 2, c) for _ in range(5)]
    i = cv2.GaussianBlur(i, (0, 0), 3)
    for x, y, q in ((92, 70, 4), (210, 150, 3), (350, 48, 3), (470, 120, 3), (640, 64, 4), (760, 160, 3), (900, 90, 4), (980, 210, 3), (560, 210, 3), (60, 250, 3)): blatt(i, x, y, q, q, 0, (226, 238, 246)); blatt(i, x, y, q * 2.4, .9, 0, (190, 190, 196)); blatt(i, x, y, .9, q * 2.4, 0, (190, 190, 196))
    for basis, c, k in ((776, (150, 122, 138), 1), (806, (134, 104, 104), 2)):                          # ferne Hügel
        xs = np.arange(0, B + 1, 16); ys = basis + 22 * np.sin(xs / 170 + k * 2) + 10 * np.sin(xs / 61 + k); i = weich(i, vieleck((H, B), np.concatenate([np.stack([xs, ys], 1), [(B, 1000), (0, 1000)]])), np.full_like(i, c), 2)
    return i

def huegel(i, seed=4):
    r = np.random.default_rng(seed); xs = np.arange(0, B + 1, 8); m = vieleck((H, B), np.concatenate([np.stack([xs, kuppe(xs)], 1), [(B, H), (0, H)]])); y = np.arange(H); oben, unten = np.array((78, 134, 132), float), np.array(WIESE, float)
    farbe = lambda v: oben + (unten - oben) * (np.clip((np.asarray(v, float) - 850) / 820, 0, 1) ** .8)[..., None]; i = weich(i, m, np.clip(np.repeat(farbe(y)[:, None], B, 1), 0, 255).astype(np.uint8), 2); ys, xs = np.where(m > 0)
    for n in r.integers(0, len(ys), 1200): blatt(i, xs[n], ys[n], r.uniform(20, 70), r.uniform(6, 20), r.normal() * 9, farbe(ys[n]) * r.uniform(.88, 1.12)) if ys[n] > kuppe(xs[n]) + 16 else None
    w = cv2.GaussianBlur(i, (0, 0), 5); i = weich(i, cv2.erode(m, np.ones((9, 9), np.uint8)), w, 2)
    for n in range(230): x, y = int(r.integers(0, B)), int(r.integers(860, H)); c = farbe(y); halme(i, x, y, int(r.integers(4, 10)), int(np.interp(y, [860, 1500], [10, 26])), 500 + n, [np.clip(c * k, 0, 255).tolist() for k in (.8, 1.18, 1.4)]) if y > kuppe(x) + 14 else None
    return i

def linde(i, x, fuss):
    r = np.random.default_rng(6); s = leer(); cv2.ellipse(s, (int(x + 90), int(fuss + 14)), (190, 26), 0, 0, 360, 1, -1); i = schatten(i, s, .66, 8)
    for d, k, t in ((0, 1, 40), (-70, .6, 30), (74, .6, 28), (-26, .5, 24)): cv2.line(i, (x, int(fuss - 90)) if d else (x, fuss), (int(x + d * 1.3), int(fuss - 300 * (.8 + .3 * k))), (62, 62, 84), int(t), cv2.LINE_AA)
    cv2.line(i, (x - 12, fuss - 4), (x - 10, fuss - 210), (92, 106, 142), 9, cv2.LINE_AA); yy, xx = np.mgrid[:H, :B]; f = np.array([(54, 60, 42), (62, 84, 62), (66, 108, 88), (76, 138, 124), (98, 172, 170), (136, 206, 214)], float)
    ballen = [(x + 10, fuss - 560, 118), (x - 110, fuss - 470, 112), (x + 120, fuss - 470, 116), (x - 30, fuss - 430, 128), (x - 150, fuss - 350, 96), (x + 40, fuss - 340, 130), (x + 170, fuss - 340, 92), (x - 60, fuss - 300, 96), (x - 60, fuss - 610, 80)]
    for u, v, q in ballen: nx, ny = (xx - u) / q, (yy - v) / (q * .82); d = nx ** 2 + ny ** 2 + .07 * np.sin(8 * np.arctan2(ny, nx) + u); i = laub(i, (d < 1).astype(np.uint8), np.clip(nx * -.72 + ny * -.4 + np.sqrt(np.clip(1 - d, 0, 1)) * .56, 0, 1) * .84 + .06, int(u + v), 1 / 60, (8, 17), f)
    return i

def fenster_(i, x, y, b, h, an):
    """Rundbogenfenster in Zeichenmaßen der Kapelle."""
    rahmen = [(x - b - 5, y), (x - b - 5, y - h), *[(x + (b + 5) * np.cos(a), y - h + (b + 5) * np.sin(a)) for a in np.linspace(np.pi, 2 * np.pi, 9)], (x + b + 5, y)]; glas = [(x - b, y - 4), (x - b, y - h), *[(x + b * np.cos(a), y - h + b * np.sin(a)) for a in np.linspace(np.pi, 2 * np.pi, 9)], (x + b, y - 4)]
    cv2.fillPoly(i, [P(*rahmen)], (150, 168, 186), cv2.LINE_AA); cv2.fillPoly(i, [P(*glas)], (96, 206, 255) if an else (96, 74, 66), cv2.LINE_AA)
    if an: cv2.fillPoly(i, [P(*[(x + (u - x) * .6, y - 6 + (v - y) * .66) for u, v in glas])], (170, 236, 255), cv2.LINE_AA)
    cv2.line(i, tuple(P((x, y - 4))[0]), tuple(P((x, y - h - b))[0]), (70, 72, 92), 4, cv2.LINE_AA); cv2.line(i, tuple(P((x - b, y - h * .6))[0]), tuple(P((x + b, y - h * .6))[0]), (70, 72, 92), 4, cv2.LINE_AA)

def tuer(i, an):
    x, y, b, h = 505, 770, 35, 84; bo = lambda b, h: [(x - b, y), (x - b, y - h), *[(x + b * np.cos(a), y - h + b * np.sin(a)) for a in np.linspace(np.pi, 2 * np.pi, 11)], (x + b, y)]
    cv2.fillPoly(i, [P(*bo(b + 10, h))], (150, 170, 190), cv2.LINE_AA)
    if an:
        cv2.fillPoly(i, [P(*bo(b, h))], (84, 190, 250), cv2.LINE_AA); cv2.fillPoly(i, [P(*[(x + (u - x) * .62, y + (v - y) * .74) for u, v in bo(b, h)])], (160, 232, 255), cv2.LINE_AA); cv2.fillPoly(i, [P((x - b, y), (x - b, y - h - 8), (x - b - 22, y - h - 14), (x - b - 22, y + 9))], (52, 74, 118), cv2.LINE_AA); cv2.fillPoly(i, [P((x + b, y), (x + b, y - h - 8), (x + b + 22, y - h - 14), (x + b + 22, y + 9))], (44, 62, 102), cv2.LINE_AA)
        for a in (-12, 12): cv2.line(i, tuple(P((x + a, y - 26))[0]), tuple(P((x + a, y - 44))[0]), (236, 246, 250), 6, cv2.LINE_AA)
    else:
        cv2.fillPoly(i, [P(*bo(b, h))], (52, 72, 114), cv2.LINE_AA); cv2.fillPoly(i, [P(*[(x + (u - x) * .86 - 2, y + (v - y) * .95) for u, v in bo(b, h)])], (66, 90, 138), cv2.LINE_AA)
        for a in (-16, 0, 16): cv2.line(i, tuple(P((x + a, y - 2))[0]), tuple(P((x + a, y - h - 26))[0]), (46, 62, 98), 3, cv2.LINE_AA)
        cv2.circle(i, tuple(P((x + 22, y - 42))[0].tolist()), 6, (90, 150, 190), -1, cv2.LINE_AA)
    cv2.fillPoly(i, [P((x - 60, y), (x + 60, y), (x + 66, y + 12), (x - 66, y + 12))], (150, 164, 180), cv2.LINE_AA)

def kapelle(i, an=False):
    r = np.random.default_rng(3); s = vieleck((H, B), P((600, 760), (640, 768), (800, 806), (660, 822), (420, 792))); i = schatten(i, s, .66, 9)
    # Turm hinter dem Dach
    cv2.fillPoly(i, [P((222, 600), (222, 346), (276, 342), (276, 600))], WAND_S, cv2.LINE_AA); cv2.fillPoly(i, [P((276, 600), (276, 342), (322, 350), (322, 600))], (160, 160, 178), cv2.LINE_AA); cv2.fillPoly(i, [P((210, 350), (268, 232), (278, 350))], (76, 92, 200), cv2.LINE_AA); cv2.fillPoly(i, [P((278, 350), (268, 232), (334, 356))], (48, 56, 138), cv2.LINE_AA)
    cv2.line(i, tuple(P((268, 236))[0]), tuple(P((268, 200))[0]), (52, 60, 84), 5, cv2.LINE_AA); cv2.line(i, tuple(P((258, 213))[0]), tuple(P((278, 213))[0]), (52, 60, 84), 5, cv2.LINE_AA)
    for x, b in ((249, 13), (299, 10)): cv2.fillPoly(i, [P((x - b, 428), (x - b, 392), (x - b * .7, 380), (x, 374), (x + b * .7, 380), (x + b, 392), (x + b, 428))], (84, 62, 58), cv2.LINE_AA)
    cv2.fillPoly(i, [P((241, 418), (244, 398), (249, 393), (254, 398), (257, 418))], (70, 150, 196), cv2.LINE_AA)
    # Schiff: Seitenwand links im letzten Licht, Giebelwand rechts
    cv2.fillPoly(i, [P((190, 762), (190, 594), (402, 596), (402, 772))], WAND_S, cv2.LINE_AA); cv2.fillPoly(i, [P((402, 772), (402, 600), (505, 468), (606, 602), (606, 766))], WAND_V, cv2.LINE_AA)
    for _ in range(60):
        x, y = r.uniform(196, 600), r.uniform(604, 760); u, v = T(x, y); blatt(i, u, v, r.uniform(16, 40), r.uniform(5, 11), r.normal() * 14, np.array(WAND_S if x < 396 else WAND_V) * r.uniform(.95, 1.04)) if not 388 < x < 416 and x < 580 else None
    cv2.fillPoly(i, [P((190, 762), (190, 744), (402, 754), (402, 772))], (150, 160, 178), cv2.LINE_AA); cv2.fillPoly(i, [P((402, 772), (402, 754), (606, 748), (606, 766))], (142, 150, 168), cv2.LINE_AA)
    cv2.fillPoly(i, [P((172, 606), (256, 470), (506, 456), (396, 614))], DACH, cv2.LINE_AA)
    for t in np.linspace(.08, .95, 8):                                                                  # Ziegelreihen
        a, b = np.array((256, 470)) * (1 - t) + np.array((172, 606)) * t, np.array((506, 456)) * (1 - t) + np.array((396, 614)) * t; n = 17
        for k in range(n): p = a + (b - a) * (k + .5 * (int(t * 8) % 2)) / n; u, v = T(*p); blatt(i, u + 9, v, 11, 7, 0, np.array(DACH) * r.uniform(.84, 1.28))
    cv2.polylines(i, [P((394, 616), (506, 458), (616, 610))], False, (44, 52, 126), 13, cv2.LINE_AA); cv2.polylines(i, [P((392, 610), (506, 452), (618, 604))], False, (92, 108, 208), 7, cv2.LINE_AA)
    for x in (250, 334): fenster_(i, x, 712, 14, 44, an)
    cv2.circle(i, tuple(P((505, 580))[0].tolist()), 27, (150, 168, 186), -1, cv2.LINE_AA); cv2.circle(i, tuple(P((505, 580))[0].tolist()), 20, (110, 214, 255) if an else (96, 74, 66), -1, cv2.LINE_AA); tuer(i, an); return i

def bank(i, x, y):
    f = (70, 104, 156); i = schatten(i, vieleck((H, B), [(x, y - 4), (x + 150, y - 4), (x + 176, y + 16), (x + 20, y + 16)]), .66, 5)
    for u in (x + 12, x + 132): cv2.line(i, (u, y), (u, y - 66), (44, 62, 96), 9, cv2.LINE_AA)
    for d, k in ((66, 1.05), (50, .95), (30, 1.15), (22, .8)): cv2.line(i, (x, y - d), (x + 146, y - d), (np.array(f) * k).tolist(), 10, cv2.LINE_AA)
    return i

def bluemchen(i, seed=9):
    """Wiesenblumen in lockeren Gruppen, zur Kuppe hin kleiner."""
    r = np.random.default_rng(seed)
    for x, y, a, n in ((760, 1010, 90, 26), (300, 1010, 80, 20), (860, 1190, 110, 28), (240, 1230, 120, 28), (770, 1400, 130, 26), (150, 1470, 100, 20), (900, 1600, 90, 14), (240, 1690, 80, 12)):
        f = [((236, 240, 244), (90, 190, 236)), ((196, 140, 190), (150, 220, 240)), ((110, 200, 244), (70, 140, 210))][r.integers(3)]
        for _ in range(n):
            u, v = x + r.normal() * a * .6, y + r.normal() * a * .3; q = np.interp(v, [900, 1500], [4, 8]) * r.uniform(.8, 1.2); cv2.line(i, (int(u), int(v)), (int(u + r.normal() * 3), int(v + q * 3)), (70, 104, 84), 2, cv2.LINE_AA)
            for w in range(0, 360, 72): blatt(i, u + np.cos(np.radians(w)) * q * .8, v + np.sin(np.radians(w)) * q * .65, q * .6, q * .5, 0, np.array(f[0]) * (.72 if v > 1450 else .92))
            blatt(i, u, v, q * .4, q * .35, 0, f[1])
    return i

def grund_malen(i, an=False):
    i = himmel(i); i = huegel(i); r = np.random.default_rng(8)
    y = np.arange(H); farbe = np.stack([np.interp(y, [900, 1500, 1800], [a, (a + b) / 2, b]) for a, b in zip((132, 176, 216), SAND)], 1); saum = ((84, 118, 108), (96, 110, 88), (80, 88, 62)); i, w = weg(i, WEG, BREIT, saum, 5, SAND)
    ton = np.clip(i.astype(float) * (farbe / np.array(SAND, float))[:, None], 0, 255).astype(np.uint8); i = weich(i, w, ton, 2); i = linde(i, 850, 944); i = kapelle(i, an); i = bank(i, 742, 976)
    for n, (x, y, a, b) in enumerate(((60, 900, 80, 50), (150, 930, 50, 32), (980, 990, 66, 42), (60, 1370, 70, 46), (960, 1370, 80, 50), (780, 1560, 60, 38), (80, 1620, 80, 52), (960, 1780, 90, 56), (200, 1800, 70, 44), (740, 1790, 50, 32))):
        k = np.clip((y - 880) / 800, 0, 1); i = busch(i, x, y, a, b, 100 + n, BLAUGRUEN * k + np.array([(48, 60, 42), (58, 84, 62), (68, 108, 90), (84, 136, 124), (110, 168, 164), (146, 200, 204)], float) * (1 - k))
    for n, (x, y, a, b) in enumerate(((700, 1090, 30, 20), (736, 1106, 18, 12), (350, 1290, 32, 22), (300, 1540, 34, 24), (600, 1420, 28, 20), (560, 1660, 32, 22), (596, 1680, 18, 12))): i = stein(i, x, y, a, b, (150, 146, 144), n + 3, False)
    for n, (x, y, g) in enumerate(((640, 1330, 34), (250, 1400, 36), (680, 1640, 40), (330, 1720, 38), (880, 1500, 40))): farn_blau(i, x, y, g, 300 + n)
    return bluemchen(i)

if __name__ == "__main__":
    i = grund_malen(np.zeros((H, B, 3), np.uint8)); cv2.imwrite("garten/bau/vorgabe/kapelle-grund.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
