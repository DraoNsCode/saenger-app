# Zustände der Sonnenblumen-Terrassen aus dem fertigen Bild (22.12.2026, Vorschlag von Claude)
#   python garten/bau/terrassen_zustand.py vorlagen  -> vorgabe/terrassen-z-*.webp: leere Beete, kahle Pergola, Vogelscheuche, Raben, Windräder
#   python garten/bau/terrassen_zustand.py ebenen    -> teile/terrassen/ aus den Übermalungen in blatt/terrassen/
import sys
from werkzeug import *
from terrassen_grund import balken, KRAUT
import zustand as Z
NAME = "terrassen"
ZONEN = {"eins": [(0, 1322), (130, 1318), (300, 1304), (440, 1330), (528, 1376), (546, 1450), (538, 1536), (500, 1660), (482, 1712), (330, 1720), (268, 1752), (212, 1748), (206, 1712), (0, 1690)],
         "zwei": [(456, 838), (540, 760), (900, 752), (950, 690), (1024, 690), (1024, 1086), (900, 1078), (760, 1060), (620, 1050), (520, 1038), (464, 1030), (452, 960)],
         "drei": [(0, 176), (100, 130), (232, 134), (320, 196), (384, 330), (378, 510), (336, 600), (0, 600)],
         "pergola": [(300, 0), (752, 0), (752, 380), (640, 392), (372, 402), (326, 330)]}
AUS = {"eins": (0, 1240, 580), "zwei": (440, 600, 584), "drei": (0, 80, 576), "pergola": (290, 0, 480)}
SCHEUCHE = (858, 538)                                                                                    # Mitte, Fuß
KLEIN = {"klein1": ("rabe", 868, 1690, 112, 0), "klein2": ("windrad", 662, 1318, 96, 0), "klein3": ("rabe", 172, 966, 104, 1), "klein4": ("windrad", 846, 816, 94, 1), "klein5": ("rabe", 712, 340, 100, 0), "klein6": ("windrad", 622, 522, 92, 0)}

def bild():
    i = cv2.imread("garten/bau/blatt/terrassen/voll-roh.webp")
    for x, y, a, b in ((190, 781, 56, 38), (249, 1273, 58, 34), (170, 1226, 34, 24)):                      # Steine nicht grün
        l = lab(i); m = cv2.GaussianBlur(rund(x, y, a, b, 3).astype(np.float32), (0, 0), 3); g = ((l[..., 1] < 8) * m)[..., None]; z = l.copy(); z[..., 1], z[..., 2] = 3, 9; z[..., 0] = np.minimum(l[..., 0] * 1.05 + 4, 30 + l[..., 0] * .5); i = (i * (1 - g) + bgr(z) * g).astype(np.uint8)
    return i

SAUBER = (792, 826, 622, 752)                                                                             # glatte Erde ohne Pflanzen
ACKER = ((40, 58, 86), (50, 72, 104), (34, 48, 72), (58, 82, 116))
def acker(i, m, seed):
    """Leeres Beet: dunkle, geharkte Pflanzerde mit wenigen Keimlingen."""
    r = np.random.default_rng(seed); i = weich(i, m, np.full_like(i, (44, 63, 94)), 5); ys, xs = np.where(cv2.erode(m, np.ones((9, 9), np.uint8)) > 0)
    for n in r.integers(0, len(ys), len(ys) // 260): blatt(i, xs[n], ys[n], r.uniform(7, 20), r.uniform(3, 8), r.normal() * 14, np.array(ACKER[r.integers(4)], float))
    for n in r.integers(0, len(ys), len(ys) // 2600):
        x, y = xs[n], ys[n]
        for s in (-1, 1): blatt(i, x + s * 6, y - 5, 8, 4, s * -28, (92, 168, 132))
    return i

def mauer_kopie(i, v, x0, x1, kante, hoch, quelle):
    """Gemaltes Mauerstück aus dem Bild an eine neue Oberkante legen. quelle: x links, x rechts (vertauscht = gespiegelt), Oberkante, Unterkante."""
    a, b, o, u = quelle; yy, xx = np.mgrid[:H, :B].astype(np.float32); t = (xx - x0) / (x1 - x0); k = np.interp(xx[0], np.arange(x0, x1 + 1), [kante(x) for x in range(x0, x1 + 1)]).astype(np.float32); s = (yy - k) / hoch
    n = cv2.remap(v, a + t * (b - a), np.clip(o + s * (u - o), 0, H - 1).astype(np.float32), cv2.INTER_CUBIC); m = ((xx >= x0) & (xx < x1) & (s > -.02) & (s < 1)).astype(np.uint8); i = schatten(i, np.roll(m, (18, 8), (0, 1)), .66, 7); return weich(i, m, n, .8)

def leer_malen():
    i = bild(); v = i.copy(); yy, xx = np.mgrid[:H, :B]; erde = Z.median(v, 795, 826, 625, 750); z = {k: vieleck((H, B), p) for k, p in ZONEN.items()}
    # eins: Erde dahinter, Mauer mit runder Ecke, dunkles Beet
    i = flaeche(i, z["eins"], SAUBER, 4); xs = np.linspace(-20, 520, 60); kante = lambda x: np.interp(x, [-20, 120, 260, 380, 460, 505], [1556, 1556, 1540, 1516, 1484, 1446])
    m = vieleck((H, B), np.concatenate([np.stack([xs[xs < 500], [kante(x) for x in xs[xs < 500]]], 1), [(494, 1420), (440, 1396), (300, 1392), (150, 1404), (-20, 1420)]])); i = acker(i, m, 1)
    i = mauer_kopie(i, v, 0, 252, kante, 138, (296, 0, 592, 714)); i = mauer_kopie(i, v, 250, 498, kante, 140, (0, 296, 592, 714))
    i = stein(i, 78, 1706, 52, 34, (120, 130, 140), 2); i = stein(i, 330, 1722, 62, 42, (122, 134, 146), 3)
    # zwei: Erde der Stufe, dunkles Beet, Decksteine wie im Bild
    i = flaeche(i, z["zwei"], SAUBER, 4); i = weich(i, vieleck((H, B), [(462, 990), (1024, 1030), (1024, 1076), (900, 1072), (760, 1050), (620, 1036), (466, 1004)]), np.full_like(i, erde * .6), 3); m = vieleck((H, B), [(486, 1016), (476, 952), (520, 900), (640, 880), (800, 884), (940, 896), (1040, 904), (1040, 1092), (900, 1080), (760, 1064), (600, 1050), (480, 1036)]); i = acker(i, m, 2); d = vieleck((H, B), [(462, 1034), (520, 1042), (620, 1054), (760, 1066), (900, 1082), (1024, 1090), (1024, 1200), (462, 1200)]); i = weich(i, d, v, 2)
    # drei: hintere Mauer, Erde, dunkles Beet
    i = flaeche(i, z["drei"], SAUBER, 4); i = mauer_kopie(i, v, 0, 336, lambda x: 97, 180, (1022, 756, 94, 270)); i = weich(i, vieleck((H, B), [(0, 0), (334, 0), (334, 128), (0, 128)]), v, 2)
    m = vieleck((H, B), [(-20, 592), (-20, 470), (120, 452), (250, 456), (338, 480), (332, 545), (300, 592)]); i = acker(i, m, 3); i = weich(i, vieleck((H, B), [(0, 590), (300, 590), (342, 520), (400, 520), (400, 760), (0, 760)]), v, 2)
    # Pergola: Mauerenden, Weg und kahle Balken
    o = leer(); o[:104, 300:752] = 1; i = tupfen(i, o, [(66, 104, 82), (74, 128, 108), (58, 84, 62), (84, 146, 128)], 110, (14, 30), 9); i = mauer_kopie(i, v, 300, 434, lambda x: 98, 184, (790, 912, 94, 270)); i = mauer_kopie(i, v, 616, 754, lambda x: 95, 180, (900, 774, 94, 270))
    w = vieleck((H, B), [(446, -5), (606, -5), (610, 150), (606, 300), (440, 300), (440, 150)]); i = flaeche(i, w, (215, 285, 470, 590), 3); i = weich(i, vieleck((H, B), [(300, 268), (440, 276), (420, 402), (300, 402)]) & z["pergola"], np.full_like(i, erde), 6); i = weich(i, vieleck((H, B), [(612, 266), (752, 262), (752, 392), (612, 392)]) & z["pergola"], np.full_like(i, erde), 6)
    u = vieleck((H, B), [(424, 292), (612, 300), (606, 400), (414, 400)]); i = weich(i, u, v, 3); i = weich(i, rund(424, 362, 20, 26, 3), np.full_like(i, (72, 80, 102)), 4); return pergola_kahl(i)

P = dict(l=(404, 384), r=(628, 364), hl=(436, 286), hr=(614, 278), hoch=238)                                # Pfostenfüße wie im Bild
def pergola_kahl(i):
    h = P["hoch"]; k = lambda q, d=0: (q[0], q[1] - h + d)
    for n, dick in (("hl", 18), ("hr", 18), ("l", 25), ("r", 25)):
        x, y = P[n]; s = cv2.line(leer(), (x + 14, y), (x + 60, y + 14), 1, 16); i = schatten(i, s, .7, 5); cv2.line(i, (x + 4, y), (x + 4, y - h), (40, 56, 76), dick, cv2.LINE_AA); cv2.line(i, (x - 2, y), (x - 2, y - h), (70, 98, 128), int(dick * .7), cv2.LINE_AA); cv2.line(i, (x - 5, y), (x - 5, y - h), (98, 132, 162), 4, cv2.LINE_AA)
    balken(i, (P["hl"][0] - 6, P["hl"][1] - h - 14), (P["l"][0] - 6, P["l"][1] - h + 14), 20); balken(i, (P["hr"][0] + 4, P["hr"][1] - h - 14), (P["r"][0] + 6, P["r"][1] - h + 14), 20)
    for t in np.linspace(0, 1, 5): a = np.array(k(P["hl"])) * (1 - t) + np.array(k(P["l"])) * t; b = np.array(k(P["hr"])) * (1 - t) + np.array(k(P["r"])) * t; balken(i, a - [44, 6], b + [44, -6], 17, (78, 110, 142))
    return i

def scheuche(i, m):
    x, y = SCHEUCHE; s = leer(); cv2.line(s, (x + 6, y - 2), (x + 120, y + 26), 1, 16); cv2.ellipse(s, (x + 120, y + 22), (84, 26), 6, 0, 360, 1, -1); i = schatten(i, s, .62, 6); r = np.random.default_rng(5); t = i.copy()
    def poly(p, f): cv2.fillPoly(t, [np.int32(p)], f, cv2.LINE_AA); cv2.fillPoly(m, [np.int32(p)], 1)
    def strich(a, b, f, d): cv2.line(t, a, b, f, d, cv2.LINE_AA); cv2.line(m, a, b, 1, d)
    strich((x, y), (x + 4, y - 250), (58, 84, 112), 15); strich((x - 3, y), (x + 1, y - 250), (92, 126, 156), 5); strich((x - 112, y - 196), (x + 116, y - 212), (70, 100, 130), 12)
    for sx, sy in ((x - 112, y - 194), (x + 116, y - 210)):                                               # Strohhände
        for _ in range(16): a = (0 if sx > x else 180) + r.normal() * 32; strich((sx, sy), (int(sx + np.cos(np.radians(a)) * r.uniform(18, 34)), int(sy + 6 + np.sin(np.radians(a)) * 24)), [(70, 168, 214), (96, 196, 236), (54, 140, 190)][r.integers(3)], 4)
    J, JD, JH = (138, 96, 62), (104, 70, 44), (168, 124, 86)                                               # alte blaue Jacke
    poly([(x - 104, y - 212), (x - 46, y - 226), (x - 40, y - 176), (x - 100, y - 172)], J); poly([(x + 48, y - 232), (x + 106, y - 228), (x + 104, y - 186), (x + 44, y - 180)], JD)
    poly([(x - 48, y - 228), (x + 50, y - 234), (x + 60, y - 96), (x + 34, y - 84), (x + 8, y - 92), (x - 20, y - 80), (x - 56, y - 92)], J); poly([(x + 14, y - 232), (x + 50, y - 234), (x + 60, y - 96), (x + 34, y - 84), (x + 18, y - 92)], JD); poly([(x - 48, y - 228), (x - 26, y - 230), (x - 34, y - 90), (x - 56, y - 92)], JH)
    poly([(x - 34, y - 150), (x - 6, y - 154), (x - 4, y - 122), (x - 32, y - 118)], (52, 96, 190)); poly([(x + 24, y - 200), (x + 44, y - 202), (x + 46, y - 180), (x + 26, y - 178)], (84, 178, 226))
    for _ in range(26): a = int(x + r.uniform(-52, 54)); strich((a, y - 92), (int(a + r.normal() * 8), int(y - r.uniform(58, 78))), [(70, 168, 214), (96, 196, 236), (54, 140, 190)][r.integers(3)], 4)
    cv2.ellipse(t, (x + 3, y - 262), (37, 40), 0, 0, 360, (120, 168, 200), -1, cv2.LINE_AA); cv2.ellipse(m, (x + 3, y - 262), (37, 40), 0, 0, 360, 1, -1); cv2.ellipse(t, (x - 6, y - 268), (26, 28), 0, 0, 360, (146, 196, 226), -1, cv2.LINE_AA)
    poly([(x - 34, y - 236), (x + 38, y - 238), (x + 30, y - 214), (x + 4, y - 208), (x - 28, y - 214)], (46, 52, 186)); poly([(x + 14, y - 216), (x + 36, y - 214), (x + 30, y - 172), (x + 12, y - 176)], (40, 44, 160))
    for dx in (-13, 13): cv2.circle(t, (x + dx, y - 262), 5, (40, 44, 58), -1, cv2.LINE_AA)
    cv2.ellipse(t, (x, y - 252), (14, 8), 0, 20, 160, (48, 62, 110), 3, cv2.LINE_AA)
    cv2.ellipse(t, (x + 2, y - 298), (74, 22), -5, 0, 360, (46, 126, 178), -1, cv2.LINE_AA); cv2.ellipse(m, (x + 2, y - 298), (74, 22), -5, 0, 360, 1, -1); cv2.ellipse(t, (x, y - 303), (70, 20), -5, 0, 360, (84, 184, 228), -1, cv2.LINE_AA)
    poly([(x - 36, y - 302), (x - 28, y - 338), (x + 2, y - 350), (x + 30, y - 342), (x + 40, y - 308), (x + 4, y - 298)], (92, 194, 236)); poly([(x + 8, y - 348), (x + 30, y - 342), (x + 40, y - 308), (x + 16, y - 300)], (62, 158, 206)); poly([(x - 37, y - 306), (x - 34, y - 318), (x + 2, y - 314), (x + 37, y - 322), (x + 40, y - 310), (x + 4, y - 300)], (52, 58, 170))
    return t

def klein(name):
    art, x, fuss, br, sp = KLEIN[name]; q = f"garten/bau/teile/klein-{art}.webp"; t = cv2.imread(q, -1); t[..., 3] = cv2.GaussianBlur(cv2.erode(t[..., 3], np.ones((5, 5), np.uint8)), (0, 0), .8); p = "garten/bau/vorgabe/.klein.png"; cv2.imwrite(p, t); i = bild(); m = legen(i, p, x - br // 2, fuss, br, sp, (34, 48, 70)); return i, m

def ort(name): _, x, f, _, _ = KLEIN[name]; return min(max(0, x - 160), B - 320), min(max(0, f - 220), H - 320), 320

if __name__ == "__main__" and sys.argv[1] == "vorlagen":
    import os
    l = leer_malen(); masken = {}
    for k, (x, y, s) in AUS.items(): Z.ablegen(f"terrassen-z-{k}", l, x, y, s)
    m = leer(); i = scheuche(bild(), m); masken["alles"] = m > 0; Z.ablegen("terrassen-z-alles", i, 544, 150, 480)
    for k in KLEIN: i, m = klein(k); masken[k] = m > .3; Z.ablegen(f"terrassen-z-{k}", i, *ort(k))
    os.remove("garten/bau/vorgabe/.klein.png"); np.savez_compressed("garten/bau/vorgabe/terrassen-z-masken.npz", **masken); cv2.imwrite("garten/bau/vorgabe/terrassen-z-leer.webp", l, [cv2.IMWRITE_WEBP_QUALITY, 94])

def licht(i):
    """Etwas heller und kräftiger, damit Weg und Steine zum Rosengarten passen. Für Grund und Ebenen gleich."""
    a = lab(np.clip(i, 0, 255)); l = a[..., 0] / 100; a[..., 0] = 100 * (l + .22 * l * (1 - l) * (l - .25) + .012); a[..., 1:] *= 1.17; return bgr(a).astype(np.float32)

def greifen(bild_, vor, innen=9, aussen=15, seed=1):
    """Umriss eines gemalten Dings finden (GrabCut), ausgehend von der gezeichneten Vorlage."""
    o = Z_fenster(vor, aussen + 12); v = vor[o].astype(np.uint8); m = np.full(v.shape, cv2.GC_PR_BGD, np.uint8); k = lambda n: np.ones((n, n), np.uint8)
    m[v > 0] = cv2.GC_PR_FGD; m[cv2.erode(v, k(innen)) > 0] = cv2.GC_FGD; m[cv2.dilate(v, k(aussen)) == 0] = cv2.GC_BGD; cv2.setRNGSeed(seed)
    cv2.grabCut(np.clip(bild_[o], 0, 255).astype(np.uint8).copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); f = np.isin(m, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(f)
    f = np.isin(l, [q for q in range(1, n) if st[q, 4] > 60]).astype(np.float32); a = np.zeros(vor.shape, np.float32); a[o] = f; return a
Z_fenster = lambda m, d: fenster(m, d / 4)

def ebenen():
    voll = bild(); zonen = {k: vieleck((H, B), p).astype(np.float32) for k, p in ZONEN.items()}; masken = np.load("garten/bau/vorgabe/terrassen-z-masken.npz"); grund = voll.astype(np.float32)
    for k, (x, y, s) in AUS.items():
        frei = np.minimum.reduce([1 - cv2.dilate(z, np.ones((25, 25), np.uint8)) for z in zonen.values()]); q = Z.ausschnitt(Z.lies(NAME, k), x, y, s, s, voll, frei); m = Z.rand(zonen[k], 17, 4)[..., None]; grund = grund * (1 - m) + q * m
    e = Z.Ebenen(NAME, licht); e.grund(grund)
    for k in ZONEN:
        a = Z.rand(zonen[k], 33, 5)
        if k == "pergola":                                                                                # über der Mauer nur die Blüten, dahinter liegt der Rosengarten
            vor = vieleck((H, B), [(322, 118), (334, 60), (420, 34), (450, 18), (600, 24), (660, 36), (724, 70), (736, 108), (706, 128), (560, 180), (440, 170), (350, 128)]); f = greifen(voll, vor, 41, 25); a[:104] = np.minimum(a, cv2.GaussianBlur(f, (0, 0), .9))[:104]
        if k == "drei": a = a * (1 - cv2.GaussianBlur(vieleck((H, B), [(330, 100), (460, 100), (460, 400), (374, 400), (368, 300), (342, 232)]).astype(np.float32), (0, 0), 2))     # keine Winde mitnehmen
        e.dazu(k, voll.astype(np.float32), a, art="pflicht")
    for n, k in enumerate(KLEIN, 1):
        art, x, f, b, _ = KLEIN[k]; m = masken[k].astype(np.float32); u, v, s = ort(k); q = Z.ausschnitt(Z.lies(NAME, k), u, v, s, s, voll, (cv2.dilate(m, np.ones((41, 41), np.uint8)) < .5).astype(np.float32)); l = lab(np.clip(q, 0, 255)); l[..., 1:] *= .9; q = bgr(l).astype(np.float32)
        if art == "rabe": d = {"klein1": 8, "klein3": 13, "klein5": 14}[k]; q, m = np.roll(q, d, 0), np.roll(m, d, 0)       # auf den Stein setzen
        else:                                                                                             # kräftiger Stab, der in der Erde steckt
            o = f - int(b * .84)
            for dx, dick, farbe in ((1, 4, (58, 84, 112)), (0, 3, (100, 138, 172))): cv2.line(q, (x + dx, o), (x + dx, f), farbe, dick, cv2.LINE_AA)
            cv2.line(m, (x, o), (x, f), 1, 7); cv2.ellipse(q, (x + 1, f + 1), (9, 4), 0, 0, 360, (44, 62, 94), -1, cv2.LINE_AA); cv2.ellipse(m, (x + 1, f + 1), (10, 5), 0, 0, 360, 1, -1)
        sch = Z.umriss((x + 22, f - 4, 40, 10)) if art == "rabe" else cv2.line(np.zeros((H, B), np.float32), (x + 3, f - 2), (x + 62, f + 12), 1, 7) + Z.umriss((x + 78, f + 15, 26, 10))
        e.dazu(k, *Z.mit_schatten(q, cv2.erode(m, np.ones((3, 3), np.uint8)), np.minimum(sch, 1), .4 if art == "rabe" else .3, 3, (30, 38, 56)), art="freiwillig", ab=n)
    m = masken["alles"].astype(np.uint8); q = Z.ausschnitt(Z.lies(NAME, "alles"), 544, 150, 480, 480, voll, (cv2.dilate(m, np.ones((41, 41), np.uint8)) < .5).astype(np.float32)); g = greifen(q, m, 9, 23); x, y = SCHEUCHE
    s = cv2.line(np.zeros((H, B), np.float32), (x + 8, y - 2), (x + 80, y + 4), 1, 13); s[:y + 8] = np.maximum(s, Z.umriss((x + 104, y - 12, 60, 20)))[:y + 8]; e.dazu("vogelscheuche", *Z.mit_schatten(q, g, s, .4, 5, (30, 38, 56)), art="alles"); e.fertig()

if __name__ == "__main__" and sys.argv[1] == "ebenen": ebenen()
