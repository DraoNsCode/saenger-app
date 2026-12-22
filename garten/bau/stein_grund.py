# Grundlage des Steingartens am Bach (22.12.2026, Vorschlag von Claude): python garten/bau/stein_grund.py -> vorgabe/stein-grund.webp
# Heller Kalkstein, rechts ein Bach, vier große Felsgruppen mit Bergblumen, oben eine Felswand mit Wasserfall und Becken.
from werkzeug import *
from lavendel_grund import baumschatten, polster, busch
FELS = (168, 160, 150)
WEG = [(530, -20), (530, 120), (548, 290), (620, 430), (624, 560), (530, 710), (428, 850), (430, 985), (548, 1110), (616, 1230), (556, 1360), (438, 1480), (404, 1590), (446, 1720), (510, 1840), (513, 1890)]
BACH = [(1030, 300), (985, 420), (972, 560), (1002, 720), (992, 880), (1010, 1040), (984, 1200), (1004, 1350), (972, 1510), (930, 1660), (884, 1780), (872, 1890)]
GRUPPEN = {"eins": (732, 1560, 218, 116, 3), "zwei": (222, 1232, 214, 118, 5), "drei": (742, 912, 206, 112, 7), "vier": (218, 716, 208, 116, 9)}       # Enzian, Steinnelken, Trollblumen, Alpenrosen
GRAU = ((176, 176, 170), (158, 160, 156), (190, 192, 186), (146, 150, 150), (168, 172, 174))
KIEFER = np.array([(46, 58, 34), (54, 76, 46), (66, 98, 64), (84, 122, 86), (108, 150, 114), (136, 176, 144)], float)

def fels(i, x, y, a, h, seed, f=None, moos=True):
    """Kantiger Felsblock von schräg oben: helle Oberseite, mittlere Vorderseite, dunkle rechte Seite, ein paar Risse."""
    r = np.random.default_rng(seed); f = np.array(GRAU[r.integers(5)] if f is None else f, float) * r.uniform(.92, 1.06); j = lambda p, w=.05: np.int32(np.array(p) * [a, h] + r.normal(0, w * a * .7, (len(p), 2)) + [x, y]); i = schatten(i, rund(x + a * .42, y + h * .12, a * 1.12, h * .42 + 8, seed, .08), .56, 6)
    p = np.array([(-1, .02), (-.9, -.55), (-.5, -.95), (.14, -1.02), (.68, -.78), (1, -.22), (.94, .12), (.34, .3), (-.5, .24)]) + r.normal(0, .045, (9, 2)); mi = np.array([(-.34, -.4), (.4, -.46)]) + r.normal(0, .05, (2, 2)); q = lambda *k: np.int32(np.array([p[n] if n < 9 else mi[n - 9] for n in k]) * [a, h] + [x, y])
    cv2.fillPoly(i, [q(0, 1, 2, 3, 4, 5, 6, 7, 8)], np.clip(f * .84, 0, 255).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [q(4, 5, 6, 7, 10)], (f * .64).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [q(1, 2, 3, 4, 10, 9)], np.clip(f * 1.16, 0, 255).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [q(0, 1, 9, 8)], (f * .95).tolist(), cv2.LINE_AA)
    for _ in range(5): u = r.uniform(-.7, .5); v = r.uniform(-.8, .1); blatt(i, x + u * a, y + v * h, a * r.uniform(.08, .2), h * r.uniform(.03, .08), r.normal() * 20, f * r.choice((.78, 1.22)))
    for _ in range(2): u = r.uniform(-.5, .6); cv2.polylines(i, [np.int32([(x + u * a, y - .5 * h), (x + (u + .06) * a, y - .2 * h), (x + (u + r.normal() * .08) * a, y + .16 * h)])], False, (f * .54).tolist(), 3, cv2.LINE_AA)
    return tupfen(i, rund(x - a * .2, y - h * .72, a * .5, h * .14, seed), [(92, 146, 128), (108, 164, 148), (78, 124, 108)], 9, (4, 10), seed) if moos else i

def steine(k):
    """Blöcke einer Gruppe: (x, y, halbe Breite, Höhe), hinten zuerst, unregelmäßig, mit Lücken für die Blumen."""
    x, y, a, b, s = GRUPPEN[k]; r = np.random.default_rng(s); z = [(-.6, -.5, .36, 118), (.06, -.66, .4, 158), (.68, -.4, .33, 120), (-.8, .24, .27, 84), (-.12, .14, .33, 104), (.52, .3, .33, 100), (.92, .42, .17, 50), (-.42, .74, .26, 62), (.2, .84, .22, 48)]
    if s % 4 == 1: z = [(-u, v, c, h) for u, v, c, h in z]
    return sorted([(x + (u + r.normal() * .05) * a, y + (v + r.normal() * .05) * b, c * a * r.uniform(.92, 1.12), h * r.uniform(.88, 1.12)) for u, v, c, h in z], key=lambda p: p[1])

def gruppe(i, k):
    x, y, a, b, s = GRUPPEN[k]; m = rund(x, y - 4, a * 1.02, b * 1.02, s, .08); i = schatten(i, rund(x + 20, y + 16, a * 1.05, b * 1.04, s), .72, 7); f = np.array((66, 86, 112), float); i = weich(i, m, np.full_like(i, f), 4); i = tupfen(i, m, [f * .84, f * 1.18, f * 1.06, f * .92], 150, (8, 20), s)
    for n, q in enumerate(steine(k)): i = fels(i, *q, 100 * s + n)
    return i

def luecken(k, zahl, seed, auf=.5):
    """Polster zwischen und auf den Felsen: an den Fugen der Blöcke, manche hängen über die Kante."""
    x, y, a, b, s = GRUPPEN[k]; r = np.random.default_rng(seed); st = steine(k); z = []
    for u, v, c, h in st:
        for w, dy in ((-.72, .16), (.5, .3)): z.append((u + w * c + r.normal() * 7, v + dy * h * .7 + r.normal() * 5, r.uniform(36, 56)))
        if r.random() < auf: z.append((u + r.normal() * c * .3, v - h * .8, r.uniform(28, 42)))
    for _ in range(zahl): w, q = r.uniform(0, 6.28), np.sqrt(r.uniform(.1, 1)); z.append((x + np.cos(w) * a * .96 * q, y + np.sin(w) * b * .96 * q, r.uniform(34, 58)))
    return sorted(z, key=lambda p: p[1])

def enzian(i):
    r = np.random.default_rng(21)
    for n, (x, y, q) in enumerate(luecken("eins", 6, 3, .3)):
        i = polster(i, x, y, q, q * .5, 300 + n, STUFEN, (6, 11))
        for _ in range(int(q * .24)):
            u, v = x + r.normal() * q * .42, y - 6 + r.normal() * q * .2; f = np.array(((200, 78, 32), (180, 60, 26), (218, 104, 50))[r.integers(3)], float); g = r.uniform(11, 15); blatt(i, u, v + g * .7, g * .4, g * .8, 0, f * .62)
            for w in np.arange(0, 360, 72) + r.uniform(0, 72): c = np.radians(w); blatt(i, u + np.cos(c) * g * .52, v + np.sin(c) * g * .4, g * .5, g * .3, w, f * (1.05 - .14 * np.sin(c)))
            blatt(i, u, v, 3, 2.6, 0, (236, 214, 190))
    return i

def nelken(i):
    r = np.random.default_rng(22)
    for n, (x, y, q) in enumerate(luecken("zwei", 6, 4, .5)):
        i = polster(i, x, y, q * 1.08, q * .52, 340 + n, np.array([(70, 84, 62), (90, 108, 84), (112, 134, 108), (136, 160, 136), (162, 184, 164), (188, 206, 190)], float), (4, 8))
        for _ in range(int(q * .62)):
            u, v = x + r.normal() * q * .5, y - 5 + r.normal() * q * .24; f = np.array(((160, 116, 232), (178, 142, 240), (140, 92, 216), (196, 170, 246))[r.integers(4)], float); g = r.uniform(6.5, 9.5)
            for w in np.arange(0, 360, 72) + r.uniform(0, 72): c = np.radians(w); blatt(i, u + np.cos(c) * g * .55, v + np.sin(c) * g * .42, g * .46, g * .38, w, f)
            blatt(i, u, v, 2, 2, 0, (110, 60, 176))
    return i

def trollblumen(i):
    r = np.random.default_rng(23)
    for n, (x, y, q) in enumerate(luecken("drei", 5, 5, .2)):
        i = polster(i, x, y, q, q * .55, 380 + n, STUFEN, (8, 14))
        for _ in range(int(q * .15)):
            u, v = x + r.normal() * q * .46, y - 24 + r.normal() * q * .28; g = r.uniform(13, 18); f = np.array((44, 200, 246), float) * r.uniform(.92, 1.04); cv2.line(i, (int(x + (u - x) * .6), int(y)), (int(u), int(v)), (76, 140, 104), 4, cv2.LINE_AA); blatt(i, u, v, g, g * .9, 0, f * .78); blatt(i, u - 2, v - 2, g * .84, g * .74, 0, f); blatt(i, u - g * .3, v - g * .3, g * .4, g * .3, -20, np.minimum(f * 1.12, 255)); cv2.ellipse(i, (int(u), int(v)), (int(g * .6), int(g * .7)), 0, 20, 160, (f * .74).tolist(), 2, cv2.LINE_AA)
    return i

def alpenrosen(i):
    r = np.random.default_rng(24)
    for n, (x, y, q) in enumerate(luecken("vier", 4, 6, .2)):
        i = polster(i, x, y - 8, q * 1.08, q * .68, 420 + n, KIEFER, (7, 12))
        for _ in range(int(q * .13)):
            u, v = x + r.normal() * q * .5, y - 16 + r.normal() * q * .32
            for _ in range(7): blatt(i, u + r.normal() * 8, v + r.normal() * 6, r.uniform(6, 9), r.uniform(5, 7), r.uniform(0, 180), np.array(((64, 44, 206), (86, 66, 224), (50, 32, 176))[r.integers(3)], float) * r.uniform(.92, 1.08))
    return i

FALL = dict(x=296, becken=(300, 404, 142, 52))
def wand(i, x0, x1, seed):
    """Felswand als obere Grenze: zwei Reihen großer Blöcke, unregelmäßige Oberkante."""
    r = np.random.default_rng(seed)
    for fuss, h, br in ((214, 128, 74), (292, 122, 84)):
        x = x0 + 26
        while x < x1 - 14: a = r.uniform(.72, 1.25) * br; m = min(x + a * .7, x1 - a * .55); i = fels(i, m, fuss + r.normal() * 7, a, h * r.uniform(.88, 1.14), int(seed * 100 + x), np.array(GRAU[r.integers(5)]) * .94); x += a * 1.5
    return i

def stufenfels(i):
    """Felsstufen, über die später das Wasser fällt, und ein Becken aus Steinen davor. Hier noch trocken."""
    x = FALL["x"]; f = np.array((150, 156, 156), float)
    for y, b, h in ((150, 64, 74), (214, 76, 66), (276, 92, 66), (338, 106, 62)):
        v = np.array([(x - b, y - h * .34), (x + b, y - h * .38), (x + b + 8, y), (x + b, y + h * .62), (x - b, y + h * .62), (x - b - 8, y)]); cv2.fillPoly(i, [np.int32(v)], (f * .58).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32([v[0], v[1], v[2], v[5]])], (f * 1.02).tolist(), cv2.LINE_AA)
    u, v, a, b = FALL["becken"]; i = schatten(i, rund(u + 10, v + 12, a + 16, b + 14, 4), .66, 6); i = weich(i, rund(u, v, a, b, 4), np.full_like(i, (104, 118, 128)), 2); i = tupfen(i, rund(u, v, a - 8, b - 6, 4), [(120, 136, 146), (92, 106, 116), (138, 152, 160)], 60, (6, 14), 4)
    for n, w in enumerate(np.linspace(-20, 200, 13)): c = np.radians(w); i = stein(i, u + (a + 6) * np.cos(c), v + (b + 6) * np.sin(c), 27, 18, GRAU[n % 5], n + 40, False)
    return i

def wasser_dazu(i):
    """Wasserfall in Stufen und blaues Becken."""
    x = FALL["x"]; u, v, a, b = FALL["becken"]; r = np.random.default_rng(9); i = weich(i, rund(u, v, a - 4, b - 4, 4), np.full_like(i, (176, 140, 64)), 2); i = weich(i, rund(u, v + 8, a * .7, b * .5, 4), np.full_like(i, (190, 164, 92)), 8)
    for y, w, h in ((120, 42, 64), (180, 50, 66), (242, 58, 66), (304, 66, 84)):
        cv2.fillPoly(i, [np.int32([(x - w, y), (x + w, y - 3), (x + w + 7, y + h), (x - w - 7, y + h)])], (222, 200, 150), cv2.LINE_AA)
        for _ in range(17): s = x + r.uniform(-.95, .95) * w; cv2.line(i, (int(s), int(y + r.uniform(0, 12))), (int(s + r.normal() * 3), int(y + h * r.uniform(.6, 1))), [(248, 244, 232), (240, 226, 196), (206, 176, 116)][r.integers(3)], int(r.integers(3, 8)), cv2.LINE_AA)
        blatt(i, x, y + h, w + 10, 8, 0, (250, 248, 240))
    for _ in range(26): blatt(i, x + r.normal() * 50, v - b * .42 + r.normal() * 9, r.uniform(8, 18), r.uniform(4, 8), 0, (250, 248, 240))
    for k in (.5, .74): cv2.ellipse(i, (u, v + 8), (int(a * k), int(b * k * .8)), 0, 10, 170, (224, 206, 160), 3, cv2.LINE_AA)
    return i

def bach(i):
    r = np.random.default_rng(14); br = [120, 132, 124, 142, 126, 140, 130, 146, 132, 140, 150, 160]; m = band(BACH, br, 6, 7); ufer = band(BACH, np.array(br) + 34, 6, 7); i = weich(i, ufer, np.full_like(i, (104, 134, 126)), 4); i = tupfen(i, ufer, [(86, 132, 112), (110, 160, 142), (120, 130, 126), (72, 106, 92)], 420, (7, 17), 6)
    i = weich(i, m, np.full_like(i, (156, 118, 52)), 3); q = linie(BACH, 400)
    for _ in range(90):
        a = r.integers(0, 340); v = r.uniform(-.44, .44) * 128; cv2.polylines(i, [np.int32(q[a:a + r.integers(14, 50)] + [v, 0])], False, [(178, 144, 76), (138, 98, 40), (196, 168, 106), (222, 208, 170)][r.choice(4, p=(.36, .34, .2, .1))], int(r.integers(3, 11)), cv2.LINE_AA)
    t = np.gradient(q, axis=0); t /= np.hypot(*t.T)[:, None]
    for k in range(6, 400, 11):
        for s in (-1, 1):
            if r.random() < .7: p = q[k] + s * np.array((-t[k, 1], t[k, 0])) * (r.uniform(66, 84)); i = stein(i, p[0], p[1], r.uniform(15, 34), r.uniform(11, 21), GRAU[r.integers(5)], int(k + 7 + s), r.random() < .5)
    for x, y in ((968, 640), (1004, 1105), (965, 1450), (905, 1720)): i = stein(i, x, y, 24, 15, GRAU[1], x, False); cv2.ellipse(i, (x, y + 12), (32, 9), 0, 10, 170, (236, 226, 200), 3, cv2.LINE_AA)
    return i

def platte(i, x, y, a, b, seed):
    """Flache Kalksteinplatte im Boden, von oben."""
    r = np.random.default_rng(seed); w = np.sort(r.uniform(0, 6.28, 7)); v = np.stack([x + a * np.cos(w) * r.uniform(.84, 1.06, 7), y + b * np.sin(w) * r.uniform(.84, 1.06, 7)], 1); f = np.array(FELS) * r.uniform(1.0, 1.2); cv2.fillPoly(i, [np.int32(v + [3, 6])], (f * .6).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(v)], np.clip(f, 0, 255).tolist(), cv2.LINE_AA); cv2.polylines(i, [np.int32(v[:4])], False, np.clip(f * 1.12, 0, 255).tolist(), 3, cv2.LINE_AA)

def latsche(i, x, y, q, seed):
    """Niedrige Bergkiefer."""
    r = np.random.default_rng(seed); i = busch(i, x, y, q, q * .66, seed, KIEFER, (5, 9))
    for _ in range(70): u, v = r.uniform(-.95, .95), r.uniform(-.8, .7); w = -90 + u * 40 + r.normal() * 14; cv2.line(i, (int(x + u * q), int(y + v * q * .6)), (int(x + u * q + np.cos(np.radians(w)) * 20), int(y + v * q * .6 + np.sin(np.radians(w)) * 20)), KIEFER[r.integers(2, 6)].tolist(), 3, cv2.LINE_AA)
    return i

def grund_malen(i):
    i = boden(i, FELS, 5, (24, 74)); r = np.random.default_rng(8); f = np.array(FELS, float)
    for _ in range(3400): blatt(i, r.uniform(0, B), r.uniform(0, H), r.uniform(2, 7), r.uniform(2, 4.5), r.normal() * 20, f * r.choice((.74, .86, 1.12, 1.24)) + r.normal(0, 4, 3))
    for n in range(190): platte(i, r.uniform(0, B), r.uniform(310, H), r.uniform(26, 74), r.uniform(14, 36), 2000 + n)
    i = baumschatten(i, ((110, 960, 200, 70), (690, 700, 170, 50), (700, 1270, 190, 60), (150, 1480, 210, 70), (250, 1740, 200, 70), (420, 470, 120, 40)), 4, .8); i, w = weg(i, WEG, 166, ((96, 134, 122), (120, 150, 140), (84, 112, 104), (134, 138, 138))); i = bach(i)
    oben = leer(); oben[:120] = 1; i = tupfen(i, oben & (1 - band(WEG, 190)), [(62, 92, 66), (70, 112, 88), (54, 76, 52), (80, 130, 108)], 190, (14, 32), 12)
    i = wand(i, 0, 436, 3); i = wand(i, 636, B, 4); i = stufenfels(i)
    for n, (x, y, a, b) in enumerate(((60, 356, 50, 26), (470, 330, 34, 18), (690, 330, 44, 24), (790, 342, 40, 22), (50, 905, 60, 32), (330, 905, 36, 20), (700, 700, 44, 24), (610, 790, 34, 18), (800, 1120, 54, 30), (690, 1080, 36, 20), (60, 1420, 60, 34), (250, 1420, 44, 24), (700, 1340, 46, 26), (860, 1330, 36, 20), (300, 1640, 48, 28), (70, 1780, 66, 38), (640, 1770, 56, 32), (750, 1810, 50, 28), (330, 1800, 44, 26))): i = polster(i, x, y, a, b, 40 + n, (STUFEN, KIEFER, STUFEN)[n % 3], (4, 9))
    for n, (x, y, a, h) in enumerate(((130, 372, 34, 42), (690, 372, 30, 36), (330, 960, 38, 44), (380, 505, 28, 32), (690, 1150, 44, 52), (740, 1172, 26, 30), (300, 1450, 34, 40), (250, 1690, 58, 70), (320, 1716, 36, 40), (690, 1700, 30, 34), (610, 640, 26, 30))): i = fels(i, x, y, a, h, n + 700)
    for n in range(64):
        x, y = int(r.integers(8, 900)), int(r.integers(340, 1830))
        if not w[y, x]: halme(i, x, y, int(r.integers(5, 10)), int(r.integers(14, 30)), 500 + n, ((84, 142, 118), (104, 168, 144), (128, 188, 168)))
    for k in ("vier", "drei", "zwei", "eins"): i = gruppe(i, k)
    i = latsche(i, 96, 1000, 84, 5); i = latsche(i, 110, 1690, 104, 6); return latsche(i, 800, 1250, 62, 8)

def voll_malen(i): return enzian(nelken(trollblumen(alpenrosen(wasser_dazu(i)))))

if __name__ == "__main__":
    g = grund_malen(np.zeros((H, B, 3), np.uint8)); cv2.imwrite("garten/bau/vorgabe/stein-grund.webp", voll_malen(g.copy()), [cv2.IMWRITE_WEBP_QUALITY, 93]); cv2.imwrite("garten/bau/vorgabe/stein-grund-leer.webp", g, [cv2.IMWRITE_WEBP_QUALITY, 93])
