# Unterlage des Klosterhofs, zweite Fassung (23.12.2026, Vorschlag von Claude, nach Daniels Hinweis „die übergroßen Töpfe sehen eher wie sehr unproportionale kleine Töpfe aus“)
#   python garten/bau/hof_grund.py   -> vorgabe/hof-grund.webp und vorgabe/hof-grund-leer.webp
# Maß für alles ist der Tisch rechts oben: 185 Punkte breit, also etwa 2 Punkte je Zentimeter. Ein Ziegel ist damit 44 x 20, eine Zitrone 16, ein Geranienkopf 22, ein Hortensienball 40 Punkte groß.
# Statt Kübeln gemauerte Rundbeete aus hellem Kalkstein. Unten läuft das Pflaster in die Wiese aus, in der die Hecke der Obstwiese steht.
from gruppe3_grund import *
BEET = {"eins": (782, 1590, 158), "zwei": (206, 1396, 150), "drei": (812, 1090, 152), "vier": (206, 806, 156)}         # Mitte, Fuß der Mauer, halbe Breite
HOCH, TIEFE = 56, .6                                                                                  # Höhe der Mauer, Tiefe zu Breite
mitte = lambda k: (BEET[k][0], BEET[k][1] - BEET[k][2] * TIEFE - HOCH, BEET[k][2])                       # Mitte der Erde

def kante(x): return 1662 + 20 * np.sin(x / 88 + 1) + 13 * np.sin(x / 37) + 26 * np.abs((x - 512) / 512) ** 2           # hier hört das Pflaster auf

def kleinpflaster(i, seed=2):
    """Ziegelpflaster aus vielen kleinen Steinen, unten bröckelt es in die Wiese aus."""
    r = np.random.default_rng(seed); i[:] = (74, 96, 138); y = -10.0; k = 0
    while y < H + 20:
        h = 18.5 + 2.5 * y / H; x = -r.uniform(0, 44)
        while x < B + 20:
            b = r.uniform(38, 50); d = 5 * np.sin(x / 170 + k * .1); f = A(84, 112, 182) * r.uniform(.84, 1.14) * ((1, 1, 1), (1.06, 1.03, .96), (.92, .97, 1.03), (1.1, 1.06, .94))[r.integers(4)]
            over = y - kante(x + b / 2)
            if over < 0 or r.random() > .35 + over / 34: v = A((x + 1.6, y + d + 1.6), (x + b - 1.6, y + d + 1.6), (x + b - 1.6, y + d + h - 1.6), (x + 1.6, y + d + h - 1.6)) + r.normal(0, .9, (4, 2)); cv2.fillPoly(i, [np.int32(v)], np.clip(f * .84, 0, 255).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(v - [.6, 2])], np.clip(f, 0, 255).tolist(), cv2.LINE_AA)
            x += b
        y += h; k += 1
    return tupfen(i, np.ones((H, B), np.uint8), [(78, 108, 172), (96, 128, 196), (82, 122, 148)], 260, (6, 16), seed)

def wiesenstreifen(i, w):
    """Gras unter der Pflasterkante, Moos und Halme in den Fugen davor, wenige kleine Blumen."""
    r = np.random.default_rng(9); yy, xx = np.mgrid[:H, :B]; u = yy - kante(xx); m = ((u > 4) & (w == 0)).astype(np.uint8); g = boden(i.copy(), (72, 142, 122), 7, (12, 40)); i = weich(i, m, g, 5)
    for n in range(2600):
        x, y = r.uniform(0, B), r.uniform(1630, H); d = y - kante(x)
        if d < 0 and r.random() > np.exp(d / 16) * .7 or w[min(H - 1, int(y)), min(B - 1, int(x))]: continue
        s = r.uniform(7, 17); a = r.normal() * .4; cv2.line(i, (int(x), int(y)), (int(x + np.sin(a) * s), int(y - np.cos(a) * s)), np.clip(A(*GRAS[r.integers(4)]) * r.uniform(.84, 1.1), 0, 255).tolist(), int(r.integers(2, 4)), cv2.LINE_AA)
    frei = m * (1 - cv2.dilate(w, np.ones((25, 25), np.uint8))); frei[H - 20:] = 0
    for k, (x, y) in enumerate(streu_punkte(frei, 74, 4, 16)): q = r.uniform(20, 38); i = polster(i, x, y, q, q * .56, 40 + k, (STUFEN, OLIVE)[k % 2], (4, 8))
    for x, y in streu_punkte(frei, 30, 5, 46):
        f, q = ((240, 246, 250), 4) if r.random() < .6 else ((70, 200, 246), 4)
        for w_ in np.arange(0, 6.2, 1.26): blatt(i, x + 3.4 * np.cos(w_), y + 2.8 * np.sin(w_), 3, 2.4, 0, f)
        blatt(i, x, y, 2, 2, 0, (50, 170, 230))
    return i

def rundbeet(i, k, seed=0):
    """Niedriges gemauertes Rundbeet: zwei Lagen Kalksteinquader, darauf ein Ring aus Decksteinen, innen dunkle Erde."""
    x, fuss, a = BEET[k]; b = a * TIEFE; y = fuss - b; r = np.random.default_rng(fuss + seed); f = A(158, 184, 200); i = schatten(i, rund(x + a * .3, y + 14, a * 1.06, b * 1.08, fuss), .5, 10); i = schatten(i, rund(x, y + 5, a * 1.03, b * 1.05, fuss), .5, 4)
    e = lambda w, q, h: (x + a * q * np.cos(w), y + b * q * np.sin(w) - h); L_ = HOCH / 2
    for l in (0, 1):
        w = -.12 + l * .1
        while w < np.pi + .12:
            v = w + r.uniform(.2, .29); hell = 1.06 - .36 * np.clip((np.cos((w + v) / 2) + .3) / 1.3, 0, 1); g = f * hell * r.uniform(.92, 1.08); s = np.linspace(w + .012, v - .012, 7); q = A(*[e(t, 1, l * L_ + 1.5) for t in s], *[e(t, 1, (l + 1) * L_ - 1.5) for t in s[::-1]]); cv2.fillPoly(i, [np.int32(q)], np.clip(g, 0, 255).tolist(), cv2.LINE_AA); q2 = A(*[e(t, 1, (l + 1) * L_ - 3) for t in s]); cv2.polylines(i, [np.int32(q2)], False, np.clip(g * 1.12, 0, 255).tolist(), 2, cv2.LINE_AA); w = v
    w = 0
    cv2.ellipse(i, (int(x), int(y - HOCH + 5)), (int(a * 1.05), int(b * 1.06)), 0, 0, 360, (f * .5).tolist(), -1, cv2.LINE_AA)
    while w < 6.28:                                                                                    # Decksteine
        v = min(6.29, w + r.uniform(.24, .33)); g = f * r.uniform(1.04, 1.22); s = np.linspace(w + .012, v - .012, 7); q = A(*[e(t, 1.05, HOCH) for t in s], *[e(t, .85, HOCH) for t in s[::-1]]); cv2.fillPoly(i, [np.int32(q)], np.clip(g, 0, 255).tolist(), cv2.LINE_AA); w = v
    m = leer(); cv2.ellipse(m, (int(x), int(y - HOCH + 3)), (int(a * .85), int(b * .83)), 0, 0, 360, 1, -1); i = weich(i, m, np.full_like(i, (40, 56, 80)), 1); o = leer(); cv2.ellipse(o, (int(x + 6), int(y - HOCH + 14)), (int(a * .8), int(b * .76)), 0, 0, 360, 1, -1); i = tupfen(i, o & m, [(46, 64, 92), (58, 78, 110), (50, 70, 98), (66, 88, 120)], 60, (5, 12), seed + 3)
    return i

def bepflanzen(i, k):
    x, y, a = mitte(k); r = np.random.default_rng(int(a + y))
    if k == "eins":                                                                                    # Geranien: breiter, überhängender Busch, viele kleine rote Köpfe
        i = ballen(i, x, y - 22, a * 1.02, 82, ((0, -.35, 1), (-.62, .1, .8), (.62, .12, .82), (-.88, .5, .5), (.9, .55, .52), (.1, .45, .8)), 31, STUFEN, (5, 10), 1 / 22); m = rund(x, y - 18, a * 1.0, 92, 5)
        for p in streu_punkte(m, 27, 6, 74): q = r.uniform(9, 13); hell = r.uniform(.8, 1.14); [blatt(i, p[0] + r.normal() * q * .45, p[1] + r.normal() * q * .36, 4.4, 4, 0, A(44, 40, 206) * hell * r.uniform(.84, 1.14)) for _ in range(12)]
    if k == "zwei":                                                                                    # Zitronenbaum: kräftiger Stamm, lockere Krone, kleine Früchte; am Fuß niedriges Grün
        i = ballen(i, x, y + 8, a * .7, 36, ((-.5, 0, .7), (.5, .1, .7), (0, .3, .8)), 37, OLIVE, (4, 8), 1 / 24); i = laubbaum(i, x, y + 14, 118, 172, 150, STUFEN, 32, 24, 1 / 22, (5, 10)); m = rund(x, y - 214, 156, 116, 5)
        for p in streu_punkte(m, 34, 7, 44): blatt(i, p[0], p[1] + 2, 8.5, 10.5, 14, (30, 150, 200)); blatt(i, p[0] - .6, p[1], 7.8, 9.6, 14, (54, 214, 248)); blatt(i, p[0] - 2.4, p[1] - 3, 2.8, 3.4, 14, (150, 240, 254))
    if k == "drei":                                                                                    # Oleander: aufrechter lockerer Strauch
        i = ballen(i, x, y - 104, a * 1.02, 146, ((0, -.4, .95), (-.6, .05, .72), (.6, 0, .74), (-.25, .5, .7), (.4, .55, .62)), 33, OLIVE * (.86, .98, .92), (5, 9), 1 / 20, .05); m = rund(x, y - 112, a * 1.0, 144, 6)
        for p in streu_punkte(m, 25, 8, 110):
            for _ in range(int(r.integers(2, 5))): q = p[0] + r.normal() * 6, p[1] + r.normal() * 5; f = A(178, 116, 240) * r.uniform(.86, 1.08); [blatt(i, q[0] + 3.8 * np.cos(w), q[1] + 3.1 * np.sin(w), 3.8, 3, 0, f) for w in np.arange(0, 6.2, 1.26)]; blatt(i, *q, 1.6, 1.3, 0, (120, 70, 200))
    if k == "vier":                                                                                    # Hortensie: viele runde blaue Bälle
        i = ballen(i, x, y - 30, a * 1.04, 100, ((0, -.35, 1), (-.62, .15, .78), (.62, .1, .8), (.05, .5, .85)), 34, STUFEN * (1, .96, .9), (7, 13), 1 / 26)
        for p in streu_punkte(rund(x, y - 38, a * .98, 104, 7), 44, 9, 34): q = r.uniform(18, 24); t = A(214, 146, 104) if r.random() < .75 else A(206, 134, 146); [blatt(i, p[0] + np.cos(w) * q * d, p[1] + np.sin(w) * q * d * .84, 4.6, 4, 0, t * np.clip(1.02 - .26 * np.sin(w) * d - .18 * np.cos(w) * d + r.normal() * .07, .6, 1.2)) for w, d in zip(r.uniform(0, 6.3, 80), np.sqrt(r.uniform(0, 1, 80)))]
    return i

def klematis2(i):
    m = leer(); q = linie([(388, 310), (374, 210), (392, 90), (450, 20), (518, 0), (590, 20), (644, 90), (662, 200), (652, 280)], 300); cv2.polylines(m, [np.int32(q)], False, 1, 66); i = laub(i, m, np.full((H, B), .5), 44, 1 / 20, (5, 10)); r = np.random.default_rng(3)
    for p in streu_punkte(m, 25, 4, 110): t = r.uniform(0, 60); g = r.uniform(8, 12); [blatt(i, p[0] + np.cos(w) * g * .6, p[1] + np.sin(w) * g * .5, g * .55, g * .3, np.degrees(w), A(176, 74, 120) * r.uniform(.9, 1.16)) for w in np.radians(np.arange(0, 360, 60) + t)]; blatt(i, *p, 2.4, 2.4, 0, (130, 210, 236))
    return i

def hof2(voll=True):
    i = kleinpflaster(np.zeros((H, B, 3), np.uint8)); i = baumschatten(i, ((110, 420, 200, 60), (900, 760, 190, 60), (120, 1010, 200, 60), (880, 1290, 200, 70), (330, 1560, 170, 50), (760, 420, 160, 40)), 6, .8); i, w = weg(i, HOF_WEG, 166, ((96, 126, 180), (110, 146, 170), (90, 140, 130), (130, 160, 190))); i = wiesenstreifen(i, w)
    i = hinter_grenze(i, HOF_WEG, [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)]); i = putzmauer(i, 0, 398, 3); i = putzmauer(i, 640, B, 4); beete = leer()
    for x, f, a in BEET.values(): cv2.ellipse(beete, (x, int(f - a * TIEFE)), (a + 40, int(a * TIEFE) + 34), 0, 0, 360, 1, -1)
    beete[380:680, 650:1000] = 1; beete[1630:] = 1; r = np.random.default_rng(12); frei = 1 - cv2.dilate(np.maximum(w, beete), np.ones((31, 31), np.uint8)); frei[:330] = 0
    for k, (x, y) in enumerate(streu_punkte(frei, 92, 12, 15)): g = r.uniform(13, 28); i = polster(i, x, y, g, g * .56, 60 + k, (STUFEN, OLIVE)[k % 2], (3, 6))                 # Polster und Halme in den Fugen
    for k, (x, y) in enumerate(streu_punkte(frei, 40, 14, 60)): halme(i, x, y, int(r.integers(4, 8)), int(r.integers(9, 18)), 700 + k, ((74, 136, 116), (90, 156, 136), (108, 176, 160)))
    for n, (x, y, a, b) in enumerate(((40, 316, 46, 30), (330, 318, 36, 24), (706, 316, 34, 24), (990, 322, 50, 32))): i = busch(i, x, y, a, b, n, OLIVE, (4, 8))
    i = steinbogen(i)
    for k in sorted(BEET, key=lambda k: BEET[k][1]): i = rundbeet(i, k)
    if voll:
        i = klematis2(i)
        for k in ("vier", "drei", "zwei", "eins"): i = bepflanzen(i, k)
    return i

if __name__ == "__main__":
    for k, voll in (("", True), ("-leer", False)): cv2.imwrite(f"garten/bau/vorgabe/hof-grund{k}.webp", hof2(voll), [cv2.IMWRITE_WEBP_QUALITY, 95])
