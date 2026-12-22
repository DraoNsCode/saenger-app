# Grundlage des Heckengartens (22.12.2026, Vorschlag von Claude): python garten/bau/hecken_grund.py  -> vorgabe/hecken-grund.webp
# Anders als beim Rosengarten kommt die Anlage nicht aus einem KI-Bild, sondern ist gleich als grobe Malerei gerechnet: Weg, Rasen, Kiesplätze, Hecken
# mit Licht von links oben. Danach malt die KI frei darüber. Sicht wie am Brunnen gemessen: Tiefe 0,62 und Höhe 0,78 der Breite.
from grundlage import *
from scipy.interpolate import splprep, splev
from rosen_grund import tupfen
H, B = 1856, 1024
WEG = [(530, -20), (530, 120), (528, 260), (505, 380), (455, 500), (425, 620), (450, 740), (530, 860), (600, 980), (610, 1100), (550, 1220), (450, 1330), (395, 1440), (405, 1560), (460, 1680), (512, 1790), (518, 1880)]
KUGEL, KEGEL, SPIRALE, PLATZ = (785, 1600), (235, 1185), (795, 835), (172, 640)          # Fußpunkte auf dem Kies
ROSA, WEISS, LILA = (176, 112, 236), (228, 240, 246), (208, 104, 150)

def weg_maske(breit=162):
    t, _ = splprep(np.array(WEG, float).T, s=0); x, y = splev(np.linspace(0, 1, 900), t)
    r = np.random.default_rng(4); w = np.interp(np.arange(900), np.linspace(0, 899, 40), r.normal(0, 5, 40)); m = np.zeros((H, B), np.uint8)
    for a, b, d in zip(x, y, w): cv2.circle(m, (int(a), int(b)), int(breit / 2 + d), 1, -1)
    return m

def rund(x, y, a, b, seed, rau=.05):
    r = np.random.default_rng(seed); w = np.linspace(0, 2 * np.pi, 40, endpoint=False); f = 1 + np.convolve(np.tile(r.normal(0, rau, 40), 3), np.ones(4) / 4, "same")[40:80]
    return vieleck((H, B), np.stack([x + a * np.cos(w) * f, y + b * np.sin(w) * f], 1))

LICHT = np.array([-.52, -.66, .54])
STUFEN = np.array([(50, 62, 36), (60, 84, 50), (72, 112, 74), (92, 146, 108), (122, 180, 146), (148, 204, 178)], float)

def laub(i, m, hell, seed, dicht=1 / 38, gross=(7, 13), stufen=STUFEN):
    """Hecke malen: hell ist 0 bis 1 je Bildpunkt. Erst die Fläche, dann viele Blatttupfer in der Farbe des Lichts an ihrer Stelle."""
    r = np.random.default_rng(seed); f = lambda v: np.stack([np.interp(v * (len(stufen) - 1), range(len(stufen)), stufen[:, k]) for k in range(3)], -1)
    i = weich(i, m, f(np.clip(hell * .8, 0, 1)), 1.5); ys, xs = np.where(m > 0)
    for n in np.sort(r.integers(0, len(ys), int(len(ys) * dicht))):
        x, y = xs[n], ys[n]; q = r.uniform(*gross); c = f(np.clip(hell[y, x] + r.normal() * .09, 0, 1))
        cv2.ellipse(i, (int(x), int(y)), (int(q), int(q * r.uniform(.5, .75))), r.uniform(0, 180), 0, 360, c.tolist(), -1, cv2.LINE_AA)
    return i

def bluete(i, m, farbe, zahl, seed, gross=(10, 15)):
    r = np.random.default_rng(seed); ys, xs = np.where(cv2.erode(m, np.ones((9, 9), np.uint8)) > 0); fest = []
    mitten = [(xs[k], ys[k]) for k in r.integers(0, len(ys), 7)]                              # Blüten in lockeren Gruppen, nicht gleichmäßig
    for _ in range(zahl * 30):
        k = r.integers(len(ys)); x, y = int(xs[k]), int(ys[k]); nah = min(np.hypot(x - a, y - b) for a, b in mitten)
        if r.random() > np.exp(-nah / 60) + .14 or any(np.hypot(x - a, y - b) < 21 for a, b in fest): continue
        q = r.uniform(*gross); c = np.array(farbe) * r.uniform(.86, 1.04)
        for w in np.arange(0, 360, 72) + r.uniform(0, 72): cv2.circle(i, (int(x + np.cos(np.radians(w)) * q * .55), int(y + np.sin(np.radians(w)) * q * .45)), int(q * .55), np.clip(c + r.normal() * 8, 0, 255).tolist(), -1, cv2.LINE_AA)
        cv2.circle(i, (x, y), 3, (120, 196, 236), -1, cv2.LINE_AA); fest.append((x, y))
        if len(fest) >= zahl: break
    return i

def schatten(i, m, stark=.58, rand=7):
    o = fenster(m, rand); n = i.copy()
    if n[o].size: n[o] = (i[o] * np.array([stark * 1.08, stark, stark * .96])).astype(np.uint8)
    return weich(i, m, n, rand)

def kugel_form():
    x0, y0 = KUGEL; q = 148; yy, xx = np.mgrid[:H, :B]; cy = y0 - 118; w = np.arctan2(yy - cy, xx - x0); rr = q * (1 + .018 * np.sin(3 * w + 1) + .014 * np.sin(5 * w))
    nx, ny = (xx - x0) / rr, (yy - cy) / rr; d = nx ** 2 + ny ** 2; m = (d < 1).astype(np.uint8); nz = np.sqrt(np.clip(1 - d, 0, 1))
    return m, np.clip(nx * LICHT[0] + ny * LICHT[1] + nz * LICHT[2], 0, 1) * .82 + .08

def kegel_form():
    x0, y0 = KEGEL; hoch, breit = 385, 132; yy, xx = np.mgrid[:H, :B]; t = (y0 - yy) / hoch; achse = x0 + 10 * np.sin(t * 2.4)
    r_ = breit * np.clip(1 - t, 0, 1) ** .92 + 9; unten = np.sqrt(np.clip(1 - ((xx - x0) / breit) ** 2, 0, 1)) * 42
    m = ((np.abs(xx - achse) < r_ * (1 + .03 * np.sin(yy / 17))) & (t < 1.0) & (yy < y0 + unten)).astype(np.uint8); nx = np.clip((xx - achse) / r_, -1, 1)
    return m, np.clip(nx * LICHT[0] - .3 * LICHT[1] + np.sqrt(1 - nx ** 2) * .55, 0, 1) * .8 + .1 * np.clip(t, 0, 1) + .03

def spirale_form():
    x0, y0 = SPIRALE; hoch, breit = 370, 118; yy, xx = np.mgrid[:H, :B]; t = (y0 - yy) / hoch
    r0 = breit * np.clip(1 - t, 0, 1) ** .85 + 12; nx = (xx - x0) / r0
    ph = (t * 4.2 - nx * .42 * np.clip(1.1 - t, .3, 1)) % 1                                       # schräge Windungen
    wulst = np.sqrt(np.clip(1 - (2 * ph - 1) ** 2, 0, 1)); r_ = r0 * (.72 + .3 * wulst)
    m = ((np.abs(xx - x0) < r_) & (t < 1.03) & (yy < y0 + np.sqrt(np.clip(1 - nx ** 2, 0, 1)) * 34)).astype(np.uint8); n = np.clip((xx - x0) / r_, -1, 1)
    return m, np.clip((n * LICHT[0] + np.sqrt(1 - n ** 2) * .5) * .75 + (ph - .35) * .62, .02, 1) * .95

def tor_form():
    """Heckentor über dem Weg, in der Lücke der hohen Hecke: Bogen mit Tiefe."""
    yy, xx = np.mgrid[:H, :B]; x0, fuss, innen, dick = 530, 300, 84, 46; y0 = fuss - 128
    def bogen(a, dy): d = np.hypot((xx - x0) / a, (yy - (y0 - dy)) / (a * .86)); return ((d < 1) & (yy <= y0 - dy)) | ((np.abs(xx - x0) < a) & (yy > y0 - dy) & (yy < fuss - dy))
    aussen = bogen(innen + dick, 0) | bogen(innen + dick, 46); m = (aussen & ~bogen(innen, 0)).astype(np.uint8)
    oben = (aussen & ~bogen(innen + dick, 0)); hell = np.where(oben, .82, .5 - (xx - x0) / 520) + .1 * np.sin(yy / 13 + xx / 29)
    return m, np.clip(hell, 0, 1)

def rasen(i, seed=3):
    r = np.random.default_rng(seed); g = cv2.resize(r.normal(0, 1, (30, 17)).astype(np.float32), (B, H), interpolation=cv2.INTER_CUBIC)[..., None]
    i[:] = np.clip(np.array([88, 172, 154]) + g * np.array([7, 9, 9]), 0, 255); alle = np.ones((H, B), np.uint8)
    return cv2.GaussianBlur(tupfen(i, alle, [(84, 166, 146), (92, 178, 160), (80, 158, 138), (98, 184, 170)], 1100, (18, 46), seed), (0, 0), 11)      # ruhig, sonst malt die KI Flecken

def grund_malen(i):
    """Alles, was sich nie ändert: Rasen, Weg, Kiesplätze, hohe Hecke, kleiner Buchs, Steine."""
    i = rasen(i); r = np.random.default_rng(9)
    for (x, y), a, b, s in ((KUGEL, 205, 122, 1), (KEGEL, 196, 116, 2), (SPIRALE, 182, 108, 3), (PLATZ, 178, 108, 4)):
        i = schatten(i, rund(x + 6, y + 9, a + 16, b + 13, s), .74, 5); aus = rund(x, y, a + 13, b + 11, s); i = weich(i, aus, np.full_like(i, (150, 172, 184)), 1.5)
        w = 0
        while w < 360:                                                                          # Einfassung aus einzelnen Feldsteinen
            d = r.uniform(8, 13); p = (int(x + (a + 7) * np.cos(np.radians(w))), int(y + (b + 6) * np.sin(np.radians(w)))); f = np.array([(156, 178, 190), (138, 156, 170), (170, 192, 204), (142, 164, 184)][r.integers(4)])
            cv2.ellipse(i, (p[0] + 2, p[1] + 3), (14, 10), 0, 0, 360, (84, 108, 104), -1, cv2.LINE_AA); cv2.ellipse(i, p, (int(d * 1.2), 9), r.uniform(-20, 20), 0, 360, f.tolist(), -1, cv2.LINE_AA); w += d * 1.05
        i = weich(i, rund(x, y, a - 4, b - 4, s), np.full_like(i, (178, 208, 222)), 2); i = tupfen(i, rund(x, y, a - 10, b - 9, s), [(172, 202, 218), (186, 214, 228), (166, 194, 210)], 90, (9, 24), s); i = weich(i, rund(x, y, a - 8, b - 7, s), cv2.GaussianBlur(i, (0, 0), 7), 2)
    weg = weg_maske(); i = schatten(i, weg_maske(176), .8, 4); i = weich(i, weg, np.full_like(i, (98, 158, 204)), 2.5); i = tupfen(i, weg, [(94, 154, 200), (104, 164, 210), (90, 148, 194)], 240, (16, 44), 5); i = weich(i, weg, cv2.GaussianBlur(i, (0, 0), 14), 2.5)
    saum = weg_maske(182) & (1 - weg_maske(156)); i = tupfen(i, saum, [(70, 150, 130), (62, 130, 112), (84, 166, 148)], 300, (6, 14), 6)
    # hohe Hecke als obere Grenze, Lücke für den Weg
    yy, xx = np.mgrid[:H, :B]; ok = 118 + 7 * np.sin(xx / 71) + 4 * np.sin(xx / 23); vk = ok + 52; uk = 292 + 5 * np.sin(xx / 37)
    luecke = np.abs(xx - 530) < 104; m = ((yy > ok) & (yy < uk) & ~luecke).astype(np.uint8); i = schatten(i, np.roll(m, (24, 12), (0, 1)), .66, 8)
    i = laub(i, m, np.where(yy < vk, .74, .42 - (yy - vk) / 520) + .05 * np.sin(xx / 47), 21)
    oben = np.zeros((H, B), np.uint8); oben[:96] = 1; i = tupfen(i, oben & (1 - weg_maske(170)), [(66, 118, 92), (58, 98, 78), (80, 150, 128), (72, 136, 112)], 130, (14, 34), 12)
    # kleiner Buchs und Steine
    for x, y, q in ((915, 1195, 58), (835, 1240, 44), (965, 1290, 40), (72, 1395, 60), (165, 1430, 42), (60, 1500, 40), (955, 410, 50), (880, 385, 36)):
        i = schatten(i, rund(x + q * .5, y + q * .62, q * 1.05, q * .5, x), .62, 5); nx, ny = (xx - x) / q, (yy - y) / (q * .92); d = nx ** 2 + ny ** 2
        i = laub(i, (d < 1).astype(np.uint8), np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1) * .72 + .06, x, 1 / 26, (5, 9))
    for x, y, q in ((300, 1500, 26), (268, 1530, 18), (700, 1010, 24), (742, 1030, 17), (640, 455, 20), (560, 1760, 20), (318, 905, 18)):
        i = schatten(i, rund(x + 8, y + 9, q * 1.2, q * .8, y), .62, 3); i = weich(i, rund(x, y, q * 1.15, q * .85, y), np.full_like(i, (152, 168, 178)), 1.5); i = weich(i, rund(x - 3, y - 5, q * .8, q * .45, y), np.full_like(i, (186, 204, 212)), 2)
    unten = np.zeros((H, B), np.uint8); unten[1775:] = 1; unten &= 1 - weg_maske(172)            # Sträucher über der Mauer des Rosengartens
    i = weich(i, unten & (xx < 430) & (xx > 190) | unten & (xx > 730), np.full_like(i, (72, 100, 72)), 10); return tupfen(i, unten, [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)], 170, (14, 32), 13)

def voll_malen(i):
    yy, xx = np.mgrid[:H, :B]
    for (x, y), a, b in ((KUGEL, 158, 74), (KEGEL, 150, 62), (SPIRALE, 128, 54)): i = schatten(i, rund(x + 62, y + 22, a, b, 5), .62, 9) if (x, y) != KUGEL else schatten(i, rund(x + 48, y + 12, a, b, 5), .62, 9)
    m, h = kugel_form(); i = laub(i, m, h, 31); i = bluete(i, m, ROSA, 64, 41)
    m, h = kegel_form(); i = laub(i, m, h, 32); i = bluete(i, m, WEISS, 56, 42, (9, 14))
    m, h = spirale_form(); i = laub(i, m, h, 33, 1 / 34, (6, 11)); i = bluete(i, m, LILA, 52, 43, (9, 13))
    m, h = tor_form(); i = schatten(i, rund(560, 325, 120, 26, 6), .7, 9); i = laub(i, m, h, 34, 1 / 34, (6, 11)); i = bluete(i, m, WEISS, 46, 44, (8, 12))
    return i

def aeste(i, form, fuss, zahl, seed, dick=6, oben=None):
    """Kahle Hecke: verzweigte Äste, die genau die Form füllen, dazu ein lockerer Rand aus Zweigen und wenige Knospen."""
    m, hell = form; r = np.random.default_rng(seed); innen = cv2.distanceTransform(m, cv2.DIST_L2, 5); ys, xs = np.where((innen > 1) & (innen < 9)); f0, f1 = np.array((48, 70, 96)), np.array((92, 124, 156))
    def zweig(p, q, d0, d1):
        k = np.linspace(0, 1, 14)[:, None]; mi = (p + q) / 2 + r.normal(0, np.hypot(*(q - p)) * .07, 2); w = (1 - k) ** 2 * p + 2 * k * (1 - k) * mi + k ** 2 * q
        for a in range(13):
            u, v = w[a], w[a + 1]; y, x = int(np.clip(u[1], 0, H - 1)), int(np.clip(u[0], 0, B - 1)); c = f0 + (f1 - f0) * np.clip(hell[y, x] + .1 + r.normal() * .05, 0, 1)
            cv2.line(i, tuple(int(z) for z in u), tuple(int(z) for z in v), c.tolist(), max(2, round(d0 + (d1 - d0) * a / 13)), cv2.LINE_AA)
        return w
    enden = r.integers(0, len(ys), zahl)
    for n in enden[np.argsort(-ys[enden])][::-1]:
        q = np.array([xs[n], ys[n]], float); p = np.array(fuss(q, r), float); w = zweig(p, q, dick, 2)
        for _ in range(2):                                                                         # Seitenzweige bis an den Rand der Form
            a = w[r.integers(4, 11)]; k = r.integers(0, len(ys), 40); nah = k[np.argmin(np.hypot(xs[k] - a[0], ys[k] - a[1]) + r.uniform(0, 20, 40))]; zweig(a, np.array([xs[nah], ys[nah]], float), 3, 2)
    for n in r.integers(0, len(ys), zahl // 2): cv2.ellipse(i, (int(xs[n]), int(ys[n])), (6, 4), r.uniform(0, 180), 0, 360, (84, 150, 132), -1, cv2.LINE_AA)
    return i

def leer_malen(i):
    """Der Anfang: dieselben Formen als kahle Äste."""
    for (x, y), a, b in ((KUGEL, 130, 50), (KEGEL, 116, 44), (SPIRALE, 100, 38)): i = schatten(i, rund(x + 54, y + 14, a, b, 5), .8, 10)
    x, y = KUGEL; i = aeste(i, kugel_form(), lambda q, r: (x + r.normal() * 12, y + 4), 90, 51, 8)
    x1, y1 = KEGEL; cv2.line(i, (x1, y1 + 30), (x1 + 4, y1 - 330), (56, 80, 108), 12, cv2.LINE_AA); i = aeste(i, kegel_form(), lambda q, r: (x1 + r.normal() * 4, min(y1 + 30, q[1] + 40 + abs(q[0] - x1) * .8)), 100, 52, 6)
    x2, y2 = SPIRALE; cv2.line(i, (x2, y2 + 26), (x2, y2 - 340), (56, 80, 108), 12, cv2.LINE_AA); i = aeste(i, spirale_form(), lambda q, r: (x2 + r.normal() * 4, min(y2 + 26, q[1] + 34 + abs(q[0] - x2) * .5)), 110, 53, 5)
    return aeste(i, tor_form(), lambda q, r: ((436 if q[0] < 530 else 624) + r.normal() * 14, min(300, max(q[1] + 70, 170))), 90, 54, 6)

if __name__ == "__main__":
    i = voll_malen(grund_malen(np.zeros((H, B, 3), np.uint8)))
    cv2.imwrite("garten/bau/vorgabe/hecken-grund.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 93])
    cv2.imwrite("garten/bau/vorgabe/hecken-grund-leer.webp", leer_malen(grund_malen(np.zeros((H, B, 3), np.uint8))), [cv2.IMWRITE_WEBP_QUALITY, 93])
