# Zweite Grundlage des Kreuzgangs (22.12.2026, Vorschlag von Claude): python garten/bau/kreuzgang_grund2.py -> vorgabe/kreuzgang-grund2.webp
# Ausgang ist blatt/kreuzgang/anlage.webp (erste freie Übermalung, Seed 7, 0,64). Der Steinboden war zu glatt und leer.
from werkzeug import *
from kreuzgang_grund import topf, KALK, SCHWERT
MOOS = ((96, 142, 120), (82, 122, 102), (112, 160, 138), (74, 108, 92))
THYMIAN = np.array([(66, 72, 46), (82, 98, 64), (98, 122, 86), (118, 150, 110), (142, 178, 140), (164, 200, 166)], float)

def stein_maske(i):
    """Wo blauvioletter Steinboden liegt: ohne Weg, Pflanzen, Töpfe, Mauer."""
    a = lab(i); m = ((a[..., 2] < 0) & (a[..., 1] > -4) & (a[..., 0] > 32)).astype(np.uint8); m[:372] = 0; m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), cv2.MORPH_OPEN, np.ones((21, 21), np.uint8)); return m

def polster(i, x, y, a, b, n, f=THYMIAN, gross=(4, 9)):
    yy, xx = np.mgrid[:H, :B]; i = schatten(i, rund(x + a * .22, y + b * .5, a * 1.05, b * .7, n), .66, 5); r = np.random.default_rng(n)
    for u, v, k in ((0, 0, 1), (-.7, .2, .55), (.75, .25, .6), (.1, .5, .62)):
        u, v, p, q = x + u * a + r.normal() * 5, y + v * b, a * k * .8, b * k; nx, ny = (xx - u) / p, (yy - v) / q; d = nx ** 2 + ny ** 2
        i = laub(i, (d < 1).astype(np.uint8), np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1) * .75 + .1, n + int(u), 1 / 22, gross, f)
    return i

def grund2(i):
    r = np.random.default_rng(17); m = stein_maske(i); f = np.array((152, 126, 124), float)
    # Ecke unten links neu: der gemalte Buchs war ein grüner Fleck mit dunklem Loch
    e = vieleck((H, B), [(-5, 1590), (150, 1596), (290, 1680), (300, 1861), (-5, 1861)]); i = weich(i, e, np.full_like(i, np.median(i[1500:1560, 60:260].reshape(-1, 3), 0)), 6); m[(e > 0)] = 1
    # einzelne Platten heller, dunkler, wärmer; damit bekommt der Boden Leben, ohne bunt zu werden
    for _ in range(150):
        x, y, b, h = r.integers(-30, B), r.integers(380, H), r.uniform(60, 140), r.uniform(34, 66); p = leer(); v = np.array([(x, y), (x + b, y), (x + b, y + h), (x, y + h)]) + r.normal(0, 4, (4, 2)); cv2.fillPoly(p, [np.int32(v)], 1); p &= m
        if p.sum() < b * h * .97: continue
        g = f * r.choice((.86, .92, 1.08, 1.15)) + r.normal(0, 4, 3); o = np.s_[max(0, y - 12):y + int(h) + 14, max(0, x - 12):x + int(b) + 14]; j = np.full_like(i[o], np.clip(g, 0, 255)); i[o] = weich(i[o], p[o], cv2.addWeighted(i[o], .4, j, .6, 0), 1.6); cv2.polylines(i, [np.int32(v)], True, (134, 112, 108), 2, cv2.LINE_AA)
    # Lichtflecken unter Laub: Schatten als viele kleine Blattflecken
    fl = leer()
    for x, y, a, b in ((170, 760, 150, 60), (860, 600, 130, 40), (880, 1330, 150, 70), (640, 1500, 160, 70), (160, 1500, 150, 50), (880, 1760, 170, 60), (330, 460, 100, 40)):
        for _ in range(34): q = (x + r.normal() * a * .55, y + r.normal() * b * .6); cv2.ellipse(fl, (int(q[0]), int(q[1])), (int(r.uniform(12, 32)), int(r.uniform(6, 14))), r.uniform(-30, 30), 0, 360, 1, -1)
    i = schatten(i, fl, .78, 3)
    # Moos in den Fugen, Thymian- und Funkienpolster, wo Platten fehlen
    ys, xs = np.where(cv2.erode(m, np.ones((15, 15), np.uint8)) > 0)
    for n in r.integers(0, len(ys), 90): blatt(i, xs[n], ys[n], r.uniform(8, 24), r.uniform(2, 4), r.choice((0, 0, 90)) + r.normal() * 5, MOOS[r.integers(4)])
    for n, (x, y, a, b) in enumerate(((60, 1500, 62, 32), (206, 1448, 0, 0), (700, 1330, 54, 28), (990, 1290, 0, 0), (0, 0, 0, 0), (240, 826, 50, 28), (975, 560, 56, 30), (54, 720, 0, 0), (0, 0, 0, 0), (985, 1590, 56, 32), (680, 1840, 60, 30), (0, 0, 0, 0), (830, 1262, 34, 20))):
        if a: i = polster(i, x, y, a, b, 40 + n, THYMIAN if n % 3 else STUFEN)
    for n, (x, y, g) in enumerate(((48, 1690, 74), (160, 1740, 66), (60, 1806, 78), (214, 1826, 60), (985, 1810, 56), (930, 1250, 36), (690, 720, 32), (330, 570, 30))): farn(i, x, y, g, 340 + n)
    for n in range(16):
        k = r.integers(len(ys)); halme(i, int(xs[k]), int(ys[k]), int(r.integers(5, 10)), int(r.integers(12, 24)), 700 + n)
    # Steine fassen die Ecke mit den Funkien ein
    for n, (x, y) in enumerate(((20, 1630), (76, 1622), (136, 1632), (192, 1656), (242, 1690), (276, 1736), (292, 1790), (296, 1844))): i = stein(i, x, y, r.uniform(28, 36), r.uniform(19, 24), np.array(KALK[n % 4]) * r.uniform(.8, .95), n + 4)
    # Blütenblätter auf dem Boden unter Blauregen, Pfingstrosen und Iris
    for x, y, a, b, n, g in ((420, 372, 70, 24, 12, (214, 156, 186)), (640, 372, 60, 22, 9, (214, 156, 186)), (800, 1150, 80, 40, 12, (92, 54, 176)), (520, 400, 60, 30, 7, (222, 170, 196))):
        for _ in range(n): blatt(i, x + r.normal() * a * .6, y + r.normal() * b * .6, r.uniform(5, 8), r.uniform(3, 5), r.uniform(0, 180), np.array(g) * r.uniform(.9, 1.1))
    return i

if __name__ == "__main__":
    cv2.imwrite("garten/bau/vorgabe/kreuzgang-grund2.webp", grund2(cv2.imread("garten/bau/blatt/kreuzgang/anlage.webp")), [cv2.IMWRITE_WEBP_QUALITY, 94])
