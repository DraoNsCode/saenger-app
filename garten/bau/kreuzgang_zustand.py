# Zustände des Kreuzgangs aus dem fertigen Bild (22.12.2026, Vorschlag von Claude), Ablauf wie terrassen_zustand.py
#   python garten/bau/kreuzgang_zustand.py vorlagen  -> vorgabe/kreuzgang-z-*.webp: leere Beete, nackter Bogen, Glocke, Katzen, Vogeltränken
#   python garten/bau/kreuzgang_zustand.py ebenen    -> teile/kreuzgang/ aus den Übermalungen in blatt/kreuzgang/
import sys
from werkzeug import *
from kreuzgang_grund import einfassung, ellipse, KALK
from umrisse import umriss_gross
import zustand as Z
NAME = "kreuzgang"
ZONEN = {"eins": [(-5, 842), (100, 850), (196, 872), (226, 960), (262, 1020), (318, 1060), (300, 1130), (352, 1190), (386, 1250), (330, 1300), (296, 1352), (240, 1392), (110, 1420), (-5, 1424)],
         "zwei": [(1029, 596), (930, 586), (850, 626), (794, 690), (790, 800), (800, 960), (830, 1040), (868, 1090), (930, 1130), (1029, 1140)],
         "drei": [(300, 880), (330, 830), (390, 770), (500, 752), (620, 760), (680, 820), (740, 880), (800, 920), (812, 1040), (806, 1110), (730, 1172), (660, 1160), (630, 1126), (560, 1136), (450, 1126), (380, 1080), (330, 1000)],
         "pergola": [(284, -5), (770, -5), (770, 206), (690, 216), (662, 286), (604, 290), (604, 176), (566, 166), (486, 182), (480, 214), (442, 220), (440, 366), (410, 420), (366, 420), (358, 384), (284, 376)]}
AUS = {"eins": (0, 830, 600), "zwei": (440, 566, 584), "drei": (270, 730, 520), "pergola": (270, 0, 500)}
KLEIN = {"klein1": ("katze", 226, 1574, 80, 0), "klein2": ("vogeltraenke", 338, 742, 122, 0), "klein3": ("katze", 800, 478, 80, 1), "klein4": ("vogeltraenke", 716, 722, 118, 1), "klein5": ("katze", 956, 1806, 84, 1), "klein6": ("vogeltraenke", 640, 1462, 124, 0), "klein7": ("katze", 812, 300, 74, 0)}
GLOCKE = (790, 1768)

def bild():
    i = cv2.imread("garten/bau/blatt/kreuzgang/voll-roh.webp"); m = leer()
    for x, y, a, b in ((855, 1556, 11, 11), (910, 1708, 28, 17), (958, 1812, 28, 26), (792, 1180, 14, 14), (823, 1186, 12, 12), (893, 1562, 7, 8), (184, 216, 0, 0)):                   # verirrte Farbkleckse
        if a: cv2.ellipse(m, (x, y), (a, b), 0, 0, 360, 1, -1)
    i = cv2.inpaint(i, m, 7, cv2.INPAINT_TELEA); gelb = lab(i); g = ((gelb[..., 2] > 24) & (gelb[..., 0] > 50)).astype(np.uint8); g[:, 262:] = 0; g[:204] = 0; g[330:] = 0; return ruhiger(weich(i, cv2.dilate(g, np.ones((7, 7), np.uint8)), np.full_like(i, (76, 122, 96)), 1.5))

def durchgang(i):
    """Schatten im Torbogen: weicher Verlauf statt einer harten Waagerechten."""
    j = i.astype(np.float32).copy(); o = np.s_[196:318, 454:588]; q = cv2.GaussianBlur(j[o], (0, 0), sigmaX=1.2, sigmaY=20, borderType=cv2.BORDER_REPLICATE); y = np.arange(122)[:, None, None]; m = np.clip(np.minimum(y / 14, (121 - y) / 26), 0, 1); x = np.arange(134)[None, :, None]; m = m * np.clip(np.minimum(x / 5, (133 - x) / 5), 0, 1); j[o] = j[o] * (1 - m) + q * m; return np.clip(j, 0, 255).astype(i.dtype)

def ruhiger(i):
    """Erde statt Pflaster unter den Eiben und im Beet unten links."""
    v = i.copy()
    for x, y in ((134, 757), (904, 1572)):
        r = np.random.default_rng(x); k = rund(x, y, 46, 19, x, .08); i = schatten(i, rund(x + 5, y + 5, 52, 23, x), .74, 3); i = weich(i, rund(x, y, 52, 23, x, .06), np.full_like(i, (112, 112, 120)), 1); i = weich(i, k, np.full_like(i, (52, 68, 94)), 1.2)
        for _ in range(22): w, q = r.uniform(0, 6.3), r.uniform(0, .8); blatt(i, x + np.cos(w) * 42 * q, y + np.sin(w) * 16 * q, r.uniform(5, 11), r.uniform(2, 4), r.normal() * 14, np.array(((44, 58, 82), (62, 80, 108), (40, 52, 74))[r.integers(3)], float))
        for w in np.linspace(0, 6.28, 15)[:-1]: blatt(i, x + np.cos(w) * 49, y + np.sin(w) * 21, 9, 5, 0, np.array((130, 132, 140)) * r.uniform(.84, 1.1))
        s = leer(); s[y - 60:y - 1, x - 7:x + 7] = 1; i = weich(i, s, v, 1)
    a = lab(i); m = vieleck((H, B), [(-5, 1664), (60, 1660), (124, 1684), (180, 1730), (212, 1790), (224, 1860), (-5, 1860)]); m = m & (a[..., 1] > -5).astype(np.uint8) & (a[..., 2] < 7).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); f = a.copy(); f[..., 0] = 12 + a[..., 0] * .42; f[..., 1] = 9; f[..., 2] = 15
    return weich(i, m, bgr(f).astype(np.uint8), 1.2)

PLATTEN = (640, 780, 642, 800)
def erde(i, m, seed):
    """Nackte, dunkle Pflanzerde mit flachen Zügen und ein paar Keimlingen."""
    r = np.random.default_rng(seed); i = weich(i, m, np.full_like(i, (50, 66, 92)), 4); ys, xs = np.where(cv2.erode(m, np.ones((13, 13), np.uint8)) > 0)
    for n in r.integers(0, len(ys), len(ys) // 280): blatt(i, xs[n], ys[n], r.uniform(8, 22), r.uniform(3, 8), r.normal() * 14, np.array(((44, 60, 84), (58, 76, 104), (38, 50, 74), (66, 88, 118))[r.integers(4)], float))
    for n in r.integers(0, len(ys), len(ys) // 2800):
        for s in (-1, 1): blatt(i, xs[n] + s * 6, ys[n] - 5, 8, 4, s * -28, (96, 164, 128))
    return i

def boden_fuellen(i, m): return flaeche(i, m, PLATTEN, 5)

def kopie(i, v, x0, x1, y0, y1, qx, spiegeln=False):
    q = v[y0:y1, qx:qx + x1 - x0]; q = q[:, ::-1] if spiegeln else q; n = i.copy(); n[y0:y1, x0:x1] = q; m = leer(); m[y0:y1, x0:x1] = 1; return weich(i, m, n, 1)

def leer_malen():
    i = bild(); v = i.copy(); z = {k: vieleck((H, B), p) for k, p in ZONEN.items()}; ring = ellipse(527, 1034, 281, 178); sand = np.median(v[640:720, 500:590].reshape(-1, 3), 0)
    # eins: Platten, Weg, dann Beet mit Einfassung
    i = boden_fuellen(i, z["eins"]); i = weich(i, z["eins"] & ring, np.full_like(i, sand), 3); rahmen = [(-20, 928), (90, 934), (178, 982), (226, 1070), (252, 1160), (290, 1240), (294, 1300), (262, 1356), (180, 1398), (90, 1414), (-20, 1420)]
    i = erde(i, vieleck((H, B), rahmen), 1); i = einfassung(i, rahmen[:7], None, 40, 16); u = vieleck((H, B), [(-5, 1412), (90, 1406), (190, 1390), (262, 1346), (290, 1290), (330, 1290), (330, 1500), (-5, 1500)]); i = weich(i, u, v, 2)
    # zwei
    i = boden_fuellen(i, z["zwei"]); rahmen = [(1044, 690), (950, 694), (868, 730), (826, 800), (816, 900), (836, 1010), (880, 1090), (950, 1134), (1044, 1150)]
    i = erde(i, vieleck((H, B), rahmen), 2); i = einfassung(i, rahmen[:6], None, 41, 16); u = vieleck((H, B), [(800, 960), (822, 960), (846, 1040), (888, 1094), (950, 1128), (1029, 1142), (1029, 1260), (780, 1260)]); i = weich(i, u, v, 2)
    # drei
    i = boden_fuellen(i, z["drei"]); w = band([(505, 700), (540, 780), (530, 860)], 178); i = weich(i, z["drei"] & (ring | w), np.full_like(i, sand), 4); x, y, a, b = 530, 1010, 168, 96
    i = erde(i, ellipse(x, y, a, b), 3); i = einfassung(i, [(x + (a + 2) * np.cos(w_), y + (b + 2) * np.sin(w_)) for w_ in np.linspace(np.pi * .96, np.pi * 2.04, 16)], None, 43, 14); u = ellipse(x, 1020, 196, 130) & (1 - ellipse(x, y, a - 6, b - 2)); u[:1020] = 0; i = weich(i, u, v, 2)
    # Bogen: Dach und Gang daneben aus gemalten Stücken, der Bogen selbst neu
    i[:58, 284:770] = np.median(v[20:50, 0:280].reshape(-1, 3), 0); i = kopie(i, v, 284, 454, 56, 150, 116); i = kopie(i, v, 586, 770, 56, 150, 838); i = kopie(i, v, 284, 404, 146, 332, 12); i = kopie(i, v, 630, 748, 146, 290, 766); i = kopie(i, v, 284, 400, 326, 366, 50)
    i = boden_fuellen(i, vieleck((H, B), [(358, 362), (440, 362), (440, 424), (358, 424)])); i = weich(i, vieleck((H, B), [(284, 360), (442, 360), (442, 384), (284, 384)]), np.full_like(i, np.median(v[372:388, 200:260].reshape(-1, 3), 0)), 3)
    yy, xx = np.mgrid[:H, :B]; k = 214; inn = ((((xx - 520) / 72) ** 2 + ((yy - k) / 100) ** 2 < 1) & (yy <= k)) | ((np.abs(xx - 520) < 72) & (yy > k)); aus = ((((xx - 520) / 120) ** 2 + ((yy - k) / 158) ** 2 < 1) & (yy <= k)) | ((np.abs(xx - 520) < 120) & (yy > k)); st = (aus & ~inn & (yy < 362)).astype(np.uint8); f = np.array((150, 170, 184), float)
    neu = np.full_like(i, f); r = np.random.default_rng(3); ys, xs = np.where(st > 0)
    for n in r.integers(0, len(ys), 260): blatt(neu, xs[n], ys[n], r.uniform(8, 20), r.uniform(4, 9), r.uniform(-40, 40), f * r.uniform(.86, 1.12))
    for t in np.linspace(180, 360, 11): a = np.radians(t); cv2.line(neu, tuple(np.int32((520 + 72 * np.cos(a), k + 100 * np.sin(a)))), tuple(np.int32((520 + 120 * np.cos(a), k + 158 * np.sin(a)))), (f * .7).tolist(), 4, cv2.LINE_AA)
    for s in (-1, 1): [cv2.line(neu, (520 + s * 72, int(y)), (520 + s * 120, int(y)), (f * .7).tolist(), 4, cv2.LINE_AA) for y in (k + 6, k + 50, k + 96)]
    cv2.ellipse(neu, (518, k + 4), (112, 150), 0, 185, 330, np.clip(f * 1.2, 0, 255).tolist(), 9, cv2.LINE_AA); i = weich(i, st, neu, 1.2); cv2.ellipse(i, (520, k), (72, 100), 0, 180, 360, (f * .6).tolist(), 6, cv2.LINE_AA)
    n = inn.astype(np.uint8); n[250:] = 0; return weich(i, n, np.full_like(i, np.median(v[190:235, 480:560].reshape(-1, 3), 0)), 1.5)

def glocke(i, m):
    """Bronzeglocke in einem Holzgestell mit kleinem Schindeldach."""
    x, y = GLOCKE; s = leer(); cv2.fillPoly(s, [np.int32([(x - 70, y - 4), (x + 90, y - 24), (x + 200, y + 40), (x + 60, y + 60)])], 1); i = schatten(i, s, .62, 8); t = i.copy(); F, D, L = (70, 100, 136), (44, 64, 92), (104, 140, 176)
    def balk(a, b, d): cv2.line(t, a, b, D, d, cv2.LINE_AA); cv2.line(t, (a[0] - 3, a[1] - 2), (b[0] - 3, b[1] - 2), F, int(d * .7), cv2.LINE_AA); cv2.line(t, (a[0] - 6, a[1] - 3), (b[0] - 6, b[1] - 3), L, max(2, d // 6), cv2.LINE_AA); cv2.line(m, a, b, 1, d)
    for d in (-1, 1): balk((x + d * 78, y - 34), (x + d * 70, y - 250), 17)                              # hintere Pfosten
    for d in (-1, 1): balk((x + d * 98, y), (x + d * 84, y - 240), 24)
    balk((x - 112, y - 26), (x + 112, y - 28), 16); balk((x - 92, y - 214), (x + 92, y - 218), 24); balk((x - 90, y - 150), (x - 54, y - 210), 13); balk((x + 90, y - 150), (x + 54, y - 212), 13)
    G, GD, GL = (70, 142, 188), (44, 90, 132), (134, 206, 236); p = np.int32([(x - 24, y - 200), (x + 24, y - 200), (x + 36, y - 150), (x + 46, y - 104), (x + 62, y - 82), (x - 62, y - 82), (x - 46, y - 104), (x - 36, y - 150)]); cv2.fillPoly(t, [p], G, cv2.LINE_AA); cv2.fillPoly(m, [p], 1); cv2.fillPoly(t, [np.int32([(x + 6, y - 200), (x + 24, y - 200), (x + 36, y - 150), (x + 46, y - 104), (x + 62, y - 82), (x + 20, y - 82)])], GD, cv2.LINE_AA); cv2.fillPoly(t, [np.int32([(x - 17, y - 192), (x - 8, y - 192), (x - 18, y - 110), (x - 34, y - 104)])], GL, cv2.LINE_AA)
    cv2.ellipse(t, (x, y - 82), (62, 13), 0, 0, 360, GD, -1, cv2.LINE_AA); cv2.ellipse(t, (x, y - 86), (62, 10), 0, 180, 360, GL, 4, cv2.LINE_AA); cv2.ellipse(m, (x, y - 80), (62, 14), 0, 0, 360, 1, -1); cv2.circle(t, (x + 2, y - 70), 12, GD, -1, cv2.LINE_AA); cv2.circle(m, (x + 2, y - 70), 12, 1, -1); cv2.line(t, (x - 42, y - 112), (x + 42, y - 112), GL, 4, cv2.LINE_AA)
    r = np.random.default_rng(5); dach = np.int32([(x - 128, y - 226), (x - 84, y - 312), (x + 88, y - 316), (x + 128, y - 230)]); cv2.fillPoly(t, [dach], (74, 70, 96), cv2.LINE_AA); cv2.fillPoly(m, [dach], 1)
    for k in range(4):
        for u in np.linspace(-1, 1, 11): g = 84 + k * 13; blatt(t, x + u * g, y - 300 + k * 21, 12, 12, 0, np.array((92, 88, 122)) * r.uniform(.8, 1.24) * (1.08 if u < 0 else .92))
    cv2.line(t, (x - 88, y - 314), (x + 90, y - 318), (130, 128, 164), 9, cv2.LINE_AA); cv2.line(m, (x - 88, y - 314), (x + 90, y - 318), 1, 10); return t

def klein(name):
    art, x, fuss, br, sp = KLEIN[name]; t = cv2.imread(f"garten/bau/teile/klein-{art}.webp", -1); t[..., 3] = cv2.GaussianBlur(cv2.erode(t[..., 3], np.ones((3, 3), np.uint8)), (0, 0), .8); p = "garten/bau/vorgabe/.klein.png"; cv2.imwrite(p, t); i = bild(); return i, legen(i, p, x - br // 2, fuss, br, sp, (70, 52, 50))

def ort(name): _, x, f, _, _ = KLEIN[name]; return min(max(0, x - 160), B - 320), min(max(0, f - 220), H - 320), 320

def vorlagen():
    import os
    l = leer_malen(); masken = {}; cv2.imwrite("garten/bau/vorgabe/kreuzgang-z-leer.webp", l, [cv2.IMWRITE_WEBP_QUALITY, 94])
    for k, (x, y, s) in AUS.items(): Z.ablegen(f"{NAME}-z-{k}", l, x, y, s)
    m = leer(); i = glocke(bild(), m); masken["alles"] = m > 0; Z.ablegen(f"{NAME}-z-alles", i, 560, 1400, 456)
    for k in KLEIN: i, m = klein(k); masken[k] = m > .3; Z.ablegen(f"{NAME}-z-{k}", i, *ort(k))
    os.remove("garten/bau/vorgabe/.klein.png"); np.savez_compressed(f"garten/bau/vorgabe/{NAME}-z-masken.npz", **masken)

if __name__ == "__main__" and sys.argv[1] == "vorlagen": vorlagen()

# Schnittflächen: ganze Beete samt Einfassung, damit keine Naht durch die Steine läuft
SCHNITT = {"eins": [(-5, 842), (100, 850), (196, 872), (240, 960), (284, 1010), (330, 1080), (322, 1140), (352, 1190), (376, 1240), (326, 1300), (292, 1330), (274, 1380), (262, 1424), (-5, 1424)],
           "zwei": [(1029, 596), (930, 586), (850, 626), (794, 690), (782, 800), (786, 960), (806, 1040), (836, 1100), (880, 1146), (1029, 1146)],
           "drei": [(300, 880), (330, 830), (390, 770), (500, 752), (620, 760), (680, 820), (740, 880), (800, 920), (812, 1040), (806, 1110), (740, 1150), (690, 1168), (600, 1190), (460, 1190), (372, 1156), (332, 1100), (318, 1000)],
           "pergola": ZONEN["pergola"]}

def licht(i):
    """Kräftiger und etwas heller, passend zu den fertigen Bereichen."""
    a = lab(np.clip(i, 0, 255)); l = a[..., 0] / 100; a[..., 0] = 100 * (l + .3 * l * (1 - l) * (l - .3) + .016); a[..., 1:] *= 1.2; return bgr(a).astype(np.float32)

def ebenen():
    voll = bild(); grund = voll.astype(np.float32); zonen = {k: vieleck((H, B), p).astype(np.float32) for k, p in SCHNITT.items()}; masken = np.load(f"garten/bau/vorgabe/{NAME}-z-masken.npz")
    teil = lambda *p: vieleck((H, B), list(p)).astype(np.float32); vorlage = cv2.imread(f"garten/bau/vorgabe/{NAME}-z-leer.webp")
    # Hof um das runde Beet aus drei Bildern: links aus „eins“, rechts aus „zwei“, das Beet selbst aus „drei“
    folge = [("vorlage", zonen["pergola"]), ("pergola", teil((398, 40), (642, 40), (642, 366), (398, 366))), ("eins", zonen["eins"]), ("zwei", zonen["zwei"]), ("drei", teil((330, 830), (400, 770), (460, 744), (520, 744), (520, 940), (318, 940), (306, 880))),
             ("eins", teil((236, 950), (266, 902), (330, 896), (520, 900), (520, 1180), (390, 1180), (330, 1110), (300, 1010))), ("zwei", teil((452, 744), (640, 744), (690, 830), (752, 890), (768, 960), (770, 1040), (752, 1096), (700, 1130), (500, 1130))), ("drei", ellipse(530, 1012, 214, 150).astype(np.float32))]
    for k, zone in folge:
        if k == "vorlage": m = Z.rand(zone, 5, 3)[..., None]; grund = grund * (1 - m) + vorlage * m; continue
        x, y, s = AUS[k]; frei = np.minimum.reduce([1 - cv2.dilate(z, np.ones((65, 65), np.uint8)) for z in zonen.values()]); q = Z.ausschnitt(Z.lies(NAME, k), x, y, s, s, voll, frei); m = Z.rand(zone, 9, 4)[..., None]; grund = grund * (1 - m) + q * m
    m = Z.rand(Z.umriss((394, 404, 46, 26)), 3, 6)[..., None] * (np.arange(B) < 438)[None, :, None]; grund = grund * (1 - m) + np.roll(voll.astype(np.float32), (4, 172), (0, 1)) * m      # Rest der Blüten auf den Platten
    fleck = leer(); [cv2.circle(fleck, q, 7, 1, -1) for q in ((510, 829), (380, 853), (332, 964), (563, 704), (658, 852))]; grund = cv2.inpaint(np.clip(grund, 0, 255).astype(np.uint8), fleck, 5, cv2.INPAINT_TELEA).astype(np.float32)      # verirrte helle Punkte
    grund, voll = durchgang(grund), durchgang(voll); e = Z.Ebenen(NAME, licht); e.grund(grund)
    for k in ZONEN:
        a = Z.rand(zonen[k], 21, 4)
        if k == "pergola":                                                                                # über dem Dach nur die Blüten, dahinter liegt der Weinberg
            g = lab(voll); gruen = ((g[..., 1] < -5) | (g[..., 1] > 9) & (g[..., 2] < -8)).astype(np.uint8); gruen[70:] = 0; gruen = cv2.morphologyEx(gruen, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(np.float32); a[:58] = np.minimum(a, cv2.GaussianBlur(gruen, (0, 0), .9))[:58]
        e.dazu(k, voll.astype(np.float32), a, art="pflicht")
    for n, k in enumerate(KLEIN, 1):
        art, x, f, b, _ = KLEIN[k]; u, v, s = ort(k); m = masken[k].astype(np.float32); q = Z.ausschnitt(Z.lies(NAME, k), u, v, s, s, voll, (cv2.dilate(m, np.ones((41, 41), np.uint8)) < .5).astype(np.float32)); g = umriss_gross(NAME, k, m, u, v, s)
        if art == "katze": l = lab(np.clip(q, 0, 255)); l[..., 0] *= .95; l[..., 1:] *= .84; q = bgr(l).astype(np.float32); sch = Z.umriss((x + 26, f - 5, 44, 11))
        else: sch = Z.umriss((x + 44, f - 2, 58, 15))
        e.dazu(k, *Z.mit_schatten(q, g, sch, .42, 4, (62, 48, 50)), art="freiwillig", ab=n)
    m = masken["alles"].astype(np.uint8); q = Z.ausschnitt(Z.lies(NAME, "alles"), 560, 1400, 456, 456, voll, (cv2.dilate(m, np.ones((41, 41), np.uint8)) < .5).astype(np.float32)); g = umriss_gross(NAME, "alles", m, 560, 1400, 456, 11, 27); x, y = GLOCKE
    s = np.maximum(Z.umriss([(x - 90, y - 6), (x + 90, y - 22), (x + 206, y + 34), (x + 80, y + 48)]), 0); e.dazu("glocke", *Z.mit_schatten(q, g, s, .42, 7, (62, 48, 50)), art="alles"); e.fertig()

if __name__ == "__main__" and sys.argv[1] == "ebenen": ebenen()
