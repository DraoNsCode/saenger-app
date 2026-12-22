# Unterlagen der letzten fünf Bereiche (22.12.2026, Vorschlag von Claude): python garten/bau/gruppe3_grund.py obst|hof|gemuese|kraeuter|korn -> vorgabe/<name>-grund.webp
# Grobe Malerei aus dem Werkzeugkasten, die KI malt frei darüber (img2img, etwa 0,64). Der untere Bereich verdeckt jeweils die letzten 130 bis 160 Zeilen, dort steht nichts Wichtiges.
# Platz für das große Stück ist von Anfang an frei: Schubkarre links unten (obst), Tisch rechts oben (hof), Schuppen rechts oben (gemuese), Gewächshaus rechts unten (kraeuter), Heuwagen rechts unten (korn).
import sys
from lavendel_grund import *
A = lambda *z: np.array(z, float)
GRAS = ((70, 138, 116), (84, 158, 134), (60, 122, 98), (98, 172, 150))
KIRSCH, APFEL = A((112, 104, 136), (146, 134, 172), (184, 170, 212), (212, 200, 236), (236, 228, 250), (248, 244, 254)), A((84, 60, 120), (110, 76, 160), (140, 96, 196), (166, 120, 222), (190, 150, 238), (214, 184, 246))
BIRNE, PFIRSICH = A((92, 118, 104), (140, 160, 150), (184, 200, 194), (216, 226, 224), (238, 244, 244), (250, 252, 252)), A((70, 30, 110), (96, 40, 150), (120, 54, 196), (146, 70, 226), (170, 100, 242), (200, 140, 250))
HOLZ = (78, 112, 148)

# ---------- gemeinsame Dinge ----------
def umriss_punkte(m, abstand=26):
    c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea)[:, 0].astype(float); k = np.ones(31) / 31; c = np.stack([np.convolve(np.r_[c[-15:, d], c[:, d], c[:15, d]], k, "valid") for d in (0, 1)], 1); return c[::abstand]

def streu_punkte(m, abstand, seed, zahl=400, versuche=7000):
    r = np.random.default_rng(seed); ys, xs = np.where(m > 0); z = []
    for n in r.integers(0, len(ys), versuche):
        x, y = xs[n], ys[n]
        if all(np.hypot(x - a, (y - b) * 1.35) > abstand for a, b in z[-160:]): z.append((x, y))
        if len(z) >= zahl: break
    return sorted(z, key=lambda p: p[1])

def pfosten(i, x, fuss, hoch, d=20, f=HOLZ):
    f = A(*f); i = schatten(i, vieleck((H, B), [(x - 4, fuss - 6), (x + d + 34, fuss + 10), (x + d + 40, fuss + 22), (x, fuss + 6)]), .64, 5); cv2.rectangle(i, (int(x - d / 2), int(fuss - hoch)), (int(x + d / 2), int(fuss)), (f * .72).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(x - d / 2), int(fuss - hoch)), (int(x + d * .08), int(fuss)), (f * 1.1).tolist(), -1, cv2.LINE_AA); blatt(i, x, fuss - hoch, d * .56, d * .34, 0, f * 1.28); return i

def balken(i, a, b, d, f=HOLZ):
    a, b, f = A(*a), A(*b), A(*f); cv2.line(i, tuple(np.int32(a + [0, d * .3])), tuple(np.int32(b + [0, d * .3])), (f * .6).tolist(), int(d), cv2.LINE_AA); cv2.line(i, tuple(np.int32(a)), tuple(np.int32(b)), f.tolist(), int(d * .8), cv2.LINE_AA); cv2.line(i, tuple(np.int32(a - [0, d * .2])), tuple(np.int32(b - [0, d * .2])), np.clip(f * 1.26, 0, 255).tolist(), max(2, int(d * .25)), cv2.LINE_AA)

def hinter_grenze(i, weg_, farben, seed=12): oben = leer(); oben[:118] = 1; return tupfen(i, oben & (1 - band(weg_, 190)), farben, 170, (14, 32), seed)

def beleben(i, w, m_frei, polster_, steine_, halm, seed, y0=330, n=(26, 18, 90)):
    """Boden mit Polstern, Feldsteinen und Halmen beleben, nie auf dem Weg oder in einem Beet."""
    r = np.random.default_rng(seed); frei = (1 - cv2.dilate(np.maximum(w, m_frei), np.ones((41, 41), np.uint8))); frei[:y0] = 0; frei[H - 30:] = 0
    for k, (x, y) in enumerate(streu_punkte(frei, 96, seed, n[0])): g = r.uniform(26, 54); i = polster(i, x, y, g, g * .56, 60 + k + seed, polster_[k % len(polster_)], (4, 9))
    for k, (x, y) in enumerate(streu_punkte(frei, 90, seed + 1, n[1])): i = stein(i, x, y, r.uniform(16, 36), r.uniform(11, 23), steine_[k % len(steine_)], k + seed, k % 2 == 0)
    for k, (x, y) in enumerate(streu_punkte(frei, 34, seed + 2, n[2])): halme(i, x, y, int(r.integers(5, 11)), int(r.integers(16, 32)), 700 + k + seed, halm)
    return i

# ---------- 1 Obstwiese ----------
OBST_WEG = [(520, -20), (520, 300), (566, 470), (590, 640), (540, 810), (462, 960), (440, 1110), (492, 1260), (520, 1400), (486, 1560), (440, 1700), (500, 1890)]
BAEUME = {"eins": (795, 1575, KIRSCH, 21), "zwei": (212, 1285, APFEL, 22), "drei": (805, 975, BIRNE, 23), "vier": (222, 700, PFIRSICH, 24)}
def wiese(i, seed=3):
    r = np.random.default_rng(seed); f = A(76, 150, 130); i = boden(i, f, seed, (30, 100)); yy = np.arange(H)[:, None, None]; i = tupfen(i, np.ones((H, B), np.uint8), [(64, 138, 114), (92, 170, 152), (70, 148, 140), (84, 160, 128)], 900, (16, 46), seed + 1)
    for _ in range(2600): x, y = r.uniform(0, B), r.uniform(0, H); w = r.normal() * .4; g = r.uniform(8, 18); cv2.line(i, (int(x), int(y)), (int(x + np.sin(w) * g), int(y - np.cos(w) * g)), np.clip(f * r.choice((.82, .9, 1.1, 1.18)), 0, 255).tolist(), int(r.integers(2, 5)), cv2.LINE_AA)
    return cv2.GaussianBlur(i, (0, 0), 1)

def gatter(i, offen=False):
    for x in (420, 622): i = pfosten(i, x, 300, 246, 26)
    balken(i, (396, 64), (648, 60), 24)
    if not offen:
        i = schatten(i, vieleck((H, B), [(436, 290), (608, 290), (640, 320), (470, 322)]), .7, 6)
        for y in (196, 272): balken(i, (434, y), (610, y - 2), 16)
        for k, x in enumerate(np.linspace(446, 598, 8)): pf = A(*HOLZ) * (.94 + .1 * (k % 2)); cv2.rectangle(i, (int(x - 8), 172 + 5 * (k % 3)), (int(x + 8), 300), (pf * .74).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(x - 8), 172 + 5 * (k % 3)), (int(x + 2), 298), np.clip(pf * 1.12, 0, 255).tolist(), -1, cv2.LINE_AA)
    else:
        for x0, x1 in ((410, 330), (632, 712)):
            for y in (204, 268): balken(i, (x0, y), (x1, y + 34), 13)
            for t in np.linspace(.12, .95, 5): x, y = x0 + (x1 - x0) * t, 182 + 34 * t; cv2.line(i, (int(x), int(y)), (int(x), int(y + 116)), (A(*HOLZ) * 1.02).tolist(), 11, cv2.LINE_AA)
    return i

def girlande(i, farben=((228, 222, 248), (176, 150, 236), (240, 244, 250))):
    r = np.random.default_rng(5); q = linie([(392, 62), (440, 84), (522, 104), (604, 82), (652, 58)], 200); m = leer(); cv2.polylines(m, [np.int32(q)], False, 1, 44); i = laub(i, m, np.full((H, B), .55), 45, 1 / 22, (7, 12))
    for k in range(120): p = q[r.integers(200)] + r.normal(0, 11, 2); s = r.uniform(7, 13); blatt(i, *p, s, s * .85, 0, A(*farben[r.integers(3)]) * r.uniform(.88, 1.02)); blatt(i, *p, 3, 3, 0, (90, 180, 226))
    return i

def obst(voll=True):
    i = wiese(np.zeros((H, B, 3), np.uint8)); i = baumschatten(i, ((120, 480, 210, 60), (900, 660, 190, 60), (110, 1010, 200, 60), (900, 1240, 200, 70), (620, 1740, 180, 50), (880, 1760, 200, 60)), 4, .8); i, w = weg(i, OBST_WEG, 168, GRAS)
    i = hinter_grenze(i, OBST_WEG, [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)]); beete = leer()
    r = np.random.default_rng(9)                                                                       # lockere Weißdornhecke mit Lücke für das Gatter
    for k, x in enumerate(list(np.linspace(-10, 380, 7)) + list(np.linspace(668, 1034, 7))): i = busch(i, x, 190 + r.normal() * 8, 62, 88, 30 + k, STUFEN * (1.02, 1.04, 1.06), (8, 15))
    for x, y, _, s in BAEUME.values(): i, m = beet_erde(i, x, y + 8, 172, 84, s); beete |= m; i = einfassung(i, rand_punkte(x, y + 8, 178, 88, s), 60 + s, 15, ((108, 142, 160), (92, 126, 146), (124, 158, 176)))
    beete[1560:1790, 40:390] = 1; i = beleben(i, w, beete, (STUFEN, STUFEN * (.96, 1.06, 1.1), OLIVE), ((150, 172, 180), (128, 152, 164)), GRAS, 11, n=(24, 14, 170))
    for x, y, a in ((640, 420, 40), (420, 860, 34), (650, 1240, 46), (90, 1420, 50), (330, 1500, 34), (900, 1100, 40), (640, 1680, 44), (120, 1810, 46), (860, 420, 36)):    # Gänseblümchen und Löwenzahn in Gruppen
        for _ in range(int(a * .45)):
            p = (int(x + r.normal() * a), int(y + r.normal() * a * .5))
            if not w[min(H - 1, p[1]), min(B - 1, p[0])]: blatt(i, *p, 5, 4, 0, (230, 240, 244) if a % 4 else (60, 200, 236)); blatt(i, *p, 2, 2, 0, (80, 190, 230))
    i = gatter(i, voll)
    if voll:
        i = girlande(i)
        for x, y, f, s in sorted(BAEUME.values(), key=lambda q: q[1]): i = laubbaum(i, x, y, 104, 186, 176, f, s, 34, 1 / 20, (6, 11)); q = np.random.default_rng(s); [blatt(i, x + q.normal() * 90, y - 200 + q.normal() * 70, 7, 4, q.uniform(0, 180), (84, 160, 130)) for _ in range(60)]
    return i

# ---------- 2 Klosterhof ----------
HOF_WEG = [(520, -20), (518, 300), (548, 470), (566, 640), (528, 800), (478, 950), (462, 1110), (516, 1270), (560, 1390), (500, 1540), (456, 1660), (486, 1780), (514, 1890)]
KUEBEL = {"eins": (772, 1650, 152), "zwei": (215, 1390, 146), "drei": (806, 1105, 146), "vier": (212, 810, 152)}
def pflaster(i, seed=2):
    """Ziegelpflaster in leicht welligen Reihen, einzelne Steine heller oder dunkler, Moos in den Fugen."""
    r = np.random.default_rng(seed); i[:] = (66, 84, 128); y = -10; k = 0
    while y < H + 30:
        h = r.uniform(27, 33); x = -r.uniform(0, 60)
        while x < B + 20:
            b = r.uniform(52, 74); d = 7 * np.sin(x / 170 + k * .13); f = A(86, 114, 186) * r.uniform(.86, 1.12) * r.choice([(1, 1, 1), (1.05, 1.02, .97), (.94, .98, 1.02)]); v = A((x + 2, y + d + 2), (x + b - 2, y + d + 2), (x + b - 2, y + d + h - 2), (x + 2, y + d + h - 2)) + r.normal(0, 1.4, (4, 2)); cv2.fillPoly(i, [np.int32(v)], np.clip(f * .88, 0, 255).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(v - [1, 3])], np.clip(f, 0, 255).tolist(), cv2.LINE_AA); x += b
        y += h; k += 1
    return tupfen(i, np.ones((H, B), np.uint8), [(74, 104, 170), (98, 130, 200), (80, 126, 150)], 200, (10, 26), seed)

def kuebel(i, x, fuss, a, seed, erde_=True):
    """Großer runder Steinkübel, schräg von oben."""
    r = np.random.default_rng(seed); h = a * .82; b = a * .4; f = A(176, 200, 216); i = schatten(i, rund(x + a * .55, fuss - 4, a * 1.05, b * 1.05, seed), .56, 9); y = fuss - b * .8; w = np.linspace(0, np.pi, 40); u = np.stack([x + a * .82 * np.cos(w), y + b * .8 * np.sin(w)], 1); o = np.stack([x + a * .97 * np.cos(w), y - h + b * np.sin(w)], 1)
    for s, k in ((0, .7), (12, .86), (22, 1.02), (30, 1.1)): cv2.fillPoly(i, [np.int32(np.concatenate([o[s:], u[s:][::-1]]))], np.clip(f * k, 0, 255).tolist(), cv2.LINE_AA)
    for t in (.3, .72): q = o * (1 - t) + u * t; cv2.polylines(i, [np.int32(q)], False, (f * .74).tolist(), 5, cv2.LINE_AA)
    blatt(i, x, y - h + 12, a * 1.04, b * 1.06, 0, f * .8); blatt(i, x, y - h, a * 1.04, b * 1.06, 0, f * 1.1); blatt(i, x, y - h + 3, a * .86, b * .82, 0, (44, 60, 86)); m = leer(); cv2.ellipse(m, (int(x), int(y - h + 5)), (int(a * .84), int(b * .78)), 0, 0, 360, 1, -1); return tupfen(i, m, [(38, 52, 76), (56, 76, 108), (48, 66, 94)], 40, (8, 18), seed), y - h

def steinbogen(i, seed=5):
    r = np.random.default_rng(seed); f = A(166, 190, 206); i = schatten(i, vieleck((H, B), [(440, 296), (640, 296), (700, 330), (490, 334)]), .7, 8); cx, y, a = 518, 150, 104
    for x in (cx - a - 22, cx + a + 22):
        for k in range(4): o = 300 - 38 * (k + 1); g = f * r.uniform(.88, 1.08); cv2.rectangle(i, (int(x - 26), o), (int(x + 26), o + 36), (g * .74).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(x - 26), o), (int(x + 14), o + 31), np.clip(g, 0, 255).tolist(), -1, cv2.LINE_AA)
    for k in range(9):
        w0, w1 = np.pi + k * np.pi / 9 + .02, np.pi + (k + 1) * np.pi / 9 - .02; g = f * r.uniform(.9, 1.12); v = A(*[(cx + q * np.cos(w), y + q * .96 * np.sin(w)) for q, w in ((a - 4, w0), (a + 48, w0), (a + 48, w1), (a - 4, w1))]); cv2.fillPoly(i, [np.int32(v + [0, 5])], (g * .7).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(v)], np.clip(g, 0, 255).tolist(), cv2.LINE_AA)
    return i

def putzmauer(i, x0, x1, seed):
    """Helle Putzmauer mit Ziegelkrone."""
    r = np.random.default_rng(seed); m = leer(); m[126:292, x0:x1] = 1; i = schatten(i, np.roll(m, (26, 12), (0, 1)), .6, 9); i = weich(i, m, np.full_like(i, (172, 204, 226)), 1); i = tupfen(i, m, [(158, 190, 214), (186, 216, 234), (150, 178, 200), (176, 206, 222)], 120, (14, 40), seed)
    u = leer(); u[262:292, x0:x1] = 1; i = tupfen(i, u, [(120, 146, 166), (138, 164, 182), (110, 140, 150)], 50, (12, 30), seed + 1); x = x0
    while x < x1: b = r.uniform(26, 32); f = A(74, 98, 176) * r.uniform(.86, 1.14); cv2.rectangle(i, (int(x), 92), (int(min(x1, x + b)), 134), (f * .62).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(x + 3), 90), (int(min(x1, x + b - 4)), 128), np.clip(f, 0, 255).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(x + 5), 92), (int(min(x1, x + b * .45)), 124), np.clip(f * 1.18, 0, 255).tolist(), -1, cv2.LINE_AA); x += b
    return i

def topfpflanze(i, k):
    x, fuss, a = KUEBEL[k]; y = fuss - a * .32 - a * .82; r = np.random.default_rng(a + fuss)
    if k == "eins":                                                                                    # Geranien: breiter, überhängender Busch
        i = ballen(i, x, y - 40, a * 1.26, 96, ((0, -.35, 1), (-.62, .1, .8), (.62, .12, .82), (-.95, .5, .5), (.96, .55, .52), (.1, .45, .8)), 31, STUFEN, (9, 17), 1 / 34); m = rund(x, y - 34, a * 1.2, 118, 5)
        for p in streu_punkte(m, 44, 6, 34): q = r.uniform(18, 27); [blatt(i, p[0] + r.normal() * q * .5, p[1] + r.normal() * q * .4, 9, 8, 0, A(44, 40, 206) * r.uniform(.8, 1.16)) for _ in range(13)]
    if k == "zwei":                                                                                    # Zitronenbaum: Stamm und runde Krone
        i = laubbaum(i, x, y + 8, 96, 168, 168, STUFEN, 32, 20, 1 / 30, (8, 15)); m = rund(x, y - 200, 150, 120, 5)
        for p in streu_punkte(m, 50, 7, 26): blatt(i, p[0], p[1] + 3, 14, 18, 14, (30, 150, 200)); blatt(i, p[0] - 1, p[1], 13, 17, 14, (54, 214, 248)); blatt(i, p[0] - 4, p[1] - 5, 5, 6, 14, (150, 240, 254))
    if k == "drei":                                                                                    # Oleander: aufrechter lockerer Strauch
        i = ballen(i, x, y - 120, a * 1.12, 150, ((0, -.4, .95), (-.6, .05, .72), (.6, 0, .74), (-.25, .5, .7), (.4, .55, .62)), 33, OLIVE * (.86, .98, .92), (8, 14), 1 / 30, .05); m = rund(x, y - 130, a * 1.1, 150, 6)
        for p in streu_punkte(m, 36, 8, 52): [blatt(i, p[0] + 9 * np.cos(w), p[1] + 7 * np.sin(w), 9, 7, 0, A(178, 116, 240) * r.uniform(.88, 1.06)) for w in np.arange(0, 6.2, 1.26)]; blatt(i, *p, 4, 3, 0, (120, 70, 200))
    if k == "vier":                                                                                    # Hortensie: große Blütenbälle
        i = ballen(i, x, y - 50, a * 1.2, 110, ((0, -.35, 1), (-.62, .15, .78), (.62, .1, .8), (.05, .5, .85)), 34, STUFEN * (1, .96, .9), (11, 20), 1 / 36)
        for p in streu_punkte(rund(x, y - 58, a * 1.12, 116, 7), 72, 9, 15): q = r.uniform(34, 46); yy = 0; [blatt(i, p[0] + np.cos(w) * q * d, p[1] + np.sin(w) * q * d * .84, 8, 7, 0, A(214, 146, 104) * np.clip(1.02 - .24 * np.sin(w) * d - .16 * np.cos(w) * d + r.normal() * .07, .6, 1.2)) for w, d in zip(r.uniform(0, 6.3, 90), np.sqrt(r.uniform(0, 1, 90)))]
    return i

def klematis(i):
    m = leer(); q = linie([(384, 300), (372, 200), (392, 90), (450, 20), (518, 0), (590, 20), (644, 90), (664, 190), (654, 250)], 300); cv2.polylines(m, [np.int32(q)], False, 1, 74); i = laub(i, m, np.full((H, B), .5), 44, 1 / 30, (8, 14)); r = np.random.default_rng(3)
    for p in streu_punkte(m, 34, 4, 60): t = r.uniform(0, 60); g = r.uniform(12, 18); [blatt(i, p[0] + np.cos(w) * g * .6, p[1] + np.sin(w) * g * .5, g * .55, g * .3, np.degrees(w), A(176, 74, 120) * r.uniform(.9, 1.16)) for w in np.radians(np.arange(0, 360, 60) + t)]; blatt(i, *p, 4, 4, 0, (130, 210, 236))
    return i

def hof(voll=True):
    i = pflaster(np.zeros((H, B, 3), np.uint8)); i = baumschatten(i, ((110, 420, 200, 60), (900, 760, 190, 60), (120, 1010, 200, 60), (880, 1290, 200, 70), (180, 1640, 200, 60), (760, 420, 160, 40)), 6, .8); i, w = weg(i, HOF_WEG, 166, ((96, 126, 180), (110, 146, 170), (90, 140, 130), (130, 160, 190)))
    i = hinter_grenze(i, HOF_WEG, [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)]); i = putzmauer(i, 0, 398, 3); i = putzmauer(i, 640, B, 4); beete = leer()
    for x, f, a in KUEBEL.values(): cv2.ellipse(beete, (x, f - 40), (a + 60, 90), 0, 0, 360, 1, -1)
    beete[380:680, 650:1000] = 1; i = beleben(i, w, beete, (STUFEN, OLIVE, STUFEN * (.9, 1.02, 1)), KALKSTEIN[:3], ((74, 136, 116), (90, 156, 136), (108, 176, 160)), 12, n=(13, 5, 46))
    for n, (x, y, a, b) in enumerate(((40, 316, 46, 34), (330, 318, 38, 28), (706, 316, 36, 26), (990, 322, 50, 36))): i = busch(i, x, y, a, b, n, OLIVE, (6, 11))
    for x, y, q in ((960, 1290, 30), (60, 1010, 34), (900, 350, 28), (330, 1520, 26)): i = krug(i, x, y, q, (74, 108, 182))
    i = steinbogen(i)
    for x, f, a in sorted(KUEBEL.values(), key=lambda q: q[1]): i, _ = kuebel(i, x, f, a, f)
    if voll:
        i = klematis(i)
        for k in ("vier", "drei", "zwei", "eins"): i = topfpflanze(i, k)
    return i

# ---------- 3 Gemüsegarten ----------
GEM_WEG = [(520, -20), (520, 300), (500, 460), (508, 620), (556, 780), (540, 920), (478, 1040), (470, 1180), (536, 1320), (548, 1450), (490, 1580), (468, 1700), (512, 1890)]
KAESTEN = {"eins": (778, 1556, 200, 104), "zwei": (222, 1330, 196, 96), "drei": (796, 1092, 196, 104), "vier": (218, 742, 206, 112)}     # Mitte der Erde, halbe Breite, halbe Tiefe
def kasten(i, x, y, a, b, seed):
    """Hochbeet aus Brettern, leicht verdreht, mit dunkler Erde."""
    r = np.random.default_rng(seed); d = r.uniform(-16, 16); f = A(82, 120, 158); p = A((x - a + 14, y - b - d), (x + a - 14, y - b + d), (x + a, y + b + d), (x - a, y + b - d)); h = 46; i = schatten(i, vieleck((H, B), p + [[20, 40], [48, 30], [52, 64], [18, 66]]), .58, 9)
    cv2.fillPoly(i, [np.int32([p[3], p[2], p[2] + [0, h], p[3] + [0, h]])], (f * .72).tolist(), cv2.LINE_AA)
    for t in (.33, .66): cv2.line(i, tuple(np.int32(p[3] + [0, h * t])), tuple(np.int32(p[2] + [0, h * t])), (f * .52).tolist(), 3, cv2.LINE_AA)
    cv2.line(i, tuple(np.int32(p[3] + [0, 5])), tuple(np.int32(p[2] + [0, 5])), (f * .92).tolist(), 7, cv2.LINE_AA); g = p + [[-14, -10], [14, -10], [16, 12], [-16, 12]]; cv2.fillPoly(i, [np.int32(g)], np.clip(f * 1.16, 0, 255).tolist(), cv2.LINE_AA); m = vieleck((H, B), p + [[6, 6], [-6, 6], [-8, -8], [8, -8]]); i = weich(i, m, np.full_like(i, (40, 56, 82)), 1.5)
    for q in (p[3] + [-4, 0], p[2] + [4, 0]): cv2.rectangle(i, (int(q[0] - 10), int(q[1] - 4)), (int(q[0] + 10), int(q[1] + h + 6)), (f * .9).tolist(), -1, cv2.LINE_AA)
    return tupfen(i, m, [(34, 48, 70), (50, 70, 100), (44, 62, 90), (58, 80, 112)], 130, (8, 20), seed), m

def rotkohl(i, x, y, a, b):
    r = np.random.default_rng(4)
    for v, n in ((-.78, 4), (-.1, 4), (.6, 4)):
        for u in np.linspace(-.76, .76, n) + r.normal(0, .05, n):
            px, py, q = x + u * a, y + v * b + r.normal() * 7, r.uniform(43, 56); i = schatten(i, rund(px + 10, py + 16, q, q * .5, int(px)), .6, 4)
            for w in np.arange(0, 6.2, .7) + r.uniform(0, 1): blatt(i, px + np.cos(w) * q * .5, py + np.sin(w) * q * .38, q * .58, q * .42, np.degrees(w), A(132, 92, 116) * r.uniform(.78, 1.04) * (1, 1.12, .92)); blatt(i, px + np.cos(w) * q * .62, py + np.sin(w) * q * .47, q * .3, q * .2, np.degrees(w), A(168, 138, 142))
            for d, k in ((.56, .8), (.44, 1), (.26, 1.24)): blatt(i, px - (1 - d) * 5, py - 8 - (1 - d) * 9, q * d, q * d * .86, 0, A(126, 56, 128) * k)
            cv2.ellipse(i, (int(px - 6), int(py - 13)), (int(q * .3), int(q * .26)), 20, 170, 330, (190, 130, 186), 3, cv2.LINE_AA)
    return i

def tomaten(i, x, y, a, b, nur_stab=False):
    r = np.random.default_rng(6); reihen = [(v, x + u * a) for v in (-.62, .42) for u in (-.72, -.24, .26, .74)]
    for n, (v, px) in enumerate(reihen):
        py = y + v * b; hoch = 226 + r.normal() * 14; cv2.line(i, (int(px + 3), int(py)), (int(px + 5 + r.normal() * 6), int(py - hoch)), (52, 80, 112), 9, cv2.LINE_AA); cv2.line(i, (int(px), int(py)), (int(px + 2), int(py - hoch)), (104, 144, 180), 5, cv2.LINE_AA)
        if nur_stab: continue
        i = ballen(i, px, py - 104, 58, 92, ((0, -.5, .72), (-.3, 0, .8), (.35, .05, .8), (0, .5, .8)), 40 + n, STUFEN, (8, 15), 1 / 32)
        for p in streu_punkte(rund(px, py - 96, 56, 86, n), 30, 50 + n, 9): q = r.uniform(12, 17); blatt(i, p[0], p[1] + 2, q, q * .94, 0, (30, 26, 150)); blatt(i, p[0] - 1, p[1] - 1, q * .9, q * .82, 0, (42, 44, 216)); blatt(i, p[0] - 5, p[1] - 5, q * .3, q * .24, 0, (150, 160, 250))
    return i

def grosse_blaetter(i, x, y, a, b, hoch, seed, f=((74, 138, 104), (90, 160, 126), (60, 116, 84), (110, 180, 150)), zahl=46, q0=(26, 42)):
    r = np.random.default_rng(seed); i = schatten(i, rund(x + 20, y + b * .4, a * 1.05, b * .8, seed), .6, 7)
    for p in streu_punkte(rund(x, y - hoch * .4, a * 1.02, b + hoch * .4, seed, .1), 34, seed, zahl):
        q = r.uniform(*q0); g = A(*f[r.integers(len(f))]); blatt(i, p[0] + 3, p[1] + 5, q, q * .78, 0, g * .6); [blatt(i, p[0] + np.cos(w) * q * .42, p[1] + np.sin(w) * q * .32, q * .58, q * .46, np.degrees(w), g * r.uniform(.94, 1.06)) for w in np.arange(0, 6.2, 1.26) + r.uniform(0, 1)]; [cv2.line(i, (int(p[0]), int(p[1])), (int(p[0] + np.cos(w) * q * .7), int(p[1] + np.sin(w) * q * .54)), np.clip(g * 1.24, 0, 255).tolist(), 2, cv2.LINE_AA) for w in (.6, 1.8, 3.2, 4.4, 5.5)]
    return i

def zucchini(i, x, y, a, b):
    i = grosse_blaetter(i, x, y, a * .96, b, 60, 61); r = np.random.default_rng(3)
    for p in streu_punkte(rund(x, y - 10, a * .9, b * .8, 4), 86, 5, 9): w = r.uniform(-25, 25); blatt(i, p[0], p[1] + 5, 44, 13, w, (34, 74, 52)); blatt(i, p[0], p[1], 43, 12, w, (56, 116, 78)); blatt(i, p[0] - 4, p[1] - 4, 30, 3, w, (110, 170, 134))
    for p in streu_punkte(rund(x, y - 24, a * .95, b + 16, 5), 74, 6, 15): t = r.uniform(0, 1); [blatt(i, p[0] + np.cos(w) * 15, p[1] + np.sin(w) * 12, 17, 9, np.degrees(w), A(28, 180, 248) * r.uniform(.92, 1.03)) for w in np.arange(0, 6.2, 1.26) + t]; blatt(i, *p, 7, 6, 0, (20, 130, 230))
    return i

def kuerbisse(i, x, y, a, b):
    i = grosse_blaetter(i, x, y, a * 1.06, b * 1.04, 46, 71, zahl=40); r = np.random.default_rng(8)
    for u, v, q in ((-.6, -.5, 48), (.15, -.62, 52), (.72, -.3, 46), (-.22, .1, 60), (.44, .4, 64), (-.74, .52, 54)):
        px, py = x + u * a, y + v * b; i = schatten(i, rund(px + 12, py + q * .5, q * 1.05, q * .5, int(q)), .55, 5); f = A(38, 128, 236)
        for d in (-.72, .72, -.4, .4, 0): blatt(i, px + d * q * .8, py, q * .46, q * .74, 0, f * (.74 + .3 * (1 - abs(d)) - .1 * d)); blatt(i, px + d * q * .8 - 3, py - q * .26, q * .3, q * .36, 0, np.clip(f * (.92 + .3 * (1 - abs(d)) - .1 * d), 0, 255))
        cv2.line(i, (int(px), int(py - q * .66)), (int(px + 10), int(py - q * .98)), (70, 128, 110), 11, cv2.LINE_AA)
    return i

def flechtzaun(i, x0, x1, seed):
    """Dichter Zaun aus geflochtenen Weidenruten."""
    r = np.random.default_rng(seed); m = leer(); m[118:292, x0:x1] = 1; i = schatten(i, np.roll(m, (26, 12), (0, 1)), .6, 9); i = weich(i, m, np.full_like(i, (48, 74, 104)), 1); f = A(86, 128, 168); stab = np.arange(x0 + 16, x1, 46)
    for k, y in enumerate(np.arange(128, 290, 11)):
        g = f * r.uniform(.8, 1.12); xs = np.arange(x0, x1 + 6, 6); ys = y + 3.4 * np.cos((xs - x0 - 16) / 46 * np.pi + (k % 2) * np.pi) + r.normal(0, .5, len(xs)); xs = np.clip(xs, x0, x1); cv2.polylines(i, [np.int32(np.stack([xs, ys + 3], 1))], False, (g * .6).tolist(), 9, cv2.LINE_AA); cv2.polylines(i, [np.int32(np.stack([xs, ys], 1))], False, np.clip(g, 0, 255).tolist(), 6, cv2.LINE_AA)
    for k, x in enumerate(stab): o = 96 + int(r.integers(-8, 8)); cv2.line(i, (int(x + 2), o), (int(x + 2), 292), (42, 64, 90), 13, cv2.LINE_AA); cv2.line(i, (int(x), o), (int(x), 290), (92, 132, 170), 7, cv2.LINE_AA) if k % 2 else None
    return i

def bohnenbogen(i):
    i = schatten(i, vieleck((H, B), [(430, 300), (640, 300), (700, 350), (470, 354)]), .72, 8); w = np.linspace(np.pi, 2 * np.pi, 40)
    for d in (34, 17, 0):
        q = np.stack([522 + 112 * np.cos(w), 134 - d + 104 * np.sin(w)], 1); q = np.concatenate([[(410, 318 - d)], q, [(634, 318 - d)]]); cv2.polylines(i, [np.int32(q + [3, 3])], False, (44, 68, 94), 13, cv2.LINE_AA); cv2.polylines(i, [np.int32(q)], False, (100, 142, 180), 8, cv2.LINE_AA)
    for t in (0, .14, .3, .5, .7, .86, 1):
        p = A(522 + 112 * np.cos(np.pi * (1 + t)), 134 + 104 * np.sin(np.pi * (1 + t))); cv2.line(i, tuple(np.int32(p)), tuple(np.int32(p - [0, 36])), (76, 112, 150), 7, cv2.LINE_AA)
    for y in (180, 236, 288): [cv2.line(i, (x, y), (x, y - 36), (76, 112, 150), 7, cv2.LINE_AA) for x in (410, 634)]
    return i

def bohnen(i):
    m = leer(); q = linie([(402, 322), (400, 220), (404, 130), (440, 50), (522, 14), (604, 50), (640, 130), (642, 220), (640, 300)], 300); cv2.polylines(m, [np.int32(q)], False, 1, 66); i = laub(i, m, np.full((H, B), .5), 46, 1 / 34, (9, 17)); r = np.random.default_rng(3)
    for p in streu_punkte(m, 36, 4, 46): [blatt(i, p[0] + r.normal() * 7, p[1] + r.normal() * 9, 7, 6, 0, A(36, 44, 222) * r.uniform(.85, 1.1)) for _ in range(6)]
    for p in streu_punkte(m, 60, 9, 16): cv2.line(i, (int(p[0]), int(p[1])), (int(p[0] + 5), int(p[1] + 40)), (92, 176, 140), 6, cv2.LINE_AA)
    return i

def gemuese(voll=True):
    i = boden(np.zeros((H, B, 3), np.uint8), (64, 92, 130), 3); r = np.random.default_rng(8); beete = leer()
    for x, y, a, b in KAESTEN.values(): beete[int(y - b - 20):int(y + b + 66), max(0, int(x - a - 24)):int(x + a + 24)] = 1
    beete[330:850, 640:] = 1; gras = np.maximum(band(GEM_WEG, 262, 9, 14), leer()); i = weich(i, gras, tupfen(np.full_like(i, (72, 134, 118)), np.ones((H, B), np.uint8), [(60, 118, 98), (86, 152, 138), (76, 138, 128)], 900, (12, 34), 5), 6)       # Grasstreifen am Weg
    for _ in range(1500): blatt(i, r.uniform(0, B), r.uniform(300, H), r.uniform(3, 7), r.uniform(2, 4), r.normal() * 20, A(64, 92, 130) * r.choice((.7, .82, 1.2, 1.34)))
    for _ in range(420): x, y, w = r.uniform(0, B), r.uniform(310, H), r.uniform(0, 3.1); cv2.line(i, (int(x), int(y)), (int(x + np.cos(w) * 15), int(y + np.sin(w) * 7)), (112, 176, 206), 2, cv2.LINE_AA)         # Strohhalme
    i = baumschatten(i, ((110, 460, 200, 60), (900, 900, 180, 50), (120, 1060, 200, 60), (880, 1300, 190, 50), (170, 1590, 200, 60)), 6, .8); i, w = weg(i, GEM_WEG, 166, GRAS); i = hinter_grenze(i, GEM_WEG, [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)]); i = flechtzaun(i, 0, 402, 3); i = flechtzaun(i, 644, B, 4)
    i = beleben(i, w, beete, (STUFEN, STUFEN * (.94, 1.04, 1.06), OLIVE), STEINE, GRAS, 14, n=(24, 14, 120)); i = bohnenbogen(i)
    for k in ("vier", "drei", "zwei", "eins"):
        q = KAESTEN[k]; i, _ = kasten(i, *q, q[1]); i = tomaten(i, *q, nur_stab=not voll) if k == "zwei" else i
        if voll and k != "zwei": i = {"eins": rotkohl, "drei": zucchini, "vier": kuerbisse}[k](i, *q)
    return bohnen(i) if voll else i

# ---------- 4 Kräutergarten ----------
RAD = dict(x=508, y=868, a=432, b=344, dreh=8)
KRAUT_WEG = [(520, -20), (520, 300), (470, 420), (474, 520), (520, 640), (530, 760), (508, 868), (492, 980), (486, 1100), (516, 1230), (560, 1360), (540, 1500), (480, 1640), (500, 1890)]
def viertel(k):
    """Ein Viertel des Kräuterrads zwischen Hauptweg, Querweg und Mitte."""
    q = RAD; m = leer(); cv2.ellipse(m, (q["x"], q["y"]), (q["a"], q["b"]), q["dreh"], 0, 360, 1, -1); weg_ = band(KRAUT_WEG, 206, 4, 4); quer = leer(); t = np.tan(np.radians(-7)); cv2.line(quer, (0, int(q["y"] - q["x"] * t)), (B, int(q["y"] + (B - q["x"]) * t)), 1, 74); mitte = leer(); cv2.ellipse(mitte, (q["x"], q["y"]), (206, 146), 0, 0, 360, 1, -1); m &= 1 - np.clip(weg_ + quer + mitte, 0, 1)
    s = leer(); s[(q["y"] if k in ("eins", "zwei") else 0):(H if k in ("eins", "zwei") else q["y"]), (0 if k in ("eins", "drei") else q["x"]):(q["x"] if k in ("eins", "drei") else B)] = 1; m &= s; n, l, st, _ = cv2.connectedComponentsWithStats(m); m = (l == 1 + np.argmax(st[1:, 4])).astype(np.uint8); return cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61)))

def teppich(i, k, m):
    r = np.random.default_rng(len(k) * 7); yy, xx = np.mgrid[:H, :B]; e = cv2.erode(m, np.ones((17, 17), np.uint8)); hoch = {"eins": 26, "zwei": 62, "drei": 14, "vier": 40}[k]; oben = np.maximum.reduce([np.roll(e, -d, 0) for d in range(0, hoch, 6)]); i = schatten(i, np.roll(oben, (12, 12), (0, 1)), .66, 6); i = laub(i, oben, np.full((H, B), .5) + .1 * np.sin(xx / 41 + yy / 33), 80 + hoch, 1 / 30, (6, 12), {"eins": STUFEN, "zwei": SILBER * (.86, .9, .84), "drei": STUFEN * (1, .94, .96), "vier": STUFEN * (.94, 1.06, 1.08)}[k]); ys, xs = np.where(oben > 0)
    if k == "eins":
        for p in streu_punkte(oben, 21, 3, 330, 9000): g = r.uniform(9, 13); [blatt(i, p[0] + np.cos(w) * g * .62, p[1] + np.sin(w) * g * .5, g * .42, g * .22, np.degrees(w), (240, 247, 250)) for w in np.arange(0, 6.2, .7)]; blatt(i, p[0], p[1] - 1, g * .36, g * .32, 0, (40, 190, 244))
    if k == "zwei":
        for p in streu_punkte(oben, 17, 3, 420, 9000):
            w = r.normal() * .16; [blatt(i, p[0] + np.sin(w) * t * 8 + r.normal() * 2, p[1] - t * 8, 7 - t * .6, 5, 0, A(170, 74, 112) * r.uniform(.8, 1.24)) for t in range(6)]
    if k == "drei":
        for x, y in streu_punkte(e, 58, 5, 30): i = polster(i, x, y, r.uniform(34, 48), r.uniform(20, 28), int(x), STUFEN * (1, .92, .96), (4, 8))
        for n in r.integers(0, len(ys), 2600): blatt(i, xs[n] + r.normal() * 3, ys[n], r.uniform(3, 6), r.uniform(3, 5), 0, A(172, 112, 226) * r.uniform(.84, 1.12))
    if k == "vier":
        for p in streu_punkte(oben, 38, 3, 90, 9000): g = r.uniform(17, 24); f = A(30, 134, 246) * r.uniform(.9, 1.04); [blatt(i, p[0] + np.cos(w) * g * d, p[1] + np.sin(w) * g * d * .8, g * .3, g * .16, np.degrees(w), f * (1.1 - .3 * d + .1)) for d in (.78, .48) for w in np.arange(0, 6.2, .42)]; blatt(i, *p, g * .3, g * .26, 0, (24, 84, 176))
    return i

HOL = (508, 884)
def holunder(i):
    i = laubbaum(i, *HOL, 118, 150, 140, STUFEN * (1, .98, .96), 35, 26, 1 / 28, (8, 14)); r = np.random.default_rng(4)
    for p in streu_punkte(rund(HOL[0], HOL[1] - 190, 140, 118, 4), 44, 5, 34): q = r.uniform(20, 30); [blatt(i, p[0] + r.normal() * q * .5, p[1] + r.normal() * q * .32, 5, 4, 0, A(224, 242, 248) * r.uniform(.86, 1.02)) for _ in range(34)]
    return i

GRUENGRAU = ((132, 156, 156), (118, 144, 142), (148, 172, 172), (108, 132, 134), (138, 166, 158))
def kraeuter(voll=True):
    i = kies(np.zeros((H, B, 3), np.uint8), (130, 146, 128), 3); q = RAD; i = baumschatten(i, ((120, 430, 190, 50), (880, 400, 190, 50), (90, 1320, 190, 60), (900, 1180, 150, 40), (190, 1620, 210, 60), (340, 1260, 120, 40)), 6, .8); r = np.random.default_rng(4); i, w = weg(i, KRAUT_WEG, 166, ((104, 128, 104), (122, 148, 124), (90, 112, 92), (142, 160, 144)))
    p = leer(); cv2.ellipse(p, (q["x"], q["y"]), (196, 138), 0, 0, 360, 1, -1); sand = np.median(i[w > 0], 0); i = weich(i, p, np.full_like(i, sand), 3); w |= p; i = hinter_grenze(i, KRAUT_WEG, [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)]); i, _ = mauer(i, O0, 168, 0, 432, 41, GRUENGRAU, (82, 100, 98), 36, 26); i, _ = mauer(i, O0, 168, 612, B, 42, GRUENGRAU, (82, 100, 98), 36, 26); beete = leer(); V = {k: viertel(k) for k in ("vier", "drei", "zwei", "eins")}
    for k, m in V.items(): i = weich(i, m, np.full_like(i, (48, 66, 96)), 3); i = tupfen(i, m, [(40, 56, 82), (58, 78, 110), (52, 70, 100)], 170, (8, 22), 5); beete |= cv2.dilate(m, np.ones((31, 31), np.uint8)); i = einfassung(i, umriss_punkte(m, 24), 60 + len(k), 17, GRUENGRAU[:3])
    b = rund(q["x"], q["y"] + 14, 104, 64, 3, .03); i = weich(i, b, np.full_like(i, (48, 66, 96)), 3); i = einfassung(i, rand_punkte(q["x"], q["y"] + 14, 110, 70, 3), 66, 17, GRUENGRAU[:3]); beete[1240:1700, 640:] = 1; i = beleben(i, w, beete, (SILBER * .9, OLIVE, STUFEN), GRUENGRAU, ((96, 134, 110), (118, 158, 134), (138, 178, 160)), 16, n=(24, 16, 90))
    for n, (x, y, a, c) in enumerate(((50, 318, 54, 38), (350, 316, 42, 30), (690, 318, 40, 28), (985, 322, 58, 40), (60, 1500, 80, 60), (190, 1580, 54, 40))): i = busch(i, x, y, a, c, n, (STUFEN, OLIVE, SILBER * .84)[n % 3], (7, 13))
    for x, y, a in ((120, 420, 34), (180, 440, 24), (900, 470, 30), (250, 1440, 30)): i = krug(i, x, y, a, (84, 120, 182))
    if voll:
        for k, m in V.items(): i = teppich(i, k, m)
        i = holunder(i)
    return i

# ---------- 5 Kornfeld ----------
KORN_WEG = [(520, -20), (520, 180), (544, 320), (620, 430), (640, 560), (566, 690), (430, 780), (334, 900), (330, 1040), (420, 1180), (560, 1300), (646, 1450), (632, 1600), (560, 1740), (512, 1890)]
FELD = {"eins": [[(-9, 1322), (200, 1296), (390, 1320), (490, 1390), (536, 1480), (528, 1590), (462, 1690), (-9, 1716)], [(700, 1262), (860, 1226), (1033, 1220), (1033, 1412), (880, 1424), (764, 1410), (738, 1350)]],
        "zwei": [[(436, 960), (520, 860), (650, 790), (830, 760), (1033, 770), (1033, 1130), (850, 1160), (650, 1170), (520, 1130), (446, 1060)], [(-9, 856), (110, 838), (226, 868), (216, 960), (222, 1060), (270, 1160), (110, 1184), (-9, 1176)]],
        "drei": [[(-9, 432), (200, 410), (420, 424), (510, 486), (532, 570), (470, 660), (340, 730), (180, 760), (-9, 762)], [(736, 430), (870, 410), (1033, 414), (1033, 680), (860, 690), (752, 650), (744, 540)]]}
def feldmaske(k, d=0): m = leer(); [cv2.fillPoly(m, [np.int32(p)], 1) for p in FELD[k]]; return m if not d else (cv2.dilate if d > 0 else cv2.erode)(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * abs(d) + 1,) * 2))

def acker(i, k, seed):
    """Frisch gepflügtes Feld mit geschwungenen Furchen."""
    m = feldmaske(k); r = np.random.default_rng(seed); i = schatten(i, cv2.dilate(m, np.ones((9, 9), np.uint8)), .8, 5); i = weich(i, m, np.full_like(i, (62, 92, 134)), 3); n = i.copy(); ys, xs = np.where(m > 0)
    for y in np.arange(ys.min() - 40, ys.max() + 40, 27):
        x = np.arange(-10, B + 20, 20); q = np.stack([x, y + 13 * np.sin(x / 150 + y / 90) + .05 * x + r.normal(0, 1.5, len(x))], 1); cv2.polylines(n, [np.int32(q + [0, 8])], False, (42, 62, 94), 11, cv2.LINE_AA); cv2.polylines(n, [np.int32(q)], False, (80, 116, 164), 9, cv2.LINE_AA); cv2.polylines(n, [np.int32(q - [0, 4])], False, (98, 138, 186), 3, cv2.LINE_AA)
    return tupfen(weich(i, m, n, 2.5), m, [(52, 78, 116), (76, 110, 156), (90, 128, 176)], 220, (6, 16), seed)

def feldblumen(i, k):
    m = feldmaske(k, -8); r = np.random.default_rng(3); hoch = {"eins": 46, "zwei": 54, "drei": 104}[k]; oben = np.maximum.reduce([np.roll(m, -d, 0) for d in range(0, hoch, 6)]); i = schatten(i, np.roll(oben, (14, 14), (0, 1)), .64, 7); yy, xx = np.mgrid[:H, :B]
    if k == "drei":                                                                                    # Weizen: dichte Ähren in Zügen
        i = laub(i, oben, np.full((H, B), .45) + .14 * np.sin(xx / 60 + yy / 26), 90, 1 / 40, (8, 16), A((40, 92, 130), (50, 116, 162), (62, 142, 192), (76, 166, 214), (100, 188, 232), (140, 212, 244)))
        for x, y in streu_punkte(oben, 13, 4, 1500, 16000): w = .22 + .2 * np.sin(x / 90 + y / 60) + r.normal() * .1; f = A(70, 168, 222) * r.uniform(.78, 1.16); cv2.line(i, (int(x - np.sin(w) * 40), int(y + 40)), (int(x), int(y)), (f * .72).tolist(), 2, cv2.LINE_AA); [blatt(i, x + np.sin(w) * t * 7 + s * 3, y - np.cos(w) * t * 7, 5, 3.2, np.degrees(w) - 90 + s * 26, f * (1 + .05 * t)) for t in range(5) for s in (-1, 1)]
        return i
    i = laub(i, oben, np.full((H, B), .5) + .12 * np.sin(xx / 60 + yy / 30), 91, 1 / 34, (7, 13), STUFEN * ((1.06, .98, .9) if k == "eins" else (.96, 1, 1)))
    for x, y in streu_punkte(oben, 24 if k == "eins" else 29, 4, 620, 16000):
        if k == "eins": g = r.uniform(10, 16); f = A(206, 104, 62) * r.uniform(.84, 1.2); [blatt(i, x + np.cos(w) * g * .7, y + np.sin(w) * g * .58, g * .42, g * .2, np.degrees(w), f) for w in np.arange(0, 6.2, .6) + r.uniform(0, 1)]; blatt(i, x, y, g * .3, g * .26, 0, (140, 50, 80))
        else: g = r.uniform(13, 20); f = A(38, 44, 218) * r.uniform(.84, 1.1); [blatt(i, x + np.cos(w) * g * .45, y + np.sin(w) * g * .36, g * .66, g * .5, np.degrees(w), f * (1.06 - .16 * np.sin(w))) for w in np.arange(0, 6.2, 1.57) + r.uniform(0, 1)]; blatt(i, x, y, g * .22, g * .2, 0, (34, 30, 46))
    return i

def bretterzaun(i, x0, x1, seed):
    r = np.random.default_rng(seed); m = leer(); m[120:290, x0:x1] = 1; i = schatten(i, np.roll(m, (26, 12), (0, 1)), .62, 9); x = x0
    while x < x1: b = r.uniform(28, 42); o = int(106 + r.integers(-10, 10)); f = A(104, 136, 160) * r.uniform(.78, 1.1); u = int(min(x1, x + b)); cv2.rectangle(i, (int(x), o), (u, 292), (f * .6).tolist(), -1, cv2.LINE_AA); cv2.rectangle(i, (int(x + 2), o), (max(int(x + 3), u - 4), 288), np.clip(f, 0, 255).tolist(), -1, cv2.LINE_AA); [cv2.line(i, (int(q), o + 6), (int(q + r.normal() * 3), 284), np.clip(f * k, 0, 255).tolist(), 3, cv2.LINE_AA) for q, k in ((x + b * .3, 1.16), (x + b * .6, .82))]; x += b
    for y in (150, 240): balken(i, (x0, y), (x1, y + r.normal() * 3), 13, (92, 122, 146))
    return i

def feldtor(i):
    for x in (418, 624): i = pfosten(i, x, 312, 262, 30, (84, 114, 142))
    balken(i, (386, 66), (656, 62), 28, (84, 114, 142)); [balken(i, a, b, 14, (84, 114, 142)) for a, b in (((420, 130), (472, 74)), ((622, 128), (570, 72)))]; return i

def garbe(i, x, fuss, q, seed):
    """Aufgestellte Weizengarbe."""
    r = np.random.default_rng(seed); i = schatten(i, rund(x + q * .5, fuss - 4, q * .8, q * .26, seed), .58, 6)
    for t in np.sort(r.uniform(-1, 1, 90))[r.permutation(90)]: f = A(66, 160, 214) * r.uniform(.74, 1.16); a = A(x + t * q * .5, fuss - r.uniform(0, 8)); m = A(x + t * q * .24, fuss - q * .95); b = A(x + t * q * .74, fuss - q * r.uniform(1.75, 2.1)); cv2.polylines(i, [np.int32([a, m, b])], False, f.tolist(), 4, cv2.LINE_AA); [blatt(i, *(b + (d * t * 3, -d * 6)), 5, 4, -80 + 26 * t, f * 1.12) for d in range(4)]
    cv2.line(i, (int(x - q * .27), int(fuss - q * .95)), (int(x + q * .27), int(fuss - q * .97)), (52, 92, 132), 12, cv2.LINE_AA); return i

def erntekranz(i):
    r = np.random.default_rng(4); c = (521, 128)
    for w in np.arange(0, 6.28, .05): d = r.uniform(42, 62); p = A(c[0] + np.cos(w) * d, c[1] + np.sin(w) * d); blatt(i, *p, 12, 4, np.degrees(w) + 60 + r.normal() * 20, A(70, 170, 224) * r.uniform(.78, 1.16))
    for w in np.arange(0, 6.2, .52): p = (c[0] + np.cos(w) * 52, c[1] + np.sin(w) * 52); blatt(i, *p, 8, 7, 0, ((40, 44, 216), (210, 110, 66))[int(w * 2) % 2])
    cv2.line(i, (521, 66), (521, 80), (50, 60, 180), 5, cv2.LINE_AA); return i

def korn(voll=True):
    i = boden(np.zeros((H, B, 3), np.uint8), (70, 142, 168), 3); r = np.random.default_rng(8)
    for _ in range(4200): x, y = r.uniform(0, B), r.uniform(0, H); w = r.normal() * .45; g = r.uniform(9, 22); cv2.line(i, (int(x), int(y)), (int(x + np.sin(w) * g), int(y - np.cos(w) * g)), np.clip(A(*((66, 134, 160), (84, 160, 188), (100, 178, 206), (68, 138, 138))[r.integers(4)]) * r.uniform(.86, 1.1), 0, 255).tolist(), int(r.integers(2, 5)), cv2.LINE_AA)
    i = cv2.GaussianBlur(i, (0, 0), 1); i = baumschatten(i, ((880, 370, 170, 40), (120, 800, 180, 40), (880, 1200, 160, 30), (120, 1250, 180, 40), (860, 1640, 200, 60)), 6, .82); i, w = weg(i, KORN_WEG, 166, ((74, 144, 160), (92, 164, 184), (66, 130, 138), (110, 180, 204)))
    for y0, x0, n in ((1214, 456, 4), (706, 548, 4)):                                                  # flache Stufen aus Rundhölzern
        q = linie(KORN_WEG, 900); k0 = int(np.argmin(np.abs(q[:, 1] - y0)))
        for s in range(n): p, t = q[k0 + 17 * s], q[k0 + 17 * s + 4] - q[k0 + 17 * s]; t = t / np.hypot(*t); z = A(-t[1], t[0]) * 80; balken(i, p - z, p + z, 13, (86, 122, 152))
    i = hinter_grenze(i, KORN_WEG, [(66, 114, 102), (74, 134, 128), (58, 92, 82), (84, 152, 150)]); i = bretterzaun(i, 0, 404, 3); i = bretterzaun(i, 642, B, 4); beete = np.maximum.reduce([feldmaske(k, 14) for k in FELD]); beete[1430:1700, 730:] = 1
    i = beleben(i, w, beete, (OLIVE * (.9, 1.02, 1.06), STUFEN * (.9, 1.02, 1.1)), STEINE, ((84, 160, 184), (106, 186, 212), (74, 144, 152)), 18, n=(22, 14, 150)); i = feldtor(i)
    for n, k in enumerate(("drei", "zwei", "eins")): i = acker(i, k, 5 + n); i = feldblumen(i, k) if voll else i
    if voll: i = erntekranz(i); i = garbe(i, 330, 356, 66, 3); i = garbe(i, 726, 352, 70, 4); i = garbe(i, 806, 366, 58, 5)
    return i

MALEN = dict(obst=obst, hof=hof, gemuese=gemuese, kraeuter=kraeuter, korn=korn)
if __name__ == "__main__":
    for n in sys.argv[1:] or MALEN:
        for k, voll in (("", True), ("-leer", False)): cv2.imwrite(f"garten/bau/vorgabe/{n}-grund{k}.webp", MALEN[n](voll), [cv2.IMWRITE_WEBP_QUALITY, 93])
