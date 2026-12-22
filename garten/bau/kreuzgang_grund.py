# Grundlage des Kreuzgangs (22.12.2026, Vorschlag von Claude): python garten/bau/kreuzgang_grund.py -> vorgabe/kreuzgang-grund.webp
# Stiller Innenhof: blauviolette Steinplatten, oben ein Säulengang mit Ziegeldach, in der Mitte ein rundes Beet, um das der Weg herumführt.
# Iris links, Pfingstrosen rechts, Lilien in der Mitte, Blauregen am Säulenbogen. Links und rechts ist verschieden hoch gebaut, damit es nicht spiegelgleich wirkt.
from werkzeug import *
PLATTE, SAND = (164, 134, 134), (112, 164, 204)
RING, BEET = (505, 1010, 296, 214), (505, 1000, 158, 104)                                          # Mitte x, y, halbe Breite, halbe Tiefe
WEG_O, WEG_U = [(505, 830), (548, 700), (566, 560), (530, 420), (518, 300), (518, 60)], [(505, 1190), (470, 1330), (432, 1470), (446, 1620), (500, 1750), (514, 1880)]
IRIS = [(-20, 850), (80, 856), (150, 910), (178, 1000), (192, 1100), (232, 1190), (300, 1262), (284, 1340), (190, 1392), (-20, 1404)]
ROSE = [(1044, 640), (930, 650), (856, 700), (812, 790), (832, 870), (858, 960), (856, 1050), (890, 1110), (1044, 1130)]
BLAU, LILA, WEIN, WEISS = (196, 92, 66), (214, 150, 178), (70, 36, 146), (226, 240, 248)
KALK = ((176, 198, 212), (160, 182, 198), (188, 210, 222), (150, 170, 186))
SCHWERT = ((92, 142, 104), (106, 164, 126), (74, 116, 84), (122, 182, 148))

def platten(i, seed=2):
    """Unregelmäßige Steinplatten in Reihen, mit Moos in den Fugen."""
    r = np.random.default_rng(seed); i[:] = (128, 110, 104); y = -20
    while y < H + 60:
        h = r.uniform(58, 96); x = -r.uniform(0, 120); schief = r.normal() * .012
        while x < B + 40:
            b = r.uniform(74, 172); f = np.array(PLATTE) * r.uniform(.88, 1.09) + r.normal(0, 3.2, 3); g = r.uniform(2.5, 5)
            for a, c in (((y, y + h),) if r.random() > .22 else ((y, y + h * .48), (y + h * .52, y + h))):
                v = np.array([(x + g, a + g), (x + b * .5, a + g * .6), (x + b - g, a + g), (x + b - g * .7, (a + c) / 2), (x + b - g, c - g), (x + b * .5, c - g * .7), (x + g, c - g), (x + g * .7, (a + c) / 2)]) + r.normal(0, 2.6, (8, 2)); v[:, 1] += v[:, 0] * schief
                cv2.fillPoly(i, [np.int32(v)], np.clip(f * .86, 0, 255).tolist(), cv2.LINE_AA); w = v + [-1, -3]; cv2.fillPoly(i, [np.int32(w)], np.clip(f, 0, 255).tolist(), cv2.LINE_AA)
                for _ in range(3): blatt(i, r.uniform(x + 20, x + max(24, b - 20)), r.uniform(a + 12, max(a + 14, c - 12)), r.uniform(12, 34), r.uniform(4, 9), r.normal() * 8, f * r.uniform(.93, 1.08))
            x += b
        y += h
    return i

def ellipse(x, y, a, b, d=0): m = leer(); cv2.ellipse(m, (int(x), int(y)), (int(a + d), int(b + d * .8)), 0, 0, 360, 1, -1); return m

def einfassung(i, punkte, zu, seed, hoch=26, stein_=(38, 66)):
    """Niedrige Mauer aus hellen Kalksteinen entlang einer Linie."""
    r = np.random.default_rng(seed); q = linie(punkte, 900); l = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; s = 0; m = leer(); cv2.polylines(m, [np.int32(q + [6, hoch])], False, 1, 34); i = schatten(i, m, .6, 6); teile = []
    while s < l[-1] - 12:
        d = r.uniform(*stein_); k = [np.searchsorted(l, min(l[-1] - 1, s + z)) for z in (2, d - 3)]; teile.append((q[k[0]], q[k[1]], np.array(KALK[r.integers(4)], float) * r.uniform(.88, 1.03))); s += d
    for a, b, f in sorted(teile, key=lambda t: max(t[0][1], t[1][1])):
        v = np.array([a, b, b + [0, hoch], a + [0, hoch]]) + r.normal(0, 1.5, (4, 2)); cv2.fillPoly(i, [np.int32(v)], (f * .74).tolist(), cv2.LINE_AA); cv2.polylines(i, [np.int32(v)], True, (f * .62).tolist(), 2, cv2.LINE_AA)
        cv2.line(i, tuple(np.int32(a + [0, 1])), tuple(np.int32(b + [0, 1])), f.tolist(), 20, cv2.LINE_AA); cv2.line(i, tuple(np.int32(a + [-1, -4])), tuple(np.int32(b + [-1, -4])), np.clip(f * 1.1, 0, 255).tolist(), 7, cv2.LINE_AA)
    return i

def saeulengang(i, seed=11):
    """Ziegeldach, darunter helle Bögen auf schlanken Säulen, dahinter dunkler Gang, unten eine niedrige Brüstung."""
    r = np.random.default_rng(seed); o, tr, ka, br, un = 62, 142, 168, 268, 304; m = leer(); m[un:un + 44] = 1; m[:, 430:606] = 0; i = schatten(i, m, .62, 14)
    for x0, x1 in ((-10, 424), (612, B + 10)):
        cv2.rectangle(i, (x0, tr), (x1, un), (92, 66, 66), -1); cv2.rectangle(i, (x0, tr), (x1, tr + 34), (74, 52, 54), -1)
        n = 3; w = (x1 - x0) / n
        for k in range(n + 1):                                                                          # Doppelsäulen, davor die Bögen
            xm = x0 + k * w
            for d in (-9, 9): cv2.line(i, (int(xm + d + 3), ka + 14), (int(xm + d + 3), br), (108, 122, 134), 15, cv2.LINE_AA); cv2.line(i, (int(xm + d), ka + 14), (int(xm + d), br), (172, 194, 208), 11, cv2.LINE_AA); cv2.line(i, (int(xm + d - 3), ka + 16), (int(xm + d - 3), br), (202, 220, 230), 4, cv2.LINE_AA)
            cv2.rectangle(i, (int(xm - 24), ka + 4), (int(xm + 24), ka + 18), (164, 186, 200), -1, cv2.LINE_AA)
        wand = vieleck((H, B), [(x0, tr - 4), (x1, tr - 4), (x1, ka + 8), (x0, ka + 8)])
        for k in range(n): cv2.ellipse(wand, (int(x0 + (k + .5) * w), ka + 12), (int(w * .37), 34), 0, 0, 360, 0, -1)
        i = weich(i, wand, np.full_like(i, (172, 194, 208)), 1); q = x0
        while q < x1:                                                                                   # Brüstung aus Quadern
            d = r.uniform(54, 100); f = np.array(KALK[r.integers(4)], float) * r.uniform(.9, 1.0); a, c = max(x0, q + 2), min(x1, q + d - 2); cv2.rectangle(i, (int(a), br + 12), (int(c), un), (f * .78).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(a), br - 2), (int(c), br + 13), np.clip(f * 1.06, 0, 255).tolist(), -1, cv2.LINE_AA); q += d
        for z in range(5):                                                                              # Ziegelreihen
            y = o + z * 17; q = x0 - r.uniform(0, 30)
            while q < x1:
                d = r.uniform(26, 34); f = np.array([(74, 100, 176), (62, 86, 156), (84, 116, 190), (70, 92, 148)][r.integers(4)], float) * (.9 + z * .035)
                if x0 - 12 < q < x1 - 14: cv2.ellipse(i, (int(q + d / 2), int(y + 8 + r.normal())), (int(d / 2 + 1), 13), 0, 0, 360, (f * .72).tolist(), -1, cv2.LINE_AA); cv2.ellipse(i, (int(q + d / 2 - 1), int(y + 5)), (int(d / 2 - 2), 10), 0, 0, 360, f.tolist(), -1, cv2.LINE_AA)
                q += d
    return i

def bogen(i, sand, seed=5):
    """Der hohe Säulenbogen in der Mitte, durch den der Weg führt."""
    x, fuss, innen, dick = 518, 318, 82, 36; k = 118; yy, xx = np.mgrid[:H, :B]
    def form(a, b): return (((xx - x) / a) ** 2 + ((yy - k) / b) ** 2 < 1) & (yy <= k) | (np.abs(xx - x) < a) & (yy > k) & (yy < fuss)
    aus, inn = form(innen + dick, 96), form(innen, 62); i = weich(i, inn.astype(np.uint8), sand, 1); s = leer(); cv2.fillPoly(s, [np.int32([(x + 90, fuss - 6), (x + 128, fuss - 6), (x + 196, fuss + 56), (x + 150, fuss + 60)])], 1); i = schatten(i, s, .62, 7); m = (aus & ~inn).astype(np.uint8); i = weich(i, m, np.full_like(i, (166, 188, 202)), 1)
    r = np.random.default_rng(seed)
    for w in np.linspace(180, 360, 12):                                                                 # Keilsteine im Bogen
        a = np.radians(w); p, q = (x + np.cos(a) * innen, k + np.sin(a) * 62), (x + np.cos(a) * (innen + dick), k + np.sin(a) * 96); cv2.line(i, tuple(np.int32(p)), tuple(np.int32(q)), (118, 136, 150), 3, cv2.LINE_AA)
    for s in (-1, 1):
        for y in np.arange(k + 8, fuss, 40): cv2.line(i, (int(x + s * innen), int(y)), (int(x + s * (innen + dick)), int(y + r.normal() * 2)), (118, 136, 150), 3, cv2.LINE_AA)
        c = x + s * (innen + dick / 2); cv2.rectangle(i, (int(c - 25), fuss - 14), (int(c + 25), fuss + 4), (150, 172, 188), -1, cv2.LINE_AA); cv2.rectangle(i, (int(c - 24), k - 4), (int(c + 24), k + 9), (190, 210, 222), -1, cv2.LINE_AA)
    kante = (inn & ~np.roll(inn, (7, 9), (0, 1))).astype(np.uint8); i = schatten(i, kante, .6, 2); return cv2.ellipse(i, (x - 5, k - 4), (innen + dick - 12, 84), 0, 185, 330, (204, 222, 232), 6, cv2.LINE_AA)

def streu(m, abstand, seed, versuche=6000):
    r = np.random.default_rng(seed); ys, xs = np.where(m > 0); aus = []
    for n in r.integers(0, len(ys), versuche):
        p = np.array([xs[n], ys[n]], float)
        if all(np.hypot(*(p - q)) > abstand * r.uniform(.8, 1.2) for q in aus): aus.append(p)
    return sorted(aus, key=lambda p: p[1])

def iris(i, x, y, h, q, seed):
    r = np.random.default_rng(seed)
    for _ in range(6): w = r.normal() * .32; z = h * r.uniform(.55, .95); a = np.array([x + r.normal() * 9, y]); b = a + [np.sin(w) * z, -np.cos(w) * z]; c = (a + b) / 2 + [r.normal() * 5, 0]; f = SCHWERT[r.integers(4)]; cv2.polylines(i, [np.int32(linie([a, c, b], 12))], False, f, 9, cv2.LINE_AA)
    cv2.line(i, (int(x), int(y)), (int(x + 2), int(y - h)), (86, 138, 104), 5, cv2.LINE_AA); f = np.array(BLAU) * r.uniform(.88, 1.14); u, v = x + 2, y - h
    for dx, dy, a, b, w, g in ((-.42, .3, .46, .3, 62, .8), (.44, .3, .46, .3, -62, .78), (0, .42, .3, .46, 0, .92), (-.2, -.3, .28, .5, 14, 1.12), (.2, -.3, .28, .5, -14, 1.02)): blatt(i, u + dx * q, v + dy * q, a * q, b * q, w, f * g + (12 if g > 1 else 0))
    blatt(i, u, v + q * .3, q * .09, q * .24, 0, (70, 190, 238))

def lilie(i, x, y, h, q, seed):
    r = np.random.default_rng(seed); cv2.line(i, (int(x), int(y)), (int(x + r.normal() * 6), int(y - h)), (78, 132, 100), 6, cv2.LINE_AA)
    for t in np.linspace(.1, .8, 7):
        for s in (-1, 1): blatt(i, x + s * 15, y - h * t, 19, 5, s * -26, SCHWERT[r.integers(4)])
    for dx, dy, w0 in ((0, 0, 90), (-q * .8, q * .55, 130), (q * .82, q * .4, 50))[:2 + int(r.integers(2))]:
        u, v = x + dx, y - h + dy; f = np.array(WEISS)
        for w in np.arange(0, 360, 60) + r.uniform(0, 30): a = np.radians(w); blatt(i, u + np.cos(a) * q * .42, v + np.sin(a) * q * .34, q * .42, q * .17, np.degrees(np.arctan2(np.sin(a) * .8, np.cos(a))), f * (.98 - .1 * (np.sin(a) > .2) - .06 * (np.cos(a) > .3)))
        blatt(i, u, v, q * .14, q * .11, 0, (90, 178, 178))
        for w in r.uniform(0, 360, 4): a = np.radians(w); blatt(i, u + np.cos(a) * q * .2, v + np.sin(a) * q * .16, 3, 2.5, 0, (40, 120, 222))

def pfingstrose(i, x, y, q, seed):
    r = np.random.default_rng(seed); f = np.array(WEIN) * r.uniform(.9, 1.2)
    for g, n, h in ((1, 9, .72), (.74, 8, .9), (.48, 7, 1.08), (.24, 4, 1.2)):
        for w in np.arange(n) * 360 / n + r.uniform(0, 40): a = np.radians(w); blatt(i, x - (1 - g) * q * .1 + np.cos(a) * q * .56 * g, y - (1 - g) * q * .16 + np.sin(a) * q * .46 * g, q * .34 * g + 4, q * .27 * g + 3, w + 90, f * h * (1.06 - .16 * np.sin(a) - .08 * np.cos(a)))

def staude(i, m, seed, stufen_=STUFEN, gross=(9, 18)):
    """Dichtes Blattwerk als Kissen, unten dunkel."""
    ys, xs = np.where(m > 0); yy = np.mgrid[:H, :B][0]; return laub(i, m, np.clip(.62 - (yy - ys.min()) / (np.ptp(ys) + 1) * .3 + .1 * np.sin(np.mgrid[:H, :B][1] / 27 + yy / 21), .1, .8), seed, 1 / 60, gross, stufen_)

def blauregen(i, seed=3):
    r = np.random.default_rng(seed); x, k = 518, 118
    for w in np.linspace(172, 368, 44):                                                                  # Laub und Ranken auf dem Bogen
        a = np.radians(w); p = (x + np.cos(a) * 104 + r.normal() * 10, k + np.sin(a) * 84 + r.normal() * 9)
        for _ in range(4): blatt(i, p[0] + r.normal() * 14, p[1] + r.normal() * 10, r.uniform(11, 18), r.uniform(5, 8), r.uniform(-60, 60), np.array([(78, 156, 120), (96, 182, 146), (64, 126, 96)][r.integers(3)]))
    trauben = [(x + dx + r.normal() * 5, y, l) for dx, y, l in ((-150, 92, 120), (-122, 100, 168), (-96, 84, 196), (-70, 66, 104), (-40, 50, 78), (-8, 42, 70), (26, 46, 84), (58, 58, 92), (88, 78, 150), (112, 96, 186), (140, 104, 142), (170, 96, 100), (-186, 84, 84), (204, 88, 74))]
    for u, v, l in trauben:
        for t in np.linspace(0, 1, int(l / 5)):
            br = 21 * (1 - t) ** .7 + 4
            for _ in range(3): f = np.array(LILA) * r.uniform(.84, 1.14) + (14 if t < .3 else 0); blatt(i, u + r.normal() * br * .55, v + t * l, r.uniform(6, 9), r.uniform(5, 7), 0, f)
    return i

def eibe(i, x, fuss, hoch, a, seed):
    """Schlanke Säuleneibe."""
    yy, xx = np.mgrid[:H, :B]; t = (fuss - yy) / hoch; r_ = a * np.sqrt(np.clip(1 - np.abs(2 * np.clip(t, 0, 1) - .72) ** 2.6, 0, 1)) * (1 + .05 * np.sin(yy / 15)); m = ((np.abs(xx - x) < r_) & (t > 0) & (t < 1)).astype(np.uint8); n = np.clip((xx - x) / np.maximum(r_, 1), -1, 1)
    i = schatten(i, vieleck((H, B), [(x - 10, fuss - 14), (x + 40, fuss - 22), (x + a + 150, fuss + 40), (x + a + 90, fuss + 66)]), .62, 8); return laub(i, m, np.clip(.36 - n * .34 + .18 * t, .03, .9), seed, 1 / 34, (5, 10), np.array([(52, 60, 34), (60, 78, 46), (70, 100, 64), (86, 126, 86), (108, 156, 116), (130, 180, 146)], float))

def topf(i, x, fuss, a, h, seed, f=(76, 112, 176)):
    f = np.array(f, float); i = schatten(i, ellipse(x + a * .7, fuss, a * 1.1, a * .4), .58, 5); cv2.fillPoly(i, [np.int32([(x - a, fuss - h), (x + a, fuss - h), (x + a * .72, fuss), (x - a * .72, fuss)])], (f * .8).tolist(), cv2.LINE_AA); cv2.ellipse(i, (int(x), int(fuss)), (int(a * .72), int(a * .24)), 0, 0, 180, (f * .8).tolist(), -1, cv2.LINE_AA)
    cv2.fillPoly(i, [np.int32([(x - a * .8, fuss - h), (x - a * .2, fuss - h), (x - a * .2, fuss), (x - a * .6, fuss - 2)])], f.tolist(), cv2.LINE_AA); cv2.ellipse(i, (int(x), int(fuss - h)), (int(a * 1.1), int(a * .4)), 0, 0, 360, np.clip(f * 1.12, 0, 255).tolist(), -1, cv2.LINE_AA); yy, xx = np.mgrid[:H, :B]; q = a * 1.35; y = fuss - h - q * .7; nx, ny = (xx - x) / q, (yy - y) / (q * .92); d = nx ** 2 + ny ** 2
    return laub(i, (d < 1).astype(np.uint8), np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1) * .82 + .06, seed, 1 / 24, (4, 8))

def bank(i, x, y, b=190):
    f = np.array((170, 188, 198), float); i = schatten(i, vieleck((H, B), [(x + 6, y - 6), (x + b + 40, y - 10), (x + b + 48, y + 24), (x + 30, y + 24)]), .6, 6)
    for u in (x + 16, x + b - 42): cv2.rectangle(i, (u, y - 46), (u + 28, y), (f * .7).tolist(), -1, cv2.LINE_AA)
    cv2.fillPoly(i, [np.int32([(x + 8, y - 84), (x + b - 4, y - 88), (x + b + 6, y - 52), (x - 4, y - 48)])], np.clip(f * 1.06, 0, 255).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32([(x - 4, y - 48), (x + b + 6, y - 52), (x + b + 6, y - 38), (x - 4, y - 34)])], (f * .8).tolist(), cv2.LINE_AA); return i

def grund_malen(i):
    i = platten(i); r = np.random.default_rng(6); baum = leer()
    for n, (x, y, a, b) in enumerate(((230, 470, 190, 60), (880, 560, 150, 46), (860, 1330, 200, 60), (170, 1560, 190, 70), (720, 1800, 190, 50))):
        for k in range(8): baum |= rund(x + r.normal() * a * .5, y + r.normal() * b * .5, a * r.uniform(.25, .5), b * r.uniform(.35, .65), n * 9 + k, .12)
    i = schatten(i, baum, .82, 5); fug = [(92, 128, 112), (80, 112, 100), (106, 146, 128)]; r2 = np.random.default_rng(8)
    for _ in range(170): x, y = r2.integers(0, B), r2.integers(310, H); blatt(i, x, y, r2.uniform(5, 20), r2.uniform(3, 6), r2.choice((0, 90)) + r2.normal() * 6, fug[r2.integers(3)])
    ring = ellipse(*RING) ; i = schatten(i, ellipse(*RING, 9), .78, 5); i, _ = weg(i, WEG_O, 158, tuple(fug), 5, SAND); i, _ = weg(i, WEG_U, 166, tuple(fug), 7, SAND); i = weich(i, ring, np.full_like(i, SAND), 3); rr = np.random.default_rng(12)
    for _ in range(90): w, k = rr.uniform(0, 360), rr.uniform(.62, .96); cv2.ellipse(i, RING[:2], (int(RING[2] * k), int(RING[3] * k)), 0, w, w + rr.uniform(14, 40), np.clip(np.array(SAND) * rr.uniform(.92, 1.08), 0, 255).tolist(), int(rr.integers(6, 16)), cv2.LINE_AA)
    i = weich(i, ring, cv2.GaussianBlur(i, (0, 0), 4), 3); sand = i.copy(); sand[:330] = np.array(SAND) * .96
    i = saeulengang(i); i = bogen(i, sand); i[318:336, 440:596] = weich(i, vieleck((H, B), [(440, 318), (596, 318), (596, 336), (440, 336)]), np.full_like(i, SAND), 3)[318:336, 440:596]
    # Efeu an den Säulen, Farne am Fuß, Eiben, Töpfe, Bank
    for n, (x0, x1, y0, y1) in enumerate(((150, 236, 180, 318), (890, 1010, 150, 316))):
        m = leer()
        for _ in range(30): cv2.ellipse(m, (int(r.uniform(x0, x1)), int(r.uniform(y0, y1))), (22, 16), 0, 0, 360, 1, -1)
        i = staude(i, m, 60 + n, gross=(6, 11))
    for n, (x, y, g) in enumerate(((40, 352, 40), (330, 346, 34), (700, 344, 36), (985, 372, 46), (60, 1470, 40), (980, 1200, 40), (950, 1800, 48), (330, 1800, 34))): farn(i, x, y, g, 300 + n)
    i = eibe(i, 128, 640, 300, 56, 71); i = eibe(i, 905, 1470, 270, 50, 72); i = bank(i, 716, 520); i = topf(i, 662, 420, 30, 46, 73); i = topf(i, 330, 1440, 34, 52, 74); i = topf(i, 384, 1480, 24, 38, 75, (96, 130, 190)); i = topf(i, 312, 500, 28, 42, 76)
    i = niedrig(i, ((-20, 1640), (90, 1652), (200, 1690), (236, 1770), (228, 1880)), 81, 44, 34)                 # niedriger Buchs unten links, dahinter Funkien
    for n, (x, y, g) in enumerate(((60, 1740, 58), (150, 1790, 50), (40, 1836, 56), (700, 1480, 34), (1000, 1560, 44), (640, 640, 30), (252, 700, 34), (700, 1240, 30))): farn(i, x, y, g, 340 + n)
    # Beete: Erde, helle Einfassung
    for p, s in ((IRIS, 1), (ROSE, 2)): i = weich(i, vieleck((H, B), p), np.full_like(i, (52, 60, 78)), 4)
    return weich(i, ellipse(*BEET), np.full_like(i, (52, 60, 78)), 3)

def pflanzen(i):
    m = vieleck((H, B), IRIS); i = einfassung(i, [(-30, 850)] + IRIS[1:7], None, 40); i = staude(i, cv2.dilate(np.roll(m, -40, 0), np.ones((9, 9), np.uint8)), 21, gross=(8, 15)); r = np.random.default_rng(31)
    for n, (x, y) in enumerate(streu(cv2.erode(m, np.ones((21, 21), np.uint8)), 50, 32)): iris(i, x, y + 14, r.uniform(92, 128), r.uniform(27, 34), n)
    i = einfassung(i, [(300, 1262), (296, 1310), (262, 1356), (190, 1392), (90, 1404), (-30, 1408)], None, 41); m = vieleck((H, B), ROSE); g = cv2.dilate(np.roll(m, -34, 0), np.ones((25, 25), np.uint8)); i = schatten(i, np.roll(g, 26, 0), .7, 8); i = einfassung(i, ROSE[1:-1] + [(1050, 1132)], None, 42); i = staude(i, g, 22, gross=(10, 19))
    for n, (x, y) in enumerate(streu(cv2.erode(g, np.ones((25, 25), np.uint8)), 62, 33)): pfingstrose(i, x, y, r.uniform(28, 40), n)
    x, y, a, b = BEET; i = einfassung(i, [(x + (a + 8) * np.cos(w), y + (b + 6) * np.sin(w)) for w in np.linspace(-.02, 2 * np.pi - .04, 24)], None, 43); i = weich(i, ellipse(x, y - 4, a - 8, b - 10), np.full_like(i, (46, 56, 70)), 3); i = staude(i, ellipse(x, y - 40, a - 14, b - 6), 23, gross=(8, 15))
    for n, (u, v) in enumerate(streu(ellipse(x, y - 8, a - 26, b - 22), 44, 34)): lilie(i, u, v, r.uniform(104, 150), r.uniform(26, 34), n)
    for w in np.linspace(.3, 2.8, 12): u, v = x + (a - 14) * np.cos(w), y + (b - 14) * np.sin(w); [blatt(i, u + r.normal() * 12, v + r.normal() * 6, r.uniform(12, 20), r.uniform(6, 9), r.uniform(-50, 50), SCHWERT[r.integers(4)]) for _ in range(4)]
    return blauregen(i)

if __name__ == "__main__":
    i = pflanzen(grund_malen(np.zeros((H, B, 3), np.uint8))); cv2.imwrite("garten/bau/vorgabe/kreuzgang-grund.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
