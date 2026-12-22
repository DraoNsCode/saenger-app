# Zustände des Weinbergs (22.12.2026, Vorschlag von Claude): python garten/bau/wein_zustand.py vorlagen|ebenen, Ablauf in ablauf.py
import sys
from ablauf import *
import wein_grund as W
from kreuzgang_zustand import kopie
from grosse_stuecke import wagen
NAME = "wein"
ZONEN = {"vier": [(-5, 402), (300, 398), (396, 398), (470, 424), (504, 500), (504, 606), (586, 626), (580, 704), (470, 716), (-5, 714)],
         "drei": [(496, 780), (556, 748), (640, 740), (760, 714), (1029, 714), (1029, 1036), (800, 1036), (640, 1046), (590, 1060), (540, 1054), (530, 980), (498, 960)],
         "zwei": [(-5, 1050), (100, 1045), (260, 1060), (400, 1080), (480, 1105), (520, 1150), (516, 1290), (584, 1300), (584, 1390), (480, 1404), (-5, 1388)],
         "eins": [(492, 1410), (560, 1384), (640, 1368), (860, 1346), (1029, 1340), (1029, 1704), (800, 1708), (600, 1716), (556, 1708), (530, 1560), (488, 1556)],
         "laube": [(292, 214), (318, 150), (330, 108), (400, 40), (560, 28), (660, 50), (710, 108), (730, 180), (728, 290), (704, 390), (708, 486), (640, 486), (600, 470), (396, 420), (380, 402), (300, 396)]}
ZEILEN = {"vier": ((-20, 672), (450, 698), 9), "drei": ((564, 1042), (1044, 1016), 7), "zwei": ((-20, 1354), (462, 1386), 5), "eins": ((546, 1692), (1044, 1664), 3)}
AUS = {"vier": (0, 330, 600), "drei": (484, 610, 540), "zwei": (0, 930, 600), "eins": (470, 1240, 554), "laube": (270, 0, 500)}
KLEIN = {"klein1": ("igel", 244, 1838, 86, 0), "klein2": ("traubenkorb", 122, 1514, 78, 0), "klein3": ("igel", 890, 1324, 80, 1), "klein4": ("traubenkorb", 304, 992, 76, 0), "klein5": ("igel", 134, 792, 80, 0), "klein6": ("traubenkorb", 776, 456, 72, 1),
         "klein7": ("igel", 896, 1818, 84, 1), "klein8": ("traubenkorb", 48, 992, 78, 1), "klein9": ("igel", 706, 1124, 76, 0)}
GROSS = ("wagen", lambda i, m: wagen(i, m, 850, 652, 250), (640, 400, 384), [(740, 640), (960, 632), (1000, 676), (780, 684)])
ERDE = (712, 772, 62, 210)

def bild(): return cv2.imread(f"garten/bau/blatt/{NAME}/voll-roh.webp")

def leer_malen(i):
    v = i.copy(); w = weg_maske(v, lambda L, a, b: (b > 25) & (L > 52) & (a < 22)); sand = np.median(v[w > 0], 0); W.ZEILEN = ZEILEN; W.HOCH = 262
    # Laube: Bäume, Mauer und Weg dahinter wieder ganz, dann das kahle Gerüst
    z = zone(ZONEN["laube"]); n = kopie(i, v, 288, 424, 0, 106, 70); n = kopie(n, v, 598, 736, 0, 106, 760); n = kopie(n, v, 288, 424, 104, 392, 140); n = kopie(n, v, 598, 736, 104, 392, 740); o, g = np.median(v[4:30, 430:580].reshape(-1, 3), 0), np.median(v[220:300, 460:590].reshape(-1, 3), 0)
    t = np.clip((np.arange(H) - 30) / 150, 0, 1)[:, None, None]; m = leer(); m[:470, 424:600] = 1; n = weich(n, m, (o * (1 - t) + g * t) * np.ones((H, B, 3)), 2); m = leer(); m[330:486, 424:660] = 1; n = weich(n, m & w | m & zone([(424, 330), (600, 330), (650, 480), (440, 480)]), np.full_like(i, sand), 5); i = weich(i, z, n, 2); W.LAUBE = dict(x=(388, 656), y=(330, 392, 462), hoch=282); i = W.laube(i)
    for k in ZEILEN: z = zone(ZONEN[k]); z[:400] = 0; i = fuellen(i, v, z, ERDE, 4); i = weich(i, z & w, np.full_like(i, sand), 4)
    for k in ("vier", "drei", "zwei", "eins"): i = W.rebgestell(i, k, ZEILEN[k][2])
    return i

T = Bereich(NAME, bild, leer_malen, ZONEN, AUS, KLEIN, GROSS, heller(.34, .28, .02, 1.12), (40, 44, 66))
if __name__ == "__main__": getattr(T, sys.argv[1])()
