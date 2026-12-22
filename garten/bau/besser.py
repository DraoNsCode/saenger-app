# Nachbesserung nach Daniels Hinweisen vom 22.12.2026 („In einigen Bereichen ist einiges noch schwach“), Vorschlag von Claude, 23.12.2026.
# Immer derselbe Weg: Skizze an ihre Stelle in den fertigen Bereich, die KI malt den ganzen Ausschnitt neu, zurück kommt nur das Stück mit Schatten und einem schmalen Rand Boden.
#   python garten/bau/besser.py vorlagen [name …]   -> vorgabe/b-<name>.webp
#   python garten/bau/besser.py ebenen [name …]     -> teile/<bereich>/ aus blatt/besser/<name>.webp
# Reihenfolge: erst die Zustände der Bereiche (gruppe3_zustand.py, stein_zustand.py, kapelle_zustand.py), dann dieses Werkzeug, danach details.py, verbinden.py und lauf.py.
# Maß: 2 Punkte je Zentimeter. Mohn 14, Kornblume 11, Ähre 22, Garbe 130 hoch.
import json, os, sys
import cv2
import numpy as np
import zustand as Z
from grundlage import lab, bgr
from gruppe3_gross import Skizze as Skizze_, L
A = lambda *z: np.array(z, float)
FELD = {"weizen1": ([(-9, 440), (200, 418), (420, 432), (506, 490), (528, 570), (468, 656), (340, 726), (180, 754), (-9, 756)], 88, "weizen", (0, 290, 560)), "weizen2": ([(742, 440), (870, 420), (1033, 424), (1033, 676), (860, 684), (756, 646), (748, 540)], 88, "weizen", (612, 300, 412)),
        "mohn1": ([(-9, 862), (110, 844), (222, 874), (212, 960), (218, 1060), (266, 1154), (110, 1178), (-9, 1170)], 46, "mohn", (0, 780, 420)), "mohn2": ([(442, 966), (524, 870), (650, 800), (830, 768), (1033, 776), (1033, 1124), (850, 1152), (650, 1162), (524, 1122), (452, 1060)], 46, "mohn", (424, 660, 600)),
        "korn1": ([(-9, 1328), (200, 1302), (386, 1326), (484, 1394), (528, 1482), (520, 1586), (456, 1682), (-9, 1708)], 42, "korn", (0, 1200, 560)), "korn2": ([(706, 1268), (860, 1232), (1033, 1226), (1033, 1404), (880, 1416), (768, 1402), (744, 1348)], 42, "korn", (644, 1120, 380))}
ALT = "garten/bau/blatt/besser/"
f_ = lambda c: tuple(float(np.clip(v, 0, 255)) for v in np.ravel(c))
class Skizze(Skizze_):
    """Wie in gruppe3_gross.py, Farben dürfen auch gerechnet sein."""
    def fl(self, q, c): super().fl(q, f_(c))
    def li(self, a, b, c, w): super().li(a, b, f_(c), w)
    def ov(self, x, y, a, b, c, w=-1, dreh=0): super().ov(x, y, a, b, f_(c), w, float(dreh))

def leer_von(n):
    """Gemalter leerer Grund des Bereichs vor der Nachbesserung, einmal gesichert, damit sich nichts aufsummiert."""
    p = f"{ALT}grund-{n}.webp"
    if not os.path.exists(p): os.makedirs(ALT, exist_ok=True); cv2.imwrite(p, cv2.imread(f"garten/bau/teile/{n}/grund.webp"), [cv2.IMWRITE_WEBP_QUALITY, 97])
    return cv2.imread(p)

# ---------- Kornfeld ----------
def feld(k, poly, h, art, seed=4):
    """Feld aus sehr vielen kleinen Pflanzen, von hinten nach vorn gezeichnet; vorn sieht man Stiele und Blätter."""
    r = np.random.default_rng(seed); m = np.zeros((Z.H, Z.B), np.uint8); cv2.fillPoly(m, [np.int32(poly)], 1); ys, xs = np.where(m > 0); y0, y1 = ys.min(), ys.max(); d = {"weizen": 11, "mohn": 14.5, "korn": 11.5}[art]
    drin = lambda x, y: 0 <= int(x) < Z.B and m[int(y), int(x)]; unten = np.array([np.where(m[:, min(Z.B - 1, max(0, x))])[0].max() if m[:, min(Z.B - 1, max(0, x))].any() else 0 for x in range(Z.B)])
    k.schatten([(x + 12, y + 7) for x, y in poly], .4, 8); kraut = {"weizen": A((44, 116, 160), (54, 134, 182), (66, 150, 198), (50, 124, 150)), "mohn": A((52, 96, 74), (62, 116, 90), (74, 134, 108), (48, 86, 72)), "korn": A((74, 104, 80), (86, 122, 96), (98, 138, 114), (70, 96, 76))}[art]
    for y in np.arange(y0, y1 + 1, d * .62):
        z = y0 + (y - y0) ; g = .88 + .26 * (y - y0) / max(1, y1 - y0)                                   # hinten etwas kleiner
        for x in np.arange(-4, Z.B + 4, d * .5):                                                       # Halme und Blätter dieser Reihe
            px, py = x + r.uniform(-3, 3), y + r.uniform(-3, 3)
            if not (0 <= px < Z.B and py < Z.H and drin(px, max(0, py))): continue
            vorn = unten[int(px)] - py < 1.1 * d; tief = .74 if vorn else .9; q = h * g * r.uniform(.8, 1.02); s = r.normal() * 4; k.li((px, py + 2), (px + s, py - q), kraut[r.integers(4)] * tief * r.uniform(.86, 1.12), 2.1 if art == "weizen" else 2.6)
            if art != "weizen" and r.random() < .5: t = r.uniform(.3, .9); k.ov(px + s * t, py - q * t, 6 * g, 2.3 * g, kraut[r.integers(4)] * r.uniform(.9, 1.2), -1, r.uniform(-70, 70))
        for x in np.arange(-4, Z.B + 4, d):
            px, py = x + r.uniform(-.45, .45) * d, y + r.uniform(-.3, .3) * d
            if not (0 <= px < Z.B and py < Z.H and drin(px, max(0, py))): continue
            welle = np.sin(px / 74 + py / 41) * .5 + np.sin(px / 33 - py / 57) * .5; ty = py - h * g * r.uniform(.86, 1.06); tx = px + 5 * welle + r.normal() * 2
            if art == "weizen":
                w = np.radians(-90 + 20 + 15 * welle + r.normal() * 9); f = A(74, 170, 224) * (1 + .11 * welle) * r.uniform(.84, 1.13); a = 9.5 * g; c = tx + np.cos(w) * a, ty + np.sin(w) * a; k.ov(*c, a, 3.4 * g, f * .74, -1, np.degrees(w)); k.ov(c[0] - .7, c[1] - .7, a * .9, 2.5 * g, f, -1, np.degrees(w))
                for t in (-.5, 0, .5): k.ov(c[0] + np.cos(w) * a * t - 1, c[1] + np.sin(w) * a * t - 1, 2.6, 1.3, np.clip(f * 1.2, 0, 255), -1, np.degrees(w) + 28)
            elif art == "mohn":
                if r.random() < .1: k.ov(tx, ty, 2.2, 3.2, (84, 150, 122)); continue
                q = r.uniform(5.6, 7.8) * g; f = A(40, 46, 218) * r.uniform(.74, 1.1) * (1 + .08 * welle)
                for t in np.arange(0, 6.2, 2.09) + r.uniform(0, 2): k.ov(tx + np.cos(t) * q * .36, ty + np.sin(t) * q * .28, q * .68, q * .54, f * (1.05 - .16 * np.sin(t)), -1, np.degrees(t))
                if r.random() < .6: k.ov(tx, ty, q * .24, q * .2, (36, 30, 50))
            else:
                if r.random() < .05: k.ov(tx, ty, 2.2, 3, (110, 120, 96)); continue
                q = r.uniform(4.4, 6.2) * g; f = A(208, 106, 66) * r.uniform(.78, 1.18) * (1 + .1 * welle); [k.ov(tx + np.cos(t) * q * .62, ty + np.sin(t) * q * .5, q * .44, q * .24, f * r.uniform(.9, 1.1), -1, np.degrees(t)) for t in np.arange(0, 6.2, .9) + r.uniform(0, 1)]; k.ov(tx, ty, q * .3, q * .26, (150, 56, 92))
    bunt = {"weizen": [(44, 50, 216), (206, 110, 72)], "mohn": [(240, 246, 250), (206, 110, 72)], "korn": [(240, 246, 250), (44, 50, 216)]}[art]                        # ein paar Nachbarn am vorderen Rand
    for x in np.arange(6, Z.B, 34): x += r.uniform(-14, 14); y = unten[int(np.clip(x, 0, Z.B - 1))]; [k.ov(x + r.normal() * 9, y - r.uniform(4, 34), 3.6, 3, bunt[r.integers(2)]) for _ in range(int(r.integers(0, 3))) if y]

def garbe(k, x, fuss, h, seed):
    """Gebundene Weizengarbe, so hoch wie der Weizen im Feld, oben fächern sich viele kleine Ähren auf."""
    r = np.random.default_rng(seed); b = h * .3; k.schatten([(x - b * .6, fuss - 4), (x + b * .8, fuss - 8), (x + b * 2.2, fuss + 4), (x + b * 1.4, fuss + 12), (x, fuss + 8)], .4, 7)
    for t in r.permutation(np.linspace(-1, 1, 120)):
        f = A(66, 152, 206) * r.uniform(.72, 1.14) * (1.08 - .16 * t); m = (x + t * b * .5, fuss - h * .5); u = (x + t * b * .92 + r.normal() * 2, fuss - abs(1 - abs(t)) * -5 - r.uniform(0, 5)); o = (x + t * b * 1.5 + r.normal() * 3, fuss - h * (.86 - .14 * t * t) + r.normal() * 5); k.li(u, m, f, 2.2); k.li(m, o, f, 2.2)
        w = np.arctan2(o[1] - m[1], o[0] - m[0]); k.ov(o[0] + np.cos(w) * 8, o[1] + np.sin(w) * 8, 9.5, 3.3, f * .8, -1, np.degrees(w)); k.ov(o[0] + np.cos(w) * 8 - .7, o[1] + np.sin(w) * 8 - .7, 8.5, 2.3, np.clip(f * 1.2, 0, 255), -1, np.degrees(w))
    for d, c in ((0, (56, 96, 134)), (5, (74, 124, 166))): k.li((x - b * .52, fuss - h * .5 + d), (x + b * .52, fuss - h * .5 + d - 2), c, 5)

def girlande(k):
    """Erntegirlande am Torbalken: Weizenähren in zwei Bögen, dazwischen kleine Mohn- und Kornblumen."""
    r = np.random.default_rng(7); q = lambda t: (372 + t * 306, 84 + 24 * abs(np.sin(t * np.pi * 2)) + 3 * np.sin(t * 9))
    for s in range(3):
        for t in np.linspace(0, 1, 78): x, y = q(t); w = np.radians(90 + r.normal() * 46); f = A(74, 166, 218) * r.uniform(.74, 1.16); x += r.normal() * 3; y += r.normal() * 4 + 2; k.ov(x + np.cos(w) * 6, y + np.sin(w) * 6, 8.5, 3, f * .78, -1, np.degrees(w)); k.ov(x + np.cos(w) * 6 - .6, y + np.sin(w) * 6 - .6, 7.6, 2.1, f, -1, np.degrees(w))
        for t in r.uniform(0, 1, 26): x, y = q(t); k.ov(x + r.normal() * 5, y + r.normal() * 6, 5.5, 2.3, A(74, 128, 98) * r.uniform(.8, 1.2), -1, r.uniform(0, 180))
    for n, t in enumerate(np.sort(r.uniform(.01, .99, 30))):
        x, y = q(t); x += r.normal() * 3; y += r.normal() * 5 + 3; c = [(44, 48, 214), (206, 108, 70), (44, 48, 200), (238, 246, 250)][int(r.integers(4))]; g = r.uniform(4.4, 6.6); [k.ov(x + np.cos(w) * g * .4, y + np.sin(w) * g * .34, g * .62, g * .5, A(*c) * r.uniform(.88, 1.08), -1) for w in (0, 2.1, 4.2)]; k.ov(x, y, 1.6, 1.4, (40, 60, 90))

def garbe1(k): garbe(k, 322, 344, 132, 3)
def garbe2(k): garbe(k, 800, 352, 126, 8); garbe(k, 742, 366, 132, 5)

# ---------- Kräutergarten ----------
def gewaechshaus(k):
    """Altes Gewächshaus aus verwittertem Holz auf einem Sockel aus Bruchstein, schräg von oben, leicht gedreht, rechts vom Bild angeschnitten."""
    r = k.r; W, TR, FI = 262., 186., 318.; u, w = A(.866, -.35), A(.5, .606); N = A(806, 1768); P = lambda a, b, h: tuple(N + u * a + w * (b - W) - (0, .7 * h)); HE, MI, DU = (168, 188, 188), (118, 142, 146), (62, 80, 88); ENDE = 420
    k.schatten([P(0, 0, 0), P(0, W, 0), (N[0] + 40, N[1] + 26), P(ENDE, W + 70, 0), P(ENDE, W, 0), P(60, 30, 0)], .45, 9); k.schatten([P(-16, 10, 0), P(-16, W + 14, 0), P(10, W + 10, 0), P(10, 0, 0)], .3, 6)
    def pflanzen(q, n):
        a = k.i.copy()
        for _ in range(n): x, y = q(r.uniform(0, 1), r.uniform(0, 1)); k.ov(x, y, r.uniform(7, 14), r.uniform(5, 10), A((66, 118, 74), (58, 100, 62), (90, 146, 100), (76, 132, 110))[r.integers(4)] * r.uniform(.85, 1.1), -1, r.uniform(0, 180))
        for _ in range(n // 14): x, y = q(r.uniform(0, 1), r.uniform(.1, .7)); k.ov(x, y, 4.5, 4.2, (54, 70, 206))
        k.i = (a * .3 + k.i * .7).astype(np.uint8)
    def stein(p0, p1, p2, p3, n):                                                                      # Bruchstein: p0-p1 oben, p3-p2 unten
        g = lambda s, t: tuple((A(*p0) * (1 - s) + A(*p1) * s) * (1 - t) + (A(*p3) * (1 - s) + A(*p2) * s) * t); k.fl([p0, p1, p2, p3], (70, 82, 90))
        for z in range(2):
            s = -r.uniform(0, .06)
            while s < 1: b = r.uniform(.7, 1.3) / n; k.fl([g(max(0, s) + .003, z / 2 + .03), g(min(1, s + b) - .003, z / 2 + .05), g(min(1, s + b) - .004, z / 2 + .46), g(max(0, s) + .004, z / 2 + .45)], A((140, 156, 166), (120, 138, 150), (158, 172, 180), (128, 142, 142))[r.integers(4)] * r.uniform(.88, 1.06)); s += b
    # hintere Dachfläche, sie liegt von oben gesehen jenseits des Firsts
    k.fl([P(-8, -10, TR - 8), P(ENDE, -10, TR - 8), P(ENDE, W / 2, FI), P(-8, W / 2, FI)], (170, 176, 150)); [k.stab(P(a, -10, TR - 8), P(a, W / 2, FI), 6, HE, MI, DU) for a in range(0, ENDE, 66)]; k.stab(P(-8, -10, TR - 8), P(ENDE, -10, TR - 8), 8, HE, MI, DU)
    # Giebel links vorn
    k.fl([P(0, 0, 0), P(0, W, 0), P(0, W, TR), P(0, W / 2, FI), P(0, 0, TR)], (126, 134, 104)); pflanzen(lambda s, t: P(0, 12 + s * (W - 24), 62 + 96 * t), 60); a = k.i.copy(); k.fl([P(0, 0, 56), P(0, W, 56), P(0, W, TR), P(0, W / 2, FI), P(0, 0, TR)], (182, 188, 160)); k.i = (a * .62 + k.i * .38).astype(np.uint8)
    stein(P(0, 0, 56), P(0, W, 56), P(0, W, 0), P(0, 0, 0), 5); tu = (W / 2 - 46, W / 2 + 46)
    k.bretter(P(0, tu[0], 62), P(0, tu[1], 62), P(0, tu[1], 0), P(0, tu[0], 0), 4, ((104, 128, 116), (94, 118, 106), (112, 136, 124))); k.fl([P(0, tu[0], 62), P(0, tu[1], 62), P(0, tu[1], 176), P(0, tu[0], 176)], (150, 158, 128)); [k.stab(P(0, b, 0), P(0, b, 180), 7, HE, MI, DU) for b in tu]; k.stab(P(0, tu[0], 178), P(0, tu[1], 178), 7, HE, MI, DU); k.stab(P(0, tu[0], 62), P(0, tu[1], 62), 5, HE, MI, DU); k.stab(P(0, W / 2, 62), P(0, W / 2, 176), 4, HE, MI, DU); k.ov(*P(-3, tu[1] - 12, 88), 3, 3, (40, 48, 54))
    for b in (0, W): k.stab(P(0, b, 0), P(0, b, TR), 10, HE, MI, DU)
    k.stab(P(0, 0, TR), P(0, W, TR), 7, HE, MI, DU); k.stab(P(0, W / 2, 180), P(0, W / 2, FI), 5, HE, MI, DU); [k.stab(P(0, b, TR), P(0, b, TR + (FI - TR) * (1 - abs(b - W / 2) / (W / 2))), 4, HE, MI, DU) for b in (W * .25, W * .75)]
    # lange Seite vorn
    k.fl([P(0, W, 56), P(ENDE, W, 56), P(ENDE, W, TR), P(0, W, TR)], (120, 130, 98)); pflanzen(lambda s, t: P(8 + s * ENDE, W, 60 + 92 * t), 110)
    for a in range(20, ENDE, 42): k.fl([P(a, W, 84), P(a + 24, W, 84), P(a + 20, W, 58), P(a + 4, W, 58)], (82, 118, 186))
    a_ = k.i.copy(); k.fl([P(0, W, 56), P(ENDE, W, 56), P(ENDE, W, TR), P(0, W, TR)], (186, 194, 166)); k.i = (a_ * .74 + k.i * .26).astype(np.uint8); stein(P(0, W, 56), P(ENDE, W, 56), P(ENDE, W, 0), P(0, W, 0), 11)
    for a in range(0, ENDE, 66): k.stab(P(a, W, 50), P(a, W, TR), 7 if a else 10, HE, MI, DU)
    k.stab(P(0, W, 56), P(ENDE, W, 56), 8, HE, MI, DU)
    # vordere Dachfläche
    D = lambda a, t: P(a, W / 2 + (W / 2 + 14) * t, FI - (FI - TR + 10) * t); a_ = k.i.copy(); k.fl([D(-10, 0), D(ENDE, 0), D(ENDE, 1), D(-10, 1)], (168, 176, 142)); k.i = (a_ * .22 + k.i * .78).astype(np.uint8)
    for a in range(-10, ENDE, 66):
        for t in (0, .5): c = A((178, 186, 152), (156, 166, 132), (190, 196, 168), (166, 170, 128))[r.integers(4)]; a_ = k.i.copy(); k.fl([D(a + 5, t + .03), D(a + 61, t + .03), D(a + 61, t + .47), D(a + 5, t + .47)], c); k.i = (a_ * .4 + k.i * .6).astype(np.uint8); s = r.uniform(8, 34); k.li(D(a + s, t + .1), D(a + s + 14, t + .38), (214, 220, 204), 3.4)
    for a in range(-10, ENDE, 66): k.stab(D(a, 0), D(a, 1), 7 if a > 0 else 10, HE, MI, DU)
    k.stab(D(-10, .5), D(ENDE, .5), 5, HE, MI, DU); k.stab(D(-10, 1), D(ENDE, 1), 10, HE, MI, DU)
    k.fl([D(190, .03), D(252, .03), D(252, .47), D(190, .47)], (74, 86, 70)); o = lambda a, t: tuple(A(*D(a, t)) - (0, 40 * t / .47)); k.fl([o(188, .03), o(254, .03), o(254, .5), o(188, .5)], (200, 206, 184)); [k.stab(o(p, s), o(q, t), 5, HE, MI, DU) for p, s, q, t in ((188, .03, 188, .5), (254, .03, 254, .5), (188, .5, 254, .5))]           # aufgestelltes Fenster
    k.stab(P(-10, W / 2, FI + 3), P(ENDE, W / 2, FI + 3), 11, HE, MI, DU); k.stab(P(-10, -10, TR - 6), P(-10, W / 2, FI + 3), 9, HE, MI, DU)
    for x, y, q, f in ((668, 1690, 15, (90, 160, 112)), (700, 1722, 18, (150, 96, 128)), (660, 1722, 12, (110, 170, 140))):                                          # Töpfe neben der Tür
        k.ov(x + 8, y + 2, q * 1.3, q * .5, (62, 74, 76)); k.fl([(x - q, y - q * 1.3), (x + q, y - q * 1.3), (x + q * .7, y + 2), (x - q * .7, y + 2)], (70, 108, 184)); k.ov(x, y - q * 1.3, q * 1.08, q * .44, (92, 134, 208)); k.ov(x, y - q * 1.3, q * .8, q * .3, (46, 62, 84)); [k.ov(x + r.normal() * q * .6, y - q * (1.7 + abs(r.normal()) * .5), q * .34, q * .24, A(*f) * r.uniform(.75, 1.15), -1, r.uniform(0, 180)) for _ in range(26)]

def krug(k):
    """Ein sauberer Tonkrug an der Stelle, an der zwei halbe ineinander gemalt waren."""
    s = k.i.copy(); q = k.p([(840, 376), (944, 376), (980, 440), (980, 484), (840, 484)]); m = np.zeros((1024, 1024), np.float32); cv2.fillPoly(m, [q], 1); m = cv2.GaussianBlur(m, (0, 0), 12)[..., None]; dy = int(108 * k.f); k.i = (s * (1 - m) + np.roll(s, -dy, 0) * m).astype(np.uint8); k.m[m[..., 0] > .02] = 255
    k.schatten([(886, 466), (900, 452), (956, 458), (972, 472), (940, 484), (896, 480)], .45, 7); T, H_, D_ = (64, 108, 196), (110, 158, 230), (40, 66, 132)
    k.ov(892, 444, 31, 33, D_); k.ov(890, 442, 29, 32, T); k.ov(882, 434, 14, 18, H_, -1, 20); k.fl([(876, 404), (908, 404), (910, 420), (874, 420)], T); k.ov(892, 404, 21, 9, D_); k.ov(892, 402, 21, 9, H_); k.ov(892, 403, 15, 6, (28, 34, 62)); k.fl([(872, 466), (912, 466), (908, 476), (876, 476)], D_)

# ---------- Steingarten ----------
def brocken(k, p, hoch, hell, seed):
    """Kantiger Felsbrocken: helle Oberseite, darunter schräge Flächen mit verschiedener Helligkeit, unten breiter als oben."""
    r = np.random.default_rng(seed); q = A(*p); c = q.mean(0); links, rechts = np.argmin(q[:, 0]), np.argmax(q[:, 0]); n = len(q); vorn = [q[(rechts + j) % n] for j in range((links - rechts) % n + 1)]            # im Uhrzeigersinn: rechts, unten, links
    if A(*vorn)[:, 1].mean() < c[1]: vorn = [q[(links + j) % n] for j in range((rechts - links) % n + 1)][::-1]
    fuss = [v + ((v[0] - c[0]) * r.uniform(.04, .2), hoch * r.uniform(.8, 1.12)) for v in vorn]; k.fl([*map(tuple, vorn), *[tuple(f + (5, 7)) for f in fuss[::-1]]], (50, 56, 64))
    for j in range(len(vorn) - 1):
        s = np.clip(1.08 - .34 * (vorn[j][0] + vorn[j + 1][0] - 2 * c[0]) / max(1, np.ptp(q[:, 0])), .66, 1.2); m = (vorn[j] + vorn[j + 1]) / 2 * .4 + (fuss[j] + fuss[j + 1]) / 2 * .6 + r.normal(0, 3, 2)
        for d, h in (((vorn[j], vorn[j + 1], m), 1.1), ((vorn[j + 1], fuss[j + 1], m), .84), ((fuss[j + 1], fuss[j], m), .74), ((fuss[j], vorn[j], m), .96)): k.fl([tuple(z) for z in d], A(106, 118, 128) * hell * s * h)
    k.fl(p, A(164, 180, 188) * hell); k.fl([tuple((z - c) * .8 + c - (4, 3)) for z in q], A(184, 199, 206) * hell); b, g = np.ptp(q[:, 0]) / 2, np.ptp(q[:, 1]) / 2
    for _ in range(6): x, y = c + r.uniform(-.55, .55, 2) * (b, g); k.ov(x, y, r.uniform(.12, .28) * b, r.uniform(.1, .22) * g, A(((150, 170, 184), (194, 206, 212), (118, 164, 196), (158, 170, 172))[int(r.integers(4))]) * hell, -1, r.uniform(-24, 24))

def felsquelle(k):
    """Aus der Treppe wird Naturfels: ein großer Stein liegt schräg über den beiden Findlingen, darunter die dunkle Spalte der Quelle, davor versetzte Felsbrocken."""
    k.fl([(206, 116), (240, 90), (350, 88), (380, 112), (390, 220), (398, 330), (392, 372), (202, 374), (208, 300), (218, 210)], (90, 98, 106)); r = np.random.default_rng(5)
    for _ in range(60): x, y, g = r.uniform(216, 386), r.uniform(144, 356), r.uniform(8, 22); k.fl([(x + g * np.cos(w) * r.uniform(.6, 1.2), y + g * np.sin(w) * r.uniform(.5, 1)) for w in np.arange(0, 6.2, 1.1)], A(98, 108, 116) * r.uniform(.7, 1.2))
    k.fl([(252, 140), (300, 134), (352, 138), (342, 172), (322, 206), (286, 216), (264, 190)], (46, 46, 52)); k.fl([(270, 144), (300, 138), (338, 142), (326, 176), (304, 198), (284, 184)], (22, 20, 26))                                            # die Spalte
    brocken(k, [(330, 192), (352, 180), (388, 190), (396, 210), (372, 226), (340, 222)], 56, .86, 4); brocken(k, [(214, 206), (236, 188), (268, 196), (296, 208), (314, 222), (286, 240), (238, 238), (216, 226)], 58, .9, 3)
    brocken(k, [(276, 264), (304, 244), (352, 246), (392, 262), (396, 284), (356, 300), (312, 292)], 48, .95, 8); brocken(k, [(200, 312), (222, 294), (266, 290), (300, 302), (318, 322), (290, 342), (232, 344), (204, 332)], 30, 1.0, 9); brocken(k, [(322, 334), (356, 320), (396, 328), (404, 346), (368, 358), (330, 352)], 18, .98, 10)
    brocken(k, [(198, 130), (212, 94), (254, 74), (314, 70), (354, 86), (368, 108), (350, 124), (304, 122), (246, 136)], 24, 1.0, 11)                                          # der Stein über der Quelle
    for x, y, a, b, c in ((246, 146, 12, 6, (92, 140, 104)), (366, 142, 15, 7, (84, 132, 96)), (222, 236, 13, 8, (84, 136, 100)), (394, 300, 11, 8, (92, 144, 108)), (208, 348, 14, 7, (80, 130, 94)), (322, 330, 9, 5, (88, 140, 100))): k.ov(x, y, a, b, c); k.ov(x - 3, y - 2, a * .5, b * .5, A(*c) * 1.24)

def quellwasser(k):
    """Das Wasser kommt aus der dunklen Spalte, läuft über den mittleren Felsen, fällt zwischen den beiden unteren ins Becken. Maße an der gemalten Quelle abgelesen."""
    r = np.random.default_rng(3); HELLB, BL, TI, WE = (232, 214, 186), (206, 172, 124), (160, 118, 66), (250, 248, 242); vorher = k.i.copy()
    k.ov(301, 411, 142, 38, (150, 122, 82)); k.ov(300, 408, 132, 33, (174, 146, 100))
    for q in (122, 96, 70, 46): k.ov(312, 402 + (122 - q) * -.1, q, q * .26, (206, 184, 146), 3)
    laeufe = [([(296, 196), (318, 194), (326, 252), (288, 252)], 1), ([(288, 250), (327, 250), (348, 276), (342, 312), (304, 308), (294, 280)], 0), ([(304, 304), (342, 308), (334, 376), (302, 376)], 1)]
    for p, fall in laeufe:
        k.fl(p, BL if fall else (216, 190, 150)); x0, x1 = min(q[0] for q in p), max(q[0] for q in p); y0, y1 = min(q[1] for q in p), max(q[1] for q in p)
        if fall:
            for x in np.arange(x0 + 5, x1 - 5, 3.6): x += r.normal() * 1.2; k.li((x, y0 + r.uniform(4, 10)), (x + (x - (x0 + x1) / 2) * .06, y1 - r.uniform(0, 10)), (WE, HELLB, HELLB, BL)[r.integers(4)], r.uniform(1.4, 3.4))
        else:
            for _ in range(22): x, y = r.uniform(300, 336), r.uniform(256, 306); k.li((x, y), (x + r.uniform(2, 7), y + r.uniform(10, 18)), (WE, HELLB)[r.integers(2)], r.uniform(1.4, 2.8))
    for y, x0, x1, n in ((252, 290, 326, 14), (308, 304, 342, 16), (377, 286, 350, 40)): [k.ov(r.uniform(x0, x1), y + r.normal() * 4, r.uniform(3, 9), r.uniform(2.4, 5), WE if r.random() < .7 else HELLB) for _ in range(n)]
    for _ in range(24): w = r.uniform(0, 6.28); q = r.uniform(.5, .92); k.ov(301 + np.cos(w) * 130 * q, 412 + np.sin(w) * 31 * q, r.uniform(8, 18), 1.6, HELLB)
    for x, y, a_, b_ in ((237, 406, 25, 13), (303, 391, 21, 11), (367, 411, 24, 13)):                  # die drei Steine im Becken ragen heraus
        m = np.zeros((1024, 1024), np.float32); q = k.p([(x, y)])[0]; f = k.f; cv2.ellipse(m, (int(q[0]), int(q[1])), (int(a_ * f), int(b_ * f)), 0, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 3)[..., None]; k.i = (k.i * (1 - m) + vorher * m).astype(k.i.dtype)

# ---------- Kapelle ----------
bogen_ = lambda x, u, b, h, q=11: [(x - b, u), (x - b, u - h), *[(x + b * np.cos(a), u - h + b * 1.25 * np.sin(a)) for a in np.linspace(np.pi, 2 * np.pi, q)], (x + b, u)]
def licht(k):
    """Warmes Licht: Fenster von innen heller unten, offene Tür mit Blick zum Altar, Schein auf Laibung, Schwelle, Weg und Büschen."""
    yy, xx = np.mgrid[:1024, :1024]; X, Y = xx / k.f + k.x, yy / k.f + k.y
    def schein(x, y, a, b, s, c=(110, 196, 255)): g = np.exp(-(((X - x) / a) ** 2 + ((Y - y) / b) ** 2) * 1.5)[..., None] * s; k.i = np.clip(k.i + (A(*c) - k.i) * g * (.3 + .7 * k.i / 255), 0, 255).astype(np.uint8); k.m[g[..., 0] > .06] = 255
    for x, y, a, b, s in ((163, 784, 44, 62, .4), (276, 790, 46, 62, .4), (503, 655, 46, 46, .4), (499, 850, 84, 116, .42), (166, 420, 30, 46, .3), (229, 420, 34, 46, .3)): schein(x, y, a, b, s)
    schein(560, 1010, 90, 70, .5); schein(610, 1080, 80, 60, .34); schein(440, 960, 44, 30, .34); schein(600, 950, 50, 34, .3)
    p = k.p([(466, 936), (538, 936), (590, 972), (640, 1040), (672, 1120), (596, 1130), (562, 1050), (516, 984)]); m = np.zeros((1024, 1024), np.float32); cv2.fillPoly(m, [p], 1); m = cv2.GaussianBlur(m, (0, 0), 20)[..., None] * .62; k.i = (k.i * (1 - m) + A(150, 220, 255) * m).astype(np.uint8); k.m[m[..., 0] > .04] = 255
    def fenster(form, sprossen):
        k.fl(form, (52, 126, 206)); q = A(*form); c = q.mean(0); x0, x1, y0, y1 = q[:, 0].min(), q[:, 0].max(), q[:, 1].min(), q[:, 1].max(); a = k.i.copy(); mm = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(mm, [k.p(form)], 1); g = np.clip((Y - y0) / (y1 - y0), 0, 1)[..., None]; f = A(58, 140, 226) * (1 - g) + A(150, 226, 255) * g; k.i = np.where(mm[..., None] > 0, f, a).astype(np.uint8)
        k.ov(c[0], y1 - (y1 - y0) * .3, (x1 - x0) * .26, (y1 - y0) * .2, (190, 242, 255))
        if sprossen: k.li((c[0], y0), (c[0], y1), (54, 92, 142), 1.8); [k.li((x0 + 1, y0 + (y1 - y0) * t), (x1 - 1, y0 + (y1 - y0) * t), (54, 92, 142), 1.6) for t in (.3, .52, .76)]
    for w in ((163, 818, 14, 58), (276, 826, 16, 60)): fenster(bogen_(*w), True)
    for w in ((168, 454, 9, 52), (229, 454, 14, 50)): fenster(bogen_(*w), False); k.ov(w[0], w[1] - 26, w[2] * .62, 9, (40, 70, 110)); k.ov(w[0] - 1, w[1] - 30, w[2] * .5, 8, (76, 130, 176)); k.li((w[0], w[1] - 58), (w[0], w[1] - 34), (40, 70, 110), 2)      # Glocke im Turm
    k.ov(503, 655, 20, 21, (58, 140, 226)); k.ov(503, 660, 14, 13, (150, 226, 255)); [k.li((503 + 20 * np.cos(w), 655 + 21 * np.sin(w)), (503 - 20 * np.cos(w), 655 - 21 * np.sin(w)), (54, 92, 142), 1.6) for w in (0, np.pi / 3, 2 * np.pi / 3)]; k.ov(503, 655, 5, 5, (54, 92, 142))
    fenster(bogen_(499, 934, 38, 134), False); k.fl([(470, 934), (528, 934), (512, 880), (486, 880)], (96, 150, 206)); k.fl([(484, 934), (514, 934), (506, 882), (492, 882)], (60, 84, 186))                                     # Boden und roter Läufer
    k.fl([(484, 880), (514, 880), (514, 864), (484, 864)], (214, 236, 246)); [k.li((x, 864), (x, 850), (236, 250, 255), 2.4) for x in (489, 509)]; [k.ov(x, 846, 3, 5, (150, 240, 255)) for x in (489, 509)]; k.li((499, 862), (499, 826), (54, 92, 142), 3); k.li((489, 838), (509, 838), (54, 92, 142), 3)               # Altar, Kerzen, Kreuz
    for s in (-1, 1):
        for z in range(3): k.fl([(499 + s * 32, 930 - z * 14), (499 + s * 18, 926 - z * 14), (499 + s * 17, 916 - z * 13), (499 + s * 31, 918 - z * 14)], (50, 84, 130))                                                    # Bankreihen
        k.fl([(499 + s * 38, 938), (499 + s * 38, 800), (499 + s * 33, 776), (499 + s * 24, 790), (499 + s * 23, 926)], (50, 78, 132) if s < 0 else (40, 62, 108)); k.li((499 + s * 24, 790), (499 + s * 23, 926), (96, 150, 206), 1.8)

def kletterrose(k):
    """Alte Kletterrose: ein kräftiger Stamm links der Tür, von dort über den Bogen, rechts hängt sie nur ein Stück herab. Blüten in ungleichen Büscheln."""
    r = np.random.default_rng(21); from scipy.interpolate import splprep, splev
    def kurve(p, n=70): t, _ = splprep(A(*p).T, s=0, k=min(3, len(p) - 1)); return np.stack(splev(np.linspace(0, 1, n), t), 1)
    haupt = kurve([(424, 950), (436, 900), (426, 850), (438, 800), (444, 762), (470, 734), (506, 724), (542, 736), (568, 768), (574, 812), (566, 850)]); seiten = [kurve(p, 30) for p in ([(430, 860), (408, 820), (404, 776)], [(440, 780), (420, 740), (424, 704)], [(486, 728), (500, 702), (534, 698)], [(552, 744), (586, 736), (604, 756)], [(572, 800), (592, 820), (590, 850)], [(428, 900), (450, 880), (452, 850)])]
    dick = lambda t: 17 + 12 * np.exp(-((t - .33) / .13) ** 2) + 9 * np.exp(-((t - .62) / .08) ** 2) - 9 * np.exp(-((t - .1) / .1) ** 2) - 7 * max(0, t - .82) / .18
    orte = [(p, dick(n / 69)) for n, p in enumerate(haupt) if n > 6] + [(p, 15 - .3 * n) for s in seiten for n, p in enumerate(s)]
    a = np.zeros((1024, 1024), np.float32); [cv2.circle(a, tuple(map(int, k.p([p + (9, 9)])[0])), int(d * .9 * k.f), 1, -1) for p, d in orte]; a = cv2.GaussianBlur(a, (0, 0), 14)[..., None] * .34; k.i = (k.i * (1 - a) + A(92, 74, 96) * a).astype(np.uint8); k.m[a[..., 0] > .05] = 255
    for n in range(len(haupt) - 1): k.li(tuple(haupt[n]), tuple(haupt[n + 1]), (52, 70, 92), 7 - 4.5 * n / 69); k.li(tuple(haupt[n] - 1), tuple(haupt[n + 1] - 1), (84, 108, 134), 2.6 - 1.4 * n / 69)
    for s in seiten: [k.li(tuple(s[n]), tuple(s[n + 1]), (54, 78, 96), 2.6) for n in range(len(s) - 1)]
    G = A((54, 88, 58), (66, 108, 74), (84, 134, 94), (104, 158, 118), (60, 100, 82))
    for z in range(3):
        for p, d in orte:
            for _ in range(5): w, q = r.uniform(0, 6.28), min(1.7, abs(r.normal()) * .66) * d; x, y = p[0] + np.cos(w) * q, p[1] + np.sin(w) * q; hell = np.clip(1 - .3 * (np.cos(w) + np.sin(w)) * q / 22 + .1 * z - .12, .62, 1.24); k.ov(x, y, r.uniform(3.4, 6), r.uniform(2.2, 3.6), G[r.integers(5)] * hell, -1, r.uniform(0, 180))
    for b in range(24):                                                                                # Blütenbüschel, große und kleine
        p, d = orte[int(r.integers(6, len(orte)))]; c = p + r.normal(0, d * .4, 2); n = int(r.choice((1, 2, 3, 5, 7), p=(.2, .25, .25, .2, .1)))
        for _ in range(n):
            x, y = c + r.normal(0, 3.6 + n, 2); g = r.uniform(3.6, 7.2); f = A(((150, 128, 236), (174, 156, 244), (196, 184, 250), (128, 104, 220))[r.integers(4)]); k.ov(x + .8, y + 1, g, g * .9, f * .74); k.ov(x, y, g * .94, g * .84, f); k.ov(x - g * .2, y - g * .24, g * .56, g * .48, np.clip(f * 1.12, 0, 255)); k.ov(x, y, g * .24, g * .2, f * .8)
    for _ in range(16): k.ov(r.uniform(420, 600), r.uniform(938, 966), 2.6, 1.6, (176, 160, 240), -1, r.uniform(0, 180))                                                            # Blütenblätter am Boden

def taube(k, x, y, g, haltung, s=1):
    """Kleine weiße Taube; haltung: sitzt, putzt, auf (Flügel oben), ab (Flügel unten), gleitet. s = Blickrichtung."""
    W, SW, LI = (244, 240, 238), (206, 178, 176), (228, 206, 206); q = lambda *p: [(x + s * a * g, y + b * g) for a, b in p]; o = lambda a, b, u, v, c, d=0: k.ov(x + s * a * g, y + b * g, u * g, v * g, c, -1, s * d)
    if haltung in ("sitzt", "putzt"):
        k.fl(q((-.5, -.42), (-1.35, .02), (-1.2, .14), (-.3, -.05)), SW); o(0, -.42, .62, .38, SW, 16); o(-.02, -.46, .6, .36, W, 16); o(-.16, -.42, .46, .22, LI, 24)
        if haltung == "sitzt": o(.42, -.78, .22, .36, W, -14); o(.5, -1.06, .2, .18, W); k.fl(q((.66, -1.1), (.86, -1.02), (.66, -.98)), (70, 130, 214)); o(.56, -1.1, .035, .035, (40, 40, 50))
        else: o(.4, -.7, .24, .26, W); o(.2, -.72, .18, .16, W); k.fl(q((.06, -.72), (-.1, -.62), (.08, -.62)), (70, 130, 214)); o(.14, -.76, .03, .03, (40, 40, 50))
        [k.li(q((a, -.1))[0], q((a, .06))[0], (90, 100, 190), .05 * g + .5) for a in (-.05, .12)]; return
    o(0, 0, .62, .2, W, -8); o(.56, -.12, .18, .15, W); k.fl(q((.7, -.14), (.88, -.06), (.7, -.04)), (70, 130, 214)); k.fl(q((-.5, -.06), (-1.12, -.02), (-1.1, .26), (-.45, .12)), LI)
    if haltung == "auf": k.fl(q((.3, -.06), (.16, -.8), (-.36, -1.3), (-.5, -.9), (-.34, -.1)), SW); k.fl(q((.36, -.04), (.44, -.7), (.16, -1.36), (-.12, -.9), (-.16, -.06)), W)
    if haltung == "ab": k.fl(q((.3, 0), (.1, .72), (-.4, 1.02), (-.44, .5), (-.3, 0)), W); k.fl(q((.2, .02), (.02, .5), (-.3, .72), (-.3, .1)), LI)
    if haltung == "gleitet": k.fl(q((.34, -.08), (.0, -.5), (-.9, -.86), (-.5, -.3), (-.2, -.04)), SW); k.fl(q((.36, 0), (.2, .34), (-.5, .74), (-.46, .28), (-.2, .04)), W)

TAUBEN = [(330, 506, 17, "sitzt", 1), (356, 505, 16, "putzt", -1), (462, 500, 17, "sitzt", -1), (398, 420, 18, "auf", 1), (470, 392, 16, "gleitet", 1), (548, 430, 14, "ab", -1)]
def tauben(k): [taube(k, *t) for t in TAUBEN]

# ---------- kleine Dinge, im Bild gemalt ----------
def motiv(k, name, x, fuss, b, sp=0):
    """Vorhandenes Motiv als Skizze an seine Stelle setzen."""
    from details import motiv as holen
    t, _, mx, my = holen(name, b * 4, sp); g = k.f / 4; h, w = t.shape[:2]; M = np.float32([[g, 0, (x - k.x) * k.f - mx * g], [0, g, (fuss - k.y) * k.f - my * g]]); a = cv2.warpAffine(np.dstack([t[..., :3] * (t[..., 3:] / 255), t[..., 3:] / 255]).astype(np.float32), M, (1024, 1024), flags=cv2.INTER_AREA); k.i = np.clip(k.i * (1 - a[..., 3:]) + a[..., :3], 0, 255).astype(np.uint8); k.m[a[..., 3] > .4] = 255

def gras(k, x0, x1, y, hoch, zahl, seed=3, farben=((70, 138, 116), (84, 158, 134), (60, 122, 98), (98, 172, 150))):
    """Halme vor den Füßen: Erst sie setzen ein Ding in die Wiese statt darauf."""
    r = np.random.default_rng(seed)
    for _ in range(zahl): x = r.uniform(x0, x1); w = r.normal() * .35; h = hoch * r.uniform(.5, 1.1); u = y + r.uniform(-1, 5); k.li((x, u), (x + np.sin(w) * h, u - np.cos(w) * h), A(*farben[r.integers(4)]) * r.uniform(.8, 1.12), r.uniform(1.6, 3))

def kueken(k):
    """Drei Küken laufen durchs Gras, jedes für sich, eines pickt."""
    G, D, H_ = (92, 206, 246), (60, 164, 218), (150, 230, 252)
    for x, y, g, s, pickt in ((640, 1776, 13, 1, 0), (672, 1786, 13.5, 1, 1), (706, 1772, 12.5, -1, 0)):
        k.schatten([(x - g * .8, y - 2), (x + g * 1.2, y - 3), (x + g * 2, y + 3), (x + g, y + 6), (x - g * .4, y + 5)], .42, 6)
        for d in (-.22, .22): k.li((x + d * g, y - g * .5), (x + d * g + s * 1, y + 1), (50, 120, 214), 2)
        k.ov(x + 1, y - g * .86, g * .98, g * .72, D, -1, -10 * s); k.ov(x, y - g * .94, g * .9, g * .62, G, -1, -10 * s); k.ov(x - s * g * .2, y - g * .86, g * .46, g * .3, D, -1, 14 * s); k.ov(x - s * g * .3, y - g * 1.1, g * .4, g * .2, H_, -1, 0)
        kx, ky = (x + s * g * .92, y - g * .78) if pickt else (x + s * g * .52, y - g * 1.72); k.ov(kx + .6, ky + .8, g * .52, g * .5, D); k.ov(kx, ky, g * .5, g * .47, G); k.ov(kx - s, ky - g * .16, g * .28, g * .2, H_); b = (.9, .3) if pickt else (.92, .02); k.fl([(kx + s * g * .42, ky - g * .1), (kx + s * g * b[0], ky + g * b[1]), (kx + s * g * .36, ky + g * .2)], (54, 130, 232)); k.ov(kx + s * g * .2, ky - g * .06, 1.3, 1.5, (36, 36, 44))
    gras(k, 624, 726, 1790, 11, 34); gras(k, 630, 662, 1779, 8, 10, 5); gras(k, 690, 722, 1775, 8, 10, 6)

def lamm(k): k.schatten([(66, 912), (120, 918), (200, 914), (210, 922), (150, 932), (76, 928)], .4, 8); motiv(k, "lamm", 122, 922, 124); gras(k, 60, 196, 928, 17, 60); gras(k, 70, 120, 922, 10, 16, 8)
def narzissentopf(k): k.schatten([(660, 400), (700, 396), (726, 402), (706, 412), (668, 412)], .42, 6); motiv(k, "narzissentopf", 678, 408, 62); gras(k, 654, 704, 412, 11, 22)
def kasten(k):
    """Leerer Kohlkasten: Erde und Rand waren verwischt. Ohne Skizze, nur noch einmal übermalen; die grünen und hellen Reste vorher mit Erde decken."""
    for x, y, a, b in ((648, 1506, 14, 18), (612, 1480, 8, 10), (706, 1498, 34, 30), (880, 1452, 14, 12), (968, 1504, 11, 11), (948, 1648, 10, 8), (806, 1636, 20, 18), (622, 1616, 22, 20)): k.ov(x, y, a, b, (54, 72, 98) if x not in (880, 968, 948) else (108, 148, 182))
    r = np.random.default_rng(4)
    for _ in range(420): x, y = r.uniform(604, 950), r.uniform(1470, 1650); k.ov(x, y, r.uniform(2, 7), r.uniform(1.4, 4), A(54, 72, 98) * r.uniform(.66, 1.34), -1, r.uniform(-20, 20))
    k.m[:] = 0; cv2.fillPoly(k.m, [k.p([(580, 1446), (994, 1434), (1002, 1684), (588, 1684)])], 255)
def besen(k): k.schatten([(52, 366), (120, 360), (150, 372), (112, 382), (60, 380)], .45, 6); motiv(k, "besen", 100, 374, 112); cv2.fillPoly(k.m, [k.p([(160, 252), (176, 246), (216, 318), (214, 352), (130, 382), (110, 330)])], 255)      # Schatten des Stiels an der Wand
def hocker(k): k.schatten([(268, 1584), (320, 1580), (372, 1592), (350, 1604), (286, 1602)], .45, 6); motiv(k, "hocker", 304, 1600, 76)
def rotkehlchen(k): k.schatten([(250, 1338), (276, 1334), (292, 1340), (270, 1345)], .4, 4); motiv(k, "rotkehlchen", 262, 1341, 50)
def zinkkanne(k): k.schatten([(100, 1794), (150, 1790), (192, 1796), (204, 1804), (160, 1812), (108, 1808)], .5, 6); motiv(k, "zinkkanne", 128, 1806, 84); r = np.random.default_rng(4); [k.ov(r.uniform(96, 160), 1806 + r.uniform(0, 5), r.uniform(2, 5), r.uniform(1.4, 3), A(58, 82, 118) * r.uniform(.8, 1.3)) for _ in range(26)]

AUF = {"kasten": ("gemuese", 540, 1372, 484), "girlande": ("korn", 330, 0, 384), "garbe1": ("korn", 190, 150, 270), "garbe2": ("korn", 640, 150, 280),
       "gewaechshaus": ("kraeuter", 554, 1330, 470), "krug": ("kraeuter", 744, 330, 280), "felsquelle": ("stein", 108, 40, 400), "quellwasser": ("stein", 100, 100, 400), "licht": ("kapelle", 90, 590, 560), "licht_turm": ("kapelle", 90, 350, 220), "kletterrose": ("kapelle", 350, 640, 330), "tauben": ("kapelle", 290, 300, 290), "kueken": ("obst", 580, 1690, 166), "lamm": ("obst", 20, 780, 200), "narzissentopf": ("obst", 600, 290, 166), "besen": ("hof", 10, 200, 240), "hocker": ("hof", 200, 1420, 240), "rotkehlchen": ("hof", 170, 1230, 190), "zinkkanne": ("gemuese", 40, 1690, 166)}

def skizze(name, i=None):
    if name in FELD: p, h, art, (x, y, s) = FELD[name]; k = Skizze(leer_von("korn") if i is None else i, x, y, s); feld(k, p, h, art); return k
    n, x, y, s = AUF[name]; k = Skizze(i, x, y, s); globals()["licht" if name == "licht_turm" else name](k); return k

def grund_fuer(name):
    """Bild, in das die Skizze kommt: der Bereich mit allen Pflichtstationen; bei Dingen, die den Grund selbst ändern, der leere."""
    if name in FELD or name in ("girlande", "garbe1", "garbe2"): return korn_leer()
    if name == "quellwasser": f, a = felsen(); g = leer_von("stein").astype(np.float32); return (g * (1 - a[..., None]) + f * a[..., None]).astype(np.uint8)
    if name == "kletterrose":                                                                        # kommt auf die schon erleuchtete Kapelle
        g = leer_von("kapelle").astype(np.float32)
        for q in ("licht", "licht_turm"): f, a = holen(q); g = g * (1 - a[..., None]) + f * a[..., None]
        return g.astype(np.uint8)
    n = AUF[name][0]
    if name in ("felsquelle", "licht", "licht_turm", "kasten"): return leer_von(n)
    return Z.bauen(n, lambda e: e["art"] == "pflicht")

# ---------- gemalte Ausschnitte zurückholen ----------
klein = lambda b, s: cv2.resize(b, (s, s), interpolation=cv2.INTER_AREA)
RAND = {"kueken": 15, "lamm": 17, "narzissentopf": 15, "zinkkanne": 17, "besen": 13, "hocker": 15, "rotkehlchen": 9,  "tauben": 13, "krug": 15, "kasten": 9, "gewaechshaus": 33, "kletterrose": 17, "licht": 21, "licht_turm": 15}
def holen(name, basis=None, weg=()):
    """Gemalten Ausschnitt holen: Farbe ringsum wie im Garten, dazu die Zone aus Ding, Schatten und schmalem Rand. weg = Flächen im Ausschnitt (Gartenpunkte), die nicht mitkommen."""
    x, y, s = (FELD[name][3] if name in FELD else AUF[name][1:]); g = grund_fuer(name) if basis is None else basis; k = skizze(name, g.copy()); q = cv2.resize(cv2.imread(f"{ALT}{name}.webp"), (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32); o = Skizze(g, x, y, s).i.astype(np.float32)
    if name == "kasten": q = cv2.warpPerspective(q, cv2.getPerspectiveTransform(np.float32(k.p([(597, 1665), (967, 1655), (970, 1432), (593, 1450)])), np.float32(k.p([(605, 1678), (988, 1679), (984, 1440), (592, 1450)]))), (1024, 1024), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)      # Pfosten genau über die des vollen Kastens
    r = RAND.get(name, 25)
    z = cv2.dilate(k.m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    fern = (cv2.dilate(z, np.ones((25, 25), np.uint8)) == 0).astype(np.float32); w = 90; q = np.clip(q + cv2.GaussianBlur((o - q) * fern[..., None], (0, 0), w) / (cv2.GaussianBlur(fern, (0, 0), w)[..., None] + 1e-2), 0, 255)
    for p in weg: cv2.fillPoly(z, [k.p(p)], 0)
    if name == "gewaechshaus":                                                                       # neben dem graugrünen Kies zu blass: mehr Tiefe und Farbe, nur am Haus selbst
        l = lab(np.clip(q, 0, 255).astype(np.uint8)); l[..., 0] = 52 + (l[..., 0] - 58) * 1.3; l[..., 1:] *= 1.35; m = cv2.GaussianBlur(k.m.astype(np.float32) / 255, (0, 0), 6)[..., None]; q = np.clip(q * (1 - m) + bgr(l.astype(np.float32)).astype(np.float32) * m, 0, 255)
    n = np.arange(1024, dtype=np.float32); gx = np.clip((n - 20) / 70, 0, 1) if x > 0 else np.ones(1024, np.float32); gy = np.clip((n - 20) / 70, 0, 1) if y > 0 else np.ones(1024, np.float32)      # Rand des Ausschnitts ausblenden, außer am Bildrand
    gx = gx * (np.clip((1003 - n) / 70, 0, 1) if x + s < Z.B else 1); gy = gy * (np.clip((1003 - n) / 70, 0, 1) if y + s < Z.H else 1); z = z * (gy[:, None] * gx[None])
    a = np.zeros((Z.H, Z.B), np.float32); f = np.zeros((Z.H, Z.B, 3), np.float32); h, b = min(s, Z.H - y), min(s, Z.B - x); a[y:y + h, x:x + b] = klein(cv2.GaussianBlur(z.astype(np.float32) / 255, (0, 0), 5 if r < 20 else 8), s)[:h, :b]; f[y:y + h, x:x + b] = klein(q, s)[:h, :b]; return f, a

def dazu(n, name, f, a, vor=None, **mehr):
    """Ebene ablegen und im Plan des Bereichs ersetzen oder anhängen (vor = Ebenen, vor denen sie liegen soll)."""
    d = f"garten/bau/teile/{n}/"; p = json.load(open(d + "plan.json", encoding="utf-8")); ys, xs = np.where(a > .02); y0, y1, x0, x1 = map(int, (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1)); e = dict(name=name, x=x0, y=y0, b=x1 - x0, h=y1 - y0, **mehr)
    cv2.imwrite(d + name + ".webp", np.dstack([np.clip(f, 0, 255), np.clip(a, 0, 1) * 255])[y0:y1, x0:x1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); namen = [q["name"] for q in p["ebenen"]]
    if name in namen: p["ebenen"][namen.index(name)] = e
    else: p["ebenen"].insert(min([j for j, q in enumerate(namen) if vor and q in vor] or [len(namen)]), e)
    json.dump(p, open(d + "plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)

def in_grund(n, f, a):
    """Stück fest in den leeren Grund eines Bereichs übernehmen."""
    p = f"garten/bau/teile/{n}/grund.webp"; g = cv2.imread(p).astype(np.float32); cv2.imwrite(p, (g * (1 - a[..., None]) + f * a[..., None]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])

def felsen():
    """Findlinge mit Quellspalte und Becken: ein gemalter Ausschnitt (40, 20, 480), übernommen bis zum Rand der Steine."""
    x, y, s = 40, 20, 480; g = leer_von("stein").astype(np.float32); q = klein(cv2.imread(f"{ALT}felsen2.webp"), s).astype(np.float32); o = g[y:y + s, x:x + s]; m = np.zeros((Z.H, Z.B), np.float32)
    cv2.fillPoly(m, [np.int32([(62, 118), (96, 66), (150, 58), (196, 76), (236, 72), (300, 66), (352, 82), (392, 66), (432, 84), (448, 130), (470, 170), (476, 262), (468, 330), (476, 372), (482, 420), (470, 452), (400, 478), (280, 482), (190, 470), (140, 440), (128, 396), (150, 366), (118, 320), (66, 262)])], 1)
    f = g.copy(); fern = cv2.GaussianBlur((cv2.dilate(m, np.ones((9, 9), np.uint8)) == 0).astype(np.float32)[y:y + s, x:x + s], (0, 0), 1); w = 50; f[y:y + s, x:x + s] = np.clip(q + cv2.GaussianBlur((o - q) * fern[..., None], (0, 0), w) / (cv2.GaussianBlur(fern, (0, 0), w)[..., None] + 1e-2), 0, 255); return f, cv2.GaussianBlur(m, (0, 0), 4)

def weizenrest(g):
    """Rechts am Zaun blieb im leeren Zustand Weizen stehen: Wiese vom linken Rand darüber."""
    m = np.zeros((Z.H, Z.B), np.float32); cv2.fillPoly(m, [np.int32([(762, 262), (884, 258), (892, 330), (880, 392), (800, 398), (756, 388), (752, 320)])], 1); return np.roll(g, 640, 1).astype(np.float32), cv2.GaussianBlur(m, (0, 0), 6)

def korn_leer(): g = leer_von("korn").astype(np.float32); f, a = weizenrest(g); return (g * (1 - a[..., None]) + f * a[..., None]).astype(np.uint8)
def zusammen(*namen, **mehr):
    """Mehrere gemalte Ausschnitte zu einer Ebene."""
    q = [holen(n, **mehr) for n in namen]; w = np.maximum.reduce([a for _, a in q]); return sum(f * a[..., None] for f, a in q) / np.maximum(sum(a for _, a in q), 1e-3)[..., None], w

def zuerst(n, name):
    """Ebene ganz nach hinten legen: Garben stehen hinter dem Weizen."""
    d = f"garten/bau/teile/{n}/plan.json"; p = json.load(open(d, encoding="utf-8")); p["ebenen"].sort(key=lambda e: e["name"] != name); json.dump(p, open(d, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)

def kornfleck():
    """Orangefarbener Klecks links über dem leeren Weizenfeld (Rest der Malerei): mit dem Gras daneben decken (23.12.2026)."""
    from gruppe3_zustand import flick
    g = cv2.imread("garten/bau/teile/korn/grund.webp").astype(np.float32); f = flick(flick(g, 48, 394, 54, 34, 128, -4), 84, 372, 20, 12, 150, 2); in_grund("korn", f, (np.abs(f - g).max(2) > .5).astype(np.float32))

def korn():
    in_grund("korn", *weizenrest(leer_von("korn"))); kornfleck()
    for k, q in {"drei": ("weizen1", "weizen2"), "zwei": ("mohn1", "mohn2"), "eins": ("korn1", "korn2"), "tor": ("girlande", "garbe1", "garbe2")}.items(): dazu("korn", k, *zusammen(*q), art="pflicht")
    zuerst("korn", "tor")

def kraeuter(): in_grund("kraeuter", *holen("krug")); dazu("kraeuter", "gewaechshaus", *holen("gewaechshaus"), art="alles")
def stein(): in_grund("stein", *felsen()); dazu("stein", "wasser", *holen("quellwasser"), art="pflicht")
def kapelle(): dazu("kapelle", "licht", *zusammen("licht", "licht_turm"), art="pflicht"); dazu("kapelle", "rosen", *holen("kletterrose"), art="alles"); dazu("kapelle", "tauben", *holen("tauben"), art="alles")
# Kleine Dinge, die im Bild gemalt wurden (ersetzen die gleichnamigen Ebenen aus details.py)
KLEIN = {"obst": {3: "lamm", 4: "narzissentopf", 6: "kueken"}, "gemuese": {7: "zinkkanne"}, "hof": {4: "besen", 7: "hocker", 8: "rotkehlchen"}}
def dinge(n):
    if n == "gemuese": in_grund(n, *holen("kasten"))
    [dazu(n, f"klein{j}", *holen(q), art="freiwillig", ab=j) for j, q in KLEIN[n].items()]

if __name__ == "__main__" and sys.argv[1] == "vorlagen":
    for name in sys.argv[2:]: cv2.imwrite(f"garten/bau/vorgabe/b-{name}.webp", skizze(name, grund_fuer(name)).i, [cv2.IMWRITE_WEBP_QUALITY, 95])

if __name__ == "__main__" and sys.argv[1] == "probe":
    from gruppe3_gross import pflicht
    g = {n: pflicht(n) for n in ("kraeuter", "obst", "gemuese")} | {"stein": leer_von("stein"), "kapelle": leer_von("kapelle")}; os.makedirs("garten/bau/blatt/besser", exist_ok=True)
    for name in sys.argv[2:]: k = skizze(name, None if name in FELD else g[AUF[name][0]].copy()); cv2.imwrite(f"C:/Users/Daniel/AppData/Local/Temp/claude/s/154509479757/scratchpad/probe-{name}.png", k.i)

if __name__ == "__main__" and sys.argv[1] == "ebenen":
    for n in sys.argv[2:] or ("korn", "kraeuter", "stein", "kapelle", "obst", "gemuese", "hof"): dinge(n) if n in KLEIN else globals()[n]()
