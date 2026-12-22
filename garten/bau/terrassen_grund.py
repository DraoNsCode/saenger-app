# Grundlage der Sonnenblumen-Terrassen (22.12.2026, Vorschlag von Claude): python garten/bau/terrassen_grund.py -> vorgabe/terrassen-grund.webp
# Drei Stufen am Hang mit geschwungenen Trockenmauern. Unten Kapuzinerkresse, die über die Mauer hängt, darüber Dahlien, oben Sonnenblumen.
from werkzeug import *
ERDE = (58, 92, 158)
WEG = [(520, -20), (520, 120), (522, 330), (470, 480), (405, 610), (385, 720), (330, 870), (292, 1010), (296, 1110), (330, 1230), (480, 1350), (628, 1450), (668, 1560), (655, 1670), (570, 1770), (510, 1880)]
# Oberkanten der Mauern: jede anders geschwungen
O0 = lambda x: 112 + 5 * np.sin(x / 90)
O1 = lambda x: 596 + 26 * np.sin(x / 210 + .6) - x * .022
O2 = lambda x: 1056 - 24 * np.sin(x / 260) + x * .03
O3 = lambda x: 1500 + 22 * np.sin(x / 190 + 2) - x * .012
GELB, ROT, ORANGE = (42, 194, 246), (44, 36, 172), (40, 122, 240)

def sonnenblume(i, x, fuss, hoch, q, seed):
    r = np.random.default_rng(seed); kopf = np.array([x + r.normal() * 14, fuss - hoch]); st = linie([(x, fuss), (x + r.normal() * 10, fuss - hoch * .5), kopf + [0, q * .3]], 30); cv2.polylines(i, [np.int32(st)], False, (58, 122, 96), 11, cv2.LINE_AA); cv2.polylines(i, [np.int32(st - [3, 0])], False, (86, 160, 134), 4, cv2.LINE_AA)
    for k in range(4):
        p = st[int(4 + k * 5.5)]; s = 1 if k % 2 else -1; g = q * r.uniform(.62, .86); f = np.array([(62, 128, 98), (74, 150, 122), (54, 108, 82)][r.integers(3)]); blatt(i, p[0] + s * g * .78, p[1] + g * .06, g * .8, g * .42, s * 24, f); blatt(i, p[0] + s * g * .72, p[1] - g * .04, g * .6, g * .2, s * 24, f * 1.14)
    for ring_, g, f in ((0, 1, (30, 150, 226)), (11, .86, GELB)):
        for w in np.arange(0, 360, 21) + ring_ + r.uniform(0, 8): a = np.radians(w); blatt(i, kopf[0] + np.cos(a) * q * .66 * g, kopf[1] + np.sin(a) * q * .56 * g, q * .36, q * .14, np.degrees(np.arctan2(np.sin(a) * .85, np.cos(a))), np.array(f) * r.uniform(.92, 1.06))
    blatt(i, *kopf, q * .42, q * .35, 0, np.array((30, 52, 84))); blatt(i, kopf[0] - q * .07, kopf[1] - q * .07, q * .27, q * .2, 0, np.array((44, 78, 122)))

def dahlie(i, x, y, q, seed):
    r = np.random.default_rng(seed); f = np.array(ROT) * r.uniform(.9, 1.14)
    for g, n, h in ((1, 13, .72), (.7, 10, .95), (.42, 7, 1.2)):
        for w in np.arange(n) * 360 / n + r.uniform(0, 30): a = np.radians(w); blatt(i, x + np.cos(a) * q * .62 * g, y + np.sin(a) * q * .5 * g, q * .32 * g + 3, q * .2 * g + 2, w, f * h * (1.1 - .22 * np.sin(a)))
    blatt(i, x, y, q * .16, q * .13, 0, f * .7)

def kresse(i, x, y, q, seed):
    r = np.random.default_rng(seed); f = np.array(ORANGE) * r.uniform(.9, 1.05)
    for w in np.arange(0, 360, 72) + r.uniform(0, 72): a = np.radians(w); blatt(i, x + np.cos(a) * q * .5, y + np.sin(a) * q * .42, q * .46, q * .38, w, f * (1.05 - .1 * np.sin(a)))
    blatt(i, x, y, q * .18, q * .15, 0, np.array((30, 60, 180)))

def balken(i, a, b, d, f=(74, 106, 140)):
    a, b = np.array(a, float), np.array(b, float); cv2.line(i, tuple(np.int32(a + [0, d * .3])), tuple(np.int32(b + [0, d * .3])), (np.array(f) * .62).tolist(), int(d), cv2.LINE_AA); cv2.line(i, tuple(np.int32(a)), tuple(np.int32(b)), f, int(d * .8), cv2.LINE_AA); cv2.line(i, tuple(np.int32(a - [0, d * .2])), tuple(np.int32(b - [0, d * .2])), np.clip(np.array(f) * 1.24, 0, 255).tolist(), max(2, int(d * .25)), cv2.LINE_AA)

PERG = dict(l=394, r=652, vorn=404, hinten=292, hoch=246)                                            # Pfostenfüße und Höhe
def pergola(i):
    p = PERG; i = schatten(i, vieleck((H, B), [(p["l"] + 40, p["hinten"] + 20), (p["r"] + 110, p["hinten"] + 20), (p["r"] + 120, p["vorn"] + 40), (p["l"] + 50, p["vorn"] + 40)]), .72, 9)
    for y in ("hinten", "vorn"):
        for x in ("l", "r"): cv2.line(i, (p[x] + 5, p[y]), (p[x] + 5, p[y] - p["hoch"]), (48, 70, 96), 22, cv2.LINE_AA); cv2.line(i, (p[x], p[y]), (p[x], p[y] - p["hoch"]), (84, 118, 152), 17, cv2.LINE_AA)
    for x in ("l", "r"): balken(i, (p[x], p["hinten"] - p["hoch"] - 14), (p[x], p["vorn"] - p["hoch"] + 14), 20)
    for k in range(5): y = np.interp(k, (0, 4), (p["hinten"], p["vorn"])) - p["hoch"] - 6; balken(i, (p["l"] - 34, y), (p["r"] + 34, y), 15, (86, 120, 154))
    return i

def grund_malen(i):
    i = boden(i, ERDE, 3); yy, xx = np.mgrid[:H, :B]; r = np.random.default_rng(8)
    # Licht und Schatten hoher Bäume
    baum = leer()
    for n, (x, y, a, b) in enumerate(((90, 760, 190, 60), (900, 1230, 170, 60), (120, 1290, 170, 50), (820, 1790, 190, 60), (180, 1760, 170, 50), (960, 740, 120, 36))):
        for k in range(7): baum |= rund(x + r.normal() * a * .5, y + r.normal() * b * .5, a * r.uniform(.3, .55), b * r.uniform(.4, .7), n * 9 + k, .12)
    i = schatten(i, baum, .78, 7)
    i, w = weg(i, WEG, 168, ((66, 126, 132), (58, 112, 116), (78, 146, 152)))
    # Mauern und Stufen, von hinten nach vorn
    oben = leer(); oben[:112] = 1; i = tupfen(i, oben & (1 - band(WEG, 190)), [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)], 170, (14, 32), 12)
    i, _ = mauer(i, O0, 150, 0, 412, 31); i, _ = mauer(i, O0, 150, 636, B, 32)
    for ok, hoch, (a, b), mitte, n, s in ((O1, 96, (300, 500), (404, 388), 5, 33), (O2, 112, (196, 392), (294, 300), 5, 35), (O3, 124, (560, 768), (662, 668), 6, 37)):
        i, _ = mauer(i, ok, hoch, 0, a, s); i, _ = mauer(i, ok, hoch, b, B, s + 1); y = ok((a + b) / 2); i, _ = stufen(i, mitte, 178, y - 4, hoch + 12, n, s)
    # Kräuterpolster, Gräser und Steine beleben den Boden, ohne eigene Blüten
    for n, (x, y, a, b) in enumerate(((60, 830, 74, 40), (150, 905, 50, 28), (740, 500, 54, 28), (640, 545, 40, 22), (985, 860, 50, 30), (560, 1240, 60, 32), (700, 1265, 42, 24), (110, 1260, 60, 30), (470, 1235, 34, 18), (870, 1700, 74, 40), (330, 1720, 64, 34), (90, 1700, 60, 36), (430, 1790, 38, 22), (985, 1420, 44, 26))):
        i = schatten(i, rund(x + 8, y + b * .7, a, b * .6, n), .62, 5); nx, ny = (xx - x) / a, (yy - y) / b; d = nx ** 2 + ny ** 2; i = laub(i, (d < 1).astype(np.uint8), np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1) * .75 + .1, 90 + n, 1 / 24, (5, 9), KRAUT if n % 3 else STUFEN)
    for n, (x, y, a, b) in enumerate(((205, 860, 30, 20), (120, 960, 40, 27), (165, 985, 22, 15), (930, 900, 30, 20), (590, 505, 24, 16), (820, 1240, 34, 22), (860, 1262, 20, 14), (420, 1255, 20, 13), (250, 1770, 38, 25), (292, 1796, 22, 15), (760, 1720, 30, 20), (930, 1790, 44, 28), (700, 1330, 24, 16), (560, 1470, 22, 15))): i = stein(i, x, y, a, b, STEINE[n % 6], n + 5)
    for n in range(80):
        x, y = int(r.integers(8, B - 8)), int(r.integers(300, 1830))
        if w[y, x] or i[y, x].astype(int)[2] - i[y, x].astype(int)[1] < 34: continue
        halme(i, x, y, int(r.integers(5, 11)), int(r.integers(16, 32)), 500 + n, ((70, 132, 134), (88, 158, 164), (110, 178, 192)))
    i = laubbaum(i, 868, 1440, 90, 150, 170, OLIVE, 61)                                              # Olivenbaum auf der ersten Stufe
    for x, y, g, s in ((70, 1000, 0, 1), (955, 1650, 46, 2), (40, 1600, 0, 3)):
        if g: farn(i, x, y, g, s)
    unten = leer(); unten[1800:] = 1; unten &= 1 - cv2.dilate(band(WEG, 176), np.ones((21, 21), np.uint8)); return tupfen(i, unten & ((xx < 330) | (xx > 700)), [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)], 120, (14, 30), 13)

KRAUT = np.array([(58, 78, 62), (76, 104, 84), (98, 132, 112), (124, 158, 140), (152, 184, 168), (178, 206, 194)], float)
OLIVE = np.array([(54, 74, 60), (72, 98, 80), (96, 126, 106), (124, 154, 136), (154, 182, 166), (184, 206, 194)], float)

def beet(i, x0, x1, ok, tief, seed):
    """Dunkle, geharkte Pflanzerde hinter der Mauerkante."""
    xs = np.linspace(x0, x1, 40); m = vieleck((H, B), np.concatenate([np.stack([xs, [ok(x) - 14 for x in xs]], 1), np.stack([xs, [ok(x) - tief - 16 * np.sin((x - x0) / (x1 - x0) * np.pi) for x in xs]], 1)[::-1]]))
    i = weich(i, m, np.full_like(i, (44, 62, 92)), 5); return tupfen(i, m, [(38, 54, 80), (52, 74, 108), (46, 66, 98)], 130, (8, 22), seed)

BEETE = {"eins": (24, 520, O3, 116, 1), "zwei": (470, 985, O2, 150, 2), "drei": (-10, 330, O1, 108, 3)}

def leer_malen(i):
    for k in BEETE.values(): i = beet(i, *k)
    return pergola(i)

def voll_malen(i):
    i = leer_malen(i); r = np.random.default_rng(12); yy, xx = np.mgrid[:H, :B]
    # Sonnenblumen: hohe Reihe, unregelmäßig, hinten zuerst
    i = schatten(i, rund(215, 555, 210, 40, 4), .6, 10)
    for n, (x, dy, h, q) in enumerate(((52, 58, 318, 56), (165, 66, 352, 62), (268, 60, 300, 54), (8, 36, 250, 58), (112, 34, 262, 66), (222, 36, 240, 60), (322, 34, 214, 52), (62, 18, 168, 48), (176, 16, 160, 52), (276, 14, 138, 44))): sonnenblume(i, x, O1(x) - dy, h, q, 70 + n)
    # Dahlien: dichter halbhoher Busch mit welligem Umriss
    xs = np.linspace(480, 985, 30); kr = np.array([O2(x) - 150 - 58 * np.sin((x - 480) / 505 * np.pi) - 22 * np.sin(x / 38) for x in xs]); m = vieleck((H, B), np.concatenate([np.stack([xs, kr], 1), np.stack([xs, [O2(x) - 24 for x in xs]], 1)[::-1]])); i = schatten(i, np.roll(m, (14, 34), (0, 1)), .62, 9)
    i = laub(i, m, np.clip(.72 - (yy - 860) / 330 + .1 * np.sin(xx / 31), .06, .9), 41, 1 / 30, (8, 15)); fest = []; my, mx = np.where(cv2.erode(m, np.ones((31, 31), np.uint8)) > 0)
    for _ in range(4000):
        k = r.integers(len(my)); p = (mx[k], my[k])
        if all(np.hypot(p[0] - a, (p[1] - b) * 1.15) > 62 for a, b in fest): fest.append(p)
        if len(fest) > 22: break
    for n, (x, y) in enumerate(sorted(fest, key=lambda p: p[1])): dahlie(i, x, y, r.uniform(27, 40), 200 + n)
    # Kapuzinerkresse: flaches Polster, das in Ranken über die Mauer hängt
    xs = np.linspace(26, 520, 60); ob = [O3(x) - 92 - 14 * np.sin(x / 40) for x in xs]; un = [O3(x) + 30 + 52 * abs(np.sin(x / 61 + .4)) ** 1.6 + 22 * np.sin(x / 23) for x in xs]; m = vieleck((H, B), np.concatenate([np.stack([xs, ob], 1), np.stack([xs, un], 1)[::-1]])); i = schatten(i, np.roll(m, (12, 12), (0, 1)), .62, 6)
    i = laub(i, m, np.clip(.62 - (yy - 1500) / 420, .1, .8), 43, 1 / 60, (6, 10)); my, mx = np.where(m > 0)
    for n in np.sort(r.integers(0, len(my), 330)):                                                     # runde, helle Blätter
        q = r.uniform(12, 21); f = np.array([(82, 152, 118), (96, 172, 140), (68, 130, 98), (112, 188, 160)][r.integers(4)], float) * (1.06 if my[n] < 1500 else .9); blatt(i, mx[n], my[n], q, q * .82, 0, f * .86); blatt(i, mx[n] - 2, my[n] - 3, q * .8, q * .6, 0, f)
    fest = []
    for _ in range(4000):
        k = r.integers(len(my)); p = (mx[k], my[k])
        if all(np.hypot(p[0] - a, p[1] - b) > 38 for a, b in fest): fest.append(p)
        if len(fest) > 36: break
    for n, (x, y) in enumerate(fest): kresse(i, x, y, r.uniform(19, 27), 300 + n)
    # Prunkwinden auf der Pergola
    p = PERG; o = p["hinten"] - p["hoch"]; u = p["vorn"] - p["hoch"]; xs = np.linspace(p["l"] - 44, p["r"] + 44, 40); m = vieleck((H, B), np.concatenate([np.stack([xs, o - 14 + 9 * np.sin(xs / 19)], 1), np.stack([xs, u + 22 + 14 * np.sin(xs / 27)], 1)[::-1]]))
    for x, l in ((p["l"], 190), (p["r"], 160)): m |= vieleck((H, B), [(x - 34, u), (x + 34, u), (x + 22 + 6, u + l * .6), (x + 10, u + l), (x - 16, u + l * .9), (x - 30, u + l * .5)])
    i = laub(i, m, np.clip(.78 - (yy - 60) / 420 + .08 * np.sin(xx / 21), .1, .9), 44, 1 / 32, (8, 14)); return bluete(i, m, (214, 108, 66), 74, 45, (14, 20))

if __name__ == "__main__":
    g = grund_malen(np.zeros((H, B, 3), np.uint8)); cv2.imwrite("garten/bau/vorgabe/terrassen-grund.webp", voll_malen(g.copy()), [cv2.IMWRITE_WEBP_QUALITY, 93]); cv2.imwrite("garten/bau/vorgabe/terrassen-grund-leer.webp", leer_malen(g.copy()), [cv2.IMWRITE_WEBP_QUALITY, 93])
