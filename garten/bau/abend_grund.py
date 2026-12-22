# Grundlage des Abendgartens (22.12.2026, Vorschlag von Claude): python garten/bau/abend_grund.py -> vorgabe/abend-grund.webp
# Blaue Stunde: Wiese, Hecken und Mauer dunkelblau, der Weg mattes Sandviolett. Nur Blüten und Laternen leuchten warm.
# Unten rechts Nachtkerzen, in der Mitte links ein Rankgerüst mit Mondwinden, oben rechts Farne, oben links Platz für die Laube. Laternen am Weg.
from werkzeug import *
WEG = [(520, -20), (520, 180), (500, 330), (420, 470), (398, 600), (470, 740), (590, 860), (628, 980), (560, 1110), (440, 1230), (382, 1360), (410, 1510), (490, 1640), (516, 1760), (512, 1880)]
WIESE, SAND = (112, 84, 54), (146, 146, 168)
BLAUGRUEN = np.array([(56, 38, 20), (72, 54, 30), (90, 72, 42), (112, 94, 58), (140, 122, 82), (168, 152, 112)], float)
HELLFARN = ((132, 172, 138), (150, 194, 162), (112, 146, 112), (166, 210, 184))
KERZE, MOND, WARM = (96, 226, 250), (246, 244, 240), (110, 206, 255)
KERZEN = [(1044, 1330), (930, 1318), (800, 1338), (690, 1392), (640, 1470), (662, 1552), (740, 1606), (860, 1632), (1044, 1636)]
MONDB = [(-20, 1010), (80, 1000), (210, 1012), (300, 1050), (322, 1100), (282, 1150), (170, 1176), (-20, 1180)]
FARNB = [(1044, 560), (900, 556), (760, 590), (668, 640), (660, 706), (742, 762), (860, 790), (1044, 800)]
LATERNEN = [(618, 1700), (300, 1470), (700, 1080), (318, 716), (640, 452)]                                   # Fußpunkte, abwechselnd links und rechts

def wiese(i, seed=3):
    r = np.random.default_rng(seed); g = cv2.resize(r.normal(0, 1, (30, 17)).astype(np.float32), (B, H), interpolation=cv2.INTER_CUBIC)[..., None]; i[:] = np.clip(np.array(WIESE) + g * np.array([9, 8, 6]), 0, 255)
    i = tupfen(i, np.ones((H, B), np.uint8), [(118, 92, 60), (104, 78, 50), (128, 98, 70), (98, 70, 46), (124, 90, 72)], 1300, (16, 50), seed); i = cv2.GaussianBlur(i, (0, 0), 6); q = np.random.default_rng(seed + 1)
    for n in range(150): x, y = q.integers(0, B), q.integers(300, H); halme(i, int(x), int(y), int(q.integers(4, 10)), int(q.integers(14, 30)), 500 + n, ((104, 80, 48), (134, 108, 72), (150, 126, 86)))
    return i

def einfassung(i, punkte, seed, hoch=20, farben=((146, 128, 118), (128, 112, 102), (166, 146, 134))):
    r = np.random.default_rng(seed); q = linie(punkte, 900); l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; s = 0; teile = []
    while s < l[-1] - 10: d = r.uniform(30, 58); k = min(899, np.searchsorted(l, s + d / 2)); teile.append((q[k], d, np.array(farben[r.integers(3)], float) * r.uniform(.86, 1.08))); s += d
    s = leer(); cv2.polylines(s, [np.int32(q + [8, hoch * .7])], False, 1, int(hoch * 1.7)); i = schatten(i, s, .62, 5)
    for p, d, f in sorted(teile, key=lambda t: t[0][1]):                                                # gerundete Feldsteine, dunkle Seite unten, helle Oberseite
        for dx, dy, a, b, h in ((0, 0, .54, .74, .74), (-2, -hoch * .2, .46, .46, 1.08)): w = np.linspace(0, 2 * np.pi, 9)[:-1]; k = 1 + r.normal(0, .07, 8); cv2.fillPoly(i, [np.int32(np.stack([p[0] + dx + d * a * np.cos(w) * k, p[1] + dy + hoch * b * np.sin(w) * k], 1))], np.clip(f * h, 0, 255).tolist(), cv2.LINE_AA)
    return i

def busch(i, x, y, a, b, seed, f=BLAUGRUEN, gross=(8, 16)):
    yy, xx = np.mgrid[:H, :B]; r = np.random.default_rng(seed); i = schatten(i, rund(x + a * .25, y + b * .6, a * 1.05, b * .6, seed), .6, 7)
    for u, v, k in ((0, -.1, 1), (-.62, .2, .62), (.66, .22, .66), (.1, .42, .7)):
        u, v, p, q = x + u * a + r.normal() * 6, y + v * b, a * k * .78, b * k; nx, ny = (xx - u) / p, (yy - v) / q; d = nx ** 2 + ny ** 2 + .06 * np.sin(9 * np.arctan2(ny, nx) + seed)
        i = laub(i, (d < 1).astype(np.uint8), np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1) * .74 + .08, seed + int(u), 1 / 46, gross, f)
    return i

def schein(i, x, y, a, b, kraft, f=WARM):
    """Warmer Lichtschein, weich aufgehellt."""
    yy, xx = np.mgrid[:H, :B]; g = np.exp(-(((xx - x) / a) ** 2 + ((yy - y) / b) ** 2) * 1.6)[..., None] * kraft; return np.clip(i + (np.array(f, float) - i) * g * (.35 + .65 * i / 255), 0, 255).astype(np.uint8)

def laterne(i, x, fuss, an=True, seed=1):
    """Schmiedeeiserne Laterne auf schlankem Pfosten, etwa 210 hoch."""
    D, M, L = (42, 34, 30), (74, 60, 52), (128, 108, 96); s = leer(); cv2.line(s, (x + 6, fuss - 2), (x + 92, fuss + 26), 1, 12); i = schatten(i, s, .6, 4); o = fuss - 138
    if an: i = schein(i, x, fuss + 6, 190, 96, .62); i = schein(i, x, o - 28, 104, 104, .55)
    cv2.ellipse(i, (x, fuss), (20, 9), 0, 0, 360, D, -1, cv2.LINE_AA); cv2.line(i, (x, fuss), (x, o), D, 13, cv2.LINE_AA); cv2.line(i, (x - 3, fuss - 6), (x - 3, o), L, 3, cv2.LINE_AA); cv2.ellipse(i, (x, o + 4), (26, 9), 0, 0, 360, D, -1, cv2.LINE_AA)
    glas = [(x - 21, o), (x - 30, o - 62), (x + 30, o - 62), (x + 21, o)]; cv2.fillPoly(i, [np.int32(glas)], (126, 214, 255) if an else (112, 88, 70), cv2.LINE_AA)
    if an: cv2.ellipse(i, (x, o - 24), (11, 19), 0, 0, 360, (226, 250, 255), -1, cv2.LINE_AA)
    else: cv2.fillPoly(i, [np.int32([(x - 24, o - 56), (x - 10, o - 56), (x - 12, o - 6), (x - 19, o - 6)])], (146, 122, 102), cv2.LINE_AA)
    cv2.polylines(i, [np.int32(glas)], True, D, 6, cv2.LINE_AA); cv2.line(i, (x, o), (x, o - 62), D, 3, cv2.LINE_AA); cv2.fillPoly(i, [np.int32([(x - 38, o - 60), (x - 16, o - 88), (x + 16, o - 88), (x + 38, o - 60)])], D, cv2.LINE_AA); cv2.fillPoly(i, [np.int32([(x - 34, o - 62), (x - 15, o - 85), (x - 2, o - 85), (x - 8, o - 62)])], M, cv2.LINE_AA); cv2.circle(i, (x, o - 92), 7, D, -1, cv2.LINE_AA); return i

def streu(m, abstand, seed, versuche=6000):
    r = np.random.default_rng(seed); ys, xs = np.where(m > 0); aus = []
    for n in r.integers(0, len(ys), versuche):
        p = np.array([xs[n], ys[n]], float)
        if all(np.hypot(*(p - q)) > abstand * r.uniform(.8, 1.2) for q in aus): aus.append(p)
    return sorted(aus, key=lambda p: p[1])

def nachtkerze(i, x, y, h, q, seed):
    """Hoher Stängel mit mehreren großen gelben Schalenblüten."""
    r = np.random.default_rng(seed); w = r.normal() * .1; oben = (x + np.sin(w) * h, y - h); cv2.line(i, (int(x), int(y)), tuple(np.int32(oben)), (96, 112, 68), 6, cv2.LINE_AA)
    for t in np.linspace(.08, .8, 6):
        for s in (-1, 1): blatt(i, x + np.sin(w) * h * t + s * 15, y - h * t, 18, 6, s * -30, BLAUGRUEN[int(r.integers(2, 5))] + [0, 26, 10])
    for dx, dy, k in ((0, 0, 1), (-.75, .7, .82), (.8, .85, .86), (-.2, 1.5, .7))[:int(r.integers(2, 5))]:
        u, v, g = oben[0] + dx * q, oben[1] + dy * q, q * k; f = np.array(KERZE) * r.uniform(.92, 1.03)
        for a in np.arange(0, 360, 90) + r.uniform(0, 90): c = np.radians(a); blatt(i, u + np.cos(c) * g * .4, v + np.sin(c) * g * .32, g * .46, g * .36, a + 90, f * (1.0 - .1 * (np.sin(c) > .2)))
        blatt(i, u, v, g * .2, g * .16, 0, (70, 190, 226))

def grosser_farn(i, x, y, g, seed):
    r = np.random.default_rng(seed); i[:] = schatten(i, rund(x + 14, y + 6, g * .8, g * .3, seed), .6, 6)
    for w in sorted(np.linspace(-1.35, 1.35, 9) + r.normal(0, .07, 9), key=abs, reverse=True):
        f = np.array(HELLFARN[r.integers(4)], float) * (1.06 - .12 * (w > 0)); k = g * r.uniform(.88, 1.1); mitte = []
        for t in np.linspace(.06, 1, 17):
            p = np.array([x + np.sin(w) * k * t * 1.05, y - np.cos(w * .82) * k * t * 1.05 + k * .5 * t * t]); d = k * .25 * np.sin(np.pi * min(1, t * .8 + .22)) ** .8 * (1.05 - t * .75); mitte.append(p)
            for z in (-1, 1): blatt(i, p[0] + z * d * .7 * np.cos(w), p[1] + z * d * .7 * np.sin(w) + d * .12, max(4, d * .85), max(2.5, d * .26), np.degrees(w) + z * 24, f * r.uniform(.92, 1.08))
        cv2.polylines(i, [np.int32(mitte)], False, (f * .7).tolist(), 3, cv2.LINE_AA)

GERUEST = dict(l=60, r=266, u=1122, o=742)                                                               # Rankgerüst: Pfosten links und rechts, Bogen oben
def geruest(i, nur_holz=True):
    """Weißgraues Holzgitter mit rundem Abschluss."""
    g = GERUEST; f, d = (176, 162, 152), (112, 98, 92); m = (g["l"] + g["r"]) / 2; a = (g["r"] - g["l"]) / 2; k = g["o"] + 84
    i = schatten(i, vieleck((H, B), [(g["l"] + 10, g["u"] - 6), (g["r"], g["u"] - 6), (g["r"] + 130, g["u"] + 40), (g["l"] + 130, g["u"] + 44)]), .72, 9)
    def stab(p, q, w): p, q = np.array(p), np.array(q); cv2.line(i, tuple(np.int32(p + [3, 3])), tuple(np.int32(q + [3, 3])), d, w, cv2.LINE_AA); cv2.line(i, tuple(np.int32(p)), tuple(np.int32(q)), f, max(2, w - 3), cv2.LINE_AA)
    for x in np.linspace(g["l"], g["r"], 6)[1:-1]: h = k - 84 * np.sqrt(max(0, 1 - ((x - m) / a) ** 2)); stab((x, g["u"]), (x, h), 8)
    for y in np.arange(k - 30, g["u"] - 20, 58): b = a * np.sqrt(np.clip(1 - max(0, k - y) ** 2 / 84 ** 2, 0, 1)); stab((m - b, y), (m + b, y - 4), 8)
    for x in (g["l"], g["r"]): stab((x, g["u"] + 10), (x, k), 17)
    cv2.ellipse(i, (int(m + 3), int(k + 3)), (int(a), 84), 0, 180, 360, d, 17, cv2.LINE_AA); cv2.ellipse(i, (int(m), int(k)), (int(a), 84), 0, 180, 360, f, 13, cv2.LINE_AA); return i

def mondwinde(i, x, y, q, seed):
    r = np.random.default_rng(seed); f = np.array(MOND, float) * r.uniform(.94, 1.0); blatt(i, x + 3, y + 4, q * 1.02, q * .92, 0, (120, 96, 78))
    if q < 20: blatt(i, x, y, q * .6, q, r.uniform(-40, 40), f * .94); return
    blatt(i, x, y, q, q * .9, 0, f)
    for a in np.arange(0, 360, 72) + r.uniform(0, 72): c = np.radians(a); cv2.line(i, (int(x), int(y)), (int(x + np.cos(c) * q * .86), int(y + np.sin(c) * q * .76)), (226, 216, 206), 3, cv2.LINE_AA)
    blatt(i, x, y, q * .24, q * .2, 0, (170, 226, 234))

def mauer_abend(i):
    """Obere Grenze: alte Mauer unter dichtem Efeu, in der Mitte zwei Torpfosten mit Kugeln."""
    r = np.random.default_rng(9); farben = ((128, 104, 92), (112, 90, 80), (146, 120, 106)); ok = lambda x: 112 + 5 * np.sin(x / 70)
    i, _ = mauer(i, ok, 150, 0, 402, 21, farben, (74, 54, 44)); i, _ = mauer(i, ok, 150, 636, B, 22, farben, (74, 54, 44)); yy, xx = np.mgrid[:H, :B]
    for n, (a, b, u) in enumerate(((0, 170, 262), (250, 372, 210), (668, 820, 240), (900, B, 280))):
        m = leer(); w = 0
        for x in range(a, b, 11): t = u - 60 * abs((x - (a + b) / 2) / (b - a)) + r.normal() * 16; cv2.ellipse(m, (x, 118), (16, 20), 0, 0, 360, 1, -1); cv2.rectangle(m, (x - 7, 112), (x + 8, int(t)), 1, -1)
        i = schatten(i, np.roll(m, (9, 9), (0, 1)), .66, 4); i = laub(i, m, np.clip(.7 - (yy - 96) / 230 + .1 * np.sin(xx / 21 + yy / 17), .06, .9), 50 + n, 1 / 40, (8, 14), BLAUGRUEN)
    for x in (414, 624):
        i = schatten(i, vieleck((H, B), [(x + 24, 290), (x + 40, 268), (x + 120, 326), (x + 60, 330)]), .62, 6); cv2.rectangle(i, (x - 30, 78), (x + 30, 294), (116, 94, 84), -1, cv2.LINE_AA); cv2.rectangle(i, (x - 30, 78), (x + 8, 294), (150, 126, 114), -1, cv2.LINE_AA)
        for y in (134, 188, 242): cv2.line(i, (x - 30, y), (x + 30, y + 1), (96, 76, 66), 3, cv2.LINE_AA)
        cv2.rectangle(i, (x - 38, 62), (x + 38, 84), (170, 146, 132), -1, cv2.LINE_AA); cv2.rectangle(i, (x - 38, 78), (x + 38, 86), (108, 86, 76), -1, cv2.LINE_AA); cv2.circle(i, (x, 40), 26, (126, 104, 92), -1, cv2.LINE_AA); cv2.circle(i, (x - 5, 35), 18, (172, 150, 136), -1, cv2.LINE_AA)
    return i

def grund_malen(i):
    i = wiese(i); r = np.random.default_rng(8); baum = leer()
    for n, (x, y, a, b) in enumerate(((180, 420, 190, 70), (860, 470, 190, 60), (860, 960, 200, 80), (140, 1330, 170, 80), (180, 1720, 200, 80), (840, 1770, 190, 50))):
        for k in range(7): baum |= rund(x + r.normal() * a * .5, y + r.normal() * b * .5, a * r.uniform(.3, .55), b * r.uniform(.4, .7), n * 9 + k, .12)
    i = schatten(i, baum, .76, 9); i, _ = weg(i, WEG, 166, ((104, 84, 56), (120, 98, 66), (86, 68, 44)), 5, SAND); i = mauer_abend(i)
    o = leer(); o[:104] = 1; o[:, 440:600] = 0; i = weich(i, o & (1 - cv2.dilate((np.abs(i.astype(int) - np.array(WIESE)).sum(2) > 1e9).astype(np.uint8), np.ones((3, 3), np.uint8))), i, 1)
    for n, (x, y, a, b) in enumerate(((60, 360, 76, 48), (170, 330, 50, 34), (800, 330, 64, 40), (985, 380, 74, 50), (985, 900, 66, 44), (900, 1230, 60, 38), (40, 1290, 70, 46), (140, 1560, 74, 50), (40, 1660, 70, 50), (780, 1760, 62, 40), (960, 1800, 80, 54), (250, 1800, 60, 40), (820, 880, 44, 28))): i = busch(i, x, y, a, b, 100 + n)
    for n, (x, y, a, b) in enumerate(((716, 960, 36, 25), (752, 990, 22, 16), (330, 900, 34, 24), (300, 1650, 38, 27), (344, 1676, 22, 15), (640, 1270, 32, 22), (560, 640, 26, 18), (900, 1160, 40, 27), (120, 740, 30, 20))): i = stein(i, x, y, a, b, (150, 128, 116), n + 3, False)
    for n, (x, y, g) in enumerate(((330, 330, 36), (720, 340, 36), (560, 520, 30), (90, 1470, 46), (230, 1590, 38), (700, 1190, 36), (960, 1040, 46), (640, 1790, 32), (120, 1840, 46), (780, 1190, 30))): farn_blau(i, x, y, g, 300 + n)
    for p, s in ((KERZEN, 1), (MONDB, 2), (FARNB, 3)): i = weich(i, vieleck((H, B), p), np.full_like(i, (58, 46, 46)), 5)
    return i

def farn_blau(i, x, y, g, seed):
    j = i.copy(); farn(j, x, y, g, seed); m = (j[..., 1].astype(int) - i[..., 1] > 4).astype(np.uint8); f = j.astype(float) * np.array([1.05, .82, .62]); i[:] = weich(i, m, np.clip(f, 0, 255).astype(np.uint8), .8)

def pflanzen(i, an=True):
    r = np.random.default_rng(31); i = einfassung(i, [p for p in FARNB[:4]], 51); m = vieleck((H, B), FARNB); i = laub(i, m, np.full((H, B), .22), 61, 1 / 70, (9, 17), BLAUGRUEN)
    for n, (x, y, g) in enumerate(((760, 650, 118), (900, 640, 134), (1010, 672, 120), (700, 716, 96), (832, 742, 140), (964, 772, 128))): grosser_farn(i, x, y, g, 70 + n)
    i = einfassung(i, FARNB[4:] , 52)
    i = einfassung(i, MONDB[:4], 53); i = geruest(i); g = GERUEST; mm, a, k = (g["l"] + g["r"]) / 2, (g["r"] - g["l"]) / 2, g["o"] + 84; yy, xx = np.mgrid[:H, :B]
    form = ((np.abs(xx - mm) < a + 16) & (yy > k) & (yy < g["u"] + 12) | (((xx - mm) / (a + 18)) ** 2 + ((yy - k) / 100) ** 2 < 1)).astype(np.uint8); dx, dy = (cv2.resize(r.normal(0, 26, (34, 19)).astype(np.float32), (B, H), interpolation=cv2.INTER_CUBIC) for _ in range(2)); form = cv2.remap(form, (xx + dx).astype(np.float32), (yy + dy).astype(np.float32), cv2.INTER_NEAREST); form &= (cv2.resize(r.random((30, 17)).astype(np.float32), (B, H), interpolation=cv2.INTER_CUBIC) > .16).astype(np.uint8)
    i = laub(i, form, np.clip(.6 - (xx - mm) / 520 - (yy - 742) / 1500 + .1 * np.sin(yy / 23 + xx / 31), .08, .85), 62, 1 / 40, (10, 19), BLAUGRUEN + [0, 14, 4]); i = busch(i, 170, 1136, 150, 36, 63, BLAUGRUEN + [0, 14, 4])
    for n, (x, y) in enumerate(streu(cv2.erode(form, np.ones((19, 19), np.uint8)), 46, 34)): mondwinde(i, x, y, r.choice((17, 24, 30, 36)) * r.uniform(.9, 1.1), n)
    i = einfassung(i, MONDB[4:], 54); m = vieleck((H, B), KERZEN); i = einfassung(i, KERZEN[:5], 55); i = laub(i, cv2.dilate(np.roll(m, -26, 0), np.ones((9, 9), np.uint8)), np.clip(.5 - (yy - 1330) / 900 + .08 * np.sin(xx / 25), .1, .7), 64, 1 / 60, (9, 17), BLAUGRUEN + [0, 16, 4])
    for n, (x, y) in enumerate(streu(cv2.erode(m, np.ones((27, 27), np.uint8)), 58, 35)): nachtkerze(i, x, y + 10, r.uniform(84, 132), r.uniform(23, 32), n)
    i = einfassung(i, KERZEN[4:], 56)
    for x, y in sorted(LATERNEN, key=lambda p: p[1]): i = laterne(i, x, y, an)
    return i

if __name__ == "__main__":
    i = pflanzen(grund_malen(np.zeros((H, B, 3), np.uint8))); cv2.imwrite("garten/bau/vorgabe/abend-grund.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
