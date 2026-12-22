# Zweite Grundlage der Terrassen (22.12.2026, Vorschlag von Claude): python garten/bau/terrassen_grund2.py -> vorgabe/terrassen-grund2.webp
# Ausgang ist blatt/terrassen/anlage.webp (erste freie Übermalung, Seed 7, 0,64). Die Erde war zu glatt und leer, die Kresse hing nicht über die Mauer.
from werkzeug import *
from terrassen_grund import kresse, KRAUT
GRAS = ((70, 138, 146), (92, 168, 184), (112, 188, 208), (60, 116, 122))

def erde(i): a = lab(i); return ((a[..., 1] > 13) & (a[..., 0] > 30) & (a[..., 0] < 56) & (a[..., 2] > 12)).astype(np.uint8)

def polster(i, x, y, a, b, n, f=KRAUT):
    yy, xx = np.mgrid[:H, :B]; i = schatten(i, rund(x + a * .25, y + b * .55, a * 1.05, b * .75, n), .62, 5); r = np.random.default_rng(n)
    for u, v, k in ((0, 0, 1), (-.7, .25, .55), (.75, .3, .6), (.1, .55, .6)):                          # mehrere Kissen, kein glattes Ei
        u, v, p, q = x + u * a + r.normal() * 5, y + v * b, a * k * .8, b * k; nx, ny = (xx - u) / p, (yy - v) / q; d = nx ** 2 + ny ** 2
        i = laub(i, (d < 1).astype(np.uint8), np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1) * .75 + .1, n + int(u), 1 / 22, (4, 9), f)
    return i

def grund2(i):
    r = np.random.default_rng(23); yy, xx = np.mgrid[:H, :B]
    for x0, y0, x1, y1, q in ((690, 440, 835, 548, (300, 400, 720, 900)), (780, 690, 840, 776, (690, 760, 860, 960)), (960, 262, 1016, 342, (300, 400, 720, 900))): i = flaeche(i, vieleck((H, B), [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]), q, 5)
    for x, y, a, b in ((113, 1262, 74, 50), (554, 1242, 70, 42), (700, 1262, 52, 32), (322, 1716, 78, 46), (872, 1710, 82, 56), (148, 910, 50, 38), (90, 1710, 80, 46)):      # grüne Steine werden warm grau
        m = cv2.GaussianBlur(rund(x, y, a, b, 3).astype(np.float32), (0, 0), 3); l = lab(i); g = ((l[..., 1] < 9) * m)[..., None]; z = l.copy(); z[..., 1], z[..., 2], z[..., 0] = 4, 13, l[..., 0] * 1.18; i = (i * (1 - g) + bgr(z) * g).astype(np.uint8)
    e = cv2.erode(erde(i), np.ones((9, 9), np.uint8)); e[:330] = 0; e[vieleck((H, B), [(440, 800), (1024, 790), (1024, 1080), (440, 1060)]) > 0] = 0; e[vieleck((H, B), [(0, 1330), (560, 1330), (560, 1580), (0, 1600)]) > 0] = 0;  e[330:, :][(xx[330:] < 380) & (yy[330:] < 610)] = 0
    # flache, waagrechte Züge in der Erde und Lichtflecken unter Bäumen
    f = np.median(i[e > 0].reshape(-1, 3), 0); i2 = i.copy(); ys, xs = np.where(e > 0)
    for n in r.integers(0, len(ys), 420): blatt(i2, xs[n], ys[n], r.uniform(20, 58), r.uniform(4, 10), r.normal() * 7, f * r.choice((.82, .9, 1.12, 1.22)))
    i = weich(i, e, cv2.addWeighted(i, .45, i2, .55, 0), 4); fleck = leer()
    for x, y, a, b in ((800, 370, 230, 60), (770, 760, 260, 60), (130, 800, 160, 60), (560, 1260, 180, 46), (150, 1250, 170, 60), (420, 1740, 220, 60), (820, 1330, 160, 60), (930, 1650, 120, 50)):
        for _ in range(26): blob = (x + r.normal() * a * .5, y + r.normal() * b * .5); cv2.ellipse(fleck, (int(blob[0]), int(blob[1])), (int(r.uniform(12, 34)), int(r.uniform(6, 15))), r.uniform(-25, 25), 0, 360, 1, -1)
    i = schatten(i, fleck, .8, 3)
    # Kräuterpolster, größer am Mauerfuß und an den Rändern
    for n, (x, y, a, b) in enumerate(((965, 520, 62, 34), (660, 520, 40, 24), (1000, 352, 50, 30), (560, 752, 46, 26), (930, 742, 60, 32), (40, 800, 70, 40), (180, 772, 34, 20), (60, 985, 66, 34), (40, 1218, 60, 34), (250, 1270, 44, 24), (640, 1210, 52, 28), (470, 1236, 0, 0), (560, 1690, 0, 0), (180, 1660, 58, 32), (430, 1690, 40, 22), (960, 1640, 60, 34), (800, 1790, 56, 30))):
        if a: i = polster(i, x, y, a, b, 40 + n, KRAUT if n % 3 else STUFEN)
    for n in range(44):                                                                                 # trockene Gräser, in Gruppen und am Wegrand
        k = r.integers(len(ys)); x, y = int(xs[k]), int(ys[k])
        for _ in range(int(r.integers(1, 4))): halme(i, int(x + r.normal() * 16), int(y + r.normal() * 7), int(r.integers(6, 13)), int(r.integers(18, 40)), 700 + n, GRAS)
    for n in range(26):
        k = r.integers(len(ys)); x, y = int(xs[k]), int(ys[k])
        for _ in range(int(r.integers(1, 4))): q = r.uniform(3, 8); i = stein(i, int(x + r.normal() * 16), int(y + r.normal() * 7), q * 1.5, q, np.array((104, 138, 176)) * r.uniform(.85, 1.15), n, False)
    w = band([(520, 330), (470, 480), (405, 610), (385, 720), (330, 870), (292, 1010), (296, 1110), (330, 1230), (480, 1350), (628, 1450), (668, 1560), (655, 1670), (570, 1770), (510, 1880)], 178); s = w & (1 - cv2.erode(w, np.ones((13, 13), np.uint8))); wy, wx = np.where(s > 0)
    for n in r.integers(0, len(wy), 60):
        if not any(a < wy[n] < b for a, b in ((0, 420), (585, 720), (985, 1160), (1470, 1625))): halme(i, int(wx[n]), int(wy[n]), int(r.integers(4, 9)), int(r.integers(12, 26)), 900 + int(n), GRAS)
    # Ranken der Kapuzinerkresse über die Mauer
    for n, (x, l) in enumerate(((58, 74), (212, 98), (262, 60), (430, 84))):
        p = linie([(x, 1520), (x + r.normal() * 12, 1545 + l * .4), (x + r.normal() * 20, 1550 + l)], 30); i = schatten(i, cv2.polylines(leer(), [np.int32(p + [12, 8])], False, 1, 44), .62, 5)
        for t in np.linspace(0, 29, 9 + l // 12).astype(int):
            for _ in range(3): q = r.uniform(11, 20) * (1.1 - t / 60); f = np.array([(82, 152, 118), (96, 172, 140), (68, 130, 98), (112, 188, 160)][r.integers(4)], float); u, v = p[t] + r.normal(0, 13, 2) * [1.2, .7]; blatt(i, u, v, q, q * .84, 0, f * .84); blatt(i, u - 2, v - 3, q * .8, q * .62, 0, f)
        for t in np.linspace(3, 29, 3 + l // 30).astype(int): kresse(i, *(p[t] + r.normal(0, 9, 2)), r.uniform(18, 25), 50 * n + int(t))
    return i

if __name__ == "__main__":
    cv2.imwrite("garten/bau/vorgabe/terrassen-grund2.webp", grund2(cv2.imread("garten/bau/blatt/terrassen/anlage.webp")), [cv2.IMWRITE_WEBP_QUALITY, 94])
