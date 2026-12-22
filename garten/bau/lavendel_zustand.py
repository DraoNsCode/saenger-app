# Zustände des Lavendelgartens (22.12.2026, Vorschlag von Claude): python garten/bau/lavendel_zustand.py vorlagen|ebenen, Ablauf in ablauf.py
import sys
from ablauf import *
from lavendel_grund import SILBER, OLIVE, polster
from grosse_stuecke import gartenbank
NAME = "lavendel"
BIENEN = [[(158, 196), (366, 196), (366, 322), (158, 322)], [(704, 196), (912, 196), (912, 322), (704, 322)]]
ZONEN = {"eins": [(-5, 1160), (60, 1150), (130, 1124), (330, 1116), (450, 1150), (510, 1240), (520, 1320), (590, 1340), (596, 1440), (540, 1572), (400, 1572), (250, 1584), (90, 1574), (50, 1500), (-5, 1480)],
         "zwei": [(1029, 800), (960, 790), (800, 784), (640, 800), (560, 830), (512, 900), (512, 970), (560, 1060), (590, 1130), (700, 1160), (800, 1172), (930, 1160), (1029, 1110)],
         "drei": [(-5, 540), (60, 530), (110, 510), (200, 482), (330, 486), (430, 540), (470, 620), (470, 690), (526, 700), (520, 760), (420, 850), (230, 850), (90, 838), (30, 770), (-5, 740)], "bienen": BIENEN}
BODEN = {"eins": (252, 1462, 204, 98), "zwei": (776, 1056, 204, 98), "drei": (226, 736, 192, 92)}         # nackte Erde: Mitte, halbe Breite, halbe Tiefe
AUS = {"eins": (0, 1030, 600), "zwei": (474, 640, 550), "drei": (0, 400, 530), "bienen": (122, 118, 290), "bienen2": (668, 118, 290)}
KLEIN = {"klein1": ("schmetterling", 716, 1578, 60, 0), "klein2": ("strohhut", 905, 1776, 90, 0), "klein3": ("schmetterling", 352, 482, 58, 1), "klein4": ("strohhut", 676, 764, 86, 0), "klein5": ("schmetterling", 866, 1530, 60, 0), "klein6": ("strohhut", 150, 1694, 88, 1)}
GROSS = ("bank", lambda i, m: gartenbank(i, m, 165, 1116), (0, 850, 340), [(60, 1076), (300, 1070), (350, 1130), (100, 1142)])
KIES = (1600, 1680, 700, 760)

def bild(): return cv2.imread(f"garten/bau/blatt/{NAME}/voll-roh.webp")

def leer_malen(i):
    v = i.copy(); r = np.random.default_rng(3); k = lab(v); w = weg_maske(v, lambda L, a, b: (b > 22) & (L > 48) & (a < 22)); kies = ((k[..., 1] > 3) & (k[..., 2] < -4)).astype(np.uint8); sand = np.median(v[w > 0], 0)
    for n in BODEN:                                                                                    # erst Kies wie daneben, darauf ein paar Polster, dann das Beet mit Holzrand
        z = zone(ZONEN[n]); x, y, a, b = BODEN[n]; ring = cv2.dilate(z, np.ones((121, 121), np.uint8)) & (1 - z) & kies; f = np.median(v[ring > 0], 0); i = weich(i, z, np.full_like(i, f), 5); ys, xs = np.where(z > 0)
        for q in r.integers(0, len(ys), len(ys) // 60): g = r.uniform(2, 6); blatt(i, xs[q], ys[q], g, g * .66, r.normal() * 18, f * r.choice((.78, .88, 1.1, 1.2)))
        i = weich(i, z & w, np.full_like(i, sand), 3)
        for q, (u, h, g) in enumerate(((-.5, -1.75, 34), (.12, -2.2, 42), (.6, -1.62, 28))): i = polster(i, x + u * a, y + h * b, g, g * .56, 40 + q + x, (SILBER * .94, OLIVE)[q % 2], (4, 9))
        i = schatten(i, rund(x + 12, y + 14, a + 16, b + 12, x), .7, 6); cv2.ellipse(i, (x, y + 7), (a + 7, b + 7), 0, 0, 360, (44, 50, 78), -1, cv2.LINE_AA); cv2.ellipse(i, (x, y), (a + 6, b + 6), 0, 0, 360, (74, 92, 136), -1, cv2.LINE_AA); i = erde(i, rund(x, y, a - 6, b - 5, x, .02), x)
    cv2.fillPoly(i, [np.int32([(66, 494), (120, 494), (117, 520), (110, 533), (78, 533), (70, 520)])], (54, 76, 118), cv2.LINE_AA)                     # Fuß des Krugs, sonst von Blüten verdeckt
    for k, q in zip((0, 548), BIENEN):                                                                # Bienenkörbe weg: Mauer aus dem Stück darüber und daneben, Bank durchgehend
        x0, x1 = q[0][0], q[1][0]; m = leer(); m[204:294, x0 + 6:x1 - 6] = 1; i = fuellen(i, v, m, (166, 250, 22, 150) if k == 0 else (170, 262, 614, 690), 2)
        cv2.fillPoly(i, [np.int32([(x0 - 10, 293), (x1 + 8, 293), (x1 + 12, 322), (x0 - 12, 322)])], (62, 84, 124), cv2.LINE_AA); cv2.line(i, (x0 - 8, 307), (x1 + 8, 307), (46, 62, 96), 2, cv2.LINE_AA); cv2.line(i, (x0 - 8, 295), (x1 + 6, 295), (84, 112, 156), 3, cv2.LINE_AA)
    return i

T = Bereich(NAME, bild, leer_malen, ZONEN, AUS, KLEIN, GROSS, heller(.22, .3, .01, 1.14), (74, 52, 60), folge=[("bienen", BIENEN[0]), ("bienen2", BIENEN[1]), ("drei", None), ("zwei", None), ("eins", None)])
if __name__ == "__main__": getattr(T, sys.argv[1])()
