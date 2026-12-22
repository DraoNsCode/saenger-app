# Zweite Grundlage von Abendgarten und Kapelle (22.12.2026, Vorschlag von Claude): python garten/bau/abend_grund2.py abend|kapelle
# Ausgang sind die ersten freien Übermalungen (blatt/<name>/anlage.webp). Die Wiesen waren zu glatt und leer, die Büsche dunkle Flecken.
import sys
from werkzeug import *
from abend_grund import BLAUGRUEN, HELLFARN, KERZE, busch, nachtkerze, grosser_farn, farn_blau

def wiesen_maske(i):
    """Dunkle, wenig bunte Wiese ohne Weg, Laternen, Blüten."""
    a = lab(i); m = ((a[..., 2] < 6) & (a[..., 1] < 3) & (a[..., 0] > 22) & (a[..., 0] < 52)).astype(np.uint8); return cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((13, 13), np.uint8))

def beleben(i, m, seed, zahl=170, y0=300, heller=1.0):
    """Weiche Farbfelder, darüber Grasbüschel in Gruppen; Farbe folgt der Wiese an der Stelle."""
    r = np.random.default_rng(seed); m = m.copy(); m[:y0] = 0; ys, xs = np.where(cv2.erode(m, np.ones((15, 15), np.uint8)) > 0); w = cv2.GaussianBlur(i, (0, 0), 14).astype(float); j = i.copy()
    for n in r.integers(0, len(ys), 380): blatt(j, xs[n], ys[n], r.uniform(18, 48), r.uniform(8, 20), r.normal() * 16, w[ys[n], xs[n]] * r.choice((.86, .93, 1.1, 1.2)) + r.normal(0, 3, 3))
    i = weich(i, m, cv2.GaussianBlur(cv2.addWeighted(i, .4, j, .6, 0), (0, 0), 2), 4)
    for n in range(zahl // 3):
        k = r.integers(len(ys)); x, y = int(xs[k]), int(ys[k]); c = w[y, x]
        for _ in range(int(r.integers(1, 4))): halme(i, int(x + r.normal() * 20), int(y + r.normal() * 8), int(r.integers(6, 12)), int(r.integers(18, 40)), 900 + n, [np.clip(c * np.array(k_) * heller, 0, 255).tolist() for k_ in ((.74, .76, .76), (1.12, 1.24, 1.2), (1.28, 1.44, 1.4))])
    return i

def klee(i, x, y, a, seed, f=((128, 118, 72), (148, 144, 92), (108, 96, 58))):
    """Niedriger Teppich aus runden Blättern."""
    r = np.random.default_rng(seed)
    for _ in range(int(a * 1.1)): blatt(i, x + r.normal() * a * .6, y + r.normal() * a * .28, r.uniform(6, 11), r.uniform(4, 7), r.uniform(-20, 20), f[r.integers(len(f))])

def abend(i):
    r = np.random.default_rng(5); i = beleben(i, wiesen_maske(i), 3)
    for n, (x, y, a, b) in enumerate(((140, 1700, 150, 100), (40, 1610, 80, 60), (300, 1800, 70, 44), (930, 985, 96, 76), (1000, 900, 60, 44), (80, 1262, 84, 48), (960, 1200, 50, 30), (830, 1790, 74, 46), (990, 1800, 60, 40), (60, 470, 80, 48), (960, 440, 66, 40))): i = busch(i, x, y, a, b, 100 + n, BLAUGRUEN * np.array([1.0, 1.08, 1.04]))
    for n, (x, y, a) in enumerate(((250, 610, 40), (560, 1330, 44), (180, 1400, 44), (760, 1110, 50), (740, 520, 40), (640, 1800, 34))): klee(i, x, y, a, 20 + n) if a else None
    for n, (x, y, a, b) in enumerate(((716, 1010, 0, 0), (770, 1170, 36, 25), (806, 1190, 22, 15), (372, 900, 0, 0), (270, 1560, 36, 25), (310, 1580, 20, 14), (620, 640, 26, 18), (880, 1180, 26, 18), (190, 560, 34, 23))):
        if a: i = stein(i, x, y, a, b, (158, 134, 122), n + 3, False)
    for n, (x, y, g) in enumerate(((236, 480, 38), (560, 520, 32), (700, 960, 0), (820, 1080, 40), (120, 1430, 48), (240, 1640, 40), (560, 1250, 32), (60, 1340, 44), (720, 1790, 38), (420, 1830, 0), (990, 1120, 42))): farn_blau(i, x, y, g, 300 + n) if g else None
    v = cv2.imread('garten/bau/blatt/abend/anlage.webp')                                              # Laternen, Gerüst und Blüten nicht überdecken
    for x, y in ((652, 440), (318, 726), (704, 1084), (298, 1488), (622, 1720)): i = weich(i, vieleck((H, B), [(x - 34, y - 236), (x + 34, y - 236), (x + 34, y - 140), (x + 12, y - 120), (x + 24, y + 8), (x - 24, y + 8), (x - 12, y - 120), (x - 34, y - 140)]), v, 3)
    # Beete dichter: Farne vorn und hinten, Nachtkerzen in den Lücken
    for n, (x, y, g) in enumerate(((800, 640, 96), (1000, 760, 104), (720, 740, 84), (900, 790, 92))): grosser_farn(i, x, y, g, 70 + n)
    for n, (x, y, h) in enumerate(((690, 1520, 70), (730, 1580, 84), (800, 1600, 80), (880, 1610, 92), (960, 1590, 84), (1010, 1620, 100), (770, 1500, 90), (860, 1520, 110), (940, 1500, 120), (1000, 1480, 130), (720, 1440, 60), (830, 1420, 90))): nachtkerze(i, x, y, h, r.uniform(20, 28), n)
    return i

def kapelle(i):
    r = np.random.default_rng(6); m = wiesen_maske(i); a = lab(i); m = cv2.morphologyEx(((a[..., 1] < 2) & (a[..., 0] < 56) & (a[..., 0] > 22) & (a[..., 2] < 22)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((13, 13), np.uint8)); m[:960] = 0; i = beleben(i, m, 4, 210, 960)
    for n, (x, y, a_, b) in enumerate(((60, 1660, 110, 74), (190, 1770, 90, 56), (930, 1720, 120, 76), (1010, 1600, 70, 50), (770, 1810, 70, 44), (50, 1330, 74, 48), (980, 1290, 76, 48), (900, 1100, 0, 0))):
        if a_: k = np.clip((y - 900) / 700, 0, 1); i = busch(i, x, y, a_, b, 100 + n, BLAUGRUEN * k + np.array([(48, 60, 42), (58, 84, 62), (68, 108, 90), (84, 136, 124), (110, 168, 164), (146, 200, 204)], float) * (1 - k))
    from kapelle_grund import bluemchen
    i = bluemchen(i, 9)
    for n, (x, y, a_, b) in enumerate(((330, 1300, 34, 23), (366, 1318, 18, 12), (700, 1500, 36, 25), (250, 1560, 30, 21), (820, 1240, 26, 18))): i = stein(i, x, y, a_, b, (156, 148, 142), n + 3, False)
    for n, (x, y, g) in enumerate(((300, 1430, 40), (650, 1620, 40), (840, 1450, 40), (160, 1500, 44), (560, 1770, 0))): farn_blau(i, x, y, g, 300 + n) if g else None
    for x, y, q in ((92, 70, 4), (350, 60, 3), (480, 130, 3), (640, 64, 4), (760, 170, 3), (900, 90, 4), (980, 230, 3), (560, 230, 3), (60, 270, 3), (260, 40, 3)): blatt(i, x, y, q, q, 0, (222, 234, 242)); blatt(i, x, y, q * 2.2, .9, 0, (180, 176, 180)); blatt(i, x, y, .9, q * 2.2, 0, (180, 176, 180))
    return i

if __name__ == "__main__":
    n = sys.argv[1]; cv2.imwrite(f"garten/bau/vorgabe/{n}-grund2.webp", {"abend": abend, "kapelle": kapelle}[n](cv2.imread(f"garten/bau/blatt/{n}/anlage.webp")), [cv2.IMWRITE_WEBP_QUALITY, 94])
