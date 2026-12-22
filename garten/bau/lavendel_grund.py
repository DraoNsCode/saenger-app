# Grundlage des Lavendelgartens (22.12.2026, Vorschlag von Claude): python garten/bau/lavendel_grund.py -> vorgabe/lavendel-grund.webp
# Zartvioletter Kies, drei große runde Blütenkissen (Lavendel, Schafgarbe, Margeriten), Ölbäume, oben eine helle Mauer mit Bienenkörben auf Holzbänken.
from werkzeug import *
from abend_grund import einfassung
KIES = (186, 150, 164)
WEG = [(530, -20), (528, 120), (534, 300), (588, 440), (602, 570), (555, 710), (462, 850), (418, 980), (432, 1110), (530, 1240), (608, 1370), (598, 1500), (522, 1640), (500, 1760), (512, 1890)]
BEETE = {"eins": (232, 1398, 222, 138, 128, 3), "zwei": (782, 1000, 214, 130, 118, 5), "drei": (208, 690, 206, 124, 116, 8)}       # Mitte x, y, halbe Breite, halbe Tiefe, Höhe der Pflanzen
KALKSTEIN = ((178, 196, 206), (160, 178, 190), (190, 208, 216), (148, 166, 180), (170, 184, 200))
SILBER = np.array([(74, 88, 70), (98, 116, 94), (124, 146, 124), (152, 174, 154), (182, 202, 186), (206, 222, 210)], float)
OLIVE = np.array([(54, 74, 60), (72, 98, 80), (96, 126, 106), (124, 154, 136), (154, 182, 166), (184, 206, 194)], float)

def ballen(i, x, y, a, b, teile, seed, f, gross, dicht, rau=0.0, hell_=(.75, .1), tief=.66):
    """Laubballen mit Schatten, nur im Ausschnitt gerechnet, damit viele davon schnell gehen."""
    d = int(max(a, b) * 2 + 40); y0, y1, x0, x1 = max(0, int(y) - d), min(i.shape[0], int(y) + d), max(0, int(x) - d), min(i.shape[1], int(x) + d)
    if y1 - y0 < 4 or x1 - x0 < 4: return i
    j = i[y0:y1, x0:x1].copy(); yy, xx = np.mgrid[y0:y1, x0:x1]; r = np.random.default_rng(seed); j = schatten(j, (((xx - x - a * .24) / (a * 1.05)) ** 2 + ((yy - y - b * .55) / (b * .66)) ** 2 < 1).astype(np.uint8), tief, 5)
    for u, v, k in teile:
        u, v, p, q = x + u * a + r.normal() * 5, y + v * b, a * k * .8, b * k; nx, ny = (xx - u) / p, (yy - v) / q; w = nx ** 2 + ny ** 2 + rau * np.sin(9 * np.arctan2(ny, nx) + seed); m = (w < 1).astype(np.uint8)
        if m.any(): j = laub(j, m, np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - w, 0, 1)) * LICHT[2], 0, 1) * hell_[0] + hell_[1], seed + abs(int(u)), dicht, gross, f)
    i[y0:y1, x0:x1] = j; return i

def polster(i, x, y, a, b, n, f=STUFEN, gross=(4, 9)): return ballen(i, x, y, a, b, ((0, 0, 1), (-.7, .2, .55), (.75, .25, .6), (.1, .5, .62)), n, f, gross, 1 / 22)
def busch(i, x, y, a, b, n, f=STUFEN, gross=(8, 16)): return ballen(i, x, y, a, b, ((0, -.1, 1), (-.62, .2, .62), (.66, .22, .66), (.1, .42, .7)), n, f, gross, 1 / 46, .06, (.74, .08), .6)

def kies(i, f, seed, koerner=5200):
    """Kiesboden: weiche Farbfelder, darauf viele kleine Steinchen, hell und dunkel, in lockeren Zügen."""
    r = np.random.default_rng(seed); i = boden(i, f, seed, (26, 80)); f = np.array(f, float)
    for _ in range(koerner): blatt(i, r.uniform(0, B), r.uniform(0, H), r.uniform(2, 6), r.uniform(2, 4), r.normal() * 16, f * r.choice((.76, .86, 1.12, 1.22)) + r.normal(0, 4, 3))
    for _ in range(60):                                                                              # geharkte Züge
        x, y, l = r.uniform(0, B), r.uniform(300, H), r.uniform(60, 190); cv2.ellipse(i, (int(x), int(y)), (int(l), int(l * .3)), r.normal() * 8, 200, 330, np.clip(f * r.choice((.9, 1.08)), 0, 255).tolist(), int(r.integers(3, 8)), cv2.LINE_AA)
    return cv2.GaussianBlur(i, (0, 0), 1)

def baumschatten(i, orte, seed, stark=.8):
    """Schatten hoher Bäume: Gruppen kleiner Blattflecken mit Licht dazwischen."""
    r = np.random.default_rng(seed); m = leer()
    for x, y, a, b in orte:
        for _ in range(46): cv2.ellipse(m, (int(x + r.normal() * a * .5), int(y + r.normal() * b * .5)), (int(r.uniform(14, 40)), int(r.uniform(7, 17))), r.uniform(-30, 30), 0, 360, 1, -1)
    return schatten(i, m, stark, 4)

def beet_erde(i, x, y, a, b, seed, f=(52, 70, 100)):
    m = rund(x, y, a, b, seed, .05); f = np.array(f, float); i = weich(i, m, np.full_like(i, f), 3); return tupfen(i, m, [f * .84, f * 1.18, f * 1.06, f * .92], 170, (8, 22), seed), m

def rand_punkte(x, y, a, b, seed, von=0, bis=360, n=34):
    r = np.random.default_rng(seed); w = np.radians(np.linspace(von, bis, n)); k = 1 + np.convolve(r.normal(0, .035, n + 4), np.ones(5) / 5, "valid"); return np.stack([x + a * np.cos(w) * k, y + b * np.sin(w) * k], 1)

def buckel(seed):
    """Unregelmäßiger Umriss und Höhe eines Kissens: ein paar Ballen statt einer glatten Kuppel."""
    r = np.random.default_rng(seed * 7 + 1); p = r.uniform(0, 6.28, 3); m = [(r.uniform(-.7, .7), r.uniform(-.6, .5), r.uniform(.3, .55), r.uniform(-.42, .3)) for _ in range(6)]
    umfang = lambda w: 1 + .07 * np.sin(2 * w + p[0]) + .06 * np.sin(3 * w + p[1]) + .035 * np.sin(5 * w + p[2]); return umfang, lambda u, v: 1 + sum(k * np.exp(-((u - a) ** 2 + (v - b) ** 2) / (d * d)) for a, b, d, k in m)

def huegel(x, y, a, b, h, seed, d=0):
    """Fläche des Kissens mit demselben unregelmäßigen Umriss wie die Blüten."""
    f, g = buckel(seed); w = np.linspace(0, 6.28, 90); c, s = np.cos(w), np.sin(w); return vieleck((H, B), np.stack([x + a * c * f(w) + d * c, y + b * s * f(w) - h * np.clip(.28 - .22 * s, 0, 1) * g(c * .8, s * .8) + d * s], 1))

def kissen(x, y, a, b, h, zahl, seed):
    """Stellen in einem gewölbten Pflanzenkissen, von hinten nach vorn: Fuß, Spitze, Neigung, Licht."""
    r = np.random.default_rng(seed); z = []; f, g = buckel(seed)
    while len(z) < zahl:
        u, v = r.uniform(-1, 1, 2)
        if u * u + v * v > 1: continue
        k = np.sqrt(1 - .82 * (u * u + v * v)) * g(u, v); n = f(np.arctan2(v, u)); u, v = u * n, v * n; z.append((y + v * b, x + u * a, y + v * b - h * k * r.uniform(.86, 1.08), u, np.clip(.52 - .34 * u - .3 * v + .1 * r.normal(), 0, 1)))
    return sorted(z)

def lavendel(i, x, y, a, b, h, seed, zahl=760):
    r = np.random.default_rng(seed); i = schatten(i, rund(x + a * .3, y + b * .45, a * 1.02, b * .86, seed), .56, 9); m = huegel(x, y, a, b, h, seed, 6); yy, xx = np.mgrid[:H, :B]; i = laub(i, m, np.clip(.5 - (xx - x) / a * .2 - (yy - y + h * .3) / (b + h) * .34, .04, .8), seed, 1 / 40, (6, 12), SILBER * .82)
    for fy, fx, sy, u, l in kissen(x, y - 8, a * .98, b * .95, h, zahl, seed):
        s = np.array((fx + u * h * .62 + r.normal() * 7, sy)); p = np.array((fx, fy)); m_ = (p + s) / 2 + (0, 6); cv2.polylines(i, [np.int32([p, m_, s])], False, (np.array((96, 132, 112)) * (.7 + .5 * l)).tolist(), 2, cv2.LINE_AA)
        d = (s - m_) / (np.hypot(*(s - m_)) + 1e-3); f = np.array(((158, 62, 96), (176, 78, 112), (138, 50, 82), (196, 110, 138))[r.integers(4)], float) * (.72 + .56 * l)
        for t in range(5): q = s - d * t * 7.5; blatt(i, q[0], q[1], 5.6 + t * .5, 4.4, np.degrees(np.arctan2(d[1], d[0])), f * (1.1 - .05 * t))
    return i

def schafgarbe(i, x, y, a, b, h, seed, zahl=78):
    r = np.random.default_rng(seed); i = schatten(i, rund(x + a * .3, y + b * .45, a * 1.02, b * .86, seed), .56, 9); m = huegel(x, y, a, b, h, seed, 8); yy, xx = np.mgrid[:H, :B]; i = laub(i, m, np.clip(.52 - (xx - x) / a * .2 - (yy - y + h * .3) / (b + h) * .34, .04, .85), seed, 1 / 30, (6, 12), STUFEN * np.array((1.08, 1, .92)))
    for _ in range(170): u, v = r.uniform(-.95, .95, 2); q = (x + u * a, y - h * .3 + v * (b + h * .2)); w = -90 + u * 50 + r.normal() * 16; [blatt(i, q[0] + np.cos(np.radians(w)) * t * 8, q[1] + np.sin(np.radians(w)) * t * 8, 8, 3, w + s * 40, np.array((92, 156, 120)) * r.uniform(.8, 1.2)) for t in range(3) for s in (-1, 1)]
    fest = []
    for fy, fx, sy, u, l in kissen(x, y - 4, a * .94, b * .9, h, zahl * 6, seed):
        p = (fx + u * h * .3, sy)
        if any(np.hypot(p[0] - c, (p[1] - d) * 1.7) < 44 for c, d in fest): continue
        fest.append(p); q = r.uniform(24, 34); f = np.array((52, 196, 240), float) * (.86 + .24 * l); cv2.line(i, (int(fx), int(sy + 40)), (int(p[0]), int(p[1])), (84, 140, 116), 4, cv2.LINE_AA); blatt(i, p[0], p[1] + q * .2, q, q * .46, r.normal() * 7, f * .68); blatt(i, p[0], p[1], q, q * .42, r.normal() * 7, f)
        for _ in range(16): w = r.uniform(0, 6.3); k = np.sqrt(r.uniform(0, 1)); blatt(i, p[0] + np.cos(w) * q * .86 * k, p[1] + np.sin(w) * q * .34 * k, 5, 3.4, 0, f * r.choice((.88, 1.06, 1.14)))
        if len(fest) >= zahl: break
    return i

def margeriten(i, x, y, a, b, h, seed, zahl=74):
    r = np.random.default_rng(seed); i = schatten(i, rund(x + a * .3, y + b * .45, a * 1.02, b * .86, seed), .56, 9); m = huegel(x, y, a, b, h, seed, 8); yy, xx = np.mgrid[:H, :B]; i = laub(i, m, np.clip(.52 - (xx - x) / a * .2 - (yy - y + h * .3) / (b + h) * .34, .04, .85), seed, 1 / 30, (7, 13), STUFEN); fest = []
    for fy, fx, sy, u, l in kissen(x, y - 4, a * .97, b * .95, h, zahl * 7, seed):
        p = (fx + u * h * .3, sy)
        if any(np.hypot(p[0] - c, (p[1] - d) * 1.2) < 35 for c, d in fest): continue
        fest.append(p); q = r.uniform(19, 26); t = r.uniform(0, 30); f = np.array((236, 244, 250), float) * (.84 + .16 * l)
        for w in np.arange(0, 360, 30) + t: c = np.radians(w); blatt(i, p[0] + np.cos(c) * q * .62, p[1] + np.sin(c) * q * .5, q * .42, q * .17, np.degrees(np.arctan2(np.sin(c) * .8, np.cos(c))), f * (1 if int(w) % 60 < 30 else .93))
        blatt(i, p[0], p[1] + 1, q * .3, q * .25, 0, (30, 140, 214)); blatt(i, p[0] - 1, p[1] - 1, q * .2, q * .15, 0, (56, 190, 242))
        if len(fest) >= zahl: break
    return i

def holzbank(i, x, y, b=210, f=(84, 116, 148)):
    """Schmale Holzbank ohne Lehne für die Bienenkörbe, von vorn oben."""
    f = np.array(f, float); i = schatten(i, vieleck((H, B), [(x - b / 2 + 8, y - 6), (x + b / 2 + 34, y - 10), (x + b / 2 + 44, y + 26), (x - b / 2 + 34, y + 26)]), .6, 6)
    for u in (-b / 2 + 14, b / 2 - 32): cv2.rectangle(i, (int(x + u), int(y - 52)), (int(x + u + 18), int(y)), (f * .62).tolist(), -1, cv2.LINE_AA); cv2.line(i, (int(x + u + 4), int(y - 50)), (int(x + u + 4), int(y - 2)), (f * .95).tolist(), 5, cv2.LINE_AA)
    p = np.array([(x - b / 2 + 10, y - 88), (x + b / 2 - 10, y - 90), (x + b / 2 + 4, y - 56), (x - b / 2 - 4, y - 54)]); cv2.fillPoly(i, [np.int32(p + [0, 12])], (f * .66).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(p)], np.clip(f * 1.16, 0, 255).tolist(), cv2.LINE_AA)
    for t in (.33, .66): c, d = p[0] * (1 - t) + p[3] * t, p[1] * (1 - t) + p[2] * t; cv2.line(i, tuple(np.int32(c)), tuple(np.int32(d)), (f * .84).tolist(), 3, cv2.LINE_AA)
    return i

def bienenkorb(i, x, fuss, q, seed):
    """Goldgelber geflochtener Strohkorb mit dunklem Flugloch."""
    r = np.random.default_rng(seed); i = schatten(i, rund(x + q * .5, fuss - 2, q * .9, q * .3, seed), .66, 5); n = 8; h = q * 2.0; G = np.array((62, 166, 216), float)
    for k in range(n):
        t = k / (n - 1); y = fuss - 8 - t * h * .86; w = q * np.sqrt(max(.05, 1 - (t * .97) ** 2.6)); blatt(i, x, y + 4, w, h / n * .78, 0, G * .66); blatt(i, x - w * .03, y, w * .97, h / n * .62, 0, G * (.95 + .1 * t)); blatt(i, x - w * .4, y - 2, w * .42, h / n * .34, 0, G * 1.18)
        for u in np.linspace(-.85, .85, 9): cv2.line(i, (int(x + u * w), int(y - 5)), (int(x + u * w + 4), int(y + 6)), (G * .74).tolist(), 2, cv2.LINE_AA)
    blatt(i, x, fuss - 14, q * .24, q * .18, 0, (28, 42, 62)); blatt(i, x, fuss - h * .95, 7, 9, 0, G * 1.1); return i

BANK_L, BANK_R = (262, 372), (806, 366)
def koerbe(i):
    for n, (x, f, q) in enumerate(((BANK_L[0] - 48, BANK_L[1] - 66, 45), (BANK_L[0] + 50, BANK_L[1] - 68, 41), (BANK_R[0] - 48, BANK_R[1] - 68, 42), (BANK_R[0] + 50, BANK_R[1] - 66, 46))): i = bienenkorb(i, x, f, q, n + 3)
    return i

def krug(i, x, fuss, q, f=(82, 120, 188)):
    """Großer alter Tonkrug."""
    f = np.array(f, float); i = schatten(i, rund(x + q * .8, fuss - 2, q * 1.1, q * .36, 3), .6, 6); w = np.linspace(0, 1, 24); br = q * np.interp(w, (0, .2, .55, .82, .9, 1), (.5, .82, 1, .62, .56, .7)); y = fuss - w * q * 2.3
    for s, k in ((1, .74), (.74, .94), (.4, 1.14)): cv2.fillPoly(i, [np.int32(np.concatenate([np.stack([x - br, y], 1), np.stack([x - br + 2 * br * s, y], 1)[::-1]]))], np.clip(f * k, 0, 255).tolist(), cv2.LINE_AA)
    blatt(i, x, y[-1], br[-1], br[-1] * .36, 0, f * 1.1); blatt(i, x, y[-1] + 2, br[-1] * .74, br[-1] * .24, 0, f * .4); return i

O0 = lambda x: 116 + 5 * np.sin(x / 97 + 1)
def grund_malen(i):
    i = kies(i, KIES, 3); r = np.random.default_rng(8); i = baumschatten(i, ((120, 480, 200, 60), (880, 620, 210, 70), (120, 1090, 210, 70), (880, 1290, 200, 80), (190, 1700, 230, 70), (760, 1740, 210, 60), (690, 420, 120, 36)), 4)
    i, w = weg(i, WEG, 168, ((118, 138, 120), (138, 160, 142), (96, 118, 106), (150, 132, 142)))
    # niedrige silbergraue Polster fassen den Weg ein, dadurch hebt er sich vom hellen Kies ab
    q = linie(WEG, 120); t = np.gradient(q, axis=0); t /= np.hypot(*t.T)[:, None]
    for k in range(30, 116):
        for s in (-1, 1):
            if r.random() < .34: p = q[k] + s * np.array((-t[k, 1], t[k, 0])) * (98 + r.normal() * 5); i = polster(i, p[0], p[1], r.uniform(17, 30), r.uniform(11, 17), 900 + 2 * k + (s > 0), SILBER * .92, (3, 7))
    oben = leer(); oben[:116] = 1; i = tupfen(i, oben & (1 - band(WEG, 190)), [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)], 170, (14, 32), 12)
    i, _ = mauer(i, O0, 168, 0, 432, 31, KALKSTEIN, (92, 104, 124), 36, 26); i, _ = mauer(i, O0, 168, 630, B, 32, KALKSTEIN, (92, 104, 124), 36, 26)
    for x, y, b, n in ((60, 296, 52, 1), (404, 300, 40, 2), (656, 298, 38, 3), (980, 300, 56, 4)): i = busch(i, x, y, b, b * .74, n, OLIVE, (6, 11))                        # am Mauerfuß
    i = holzbank(i, *BANK_L); i = holzbank(i, *BANK_R)
    for n, (x, y, a, b) in enumerate(((726, 520, 44, 24), (985, 800, 46, 28), (62, 905, 56, 32), (170, 950, 36, 20), (300, 1010, 34, 20), (700, 1210, 48, 28), (960, 1230, 56, 32), (760, 1420, 40, 22), (980, 1610, 58, 34), (880, 1700, 44, 26), (70, 1640, 60, 34), (330, 1680, 50, 28), (180, 1770, 46, 26), (690, 1790, 52, 30), (420, 420, 34, 18), (40, 480, 46, 26))): i = polster(i, x, y, a, b, 40 + n, (SILBER, OLIVE, STUFEN)[n % 3])
    for n, (x, y, a, b) in enumerate(((120, 880, 34, 22), (90, 1010, 24, 15), (745, 1245, 32, 21), (1000, 1290, 30, 20), (720, 1560, 36, 24), (762, 1584, 20, 13), (250, 1735, 38, 25), (292, 1756, 20, 13), (935, 1760, 42, 27), (690, 640, 24, 16), (350, 500, 26, 17), (980, 520, 30, 20))): i = stein(i, x, y, a, b, KALKSTEIN[n % 5], n + 5)
    for n in range(70):
        x, y = int(r.integers(8, B - 8)), int(r.integers(330, 1830))
        if not w[y, x]: halme(i, x, y, int(r.integers(4, 9)), int(r.integers(14, 28)), 500 + n, ((104, 140, 122), (126, 164, 146), (146, 182, 168)))
    for n, (x, y, a, b, h, s) in enumerate(BEETE.values()): i, _ = beet_erde(i, x, y, a, b, s); i = einfassung(i, rand_punkte(x, y, a + 6, b + 4, s), 60 + n, 19, KALKSTEIN[:3])
    i = krug(i, 716, 1466, 40); i = krug(i, 96, 540, 34, (92, 130, 178))
    i = laubbaum(i, 948, 760, 150, 142, 170, OLIVE, 61, 26, 1 / 30, (5, 11)); return laubbaum(i, 884, 1622, 160, 156, 186, OLIVE, 64, 30, 1 / 30, (5, 11))

def voll_malen(i):
    i = koerbe(i); i = margeriten(i, *BEETE["drei"][:5], 11); i = schafgarbe(i, *BEETE["zwei"][:5], 12); return lavendel(i, *BEETE["eins"][:5], 13)

if __name__ == "__main__":
    g = grund_malen(np.zeros((H, B, 3), np.uint8)); cv2.imwrite("garten/bau/vorgabe/lavendel-grund.webp", voll_malen(g.copy()), [cv2.IMWRITE_WEBP_QUALITY, 93]); cv2.imwrite("garten/bau/vorgabe/lavendel-grund-leer.webp", g, [cv2.IMWRITE_WEBP_QUALITY, 93])
