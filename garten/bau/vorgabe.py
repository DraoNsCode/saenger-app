# Höhenmodell eines Gartenbereichs als Vorgabe für die KI (17.12.2026, Vorschlag von Claude).
#   python garten/bau/vorgabe.py <bereich>   ->  garten/bau/vorgabe/<bereich>-voll-tiefe.png, -leer-tiefe.png, -kanten.png, -zonen.json
# Der Code legt nur fest, was über alle Bereiche gleich sein muss: Blickwinkel, Maßstab, Wegbreite, Mauer, Platz der Beete.
# Gesehen wird ohne Flucht (parallel), deshalb ist alles unten so groß wie oben. Farbe, Boden, Pflanzen, Licht malt die KI.
import json, math, sys
import cv2
import numpy as np
B, H = 1024, 1856
NEIG = math.radians(52)                 # Blick schräg von oben
S, C = math.sin(NEIG), math.cos(NEIG)
TIEFE = int(H / S) + 400                # Länge des Bodens, oben etwas mehr, damit nichts fehlt
WEG = 150                               # Wegbreite in Bildpunkten, in allen Bereichen gleich (57 Punkte auf dem Handy)

def rausch(form, korn, seed):
    r = np.random.default_rng(seed)
    k = r.normal(size=(form[0] // korn + 3, form[1] // korn + 3)).astype(np.float32)
    g = cv2.resize(k, (form[1] + korn * 2, form[0] + korn * 2), interpolation=cv2.INTER_CUBIC)[:form[0], :form[1]]
    return g

def boden_y(bild_y):                    # Bildzeile -> Zeile auf dem Boden (Höhe 0)
    return (bild_y / S) + 400

def kurve(pkt, n=60):                   # weiche Kurve durch die Punkte (Catmull-Rom), Punkte in Bildkoordinaten
    p = [pkt[0]] + pkt + [pkt[-1]]
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append([0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t
                               + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3) for i in (0, 1)])
    return np.array(out + [pkt[-1]])

class Gelaende:
    def __init__(s, seed):
        s.f = (TIEFE, B); s.seed = seed
        s.h = rausch(s.f, 90, seed) * 2.2 + rausch(s.f, 24, seed + 1) * 1.6
        s.weg = np.zeros(s.f, np.float32)
        s.yy, s.xx = np.mgrid[0:TIEFE, 0:B].astype(np.float32)
    def pfad(s, pkt, breite=WEG):
        k = kurve(pkt); m = np.full(s.f, 255, np.uint8)
        for (x0, y0), (x1, y1) in zip(k, k[1:]):
            cv2.line(m, (int(x0), int(boden_y(y0))), (int(x1), int(boden_y(y1))), 0, 3)
        d = cv2.distanceTransform(m, cv2.DIST_L2, 5) + rausch(s.f, 46, s.seed + 7) * 7
        s.weg = np.maximum(s.weg, np.clip((breite / 2 - d) / 6 + .5, 0, 1))
    def platz(s, x, y, rx):
        d = np.hypot(s.xx - x, s.yy - boden_y(y)) + rausch(s.f, 46, s.seed + 8) * 8
        s.weg = np.maximum(s.weg, np.clip((rx - d) / 6 + .5, 0, 1))
    def weg_senken(s, tief=13):
        s.h = s.h * (1 - s.weg) - tief * s.weg + rausch(s.f, 60, 3) * s.weg
    def kugel(s, x, gy, r, hoehe, flach=1.0):       # Buschkuppe, gy auf dem Boden
        d2 = ((s.xx - x) ** 2 + ((s.yy - gy) / flach) ** 2) / r ** 2
        s.h = np.maximum(s.h, np.where(d2 < 1, hoehe * np.sqrt(np.clip(1 - d2, 0, 1)), -99))
    def busch(s, x, y, r, hoehe, seed):              # unregelmäßig: eine große Kuppe, viele kleine daran
        z = np.random.default_rng(seed); gy = boden_y(y)
        s.kugel(x, gy, r * .8, hoehe * .86)
        for _ in range(16):
            w = z.uniform(0, 2 * math.pi); a = r * z.uniform(.25, .85); k = r * z.uniform(.18, .4)
            s.kugel(x + a * math.cos(w), gy + a * math.sin(w) * .8, k, hoehe * z.uniform(.45, 1.08) * (1 - a / r * .35))
    def rand(s, umriss, seed, hoch=24):              # Einfassung aus ungleichen Feldsteinen, mit Lücken
        z = np.random.default_rng(seed)
        p = np.array([[x, boden_y(y)] for x, y in kurve(umriss + [umriss[0]], 24)])
        weg = 0.0
        for a, b in zip(p, p[1:]):
            weg -= np.hypot(*(b - a))
            if weg <= 0:
                r = z.uniform(13, 24); weg = r * 1.75
                if z.random() > .1: s.kugel(a[0] + z.normal() * 3, a[1] + z.normal() * 3, r, hoch * z.uniform(.7, 1.2), z.uniform(.75, 1.1))
    def erde(s, umriss, tief=-4):
        p = np.array([[x, boden_y(y)] for x, y in kurve(umriss + [umriss[0]], 24)], np.int32)
        m = np.zeros(s.f, np.uint8); cv2.fillPoly(m, [p], 1)
        s.h = np.where(m > 0, tief + rausch(s.f, 14, s.seed + 5) * 2.5, s.h)
    def mauer(s, y, dick=58, hoch=62, luecke=(430, 594), seed=9):
        z = np.random.default_rng(seed); gy = boden_y(y); x = -20
        while x < B:
            b = z.uniform(46, 92)
            if x + b < luecke[0] or x > luecke[1]:
                m = (np.abs(s.xx - x - b / 2) < b / 2 - 2) & (np.abs(s.yy - gy - z.normal() * 3) < dick / 2)
                s.h = np.where(m, hoch + z.uniform(-7, 8), s.h)
            x += b
    def tuffs(s, n, seed, weg_nah=True):             # Grasbüschel, Farne und Steinchen, dichter am Wegrand
        z = np.random.default_rng(seed)
        rand = cv2.dilate((s.weg > .5).astype(np.uint8), np.ones((61, 61))) > 0
        for _ in range(n):
            for _ in range(40):
                x, y = z.uniform(0, B), z.uniform(0, TIEFE)
                yi, xi = int(y), int(x)
                if s.weg[yi, xi] < .1 and s.h[yi, xi] < 12 and (rand[yi, xi] or z.random() < .25): break
            r = z.uniform(9, 30)
            s.kugel(x, y, r, r * z.uniform(.6, 1.5))
    def bild(s):                                     # schräg gesehen: hinten zuerst, vorn überdeckt
        tiefe = np.zeros((H, B), np.float32)
        hm = np.clip(s.h, -20, 420)
        for gy in range(0, TIEFE):
            z = hm[gy]; fuss = (gy - 400) * S
            oben = fuss - z * C
            y0 = np.clip(np.floor(oben), 0, H).astype(int); y1 = int(min(H, max(0, fuss + 22)))
            if y1 <= 0 or y0.min() >= H: continue
            a = min(y0.min(), y1)
            zeilen = np.arange(a, y1)[:, None]
            hoehe = (fuss - zeilen) / C
            m = zeilen >= y0[None, :]
            wert = gy * C + np.minimum(hoehe, z[None, :]) * S
            t = tiefe[a:y1]; t[m] = np.broadcast_to(wert, t.shape)[m]
        lo, hi = np.percentile(tiefe, [.2, 99.8])
        return np.clip((tiefe - lo) / (hi - lo), 0, 1)

def rosen(leer=False):
    g = Gelaende(11)
    weg = [(512, 1900), (512, 1790), (420, 1650), (280, 1500), (262, 1350), (400, 1200), (560, 1060)]
    g.pfad(weg); g.pfad([(560, 760), (400, 640), (318, 500), (400, 350), (505, 240), (512, 100), (512, -40)])
    g.platz(548, 905, 268); g.weg_senken()
    beete = {"eins": [(585, 1655), (520, 1530), (560, 1400), (720, 1330), (900, 1350), (1060, 1330), (1070, 1690), (900, 1740), (720, 1735)],
             "zwei": [(-40, 1010), (90, 960), (205, 1010), (236, 1120), (160, 1235), (40, 1290), (-40, 1270)],
             "drei": [(560, 560), (545, 440), (660, 375), (820, 395), (1060, 350), (1060, 640), (930, 690), (760, 650), (640, 640)]}
    for i, (n, u) in enumerate(beete.items()): g.erde(u); g.rand(u, 30 + i)
    if not leer:
        for x, y, r, h, sd in [(690, 1590, 120, 150, 1), (850, 1520, 150, 215, 2), (640, 1480, 80, 95, 3), (985, 1620, 110, 130, 4), (800, 1665, 70, 80, 5), (980, 1430, 90, 120, 6)]: g.busch(x, y, r, h, sd)
        for x, y, r, h, sd in [(60, 1120, 130, 200, 7), (170, 1100, 70, 110, 8), (60, 1225, 70, 90, 9)]: g.busch(x, y, r, h, sd)
        for x, y, r, h, sd in [(700, 560, 100, 290, 10), (905, 480, 78, 215, 11), (955, 600, 60, 130, 12), (620, 590, 45, 60, 13), (800, 620, 50, 70, 14)]: g.busch(x, y, r, h, sd)
    gy = boden_y(905); d = np.hypot(g.xx - 548, g.yy - gy)                              # Brunnen
    g.h = np.where(d < 122, np.where(d > 94, 46 + rausch(g.f, 30, 5) * 2, 22), g.h); g.h = np.where(d < 17, 92, g.h)
    g.h = np.where((d < 46) & (d > 17), np.maximum(g.h, 0) + 0, g.h)
    g.mauer(150); g.tuffs(230, 21)
    return g, beete

def teich(leer=False):
    g = Gelaende(12)
    ufer = [(-60, 260), (150, 300), (300, 262), (470, 300), (640, 285), (820, 330), (1090, 290), (1090, 1640), (900, 1600), (760, 1690), (560, 1660), (380, 1720), (170, 1640), (-60, 1690)]
    p = np.array([[x, boden_y(y)] for x, y in kurve(ufer + [ufer[0]], 24)], np.int32)
    m = np.zeros(g.f, np.uint8); cv2.fillPoly(m, [p], 1)
    wasser = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 4)
    g.h = g.h * (1 - wasser) - 30 * wasser; g.weg = wasser * .0
    g.pfad([(512, 1900), (512, 1790), (470, 1700)]); g.pfad([(520, 300), (512, 200), (512, -40)])
    w2 = g.weg; g.h = g.h * (1 - w2) - 8 * w2
    z = np.random.default_rng(5)
    for x, y in [(440, 1625), (330, 1535), (252, 1430), (262, 1315), (352, 1215), (470, 1130), (590, 1050), (690, 955), (722, 845), (668, 740), (575, 650)]:
        gy = boden_y(y); r = z.uniform(58, 72); w = np.arctan2(g.yy - gy, g.xx - x)
        d = np.hypot(g.xx - x - z.normal() * 8, (g.yy - gy) / .8) * (1 + .07 * np.sin(3 * w + z.uniform(0, 6)) + .05 * np.sin(5 * w + z.uniform(0, 6)))
        g.h = np.where(d < r, 2 + rausch(g.f, 30, 4) * 2, g.h)
    beete = {"eins": [(520, 1330), (700, 1200), (1040, 1180), (1060, 1560), (760, 1590), (560, 1500)],
             "zwei": [(-40, 860), (120, 780), (330, 820), (400, 960), (260, 1090), (-40, 1120)],
             "drei": [(780, 560), (900, 430), (1060, 440), (1060, 800), (880, 790)]}
    for x, y, r, h, sd in [(40, 330, 60, 150, 1), (180, 340, 40, 90, 2), (980, 330, 70, 190, 3), (1010, 1030, 60, 120, 4), (20, 1290, 70, 140, 5), (40, 1600, 80, 120, 6), (960, 1650, 80, 110, 7), (20, 620, 60, 130, 8)]: g.busch(x, y, r, h, sd)
    ufk = kurve(ufer + [ufer[0]], 24); weg = 0
    for a, b in zip(ufk, ufk[1:]):
        weg -= np.hypot(*(b - a))
        if weg <= 0:
            r = z.uniform(16, 44); weg = r * z.uniform(1.6, 4)
            if abs(a[0] - 505) > 110: g.kugel(a[0], boden_y(a[1]), r, r * z.uniform(.6, 1))
    g.weg = np.maximum(g.weg, wasser); g.mauer(150, seed=14); g.tuffs(110, 22)
    gy0, gy1 = boden_y(285), boden_y(600)                                                # Brücke, ein Bogen
    t = np.clip((g.yy - gy0) / (gy1 - gy0), 0, 1); mitte = 512 + 45 * t
    steg = (g.yy > gy0) & (g.yy < gy1) & (np.abs(g.xx - mitte) < 78)
    bogen = 10 + 62 * np.sin(np.pi * t)
    g.h = np.where(steg, bogen + 3 * np.sign(np.sin(g.yy / 4.6)), g.h)
    g.h = np.where(steg & (np.abs(g.xx - mitte) > 66), bogen + 44, g.h)
    return g, beete

BEREICHE = {"rosen": rosen, "teich": teich}
if __name__ == "__main__":
    name = sys.argv[1]; ziel = f"garten/bau/vorgabe/{name}"
    for zustand in ("voll", "leer"):
        g, beete = BEREICHE[name](zustand == "leer")
        t = g.bild(); cv2.imwrite(f"{ziel}-{zustand}-tiefe.png", (t * 255).astype(np.uint8))
    w = np.zeros((H, B), np.float32)                                                     # Weg von oben ins Bild
    for y in range(H):
        w[y] = g.weg[min(TIEFE - 1, int(boden_y(y)))]
    k = cv2.GaussianBlur(cv2.morphologyEx((w > .5).astype(np.uint8) * 255, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)), (0, 0), 1.2)
    cv2.imwrite(f"{ziel}-kanten.png", k)
    json.dump({"breite": B, "hoehe": H, "beete": beete}, open(f"{ziel}-zonen.json", "w"), indent=1)
