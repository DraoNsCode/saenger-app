# Grundlage des Weinbergs im Herbst (22.12.2026, Vorschlag von Claude): python garten/bau/wein_grund.py -> vorgabe/wein-grund.webp
# Rostrote Erde am Hang mit Furchen und Grasstreifen, vier lange Rebzeilen abwechselnd links und rechts vom Weg, oben Mauer und Weinlaube über dem Weg.
from werkzeug import *
from terrassen_grund import balken
from lavendel_grund import baumschatten, polster
ERDE = (62, 92, 158)
WEG = [(516, -20), (516, 130), (524, 320), (598, 450), (606, 570), (512, 710), (424, 850), (434, 985), (556, 1120), (616, 1250), (560, 1385), (444, 1510), (420, 1620), (468, 1740), (520, 1840), (522, 1890)]
ZEILEN = {"eins": ((560, 1640), (1040, 1606), 3), "zwei": ((-20, 1300), (486, 1336), 5), "drei": ((560, 990), (1044, 958), 7), "vier": ((-20, 640), (452, 668), 9)}       # Fuß links, Fuß rechts, Seed
HOCH = 214
GELB = np.array([(30, 66, 98), (32, 98, 150), (36, 136, 196), (44, 170, 226), (70, 196, 240), (120, 216, 246)], float)
ORANGE = np.array([(28, 52, 96), (30, 72, 148), (34, 100, 196), (44, 130, 226), (66, 158, 240), (110, 188, 246)], float)
ROT = np.array([(34, 26, 70), (38, 32, 112), (44, 40, 154), (54, 54, 186), (74, 84, 212), (108, 126, 230)], float)
TRAUBEN = dict(blau=((112, 48, 62), (142, 70, 84), (182, 122, 128)), hell=((84, 172, 168), (108, 200, 194), (170, 230, 222)), rot=((60, 30, 132), (84, 44, 164), (150, 108, 212)))
SAND = ((112, 154, 190), (98, 138, 174), (126, 168, 202), (90, 126, 162), (118, 146, 184))
HERBST = np.array([(44, 62, 62), (52, 84, 90), (62, 112, 122), (78, 142, 156), (104, 170, 186), (140, 196, 210)], float)

def zeile(k):
    """Rückgabe: Fuß(t), Länge. t läuft von 0 bis 1 die Zeile entlang, leicht geschwungen."""
    a, b, s = ZEILEN[k]; a, b = np.array(a, float), np.array(b, float); return lambda t: a * (1 - t) + b * t + np.array((0, 9 * np.sin(t * np.pi + s))), np.hypot(*(b - a))

def furchen(i):
    """Der Hang: geschwungene Furchen und schmale Grasstreifen quer zum Weg, parallel zu den Zeilen."""
    r = np.random.default_rng(5); y = 330.0; f = np.array(ERDE, float); xs = np.linspace(-20, B + 20, 60)
    while y < H + 30:
        k = y + 24 * np.sin(xs / 330 + y / 240) + 7 * np.sin(xs / 90 + y); v = np.int32(np.stack([xs, k], 1)); cv2.polylines(i, [v], False, (f * .82).tolist(), int(r.integers(5, 12)), cv2.LINE_AA); cv2.polylines(i, [v - [0, 9]], False, np.clip(f * 1.09, 0, 255).tolist(), int(r.integers(4, 9)), cv2.LINE_AA)
        if r.random() < .26:                                                                          # Grasstreifen, herbstlich oliv
            for _ in range(130): x = r.uniform(0, B); u = np.interp(x, xs, k) + r.normal() * 8; blatt(i, x, u, r.uniform(8, 20), r.uniform(4, 9), r.normal() * 14, HERBST[r.integers(1, 5)] * r.uniform(.9, 1.1))
        y += r.uniform(30, 74)
    return cv2.GaussianBlur(i, (0, 0), 2.4)

def rebgestell(i, k, seed):
    """Pfähle, drei Drähte und knorrige, kahle Rebstöcke auf einem Streifen dunkler Erde."""
    fu, l = zeile(k); r = np.random.default_rng(seed); q = np.array([fu(t) for t in np.linspace(0, 1, 60)]); m = leer(); cv2.polylines(m, [np.int32(q)], False, 1, 58); i = weich(i, m, np.full_like(i, (48, 66, 104)), 7); i = tupfen(i, m, [(42, 58, 92), (58, 80, 122), (50, 72, 112)], 130, (8, 20), seed)
    s = leer(); cv2.polylines(s, [np.int32(q + [34, 24])], False, 1, 20); i = schatten(i, s, .74, 7)
    for h in (HOCH * .346, HOCH * .626, HOCH * .907): cv2.polylines(i, [np.int32(q - [0, h])], False, (84, 98, 112), 3, cv2.LINE_AA)
    for n, t in enumerate(np.linspace(.08, .95, 6)):                                                    # Rebstöcke: dicker gedrehter Stamm, zwei Arme am Draht, kurze Zapfen
        p = fu(t) + (r.normal() * 8, 4); g = HOCH / 214; st = linie([p, p + (r.normal() * 10, -34 * g), p + (r.normal() * 12, -72 * g), p + (r.normal() * 8, -112 * g)], 24)
        for (u, v), d in zip(zip(st[:-1], st[1:]), np.linspace(19, 11, 23)): cv2.line(i, tuple(np.int32(u)), tuple(np.int32(v)), (46, 60, 78), int(d), cv2.LINE_AA)
        cv2.polylines(i, [np.int32(st - [4, 0])], False, (84, 108, 132), 5, cv2.LINE_AA)
        for z in (-1, 1):
            a = linie([st[-1], st[-1] + (z * 26, -20 + r.normal() * 5), st[-1] + (z * 58, -24 + r.normal() * 5)], 16); cv2.polylines(i, [np.int32(a)], False, (50, 66, 86), 9, cv2.LINE_AA)
            for j in (5, 10, 15): e = a[j] + (r.normal() * 14, -r.uniform(26, 62)); cv2.line(i, tuple(np.int32(a[j])), tuple(np.int32(e)), (60, 80, 106), 4, cv2.LINE_AA)
    for t in np.linspace(.0, 1, 5):
        x, y = np.int32(fu(np.clip(t, .015, .985))); cv2.line(i, (x + 4, y + 6), (x + 4, y - HOCH - 10), (50, 72, 98), 17, cv2.LINE_AA); cv2.line(i, (x, y + 6), (x, y - HOCH - 10), (92, 124, 154), 11, cv2.LINE_AA); blatt(i, x, y - HOCH - 11, 9, 5, 0, (140, 172, 196))
    return i

def weinblatt(i, x, y, q, w, f):
    """Gelapptes Blatt aus drei Ellipsen."""
    for d, k in ((0, 1), (-46, .78), (46, .78)): c = np.radians(w + d); blatt(i, x + np.cos(c) * q * .3 * k, y + np.sin(c) * q * .3 * k, q * .62 * k, q * .4 * k, w + d, f)

def traube(i, x, y, q, art, seed):
    """Hängende Traube aus runden Beeren, unten spitz."""
    r = np.random.default_rng(seed); D, M, L = [np.array(c, float) for c in TRAUBEN[art]]; blatt(i, x, y + q * .75, q * .62, q * .95, 0, D * .6)
    for z, n in enumerate((4, 5, 4, 3, 2, 1)):
        for u in np.linspace(-1, 1, n) if n > 1 else (0,): px, py = x + u * q * .13 * n + r.normal() * 1.5, y + z * q * .32 + r.normal() * 1.5; g = q * .24; blatt(i, px, py, g, g, 0, D); blatt(i, px - 1, py - 1, g * .8, g * .78, 0, M); blatt(i, px - g * .32, py - g * .36, g * .3, g * .26, 0, L)

def laubwand(i, k, stufen_, art, seed):
    """Dichtes Herbstlaub am Gestell mit welligem Umriss, unten frei, dazwischen große Trauben."""
    fu, l = zeile(k); r = np.random.default_rng(seed); t = np.linspace(-.01, 1.0, 70); q = np.array([fu(z) for z in t]); ob = HOCH + 6 + 16 * np.sin(t * 13 + seed) + 9 * np.sin(t * 31); un = 74 + 13 * np.sin(t * 17 + 1); s = leer(); cv2.polylines(s, [np.int32(q + [46, 26])], False, 1, 58); i = schatten(i, s, .58, 9)
    m = vieleck((H, B), np.concatenate([q - np.stack([0 * t, ob], 1), (q - np.stack([0 * t, un], 1))[::-1]])); yy, xx = np.mgrid[:H, :B]; fy = np.interp(xx[0], q[:, 0], q[:, 1]); hell = np.clip((fy[None] - yy - 60) / 210 + .08 * np.sin(xx / 27), .05, .95); i = laub(i, m, hell * .8, seed, 1 / 90, (10, 18), stufen_)
    ys, xs = np.where(cv2.dilate(m, np.ones((13, 13), np.uint8)) > 0); wahl = np.sort(r.integers(0, len(ys), 520)); fest = []
    for p in wahl: c = stufen_[int(np.clip(hell[ys[p], xs[p]] * 5 + r.normal() * .8, 1, 5))]; weinblatt(i, xs[p], ys[p], r.uniform(15, 25), r.uniform(20, 160), c * r.uniform(.94, 1.06))
    for _ in range(900):
        z = r.uniform(.03, .97); p = fu(z) - (0, r.uniform(92, 176))
        if all(np.hypot(p[0] - a, (p[1] - b) * .8) > 54 for a, b in fest): fest.append(p)
        if len(fest) > 11: break
    for n, (x, y) in enumerate(fest): traube(i, x, y, r.uniform(30, 38), art, seed * 10 + n); weinblatt(i, x + r.normal() * 8, y - 12, 20, 90 + r.normal() * 30, stufen_[4]); weinblatt(i, x + 16, y - 8, 16, 60, stufen_[3])
    return i

LAUBE = dict(x=(384, 660), y=(318, 372, 430), hoch=258)
def laube(i):
    """Gewölbter Laubengang: drei Holzbögen hintereinander, oben Längslatten."""
    (l, r_), ys, h = LAUBE["x"], LAUBE["y"], LAUBE["hoch"]; i = schatten(i, vieleck((H, B), [(l + 40, ys[0] + 14), (r_ + 100, ys[0] + 14), (r_ + 116, ys[-1] + 40), (l + 54, ys[-1] + 40)]), .72, 9); mi, a = (l + r_) / 2, (r_ - l) / 2
    def bogen(y, d): w = np.radians(np.linspace(180, 360, 30)); p = np.stack([mi + a * np.cos(w), y - h * .56 + h * .44 * np.sin(w)], 1); p = np.concatenate([[(l, y)], p, [(r_, y)]]); [cv2.polylines(i, [np.int32(p + o)], False, f, k, cv2.LINE_AA) for o, f, k in (((4, 3), (44, 62, 88), d), ((0, 0), (78, 110, 142), int(d * .75)), ((-3, -3), (112, 146, 178), max(2, d // 4)))]; return p
    p = [bogen(y, d) for y, d in zip(ys, (17, 19, 22))]
    for n in (4, 9, 15, 20, 25, 28): balken(i, p[0][n], p[2][n] + (0, 6), 12, (84, 116, 150))
    return i

def laube_laub(i):
    (l, r_), ys, h = LAUBE["x"], LAUBE["y"], LAUBE["hoch"]; mi, a = (l + r_) / 2, (r_ - l) / 2; w = np.radians(np.linspace(180, 360, 40)); r = np.random.default_rng(6); oben = np.stack([mi + (a + 34) * np.cos(w), ys[0] - h * .56 + (h * .44 + 26) * np.sin(w)], 1); innen = np.stack([mi + (a - 26) * np.cos(w), ys[2] - h * .56 + (h * .44 - 24) * np.sin(w)], 1)
    m = vieleck((H, B), np.concatenate([[(l - 34, ys[2] - 60)], oben, [(r_ + 36, ys[2] - 74), (r_ - 14, ys[2] - 52)], innen[::-1], [(l + 16, ys[2] - 40)]])); yy, xx = np.mgrid[:H, :B]; hell = np.clip(.82 - (yy - 60) / 330 + .1 * np.sin(xx / 25), .06, .95); i = laub(i, m, hell * .8, 71, 1 / 90, (10, 17), ROT); q, p = np.where(cv2.dilate(m, np.ones((11, 11), np.uint8)) > 0)
    for n in np.sort(r.integers(0, len(q), 560)): weinblatt(i, p[n], q[n], r.uniform(14, 23), r.uniform(20, 160), ROT[int(np.clip(hell[q[n], p[n]] * 5 + r.normal() * .8, 1, 5))] * r.uniform(.94, 1.06))
    for n, (x, y) in enumerate(((412, 214), (470, 172), (536, 160), (598, 182), (640, 236), (376, 300), (672, 312))): traube(i, x, y, 30, "blau", 90 + n)
    return i

def fass(i, x, fuss, a, h, seed):
    """Stehendes altes Eichenfass."""
    f = np.array((82, 118, 158), float); i = schatten(i, rund(x + a * .8, fuss, a * 1.2, a * .42, seed), .58, 6); t = np.linspace(0, 1, 20); br = a * (.84 + .16 * np.sin(t * np.pi)); y = fuss - t * h
    p = np.concatenate([np.stack([x - br, y], 1), np.stack([x + br, y], 1)[::-1]]); cv2.fillPoly(i, [np.int32(p)], (f * .8).tolist(), cv2.LINE_AA); blatt(i, x, fuss, br[0], br[0] * .3, 0, f * .7)
    for k in np.linspace(-.9, .8, 8): cv2.polylines(i, [np.int32(np.stack([x + br * k, y], 1))], False, (f * (1.1 - .34 * (k + 1))).tolist(), int(a * .2), cv2.LINE_AA)
    for z in (.12, .3, .7, .88): cv2.ellipse(i, (int(x), int(fuss - z * h)), (int(np.interp(z, t, br)) + 1, int(a * .28)), 0, 0, 180, (62, 66, 74), 8, cv2.LINE_AA)
    blatt(i, x, fuss - h, br[-1], br[-1] * .34, 0, f * 1.16); cv2.ellipse(i, (int(x), int(fuss - h)), (int(br[-1]), int(br[-1] * .34)), 0, 0, 360, (62, 66, 74), 5, cv2.LINE_AA); [cv2.line(i, (int(x + k * a), int(fuss - h - a * .2)), (int(x + k * a), int(fuss - h + a * .2)), (f * .84).tolist(), 2, cv2.LINE_AA) for k in (-.4, 0, .4)]; return i

O0 = lambda x: 122 + 6 * np.sin(x / 88 + 2)
def grund_malen(i):
    i = boden(i, ERDE, 7, (28, 80)); i = furchen(i); r = np.random.default_rng(8); yy, xx = np.mgrid[:H, :B]
    i = baumschatten(i, ((110, 860, 200, 60), (880, 600, 170, 60), (890, 1210, 200, 70), (170, 1520, 210, 70), (760, 1790, 200, 50), (200, 1780, 190, 50)), 4, .8); i, w = weg(i, WEG, 168, ((58, 108, 122), (70, 130, 146), (54, 92, 104), (88, 150, 164)), 5, (104, 162, 210))
    oben = leer(); oben[:124] = 1; i = tupfen(i, oben & (1 - band(WEG, 190)), [(60, 92, 86), (66, 112, 108), (52, 76, 70), (76, 130, 130)], 170, (14, 32), 12); i, _ = mauer(i, O0, 152, 0, 420, 31, SAND, (54, 72, 98), 34, 26); i, _ = mauer(i, O0, 152, 624, B, 32, SAND, (54, 72, 98), 34, 26)
    for n, (x, y, a, b) in enumerate(((50, 310, 60, 34), (250, 306, 44, 24), (760, 306, 50, 28), (985, 312, 56, 32), (720, 470, 40, 22), (300, 760, 40, 22), (60, 810, 58, 32), (690, 740, 36, 20), (960, 1080, 60, 34), (720, 1110, 44, 24), (330, 1090, 40, 22), (60, 1080, 50, 28), (280, 1420, 46, 26), (700, 1380, 40, 22), (985, 1390, 52, 30), (300, 1660, 44, 26), (60, 1800, 60, 34), (690, 1760, 50, 28), (940, 1770, 60, 32))): i = polster(i, x, y, a, b, 40 + n, (HERBST, OLIVGRUEN, HERBST)[n % 3], (5, 10))
    for n, (x, y, a, b) in enumerate(((330, 500, 36, 24), (120, 470, 28, 18), (900, 720, 34, 22), (680, 1180, 28, 18), (240, 1130, 34, 22), (275, 1152, 18, 12), (820, 1330, 36, 24), (330, 1560, 30, 20), (860, 1740, 40, 26), (905, 1758, 22, 14), (250, 1790, 42, 27), (610, 1790, 24, 16), (700, 560, 26, 17))): i = stein(i, x, y, a, b, SAND[n % 5], n + 5)
    for n in range(96):
        x, y = int(r.integers(8, B - 8)), int(r.integers(330, 1830))
        if not w[y, x]: halme(i, x, y, int(r.integers(5, 11)), int(r.integers(16, 32)), 500 + n, ((70, 128, 136), (86, 152, 164), (108, 176, 196)))
    for n in range(150):                                                                               # gefallenes Laub, am dichtesten bei den Zeilen
        k = list(ZEILEN)[n % 4]; p = zeile(k)[0](r.uniform(0, 1)) + (r.normal() * 40, r.uniform(8, 90)); weinblatt(i, p[0], p[1], r.uniform(6, 10), r.uniform(0, 360), (GELB, ORANGE, ROT)[r.integers(3)][r.integers(2, 5)])
    for k, s in (("vier", 19), ("drei", 17), ("zwei", 15), ("eins", 13)): i = rebgestell(i, k, s)
    i = fass(i, 118, 1700, 62, 128, 3); i = fass(i, 236, 1734, 56, 112, 4); return laube(i)

OLIVGRUEN = np.array([(44, 60, 46), (58, 84, 66), (72, 110, 90), (92, 138, 118), (118, 166, 148), (148, 192, 176)], float)
def voll_malen(i):
    i = laube_laub(i)
    for k, f, art, s in (("vier", ORANGE, "blau", 9), ("drei", GELB, "rot", 7), ("zwei", ORANGE, "hell", 5), ("eins", GELB, "blau", 3)): i = laubwand(i, k, f, art, s)
    return i

if __name__ == "__main__":
    g = grund_malen(np.zeros((H, B, 3), np.uint8)); cv2.imwrite("garten/bau/vorgabe/wein-grund.webp", voll_malen(g.copy()), [cv2.IMWRITE_WEBP_QUALITY, 93]); cv2.imwrite("garten/bau/vorgabe/wein-grund-leer.webp", g, [cv2.IMWRITE_WEBP_QUALITY, 93])
