# Die fünf großen Abschlussstücke der letzten Gruppe (22.12.2026, Vorschlag von Claude): Skizze an ihre Stelle im Garten, die KI malt den ganzen Ausschnitt, zurück kommt nur die Zone darum.
#   python garten/bau/gruppe3_gross.py vorlagen            -> vorgabe/gross-<stück>.webp
#   python garten/bau/gruppe3_gross.py ebenen [bereich …]  -> teile/<bereich>/<stück>.webp und Eintrag in plan.json, aus blatt/gross/<stück>.webp
# Die Zone (Ding, Schatten, schmaler Rand Boden) deckt alles ab, was die KI ringsum ein wenig anders malt: so gibt es keinen ausgeschnittenen Rand.
import json, sys
import cv2
import numpy as np
import zustand as Z
from grundlage import lab, bgr
L = cv2.LINE_AA
HELL, HOLZ, DUNKEL, TIEF = (120, 172, 212), (74, 118, 164), (40, 66, 100), (26, 40, 62)

class Skizze:
    """Zeichnen in Gartenpunkten auf dem vergrößerten Ausschnitt; merkt sich, was bedeckt ist."""
    def __init__(self, bild, x, y, s): self.x, self.y, self.f = x, y, 1024 / s; self.i = cv2.resize(bild[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC); self.m = np.zeros((1024, 1024), np.uint8); self.r = np.random.default_rng(5)
    def p(self, q): return np.array([[(a - self.x) * self.f, (b - self.y) * self.f] for a, b in q]).round().astype(np.int32)
    def fl(self, q, c): cv2.fillPoly(self.i, [self.p(q)], c, L); cv2.fillPoly(self.m, [self.p(q)], 255)
    def li(self, a, b, c, w): q = self.p([a, b]); w = max(1, round(w * self.f)); cv2.line(self.i, tuple(map(int, q[0])), tuple(map(int, q[1])), c, w, L); cv2.line(self.m, tuple(map(int, q[0])), tuple(map(int, q[1])), 255, w)
    def stab(self, a, b, w, hell=HELL, mitte=HOLZ, dunkel=DUNKEL): self.li(a, b, dunkel, w); self.li((a[0] - w * .1, a[1] - w * .1), (b[0] - w * .1, b[1] - w * .1), mitte, w * .72); self.li((a[0] - w * .25, a[1] - w * .25), (b[0] - w * .25, b[1] - w * .25), hell, w * .2)
    def ov(self, x, y, a, b, c, w=-1, dreh=0):
        q = tuple(map(int, self.p([(x, y)])[0])); g = (max(1, round(a * self.f)), max(1, round(b * self.f))); w = w if w < 0 else max(1, round(w * self.f)); cv2.ellipse(self.i, q, g, dreh, 0, 360, c, w, L); cv2.ellipse(self.m, q, g, dreh, 0, 360, 255, w)
    def schatten(self, q, kraft=.42, w=9):
        a = np.zeros((1024, 1024), np.float32); cv2.fillPoly(a, [self.p(q)], 1); self.m[a > 0] = 255; a = cv2.GaussianBlur(a, (0, 0), w)[..., None] * kraft; self.i = (self.i * (1 - a) + np.array((44, 46, 58)) * a).astype(np.uint8)
    def bretter(self, q0, q1, q2, q3, n, farben=((74, 118, 164), (64, 104, 148), (86, 130, 176), (58, 96, 138))):
        """Bretter nebeneinander: q0-q1 oben links nach rechts, q3-q2 unten links nach rechts."""
        g = lambda a, b, t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
        for k in range(n): u, v = k / n, (k + 1) / n; self.fl([g(q0, q1, u), g(q0, q1, v), g(q3, q2, v), g(q3, q2, u)], farben[int(self.r.integers(len(farben)))]); self.li(g(q0, q1, v), g(q3, q2, v), DUNKEL, 1.4)

def schubkarre(k):
    c, d, q = np.array((176., 1668.)), np.array((-.92, .39)), np.array((.5, .74)); P = lambda a, b, h=0: tuple(c + d * a + q * b + (0, h))
    k.schatten([P(150, 0, 60), P(100, 60, 66), P(-60, 70, 78), P(-140, 70, 90), P(-110, 0, 60)], .4)
    rad = P(126, 6, 44); k.ov(*rad, 26, 38, DUNKEL, -1, 14); k.ov(rad[0] - 1, rad[1] - 1, 20, 31, HOLZ, 7, 14); k.ov(*rad, 7, 9, HELL, -1)
    for b in (-34, 40): k.stab(P(126, b * .5, 42), P(66, b, 34), 9)
    for a, b in ((-58, 44), (-58, -30)): k.stab(P(a, b, 40), P(a - 10, b, 84), 9)
    k.fl([P(80, 36), P(-74, 52), P(-62, 46, 48), P(66, 32, 46)], HOLZ); k.li(P(76, 36, 16), P(-72, 52, 17), DUNKEL, 2); k.li(P(72, 34, 31), P(-68, 50, 32), DUNKEL, 2); k.fl([P(80, 36), P(80, -34), P(66, -28, 46), P(66, 32, 46)], (54, 92, 136)); k.fl([P(80, 36), P(80, -34), P(-74, -48), P(-74, 52)], (30, 50, 60))
    farben = [(150, 110, 236), (60, 196, 246), (240, 244, 250), (200, 110, 150), (70, 70, 220), (90, 160, 250)]
    for a, b, h in [(u + k.r.uniform(-8, 8), w + k.r.uniform(-6, 6), -14 - 20 * (1 - abs(w) / 60)) for w in (-44, -22, 0, 22, 42) for u in range(-62, 78, 22)]:
        x, y = P(a, b, h); k.ov(x, y + 6, 15, 11, (52, 112, 62)); k.ov(x, y, 11, 10, farben[int(k.r.integers(6))]); k.ov(x - 1, y - 1, 3.5, 3, (70, 190, 240))
    for b in (-48, 52): k.stab(P(66, b * .8, 0), P(-150, b * 1.02, -10), 9)
    k.stab(P(80, 38), P(-74, 54), 7); k.stab(P(-74, -50), P(-74, 54), 7)

def tisch(k):
    k.schatten([(690, 560), (760, 610), (900, 618), (1016, 590), (980, 530), (740, 530)], .42)
    HE, MI, DU = (196, 214, 222), (150, 172, 184), (84, 100, 112)                                    # verwittertes helles Holz
    for s in (1, -1):
        X = lambda x: 838 + s * (x - 838)
        for x, y0, y1 in ((694, 392, 566), (706, 372, 530), (752, 500, 578), (748, 480, 540)): k.stab((X(x), y0), (X(x + 2), y1), 8, HE, MI, DU)
        for y in (394, 416, 438, 460): k.stab((X(693), y + 8), (X(707), y - 12), 8, HE, MI, DU)
        k.fl([(X(690), 508), (X(706), 482), (X(758), 484), (X(756), 512)], MI); k.li((X(694), 503), (X(757), 506), HE, 3); k.li((X(690), 512), (X(757), 515), DU, 4)
    k.stab((838, 480), (838, 590), 20, HE, MI, DU)
    for x in (790, 886): k.stab((838, 574), (x, 602), 11, HE, MI, DU)
    k.ov(838, 466, 92, 52, DU); k.ov(838, 456, 92, 52, (226, 236, 240)); k.ov(834, 452, 80, 43, (240, 247, 250))
    k.ov(838, 440, 22, 12, (196, 130, 60)); k.fl([(816, 438), (860, 438), (852, 412), (824, 412)], (190, 120, 52)); k.ov(838, 410, 24, 16, (64, 150, 90))                 # Krug mit Blumen
    for x, y in ((822, 400), (838, 392), (854, 402), (830, 410), (848, 414)): k.ov(x, y, 9, 8, (150, 120, 240))
    for x, y in ((782, 466), (892, 466)): k.ov(x, y + 3, 17, 10, (190, 200, 206)); k.ov(x, y - 4, 10, 8, (244, 248, 250)); k.ov(x, y - 7, 8, 4, (60, 90, 130))

def schuppen(k):
    k.schatten([(668, 846), (700, 880), (1030, 880), (1030, 830)], .45)
    k.bretter((694, 600), (1030, 600), (1030, 852), (694, 852), 13); k.fl([(690, 596), (1030, 596), (1030, 640), (690, 640)], (38, 62, 92))
    k.bretter((790, 660), (906, 660), (906, 850), (790, 850), 5, ((98, 132, 92), (108, 142, 100), (90, 122, 84)))                                                        # graugrüne Tür
    for a, b in (((784, 654), (784, 852)), ((912, 654), (912, 852)), ((780, 654), (916, 654))): k.stab(a, b, 11)
    for y in (694, 812): k.stab((792, y), (904, y), 9, (140, 172, 130), (112, 146, 104), (62, 88, 58))
    k.ov(894, 756, 5, 5, (30, 34, 40)); k.fl([(948, 680), (1030, 680), (1030, 764), (948, 764)], (120, 104, 70)); k.fl([(954, 686), (1030, 686), (1030, 716), (954, 740)], (190, 178, 140)); k.stab((946, 678), (946, 768), 9); k.stab((942, 676), (1030, 676), 9); k.stab((942, 768), (1030, 768), 9); k.stab((992, 680), (992, 764), 6)
    k.stab((724, 628), (742, 852), 8); k.fl([(728, 800), (758, 798), (756, 846), (744, 862), (732, 848)], (150, 150, 146)); k.stab((768, 640), (760, 856), 7); k.stab((738, 640), (786, 634), 7, (150, 150, 146), (120, 120, 116), (70, 70, 70))                    # Spaten und Rechen
    g = lambda t, y: 716 - (y - 392) / 220 * 50 + t * (1034 - 716 + (y - 392) / 220 * 50)
    k.fl([(716, 392), (1030, 392), (1030, 616), (664, 616)], (52, 74, 108))
    for z_, y in enumerate(range(392, 590, 27)):
        x = g(0, y) - (z_ % 2) * 16
        while x < 1030: b = float(k.r.uniform(30, 40)); f = [(64, 92, 134), (74, 104, 148), (56, 82, 120), (84, 114, 156), (70, 104, 128)][int(k.r.integers(5))]; k.fl([(max(x, g(0, y)), y), (x + b, y), (x + b - 3, y + 29), (max(x - 3, g(0, y + 29)), y + 29)], f); k.li((max(x, g(0, y + 29)), y + 29), (x + b, y + 29), (34, 50, 76), 2.4); k.li((x + b, y), (x + b - 3, y + 28), (40, 58, 86), 1.6); x += b
    k.stab((664, 618), (1034, 618), 10); k.stab((716, 390), (1034, 390), 12)

def gewaechshaus(k):
    W, WS, G = (232, 242, 244), (176, 194, 200), (190, 188, 150)
    k.schatten([(716, 1706), (760, 1742), (1030, 1742), (1030, 1690)], .42); k.fl([(736, 1510), (1030, 1510), (1030, 1716), (736, 1716)], (150, 150, 110))
    for x in range(760, 1030, 34):                                                                      # Pflanzen hinter Glas
        for _ in range(9): k.ov(x + k.r.uniform(-16, 16), k.r.uniform(1560, 1640), k.r.uniform(8, 15), k.r.uniform(6, 11), [(70, 130, 74), (60, 112, 60), (96, 160, 96)][int(k.r.integers(3))])
        k.ov(x + 6, k.r.uniform(1570, 1625), 8, 8, (60, 70, 220)); k.fl([(x - 13, 1636), (x + 13, 1636), (x + 9, 1664), (x - 9, 1664)], (84, 118, 196))
    a = k.i.copy(); k.fl([(736, 1516), (1030, 1516), (1030, 1664), (736, 1664)], (214, 214, 184)); k.i = (a * .72 + k.i * .28).astype(np.uint8)
    k.bretter((736, 1664), (1030, 1664), (1030, 1718), (736, 1718), 9, (W, (220, 232, 236), (210, 224, 228)))
    for x in range(742, 1040, 66): k.stab((x, 1510), (x, 1716), 9, (248, 252, 252), W, WS)
    for y in (1586, 1664): k.stab((736, y), (1034, y), 8, (248, 252, 252), W, WS)
    a = k.i.copy(); k.fl([(778, 1402), (1030, 1402), (1030, 1514), (720, 1514)], (206, 204, 168)); k.i = (a * .12 + k.i * .88).astype(np.uint8)
    for x, y in ((800, 1470), (880, 1490), (950, 1450), (1000, 1494), (860, 1440)): k.ov(x, y, 26, 14, (170, 184, 134))
    for j in range(6): u = 778 + j * 60; v = 720 + j * 68; k.stab((u, 1402), (v, 1514), 8, (248, 252, 252), W, WS); k.li((u + 22, 1410), (u + 8, 1450), (240, 244, 232), 6)
    for (p, q, w) in (((752, 1456), (1034, 1456), 6), ((716, 1516), (1034, 1516), 12), ((774, 1400), (1034, 1400), 12)): k.stab(p, q, w, (248, 252, 252), W, WS)

def heuwagen(k):
    k.schatten([(742, 1700), (770, 1756), (1030, 1766), (1030, 1690)], .42)
    k.stab((790, 1684), (690, 1726), 10)
    k.bretter((764, 1632), (1030, 1640), (1030, 1682), (772, 1672), 3); k.stab((760, 1680), (1034, 1690), 12)
    for x, y, a, b in ((818, 1694, 46, 52), (990, 1702, 46, 52)):
        k.ov(x, y, a, b, DUNKEL, 13); k.ov(x - 1, y - 1, a, b, HOLZ, 8)
        for w in np.arange(0, 3.1, .524): k.stab((x - a * np.cos(w), y - b * np.sin(w)), (x + a * np.cos(w), y + b * np.sin(w)), 6)
        k.ov(x, y, 10, 11, HELL)
    k.fl([(756, 1616), (752, 1570), (772, 1520), (810, 1484), (870, 1462), (940, 1450), (1030, 1448), (1030, 1640), (764, 1632)], (70, 160, 204))
    for _ in range(420):
        x, y = k.r.uniform(758, 1026), k.r.uniform(1456, 1624)
        if y < 1484 + max(0, 800 - x) * 1.1 - max(0, x - 800) * .16: continue
        w = k.r.uniform(-.9, .9) + (0 if k.r.random() < .7 else 1.4); l = k.r.uniform(10, 24); k.li((x, y), (x + l * np.cos(w), y + l * np.sin(w)), [(96, 196, 236), (120, 214, 246), (52, 134, 178), (70, 160, 208)][int(k.r.integers(4))], 2.6)
    for x in range(776, 1030, 42): k.stab((x, 1560), (x + 5, 1644), 8)
    for y in (1566, 1604): k.stab((760, y), (1034, y + 6), 9)

STUECK = {"obst": ("schubkarre", 0, 1430, 420), "hof": ("tisch", 624, 300, 400), "gemuese": ("schuppen", 464, 340, 560), "kraeuter": ("gewaechshaus", 584, 1340, 440), "korn": ("heuwagen", 584, 1390, 440)}

def pflicht(n): return Z.bauen(n, lambda e: e["art"] == "pflicht")

def vorlagen():
    for n, (name, x, y, s) in STUECK.items(): k = Skizze(pflicht(n), x, y, s); globals()[name](k); cv2.imwrite(f"garten/bau/vorgabe/gross-{name}.webp", k.i, [cv2.IMWRITE_WEBP_QUALITY, 95])

def ebenen():
    for n in sys.argv[2:] or STUECK:
        name, x, y, s = STUECK[n]; leer = pflicht(n); k = Skizze(leer, x, y, s); globals()[name](k); q = cv2.imread(f"garten/bau/blatt/gross/{name}.webp"); q = cv2.resize(q, (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32); o = cv2.resize(leer[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC).astype(np.float32)
        if name == "schuppen":                                                                           # verwittertes graues Dach, sonst verschwimmt es mit der braunen Erde
            d_ = np.zeros((1024, 1024), np.float32); cv2.fillPoly(d_, [k.p([(694, 387), (1030, 387), (1030, 619), (663, 619)])], 1); d_ = cv2.GaussianBlur(d_, (0, 0), 2)[..., None]; h = lab(np.clip(q, 0, 255).astype(np.uint8)); h[..., 0] = h[..., 0] * 1.06 + 7; h[..., 1:] *= .5; h[..., 1] -= 1; q = q * (1 - d_) + bgr(h).astype(np.float32) * d_
        z = cv2.dilate(k.m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))); fern = (cv2.dilate(z, np.ones((25, 25), np.uint8)) == 0).astype(np.float32); w = 90; q = np.clip(q + cv2.GaussianBlur((o - q) * fern[..., None], (0, 0), w) / (cv2.GaussianBlur(fern, (0, 0), w)[..., None] + 1e-2), 0, 255)       # Farbe ringsum wie im Garten
        a = np.zeros((Z.H, Z.B), np.float32); f = leer.astype(np.float32); a[y:y + s, x:x + s] = cv2.resize(cv2.GaussianBlur(z.astype(np.float32) / 255, (0, 0), 8), (s, s), interpolation=cv2.INTER_AREA); f[y:y + s, x:x + s] = cv2.resize(q, (s, s), interpolation=cv2.INTER_AREA)
        d = f"garten/bau/teile/{n}/"; p = json.load(open(d + "plan.json", encoding="utf-8")); p["ebenen"] = [e for e in p["ebenen"] if e["name"] != name]; ys, xs = np.where(a > .02); y0, y1, x0, x1 = map(int, (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1))
        cv2.imwrite(d + name + ".webp", np.dstack([f, a * 255])[y0:y1, x0:x1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); p["ebenen"].append(dict(name=name, x=x0, y=y0, b=x1 - x0, h=y1 - y0, art="alles")); json.dump(p, open(d + "plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)

if __name__ == "__main__": globals()[sys.argv[1]]()
