# Werkzeugkasten für neue Gartenbereiche (22.12.2026, Vorschlag von Claude): Weg, Mauer, Stufen, Erde, Bäume für die grobe Unterlage.
# Laub, Blüten, Schatten, Farne, kahle Äste und kleiner Buchs kommen aus dem Heckengarten. Alle Bereiche: 1024 x 1856, Licht von links oben,
# Tiefe 0,62 und Höhe 0,78 der Breite, Weg etwa 170 breit.
from hecken_grund2 import *

def leer(): return np.zeros((H, B), np.uint8)

def linie(punkte, n=600):
    t, _ = splprep(np.array(punkte, float).T, s=0, k=min(3, len(punkte) - 1)); return np.stack(splev(np.linspace(0, 1, n), t), 1)

def band(punkte, breite, seed=4, wackeln=5):
    q = linie(punkte, 900); r = np.random.default_rng(seed); w = np.interp(np.arange(900), np.linspace(0, 899, 40), r.normal(0, wackeln, 40)); m = leer()
    b = np.interp(np.arange(900), np.linspace(0, 899, len(breite)), breite) if np.ndim(breite) else np.full(900, breite)
    for (x, y), d, k in zip(q, w, b): cv2.circle(m, (int(x), int(y)), int(k / 2 + d), 1, -1)
    return m

def weg(i, punkte, breite=170, saum=((70, 150, 130), (62, 130, 112), (84, 166, 148)), seed=5, sand=(98, 158, 204)):
    """Goldener Sandweg mit weichen Spuren, dunklerem Rand und Grasbüscheln am Saum."""
    r = np.random.default_rng(seed); m = band(punkte, breite); breiter = np.asarray(breite, float); i = schatten(i, band(punkte, breiter + 18), .76, 5); i = weich(i, m, np.full_like(i, sand), 2.5)
    q = linie(punkte, 260)
    for _ in range(46):                                                                              # Pinselzüge entlang des Wegs
        a = r.integers(0, 200); v = r.uniform(-.42, .42) * float(np.mean(breiter)); f = np.clip(np.array(sand) * r.uniform(.93, 1.07), 0, 255); cv2.polylines(i, [np.int32(q[a:a + r.integers(20, 60)] + [v, 0])], False, f.tolist(), int(r.integers(8, 20)), cv2.LINE_AA)
    i = weich(i, m, cv2.GaussianBlur(i, (0, 0), 5), 2.5); rnd = cv2.dilate(m, np.ones((17, 17), np.uint8)) & (1 - cv2.erode(m, np.ones((7, 7), np.uint8)))
    return tupfen(i, rnd, saum, 210, (5, 12), seed + 1), m

def stein(i, x, y, a, b, f, seed, moos=True):
    """Feldstein: dunkle Unterseite, helle Oberseite links oben, etwas Moos."""
    r = np.random.default_rng(seed); i = schatten(i, rund(x + a * .35, y + b * .45, a * 1.15, b * .9, seed), .58, 4); f = np.array(f, float)
    i = weich(i, rund(x, y, a, b, seed, .09), np.full_like(i, np.clip(f * .8, 0, 255)), 1.2); i = weich(i, rund(x - a * .1, y - b * .22, a * .82, b * .66, seed, .1), np.full_like(i, np.clip(f, 0, 255)), 2); i = weich(i, rund(x - a * .25, y - b * .42, a * .5, b * .34, seed, .1), np.full_like(i, np.clip(f * 1.16, 0, 255)), 3)
    if moos: i = tupfen(i, rund(x + a * .2, y + b * .1, a * .6, b * .5, seed), [(84, 130, 122)], 4, (4, 9), seed)
    return i

STEINE = ((112, 152, 184), (98, 134, 164), (128, 168, 198), (104, 134, 156), (92, 124, 150), (120, 150, 172))

def mauer(i, ok, hoch, x0, x1, seed, farben=STEINE, fuge=(52, 72, 92), reihe=30, krone=24):
    """Trockenmauer: ok(x) ist die Oberkante. Unregelmäßige Steine in Reihen, darauf helle Decksteine, davor weicher Schatten."""
    r = np.random.default_rng(seed); xs = np.arange(x0, x1 + 1); o = np.array([ok(x) for x in xs]); u = o + (hoch(xs) if callable(hoch) else hoch)
    m = vieleck((H, B), np.concatenate([np.stack([xs, o], 1), np.stack([xs, u], 1)[::-1]])); i = schatten(i, np.roll(m, (26, 12), (0, 1)), .62, 9); i = weich(i, m, np.full_like(i, fuge), 1)
    hm = float(np.mean(u - o)); n = max(1, round((hm - krone) / reihe))
    for z in range(n):
        x = x0 - r.uniform(0, 40)
        while x < x1:
            b = r.uniform(38, 92); h = (hm - krone) / n; xm = np.clip(x + b / 2, x0, x1); y = ok(xm) + krone + (z + .5) * h + r.normal() * 2; f = np.array(farben[r.integers(len(farben))]) * r.uniform(.78, .98) * (1 - .1 * z / n)
            a, c = max(x0, x + 2), min(x1, x + b - 2)
            if c - a > 12:
                v = np.array([(a + 3, y - h * .42), (c - 5, y - h * .46), (c, y + r.normal() * 3), (c - 3, y + h * .42), (a + 5, y + h * .44), (a, y)]) + r.normal(0, 1.8, (6, 2)); cv2.fillPoly(i, [np.int32(v)], np.clip(f, 0, 255).tolist(), cv2.LINE_AA); w = v.copy(); w[3:, 1] -= h * .5; w[:, 0] = np.clip(w[:, 0], a + 5, c - 8); cv2.fillPoly(i, [np.int32(w)], np.clip(f * 1.1, 0, 255).tolist(), cv2.LINE_AA)
            x += b
    x = x0 - r.uniform(0, 30)
    while x < x1:                                                                                      # Decksteine
        b = r.uniform(56, 112); a, c = max(x0, x + 1), min(x1, x + b - 2); y = ok(np.clip(x + b / 2, x0, x1)); f = np.array(farben[r.integers(len(farben))]) * r.uniform(1.04, 1.2)
        if c - a > 14:
            v = np.array([(a + 6, y - 10), (c - 6, y - 11), (c, y + 4), (c - 3, y + krone), (a + 3, y + krone), (a, y + 4)]) + r.normal(0, 2.2, (6, 2)); cv2.fillPoly(i, [np.int32(v)], np.clip(f * .8, 0, 255).tolist(), cv2.LINE_AA); w = v.copy(); w[3:5, 1] -= 11; cv2.fillPoly(i, [np.int32(w)], np.clip(f, 0, 255).tolist(), cv2.LINE_AA)
        x += b
    return i, m

def stufen(i, mitte, breit, y, hoch, zahl, seed, f=(124, 166, 198)):
    """Steinstufen in der Lücke einer Mauer: helle Trittflächen, dunkle Vorderkanten. mitte ist (x oben, x unten)."""
    r = np.random.default_rng(seed); h = hoch / zahl; m = leer()
    for k in range(zahl):
        x = np.interp(k / max(1, zahl - 1), (0, 1), mitte); b = breit / 2 + 4 * k; o = y + k * h; g = np.array(f) * r.uniform(.95, 1.05)
        v = np.array([(x - b, o), (x + b, o), (x + b + 3, o + h * .62), (x - b - 3, o + h * .62)]) + r.normal(0, 2, (4, 2)); s = v + [0, h * .4]
        cv2.fillPoly(i, [np.int32(s)], (g * .62).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(v)], g.tolist(), cv2.LINE_AA); cv2.fillPoly(m, [np.int32(s)], 1); cv2.fillPoly(m, [np.int32(v)], 1)
        for _ in range(3): p = x + r.uniform(-.8, .8) * b; cv2.line(i, (int(p), int(o + 3)), (int(p + r.normal() * 5), int(o + h * .6)), (g * .84).tolist(), 2, cv2.LINE_AA)
    return i, m

def boden(i, farbe, seed, gross=(30, 90)):
    """Belebter Erdboden: große weiche Farbfelder, darüber kürzere Pinselzüge."""
    r = np.random.default_rng(seed); g = cv2.resize(r.normal(0, 1, (26, 15)).astype(np.float32), (B, H), interpolation=cv2.INTER_CUBIC)[..., None]; f = np.array(farbe, float); i[:] = np.clip(f * (1 + g * .06), 0, 255)
    i = tupfen(i, np.ones((H, B), np.uint8), [np.clip(f * k, 0, 255).tolist() for k in (.88, .94, 1.06, 1.12)], 900, gross, seed); j = cv2.GaussianBlur(i, (0, 0), 16).astype(float); return np.clip(np.array(f) * (.45 + .55 * (j.mean(2, keepdims=True) / np.mean(f))) + (j - f) * .25, 0, 255).astype(np.uint8)

def laubbaum(i, x, fuss, stamm, a, b, stufen_, seed, dick=26, dicht=1 / 34, gross=(6, 12)):
    """Baum mit Krone aus mehreren Laubballen, Stamm und Schatten nach rechts unten."""
    r = np.random.default_rng(seed); i = schatten(i, rund(x + a * .75, fuss + 8, a * 1.05, b * .42, seed, .12), .6, 9); cy = fuss - stamm - b * .55
    for d, k in ((0, 1.0), (-.32 * a, .55), (.34 * a, .5)): cv2.line(i, (int(x), int(fuss - (0 if d == 0 else stamm * .55))), (int(x + d), int(cy)), (62, 84, 104), int(dick * k), cv2.LINE_AA)
    cv2.line(i, (int(x - dick * .22), int(fuss)), (int(x - dick * .2), int(cy)), (92, 118, 140), max(3, int(dick * .3)), cv2.LINE_AA)
    ballen = [(x + r.uniform(-.62, .62) * a, cy + r.uniform(-.5, .5) * b, a * r.uniform(.36, .52)) for _ in range(9)]
    for u, v, q in sorted(ballen, key=lambda z: -z[1])[::-1]:
        yy, xx = np.mgrid[:H, :B]; nx, ny = (xx - u) / q, (yy - v) / (q * .8); d = nx ** 2 + ny ** 2; m = (d < 1).astype(np.uint8)
        i = laub(i, m, np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1) * .8 + .08, int(u + v), dicht, gross, stufen_)
    return i

def blatt(i, x, y, a, b, w, f): cv2.ellipse(i, (int(x), int(y)), (max(1, int(a)), max(1, int(b))), float(w), 0, 360, np.clip(f, 0, 255).tolist(), -1, cv2.LINE_AA)

def flaeche(i, m, vorbild, rand=4):
    """Fläche mit der Farbe und Pinselstruktur eines Stücks aus dem Bild füllen (gespiegelt gekachelt, weich). vorbild: y0, y1, x0, x1."""
    y0, y1, x0, x1 = vorbild; q = i[y0:y1, x0:x1]; k = np.hstack([q, q[:, ::-1]]); k = np.vstack([k, k[::-1]]); k = np.tile(k, (H // k.shape[0] + 1, B // k.shape[1] + 1, 1))[:H, :B]
    return weich(i, m, cv2.GaussianBlur(k, (0, 0), 1.2), rand)
