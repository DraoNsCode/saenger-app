# Zweite Grundlage für Lavendelgarten, Steingarten und Weinberg (22.12.2026, Vorschlag von Claude): python garten/bau/gruppe2_grund2.py lavendel|stein|wein
# Ausgang ist blatt/<name>/anlage.webp (erste freie Übermalung). Hier wird nur der Boden belebt und Falsches berichtigt, die Beete bleiben. Danach img2img mit etwa 0,5.
import sys
from lavendel_grund import *
from stein_grund import KIEFER

BEETE = dict(lavendel=[(245, 1350, 285, 250), (222, 660, 250, 190), (780, 980, 270, 200)], stein=[(180, 690, 260, 240), (765, 885, 235, 225), (215, 1225, 250, 235), (745, 1555, 260, 260), (330, 420, 190, 90)],
             wein=[(230, 560, 270, 170), (790, 890, 290, 190), (240, 1230, 280, 190), (780, 1530, 300, 200), (170, 1660, 150, 140), (520, 330, 250, 160)])          # Beete, Felsgruppen und Reben (Mitte, halbe Breite, halbe Tiefe): hier nichts streuen

def ohne_beete(m, name):
    for x, y, a, b in BEETE[name]: cv2.ellipse(m, (x, y), (a, b), 0, 0, 360, 0, -1)
    return m

def boden_maske(i, bedingung, zu=9, auf=15):
    a = lab(cv2.GaussianBlur(i, (0, 0), 2)); m = bedingung(a[..., 0], a[..., 1], a[..., 2]).astype(np.uint8); m[:330] = 0; return cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((zu, zu), np.uint8)), cv2.MORPH_OPEN, np.ones((auf, auf), np.uint8))

def streuen(i, m, f, zahl, seed, gross=(2, 6), stufen_=(.78, .88, 1.12, 1.22)):
    r = np.random.default_rng(seed); ys, xs = np.where(m > 0); f = np.array(f, float)
    for n in r.integers(0, len(ys), zahl): q = r.uniform(*gross); blatt(i, xs[n], ys[n], q, q * .66, r.normal() * 18, f * r.choice(stufen_) + r.normal(0, 4, 3))
    return i

def stufe_kreis(x, y, q): m = leer(); cv2.circle(m, (x, y), q, 1, -1); return m

def frei(m, x, y, a, b): return m[max(0, int(y - b)):int(y + b), max(0, int(x - a)):int(x + a)].mean() > .9

def verteilen(m, zahl, abstand, seed, a, b, y0=340):
    """Freie Stellen im Boden mit Mindestabstand suchen."""
    r = np.random.default_rng(seed); z = []; ys, xs = np.where(m > 0)
    for n in r.integers(0, len(ys), zahl * 60):
        x, y = int(xs[n]), int(ys[n])
        if y > y0 and frei(m, x, y, a, b) and all(np.hypot(x - u, (y - v) * 1.4) > abstand for u, v in z): z.append((x, y))
        if len(z) >= zahl: break
    return z

def lavendel(i):
    m = boden_maske(i, lambda L, a, b: (a > 3) & (b < -5)); m = ohne_beete(m, "lavendel"); f = np.median(i[m > 0], 0); r = np.random.default_rng(4)
    i = baumschatten(i, [q for q in ((150, 480, 190, 60), (800, 760, 170, 60), (90, 1600, 200, 70), (300, 1010, 150, 50), (760, 1700, 200, 70), (700, 460, 110, 40), (930, 1190, 150, 50), (250, 1770, 170, 40))], 7, .8)
    i = streuen(i, m, f, 3600, 5); i = streuen(i, m, f * 1.1, 130, 6, (6, 13), (.9, 1.1, 1.24))
    k = m * (1 - cv2.erode(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), np.ones((3, 3), np.uint8)))
    for n, (x, y) in enumerate(verteilen(m, 26, 105, 8, 34, 20)):                                       # niedrige Kräuterpolster, silbern, oliv und mit dunkelroten Blättern
        g = r.uniform(26, 50); i = polster(i, x, y, g, g * .56, 60 + n, (SILBER * .94, OLIVE, np.array([(58, 50, 66), (78, 72, 92), (96, 92, 112), (118, 118, 132), (142, 148, 156), (168, 178, 184)], float))[n % 3], (4, 9))
    for n, (x, y) in enumerate(verteilen(m, 20, 90, 9, 24, 16)): i = stein(i, x, y, r.uniform(16, 32), r.uniform(11, 21), KALKSTEIN[n % 5], n + 9, n % 2 == 0)
    ys, xs = np.where(m > 0)
    for n in r.integers(0, len(ys), 60): halme(i, int(xs[n]), int(ys[n]), int(r.integers(5, 10)), int(r.integers(14, 28)), 700 + int(n) % 997, ((104, 140, 122), (126, 164, 146), (150, 186, 172)))
    for x, y in ((880, 860), (840, 1690)):                                                             # Olivenblätter unter den Bäumen
        for _ in range(46): blatt(i, x + r.normal() * 90, y + r.normal() * 36, r.uniform(6, 10), 2.6, r.uniform(0, 180), np.array(((124, 154, 136), (154, 182, 166), (92, 122, 104))[r.integers(3)], float))
    return i

def steingarten(i):
    m = boden_maske(i, lambda L, a, b: (np.abs(a) < 4) & (np.abs(b) < 7) & (L > 30) & (L < 58)); r = np.random.default_rng(4); a = lab(i); w = cv2.GaussianBlur(((np.abs(a[..., 1]) < 5) & (np.abs(a[..., 2]) < 9) & (a[..., 0] > 30)).astype(np.float32), (0, 0), 5); a[..., 0] += 6 * w; a[..., 2] += 3 * w; i = bgr(a).astype(np.uint8); m = ohne_beete(m, "stein"); f = np.median(i[m > 0], 0)
    for n, (x, y) in enumerate(verteilen(m, 60, 46, 8, 22, 13)):                                        # flache helle Kalksteinplatten
        v = np.sort(r.uniform(0, 6.28, 8)); g = r.uniform(24, 46); p = np.stack([x + g * np.cos(v) * r.uniform(.86, 1.08, 8), y + g * .58 * np.sin(v) * r.uniform(.86, 1.08, 8)], 1); c = np.array((174, 190, 196), float) * r.uniform(.84, 1.06); cv2.fillPoly(i, [np.int32(p + [3, 6])], (c * .56).tolist(), cv2.LINE_AA); cv2.fillPoly(i, [np.int32(p)], c.tolist(), cv2.LINE_AA)
    i = streuen(i, m, f, 2600, 5); i = streuen(i, m, (92, 146, 122), 260, 6, (5, 13), (.8, 1, 1.15)); i = baumschatten(i, ((150, 560, 190, 50), (800, 600, 150, 60), (110, 1080, 180, 50), (760, 1250, 160, 60), (180, 1560, 200, 70), (300, 1760, 190, 50), (720, 440, 110, 40)), 7, .8)
    for n, (x, y) in enumerate(verteilen(m, 20, 95, 9, 30, 18)): g = r.uniform(26, 46); i = polster(i, x, y, g, g * .56, 60 + n, (STUFEN, KIEFER)[n % 2], (4, 9))
    ys, xs = np.where(m > 0)
    for n in r.integers(0, len(ys), 60): halme(i, int(xs[n]), int(ys[n]), int(r.integers(5, 11)), int(r.integers(16, 32)), 700 + int(n) % 997, ((84, 142, 118), (104, 168, 144), (134, 194, 174)))
    b = boden_maske(i, lambda L, a, b: (b < -11) & (a < 3), 5, 9); b = ohne_beete(b, "stein"); ys, xs = np.where(b > 0); z = i.copy()                 # Bach: weiche helle und tiefe Züge in Fließrichtung
    for n in r.integers(0, len(ys), 150): blatt(z, xs[n], ys[n], r.uniform(3, 7), r.uniform(18, 46), r.normal() * 9, np.array(((196, 172, 104), (150, 112, 44), (214, 196, 150), (178, 148, 74))[r.integers(4)], float))
    w = cv2.GaussianBlur(b.astype(np.float32), (0, 0), 3)[..., None] * .5; i = (i * (1 - w) + cv2.GaussianBlur(z, (0, 0), 1.2) * w).astype(np.uint8)
    return i

def weinberg(i):
    for x, y, q in ((240, 724, 26), (990, 450, 18)): i = weich(i, stufe_kreis(x, y, q), np.roll(i, (0, 70), (0, 1)), 4)                                        # verirrte blaue Steine
    m = boden_maske(i, lambda L, a, b: (a > 14) & (b > 12) & (b < 34) & (L < 56)); m = ohne_beete(m, "wein"); r = np.random.default_rng(4); f = np.median(i[m > 0], 0)
    i = streuen(i, m, f, 1500, 5, (3, 9)); i = baumschatten(i, ((110, 830, 190, 50), (880, 700, 170, 50), (880, 1190, 190, 60), (160, 1500, 200, 60), (760, 1770, 200, 50)), 7, .82)
    from wein_grund import weinblatt, GELB, ORANGE, ROT, HERBST
    for n, (x, y) in enumerate(verteilen(m, 18, 110, 8, 32, 18)): g = r.uniform(26, 48); i = polster(i, x, y, g, g * .56, 60 + n, (HERBST, HERBST * 1.06, OLIVE)[n % 3], (5, 10))
    ys, xs = np.where(m > 0)
    for n in r.integers(0, len(ys), 170): weinblatt(i, xs[n], ys[n], r.uniform(6, 11), r.uniform(0, 360), (GELB, ORANGE, ROT)[r.integers(3)][r.integers(2, 5)])
    for n in r.integers(0, len(ys), 80): halme(i, int(xs[n]), int(ys[n]), int(r.integers(5, 11)), int(r.integers(16, 32)), 700 + int(n) % 997, ((70, 128, 136), (86, 152, 164), (108, 176, 196)))
    return i

if __name__ == "__main__":
    n = sys.argv[1]; i = cv2.imread(f"garten/bau/blatt/{n}/anlage.webp"); cv2.imwrite(f"garten/bau/vorgabe/{n}-grund2.webp", dict(lavendel=lavendel, stein=steingarten, wein=weinberg)[n](i), [cv2.IMWRITE_WEBP_QUALITY, 94])
