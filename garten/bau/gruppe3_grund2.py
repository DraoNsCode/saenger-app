# Nacharbeit an den ersten Gemälden der letzten fünf Bereiche (22.12.2026, Vorschlag von Claude)
#   python garten/bau/gruppe3_grund2.py vorlagen   blatt/<name>/anlage.webp -> vorgabe/<name>-grund2.webp (ganzes Bild) und vorgabe/<name>-n-<k>.webp (Ausschnitte)
#   python garten/bau/gruppe3_grund2.py fertig     Übermaltes nur an den geänderten Stellen übernehmen -> blatt/<name>/voll-roh.webp
# Geändert wird nur, was nicht stimmte: Farbkraft wie in der Unterlage, Weg unten auf das Tor darunter ausgerichtet, erfundene Zusatzbeete im Gemüsegarten weg,
# Kies im Kräutergarten belebt, Kornblumen, Holunder und Oleander sehen aus wie Kornblumen, Holunder und Oleander.
import os
from gruppe3_grund import *
from gruppe2_grund2 import boden_maske, verteilen
from ablauf import zone, weg_maske, fuellen
import zustand as Z
NAMEN = ("obst", "hof", "gemuese", "kraeuter", "korn")
SAND = lambda L, a, b: (b > 24) & (L > 50) & (a < 22)
FRAGEN = {"gemuese": {"oben": (0, 316, 366), "unten": (0, 1500, 356)}, "korn": {"eins": (0, 1190, 560), "eins2": (684, 1130, 340)}, "kraeuter": {"mitte": (330, 520, 370)}, "hof": {"drei": (560, 600, 464)}}     # Ausschnitte, in denen eine Pflanze genauer gemalt wird
BEETE_WEG = [[(-5, 318), (372, 314), (366, 420), (350, 566), (230, 566), (70, 572), (-5, 610)], [(630, 336), (1029, 330), (1029, 905), (770, 905), (690, 892), (664, 700)], [(-5, 1500), (344, 1500), (338, 1620), (330, 1860), (-5, 1860)]]

MITTE = {"hof": ((1470, 1524, 1625, 1727, 1856), (505, 497, 465, 457, 462)), "gemuese": ((1470, 1600, 1727, 1856), (488, 472, 478, 490)), "kraeuter": ((1470, 1600, 1710, 1856), (500, 466, 449, 449))}      # Wegmitte am Gemälde gemessen; im Kornfeld passt sie schon

def weg_ausrichten(i, n, ziel=514, y0=1470, y1=1700):
    """Der Weg soll unten dort ankommen, wo das Tor des Bereichs darunter steht: nur ihn und seine Ränder weich verschieben."""
    ys = np.arange(H); xx = np.arange(B); mitte = cv2.GaussianBlur(np.interp(ys, *MITTE[n])[:, None], (1, 81), 0)[:, 0]
    t = np.clip((ys - y0) / (y1 - y0), 0, 1); d = t * t * (3 - 2 * t) * (ziel - mitte); c = mitte + d; X, Y = np.meshgrid(xx.astype(np.float32), ys.astype(np.float32)); X = X - (d[:, None] * np.exp(-((X - c[:, None]) / 190) ** 2)).astype(np.float32); return cv2.remap(i, X, Y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

def anfang(n): i = cv2.imread(f"garten/bau/blatt/{n}/anlage.webp"); u = cv2.imread(f"garten/bau/vorgabe/{n}-grund.webp"); i = np.clip(Z.farbe_wie(i, u, .8), 0, 255).astype(np.uint8); return weg_ausrichten(i, n) if n in MITTE else i

def gemuese2(i):
    u = cv2.imread("garten/bau/vorgabe/gemuese-grund.webp"); a, z = lab(u), lab(i); nah = lambda s: np.array([np.median(s[1330:1400, 700:960, k]) for k in range(3)]); a += nah(z) - nah(a); u = np.clip(bgr(a), 0, 255).astype(np.uint8); m = zone(BEETE_WEG); g = lab(cv2.GaussianBlur(i, (0, 0), 1.5)); pflanze = ((g[..., 1] < -7) | (g[..., 2] > 44)).astype(np.uint8); pflanze[:556] = 0; pflanze[880:] = 0; pflanze[:, 560:] = 0; m &= 1 - cv2.dilate(pflanze, np.ones((7, 7), np.uint8)); i = weich(i, m, u, 5); return i, m

def kraeuter2(i):
    v = i.copy(); m = boden_maske(i, lambda L, a, b: (a < 2) & (np.abs(b) < 9) & (L > 26) & (L < 70)); m[:, :] &= 1 - zone([(40, 560), (300, 520), (700, 500), (980, 560), (990, 900), (930, 1140), (640, 1256), (380, 1262), (90, 1100), (60, 900)]); aus = m.copy(); q = lab(i); licht = np.median(q[1400:1500, 700:980], (0, 1))
    k = zone([(570, 330), (860, 320), (880, 420), (760, 480), (590, 540), (556, 500)]) & m; i = fuellen(i, v, k, (1440, 1560, 760, 1010), 9); r = np.random.default_rng(4)                       # seltsamer Schatten neben dem Weg
    i = baumschatten(i, [(120, 1350, 180, 50), (820, 440, 170, 44), (930, 1210, 130, 40), (240, 1690, 190, 50), (760, 1760, 190, 50)], 7, .84); f = np.median(v[m > 0], 0); ys, xs = np.where(m > 0)
    for n in r.integers(0, len(ys), 2600): g = r.uniform(2, 6); blatt(i, xs[n], ys[n], g, g * .66, r.normal() * 18, f * r.choice((.8, .9, 1.14, 1.26)))
    for n in r.integers(0, len(ys), 90): g = r.uniform(6, 13); blatt(i, xs[n] + 2, ys[n] + 4, g, g * .6, 0, f * .6); blatt(i, xs[n], ys[n], g, g * .66, r.normal() * 18, f * r.choice((1.1, 1.24, 1.36)) + r.normal(0, 5, 3))
    haus = m.copy(); haus[1290:1700, 670:] = 0
    for n, (x, y) in enumerate(verteilen(haus, 30, 100, 8, 34, 20)): g = r.uniform(28, 54); i = polster(i, x, y, g, g * .58, 60 + n, (SILBER * .94, STUFEN, OLIVE)[n % 3], (4, 9))
    for n, (x, y) in enumerate(verteilen(haus, 16, 90, 9, 26, 16)): i = stein(i, x, y, r.uniform(15, 30), r.uniform(10, 20), GRUENGRAU[n % 5], n + 9, n % 2 == 0)
    for n in r.integers(0, len(ys), 70): halme(i, int(xs[n]), int(ys[n]), int(r.integers(5, 10)), int(r.integers(14, 28)), 700 + int(n) % 997, ((96, 134, 110), (118, 158, 134), (138, 178, 160)))
    return i, aus

def korn2(i): v = i.copy(); m = rund(520, 1296, 56, 34, 3); i = fuellen(i, v, m, (1376, 1440, 580, 700), 5); return i, m

ANDERS = dict(gemuese=gemuese2, kraeuter=kraeuter2, korn=korn2)
NEU = {"korn": [[(-5, 1290), (90, 1262), (250, 1250), (400, 1280), (480, 1340), (524, 1420), (536, 1500), (510, 1590), (450, 1660), (250, 1690), (-5, 1690)], [(706, 1230), (760, 1196), (900, 1172), (1029, 1170), (1029, 1410), (870, 1412), (770, 1396), (722, 1330)]],
       "kraeuter": [(380, 640), (420, 580), (500, 556), (590, 580), (640, 640), (644, 720), (600, 780), (520, 800), (430, 780), (384, 720)],
       "hof": [(650, 860), (640, 780), (680, 700), (760, 640), (850, 640), (950, 690), (1000, 780), (1000, 880), (930, 960), (800, 980), (690, 940)]}
def vorlagen():
    for n in NAMEN:
        print(n); i = anfang(n); m = leer()
        if n in ANDERS: i, m = ANDERS[n](i)
        cv2.imwrite(f"garten/bau/vorgabe/{n}-grund2.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 96]); cv2.imwrite(f"garten/bau/vorgabe/.{n}-m.png", m * 255)
        if n in NEU:                                                                                   # die KI hat Fantasieblüten gemalt: hier die Zeichnung der Unterlage zurückholen und nur den Ausschnitt noch einmal malen
            u = cv2.imread(f"garten/bau/vorgabe/{n}-grund.webp"); i = weich(i, zone(NEU[n]) & (cv2.absdiff(u, cv2.GaussianBlur(u, (0, 0), 1)).max(2) >= 0).astype(np.uint8), u, 5)
        for k, (x, y, g) in FRAGEN.get(n, {}).items(): Z.ablegen(f"{n}-n-{k}", i, x, y, g)

def fertig():
    for n in NAMEN:
        i = cv2.imread(f"garten/bau/vorgabe/{n}-grund2.webp"); p = f"garten/bau/blatt/{n}/boden.webp"
        if os.path.exists(p):
            q = cv2.resize(cv2.imread(p), (B, H)); m = cv2.imread(f"garten/bau/vorgabe/.{n}-m.png", 0) // 255; m = cv2.dilate(m, np.ones((15, 15), np.uint8)) if n == "gemuese" else m; fern = cv2.GaussianBlur(np.clip(Z.farbe_wie(q, i, .9), 0, 255).astype(np.float32), (0, 0), 0.01); i = weich(i, m, np.clip(fern, 0, 255).astype(np.uint8), 5)
        for k, (x, y, g) in FRAGEN.get(n, {}).items():
            p = f"garten/bau/blatt/{n}/n-{k}.webp"
            if not os.path.exists(p): continue
            q = cv2.resize(cv2.imread(p), (g, g), interpolation=cv2.INTER_AREA); a = i.copy(); a[y:y + g, x:x + g] = np.clip(Z.farbe_wie(q, i[y:y + g, x:x + g], .9), 0, 255); r = leer(); c = 26; r[y + c:y + g - c, (0 if x == 0 else x + c):(B if x + g >= B else x + g - c)] = 1; i = weich(i, r, a, 9)
        cv2.imwrite(f"garten/bau/blatt/{n}/voll-roh.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 95])

if __name__ == "__main__": globals()[sys.argv[1]]()
