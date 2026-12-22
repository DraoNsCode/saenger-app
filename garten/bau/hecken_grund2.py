# Zweite Grundlage des Heckengartens (22.12.2026, Vorschlag von Claude): python garten/bau/hecken_grund2.py -> vorgabe/hecken-grund2.webp
# Ausgang ist blatt/hecken/anlage.webp (erste freie Übermalung, Seed 7, 0,66). Dort war der Rasen leer, die Spirale ein zweiter Kegel und der Weg trat unten
# zu weit rechts aus. Dazu kommen: niedrige Buchshecken, Farne, Grasbüschel, Gänseblümchen, Baumschatten, eine echte Spirale. Danach img2img mit 0,5 bis 0,6.
from hecken_grund import *
WEG2 = [(395, 1440), (405, 1560), (455, 1670), (500, 1760), (512, 1880)]
KEGEL2 = [(243, 800), (262, 830), (300, 910), (345, 1050), (384, 1165), (372, 1225), (300, 1256), (190, 1256), (112, 1228), (98, 1165), (150, 1010), (205, 860)]
SPIRALE2 = dict(x=802, fuss=884, hoch=452, breit=138)

def spirale2():
    """Spirale mit tiefen Rinnen: ein Heckenwulst, der sich um einen sichtbaren Stamm nach oben windet."""
    s = SPIRALE2; yy, xx = np.mgrid[:H, :B]; t = (s["fuss"] - yy) / s["hoch"]; r0 = s["breit"] * np.clip(1 - t, 0, 1) ** .8 + 15; nx = (xx - s["x"]) / r0
    ph = ((np.sign(t) * np.abs(t) ** .92) * 4.4 - nx * .36) % 1
    wulst = np.sqrt(np.clip(1 - (2 * ph / .78 - 1) ** 2, 0, 1)) * (ph < .78); r_ = r0 * (.34 + .72 * wulst ** .7)
    m = ((np.abs(xx - s["x"]) < r_) & (t < 1.02) & (yy < s["fuss"] + np.sqrt(np.clip(1 - nx ** 2, 0, 1)) * 30)).astype(np.uint8); n = np.clip((xx - s["x"]) / r0, -1, 1)
    hell = np.clip((n * LICHT[0] + np.sqrt(1 - n ** 2) * .5) * .7 + (ph / .78 - .3) * .6, .02, 1) * (ph < .78)
    return m, np.clip(hell, 0, 1) * .95, ph

def niedrig(i, punkte, seed, dick=40, hoch=30):
    """Niedrige geschnittene Buchshecke: helle Oberseite, dunkle Vorderseite, weicher Schatten."""
    t, _ = splprep(np.array(punkte, float).T, s=0, k=min(3, len(punkte) - 1)); q = np.stack(splev(np.linspace(0, 1, 120), t), 1); r = np.random.default_rng(seed); q += np.convolve(r.normal(0, 5, 126), np.ones(7) / 7, "valid")[:, None]
    oben, vorn = np.zeros((H, B), np.uint8), np.zeros((H, B), np.uint8); cv2.polylines(oben, [np.int32(q)], False, 1, dick)
    for d in range(0, hoch, 3): cv2.polylines(vorn, [np.int32(q + [0, d])], False, 1, dick)
    i = schatten(i, np.roll(vorn, (12, 16), (0, 1)), .66, 6); yy, xx = np.mgrid[:H, :B]
    i = laub(i, vorn, np.full((H, B), .24) + .05 * np.sin(xx / 19), seed, 1 / 34, (6, 10)); return laub(i, oben, np.full((H, B), .66) + .08 * np.sin(xx / 23 + yy / 31), seed + 1, 1 / 30, (6, 10))

def halme(i, x, y, zahl, hoch, seed, f=((62, 128, 108), (80, 156, 134), (100, 184, 164))):
    r = np.random.default_rng(seed)
    for _ in range(zahl):
        a = np.array([x + r.normal() * hoch * .4, y + r.normal() * 5]); w = r.normal() * .5; b = a + [np.sin(w) * hoch, -np.cos(w) * hoch * r.uniform(.6, 1)]; m = (a + b) / 2 + [-np.sin(w) * 4, 0]
        cv2.polylines(i, [np.int32([a, m, b])], False, f[r.integers(len(f))], int(r.integers(2, 5)), cv2.LINE_AA)

def farn(i, x, y, g, seed):
    """Farn oder Funkie am Heckenfuß: mehrere gebogene Wedel aus kleinen Blättern."""
    r = np.random.default_rng(seed); s = np.zeros((H, B), np.uint8); cv2.ellipse(s, (x + 8, y + 5), (int(g * .9), int(g * .35)), 0, 0, 360, 1, -1); i[:] = schatten(i, s, .66, 5)
    for w in np.linspace(-1.25, 1.25, 8) + r.normal(0, .08, 8):
        f = np.array([(70, 126, 100), (84, 152, 124), (62, 108, 84), (92, 168, 150)][r.integers(4)], float)
        for t in np.linspace(.12, 1, 11):
            p = np.array([x + np.sin(w) * g * t, y - np.cos(w) * g * t * .8 + g * .42 * t * t]); d = g * .2 * (1 - t * .75)
            for z in (-1, 1): cv2.ellipse(i, (int(p[0] + z * d * .7 * np.cos(w)), int(p[1] + z * d * .7 * np.sin(w))), (max(3, int(d)), max(2, int(d * .42))), np.degrees(w) + z * 35, 0, 360, np.clip(f + r.normal() * 7, 0, 255).tolist(), -1, cv2.LINE_AA)

def grund2(i):
    """Alles, was sich nicht ändert."""
    yy, xx = np.mgrid[:H, :B]; r = np.random.default_rng(17)
    # Weg unten zur Lücke in der Mauer des Rosengartens führen
    alt = vieleck((H, B), [(290, 1500), (560, 1500), (560, 1690), (640, 1730), (730, 1760), (730, 1870), (290, 1870)]); rasenf = np.median(i[1290:1330, 560:640].reshape(-1, 3), 0); sand = np.median(i[1380:1480, 370:460].reshape(-1, 3), 0)
    i = weich(i, alt, np.full_like(i, rasenf), 7); t, _ = splprep(np.array(WEG2, float).T, s=0); wx, wy = splev(np.linspace(0, 1, 300), t); w = np.zeros((H, B), np.uint8)
    for a, b in zip(wx, wy): cv2.circle(w, (int(a), int(b)), int(np.interp(b, [1440, 1600, 1860], [92, 90, 94])), 1, -1)
    w[:1470] = 0; i = weich(i, w, np.full_like(i, sand), 3)
    i = rasenstelle(i, vieleck((H, B), [(0, 1330), (140, 1330), (200, 1440), (170, 1500), (0, 1490)]))                  # Buchskugel links unten weicht der niedrigen Hecke
    # Schatten hoher Bäume von links oben, Lichtflecken dazwischen
    baum = np.zeros((H, B), np.uint8)
    for n, (x, y, a, b) in enumerate(((60, 905, 190, 80), (170, 990, 120, 46), (960, 1060, 170, 62), (640, 1290, 110, 48), (120, 1580, 210, 84), (250, 1660, 120, 50), (330, 420, 110, 46), (720, 380, 120, 40), (1000, 700, 90, 60))):
        for k in range(7): baum |= rund(x + r.normal() * a * .5, y + r.normal() * b * .5, a * r.uniform(.3, .55), b * r.uniform(.35, .6), n * 9 + k, .12)
    i = schatten(i, baum, .8, 6)
    # niedrige Hecken fassen die Plätze ein, zum Weg hin offen
    for n, p in enumerate((((-20, 748), (70, 792), (190, 800), (285, 768)), ((1040, 800), (1012, 930), (915, 1012), (780, 1022), (705, 990)), ((-20, 1300), (60, 1352), (190, 1372), (300, 1345)), ((1040, 1322), (960, 1300), (880, 1318)), ((-20, 372), (110, 380), (235, 362)))): i = niedrig(i, p, 70 + 3 * n)
    # Heckenfuß und Ränder: Farne, Halme, Steine
    for n, (x, y, g) in enumerate(((40, 322, 40), (120, 330, 34), (300, 326, 38), (770, 326, 42), (850, 334, 32), (985, 325, 42), (640, 1080, 34), (985, 1230, 40), (30, 1475, 44), (250, 1500, 32), (620, 1262, 30), (665, 455, 32), (420, 850, 30), (30, 900, 40), (610, 1750, 36), (985, 1770, 46), (820, 1790, 40))): farn(i, x, y, g, 200 + n)
    for n in range(74):
        x, y = int(r.integers(10, B - 10)), int(r.integers(330, 1800)); q = i[y, x].astype(int)
        if q[1] - q[2] > 8 and q[1] > 100: halme(i, x, y, int(r.integers(5, 11)), int(r.integers(14, 26)), 300 + n)
    for x, y, q in ((722, 1090, 24), (750, 1106, 15), (262, 1462, 24), (236, 1484, 16), (300, 905, 22), (655, 520, 22), (640, 1765, 20), (330, 1745, 24)):
        i = schatten(i, rund(x + 8, y + 9, q * 1.2, q * .8, y), .6, 3); i = weich(i, rund(x, y, q * 1.15, q * .85, y), np.full_like(i, (138, 152, 164)), 1.5); i = weich(i, rund(x - 3, y - 5, q * .8, q * .45, y), np.full_like(i, (178, 198, 208)), 2)
    for x, y, a in ((590, 640, 34), (700, 1190, 44), (110, 1690, 50), (330, 1005, 26), (420, 380, 0), (905, 470, 34), (600, 1420, 26)):            # Gänseblümchen in Gruppen
        for _ in range(int(a * .5)):
            p = (int(x + r.normal() * a), int(y + r.normal() * a * .55)); cv2.ellipse(i, p, (5, 4), 0, 0, 360, (226, 238, 240), -1, cv2.LINE_AA); cv2.circle(i, p, 2, (90, 190, 230), -1, cv2.LINE_AA)
    unten = np.zeros((H, B), np.uint8); unten[1800:] = 1; unten &= (1 - cv2.dilate(w, np.ones((31, 31), np.uint8))); return tupfen(i, unten, [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)], 150, (14, 30), 13)

def rasenstelle(i, m, rand=5):
    """Fläche mit Rasen füllen, grobe Farbe von ringsum."""
    k = cv2.resize(i, (B // 8, H // 8), interpolation=cv2.INTER_AREA); f = cv2.GaussianBlur(cv2.inpaint(k, cv2.dilate(cv2.resize(m, (B // 8, H // 8), interpolation=cv2.INTER_NEAREST), np.ones((5, 5), np.uint8)), 6, cv2.INPAINT_TELEA), (0, 0), 3)
    return weich(i, m, cv2.resize(f, (B, H), interpolation=cv2.INTER_CUBIC), rand)

if __name__ == "__main__":
    i = cv2.imread("garten/bau/blatt/hecken/anlage.webp")
    # alter Kegel oben rechts weg, Kies darunter ergänzen
    i = rasenstelle(i, vieleck((H, B), [(790, 430), (815, 430), (880, 600), (925, 740), (925, 790), (680, 790), (680, 720), (730, 570)])); kies = rund(802, 868, 150, 74, 3); i = weich(i, kies, np.full_like(i, np.median(i[930:945, 740:860].reshape(-1, 3), 0)), 4)
    kegel = i.copy(); i = grund2(i); i = weich(i, vieleck((H, B), KEGEL2), kegel, 2); i = schatten(i, rund(870, 900, 128, 44, 5), .6, 8); m, h, ph = spirale2(); i = laub(i, m, h, 33, 1 / 30, (6, 11)); i = bluete(i, m & (ph > .12) & (ph < .7), LILA, 58, 43, (10, 14))
    cv2.imwrite("garten/bau/vorgabe/hecken-grund2.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
