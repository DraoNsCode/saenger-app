# Zustände des Abendgartens aus dem fertigen Bild (22.12.2026, Vorschlag von Claude), Ablauf wie kreuzgang_zustand.py
#   python garten/bau/abend_zustand.py vorlagen  -> vorgabe/abend-z-*.webp: leere Beete, kahles Rankgerüst, Laternen aus, Laube, Eulen, Windlichter
#   python garten/bau/abend_zustand.py ebenen    -> teile/abend/ aus den Übermalungen in blatt/abend/
import sys
from werkzeug import *
import abend_grund as A
from abend_grund import WEG, WARM, BLAUGRUEN, einfassung, busch, schein
from terrassen_zustand import greifen
import zustand as Z
NAME = "abend"
LICHTER = [(621, 1530, 1716), (298, 1296, 1462), (700, 910, 1064), (317, 548, 694), (638, 280, 412)]     # Mitte x, Mitte des Glases, Fuß
GLAS = [[(-29, -36), (31, -38), (23, 30), (-19, 32)], [(-31, -30), (31, -32), (22, 32), (-20, 34)], [(-28, -28), (30, -28), (22, 28), (-20, 28)], [(-27, -26), (27, -26), (21, 28), (-19, 28)], [(-25, -26), (25, -28), (19, 22), (-17, 24)]]
ZONEN = {"eins": [(618, 1384), (690, 1290), (760, 1240), (820, 1222), (1029, 1210), (1029, 1690), (960, 1690), (860, 1672), (760, 1640), (686, 1596), (676, 1520), (668, 1484), (622, 1462)],
         "zwei": [(-5, 760), (60, 684), (130, 672), (200, 690), (268, 770), (262, 880), (330, 890), (352, 960), (330, 1070), (300, 1150), (232, 1164), (232, 1206), (-5, 1206)],
         "drei": [(1029, 480), (880, 474), (830, 560), (660, 580), (640, 740), (650, 760), (736, 752), (790, 800), (880, 872), (930, 812), (1029, 812)]}
AUS = {"eins": (520, 1200, 504), "zwei": (0, 660, 560), "drei": (560, 440, 464)}
LAUBE = (146, 652)
KLEIN = {"klein1": ("eule", 276, 102, 56, 0), "klein2": ("windlicht", 326, 1584, 44, 0), "klein3": ("eule", 150, 710, 54, 1), "klein4": ("windlicht", 430, 1036, 42, 0), "klein5": ("eule", 768, 1152, 58, 0), "klein6": ("windlicht", 588, 584, 40, 1)}

def bild():
    i = cv2.imread("garten/bau/blatt/abend/gemalt.webp"); m = leer(); cv2.ellipse(m, (127, 420), (12, 24), 0, 0, 360, 1, -1); i = cv2.inpaint(i, m, 5, cv2.INPAINT_TELEA)
    # Pflanzen in die Dämmerung holen: Blattgrün dunkler und kühler, Blüten nur wenig, damit sie leuchten
    a = lab(i); z = sum(vieleck((H, B), p) for p in ZONEN.values()).clip(0, 1); gruen = ((a[..., 1] < -7) & (a[..., 0] > 34) & (z > 0)).astype(np.float32); bluete = ((((a[..., 2] > 34) & (a[..., 1] > -9)) | ((a[..., 0] > 74) & (np.abs(a[..., 1]) < 7) & (np.abs(a[..., 2]) < 14))) & (z > 0)).astype(np.float32)
    g, b = cv2.GaussianBlur(gruen * (1 - bluete), (0, 0), 1.2), cv2.GaussianBlur(bluete, (0, 0), 1.2); a[..., 0] *= 1 - .2 * g - .07 * b; a[..., 1] *= 1 - .1 * g; a[..., 2] = a[..., 2] * (1 - .42 * g) - 2 * g - 2 * b; return bgr(a).astype(np.uint8)

def glaeser():
    m = leer()
    for (x, y, _), g in zip(LICHTER, GLAS): cv2.fillPoly(m, [np.int32([(x + u, y + v) for u, v in g])], 1)
    return m

def eisen(v):
    """Alles, was zur Laterne gehört und dunkel ist."""
    m = leer()
    for x, y, f in LICHTER: cv2.rectangle(m, (x - 42, y - 72), (x + 42, y + 44), 1, -1); cv2.rectangle(m, (x - 24, y + 44), (x + 24, f + 8), 1, -1)
    return ((lab(v)[..., 0] < 31) & (m > 0)).astype(np.uint8)

def lichter_aus(v):
    """Lichtschein der Laternen herausrechnen: je Ring um das Licht die Abweichung von der ruhigen Umgebung abziehen, für Weg und Wiese getrennt."""
    a = lab(v); w = band(WEG, 168) > 0; w[:180] = False; fest = cv2.dilate(eisen(v) | glaeser(), np.ones((5, 5), np.uint8)) > 0; yy, xx = np.mgrid[:H, :B]; ab = np.zeros_like(a)
    for x, y, f in LICHTER:
        r = np.sqrt(((xx - x) / 1.0) ** 2 + ((yy - (y + 20)) / 1.05) ** 2); weg_ = np.zeros_like(a)
        for klasse in (w, ~w):
            g = klasse & ~fest & (r < 300) & ((a[..., 0] < 62) & (a[..., 0] > 20)); fern = np.median(a[g & (r > 215)], 0); ringe = np.arange(0, 230, 18); werte = []
            for q in ringe: k = g & (r >= q) & (r < q + 18); werte.append(np.median(a[k], 0) - fern if k.sum() > 60 else (werte[-1] if werte else np.zeros(3)))
            werte = np.array(werte); werte[-1] = 0; werte[:, 0] = np.maximum(werte[:, 0], 0); werte[:, 2] = np.maximum(werte[:, 2], 0)
            for c in range(3): weg_[..., c] = np.where(klasse, np.interp(r, ringe + 9, cv2.GaussianBlur(werte[:, c:c + 1], (1, 3), 0)[:, 0], right=0), weg_[..., c])
        ab = np.where(np.abs(weg_) > np.abs(ab), weg_, ab)
    ab = cv2.GaussianBlur(ab, (0, 0), 3); a = np.where(fest[..., None], a, a - ab); i = bgr(a); g = glaeser(); l = lab(v); l[..., 0] = 20 + .2 * l[..., 0]; l[..., 1] = 0; l[..., 2] = -9; i = weich(i, g, bgr(l), 1.2)
    e = eisen(v); l = lab(i); l[..., 1:] = np.where(e[..., None] > 0, l[..., 1:] * .3 + [0, -2], l[..., 1:]); return bgr(l)

STEINE_ = ((118, 104, 106), (104, 90, 92), (134, 118, 116))
RASEN = (1120, 1200, 640, 800)
def erde(i, m, seed):
    """Dunkle Erde in der Abenddämmerung mit wenigen Keimlingen."""
    r = np.random.default_rng(seed); i = weich(i, m, np.full_like(i, (58, 52, 58)), 4); ys, xs = np.where(cv2.erode(m, np.ones((13, 13), np.uint8)) > 0)
    for n in r.integers(0, len(ys), len(ys) // 280): blatt(i, xs[n], ys[n], r.uniform(8, 22), r.uniform(3, 8), r.normal() * 14, np.array(((50, 46, 52), (68, 64, 70), (44, 40, 44), (78, 74, 80))[r.integers(4)], float))
    for n in r.integers(0, len(ys), max(5, len(ys) // 3200)):
        for s in (-1, 1): blatt(i, xs[n] + s * 6, ys[n] - 5, 8, 4, s * -28, (118, 156, 116))
    return i

def geruest_kahl(i):
    """Rankbogen wie im Bild: zwei Pfosten, runder Abschluss, wenige Sprossen, unten kahle Triebe."""
    l, r, u, o, f, d = 62, 214, 1192, 706, (168, 156, 150), (104, 92, 88); m, a, k = (l + r) // 2, (r - l) // 2, o + 76; i = schatten(i, vieleck((H, B), [(l + 10, u - 6), (r, u - 6), (r + 110, u + 34), (l + 120, u + 38)]), .72, 9)
    def stab(p, q, w): cv2.line(i, (int(p[0]) + 3, int(p[1]) + 3), (int(q[0]) + 3, int(q[1]) + 3), d, w, cv2.LINE_AA); cv2.line(i, (int(p[0]), int(p[1])), (int(q[0]), int(q[1])), f, max(2, w - 4), cv2.LINE_AA)
    for x in (m - 26, m + 26): stab((x, u - 30), (x, k - 70), 8)
    for y in (k + 6, k + 104, k + 202, k + 300, u - 26): stab((l, y), (r, y - 3), 10)
    for x in (l, r): stab((x, u + 8), (x, k), 17)
    cv2.ellipse(i, (m + 3, k + 3), (a, 76), 0, 180, 360, d, 17, cv2.LINE_AA); cv2.ellipse(i, (m, k), (a, 76), 0, 180, 360, f, 13, cv2.LINE_AA); z = np.random.default_rng(3)
    for x0, s in ((m - 40, 1), (m + 34, -1), (m, 1)):
        q = np.array([(x0 + s * 22 * np.sin(t * 9), u - 4 - t * 190) for t in np.linspace(0, 1, 40)]); cv2.polylines(i, [np.int32(q)], False, (84, 116, 92), 5, cv2.LINE_AA)
        for n in range(5, 40, 7): blatt(i, q[n, 0] + z.choice((-9, 9)), q[n, 1], 11, 8, z.uniform(-40, 40), (112, 150, 104))
    return i

def leer_malen():
    v = lichter_aus(bild()); i = v.copy(); z = {k: vieleck((H, B), p) for k, p in ZONEN.items()}; rasen = lambda i, m: flaeche(i, m, RASEN, 6)
    i = rasen(i, z["eins"]); q = [(1044, 1346), (930, 1334), (800, 1352), (722, 1400), (690, 1480), (700, 1560), (752, 1616), (860, 1652), (1044, 1656)]; i = erde(i, vieleck((H, B), q), 1); i = einfassung(i, q[:6], 61, 20, STEINE_); i = einfassung(i, q[5:], 62, 24, STEINE_)
    i = rasen(i, z["drei"]); q = [(1044, 604), (930, 600), (820, 636), (756, 700), (742, 764), (800, 812), (900, 830), (1044, 828)]; i = erde(i, vieleck((H, B), q), 3); i = einfassung(i, q[:5], 63, 20, STEINE_); i = einfassung(i, q[4:], 64, 24, STEINE_)
    i = rasen(i, z["zwei"]); i = erde(i, vieleck((H, B), [(-20, 1150), (110, 1138), (250, 1150), (276, 1186), (200, 1206), (-20, 1206)]), 2); return geruest_kahl(i)

def laube(i, m):
    """Runde Gartenlaube aus Holz mit dunklem Schindeldach, innen warmes Licht."""
    x, y = LAUBE; r = np.random.default_rng(4); i = schatten(i, Z.umriss((x + 40, y - 10, 150, 40)).astype(np.uint8), .6, 9); i = schein(i, x, y + 6, 190, 70, .6); t = i.copy(); H_, D_, L_ = (84, 108, 150), (48, 58, 84), (120, 150, 192)
    def poly(p, f): cv2.fillPoly(t, [np.int32(p)], f, cv2.LINE_AA); cv2.fillPoly(m, [np.int32(p)], 1)
    def stab(a, b, d, f=H_): cv2.line(t, a, b, D_, d, cv2.LINE_AA); cv2.line(t, (a[0] - 2, a[1]), (b[0] - 2, b[1]), f, max(2, int(d * .6)), cv2.LINE_AA); cv2.line(m, a, b, 1, d)
    cv2.ellipse(t, (x, y - 22), (116, 32), 0, 0, 360, (92, 92, 112), -1, cv2.LINE_AA); cv2.ellipse(m, (x, y - 22), (116, 32), 0, 0, 360, 1, -1); cv2.ellipse(t, (x, y - 30), (112, 29), 0, 0, 360, (104, 150, 194), -1, cv2.LINE_AA)
    poly([(x - 100, y - 186), (x + 100, y - 186), (x + 98, y - 36), (x + 60, y - 20), (x - 60, y - 20), (x - 98, y - 36)], (92, 156, 214)); cv2.ellipse(t, (x, y - 128), (74, 62), 0, 0, 360, (122, 196, 246), -1, cv2.LINE_AA); cv2.ellipse(t, (x, y - 140), (36, 34), 0, 0, 360, (176, 234, 255), -1, cv2.LINE_AA)
    for u in (-66, -34, 34, 66): stab((x + u, y - 52), (x + u, y - 186), 8, (74, 112, 160))                # hintere Pfosten
    poly([(x - 82, y - 84), (x + 82, y - 84), (x + 82, y - 70), (x - 82, y - 70)], (64, 98, 146)); poly([(x - 80, y - 70), (x + 80, y - 70), (x + 78, y - 46), (x - 78, y - 46)], (52, 78, 118))      # Bank ringsum
    stab((x, y - 190), (x, y - 160), 4); poly([(x - 12, y - 160), (x + 12, y - 160), (x + 9, y - 132), (x - 9, y - 132)], (206, 246, 255))                                                     # Hängelampe
    for u in (-1, 1):
        stab((x + u * 98, y - 30), (x + u * 98, y - 192), 16); stab((x + u * 44, y - 14), (x + u * 44, y - 190), 13)
        for k in (30, 52): stab((x + u * 98, y - k - 8), (x + u * 46, y - k + 6), 7)
        for k in np.linspace(54, 90, 4): stab((int(x + u * k), y - 62), (int(x + u * k), y - 28), 4)
    poly([(x - 134, y - 184), (x - 70, y - 262), (x, y - 306), (x + 70, y - 262), (x + 134, y - 184), (x + 60, y - 170), (x - 60, y - 170)], (84, 60, 62))
    for k in range(6):
        b = np.interp(k, [0, 5], [22, 122])
        for u in np.linspace(-1, 1, 5 + 2 * k): blatt(t, x + u * b, y - 288 + k * 20 + 6 * (1 - u * u), 13, 11, 0, np.array((104, 76, 78)) * r.uniform(.8, 1.2) * (1.12 if u < 0 else .86))
    cv2.circle(t, (x, y - 308), 9, L_, -1, cv2.LINE_AA); cv2.circle(m, (x, y - 308), 9, 1, -1); poly([(x - 38, y - 8), (x + 38, y - 8), (x + 44, y + 8), (x - 44, y + 8)], (112, 146, 184)); return t

def stumpf(i, m, x, y):
    """Alter Baumstumpf als Sitzplatz für die Eule."""
    s = Z.umriss((x + 30, y + 40, 62, 18)).astype(np.uint8); i = schatten(i, s, .6, 5)
    for p, f in (([(x - 36, y), (x + 36, y), (x + 40, y + 34), (x + 58, y + 50), (x + 14, y + 50), (x - 16, y + 54), (x - 52, y + 48), (x - 38, y + 32)], (62, 70, 92)), ([(x - 34, y), (x - 6, y), (x - 10, y + 50), (x - 46, y + 46), (x - 34, y + 30)], (86, 98, 124))): cv2.fillPoly(i, [np.int32(p)], f, cv2.LINE_AA); cv2.fillPoly(m, [np.int32(p)], 1)
    cv2.ellipse(i, (x, y), (37, 15), 0, 0, 360, (110, 138, 164), -1, cv2.LINE_AA); cv2.ellipse(m, (x, y), (37, 15), 0, 0, 360, 1, -1); cv2.ellipse(i, (x, y), (22, 8), 0, 0, 360, (84, 108, 134), 3, cv2.LINE_AA); return i

def klein(name):
    art, x, fuss, br, sp = KLEIN[name]; t = cv2.imread(f"garten/bau/teile/klein-{art}.webp", -1); t[..., 3] = cv2.GaussianBlur(cv2.erode(t[..., 3], np.ones((3, 3), np.uint8)), (0, 0), .8); p = "garten/bau/vorgabe/.klein.png"; i = bild(); m0 = leer()
    if art == "eule": t[..., :3] = np.clip(t[..., :3] * np.array([.92, .78, .72]), 0, 255)                 # Abendlicht
    if name == "klein5": i = stumpf(i, m0, x, fuss - 6)
    if art == "windlicht": i = schein(i, x, fuss - 4, 92, 56, .6); i = schein(i, x, fuss - 30, 60, 60, .4)
    cv2.imwrite(p, t); return i, np.maximum(legen(i, p, x - br // 2, fuss, br, sp, (44, 34, 30)), m0)

def ort(name): _, x, f, _, _ = KLEIN[name]; return min(max(0, x - 160), B - 320), min(max(0, f - 200), H - 320), 320

if __name__ == "__main__" and sys.argv[1] == "vorlagen":
    import os
    l = leer_malen(); masken = {}; cv2.imwrite("garten/bau/vorgabe/abend-z-leer.webp", l, [cv2.IMWRITE_WEBP_QUALITY, 94])
    for k, (x, y, s) in AUS.items(): Z.ablegen(f"{NAME}-z-{k}", l, x, y, s)
    m = leer(); i = laube(bild(), m); masken["alles"] = m > 0; Z.ablegen(f"{NAME}-z-alles", i, 0, 312, 384)
    for k in KLEIN: i, m = klein(k); masken[k] = m > .3; Z.ablegen(f"{NAME}-z-{k}", i, *ort(k))
    os.remove("garten/bau/vorgabe/.klein.png"); np.savez_compressed(f"garten/bau/vorgabe/{NAME}-z-masken.npz", **masken)

def licht(i):
    """Farben der Dämmerung kräftiger, Helligkeit etwas mehr Umfang."""
    a = lab(np.clip(i, 0, 255)); l = a[..., 0] / 100; a[..., 0] = 100 * (l + .35 * l * (1 - l) * (l - .3) + .01); a[..., 1:] *= 1.22; return bgr(a).astype(np.float32)

def laube_gross(an, m, eis, s=512, x=136, fuss=640):
    """Laube größer als gemalt vorgelegt einsetzen, damit sie neben dem Rankgerüst stimmt. Die Laterne davor bleibt frei."""
    from umrisse import mit_schein, lichtfleck
    q = Z.lies(NAME, "alles"); vor = cv2.resize(m[312:696, :384].astype(np.float32), (1024, 1024)); g = greifen(q, (vor > .5).astype(np.uint8), 11, 27) if q.shape[0] <= 1856 else None; frei = cv2.dilate(vor, np.ones((61, 61), np.uint8)) < .5; soll = cv2.resize(an[312:696, :384], (1024, 1024)); ton = (soll.astype(np.float32) - q)[frei].mean(0)
    bild_, alpha = np.zeros((H, B, 3), np.float32), np.zeros((H, B), np.float32); k = s / 384; x0, y0 = round(x - LAUBE[0] * k), round(fuss - (LAUBE[1] - 312) * k); a = cv2.resize(g[:1024, :1024], (s, s), interpolation=cv2.INTER_AREA); f = np.clip(cv2.resize(q, (s, s), interpolation=cv2.INTER_AREA) + ton, 0, 255); l = max(0, -x0)
    bild_[y0:y0 + s, x0 + l:x0 + s] = f[:, l:]; alpha[y0:y0 + s, x0 + l:x0 + s] = a[:, l:]; davor = 1 - cv2.GaussianBlur(eis, (0, 0), 1); c, d = mit_schein(bild_, alpha, lichtfleck(x, fuss + 14, 220, 66, .36)); return c, d * davor

def ebenen():
    from umrisse import umriss_gross, holen, mit_schein, lichtfleck
    an = bild(); voll = lichter_aus(an); grund = voll.astype(np.float32); zonen = {k: vieleck((H, B), p).astype(np.float32) for k, p in ZONEN.items()}; masken = np.load(f"garten/bau/vorgabe/{NAME}-z-masken.npz"); eis = cv2.dilate(eisen(an) | glaeser(), np.ones((5, 5), np.uint8)).astype(np.float32)
    for k, (x, y, s) in AUS.items():
        frei = np.minimum.reduce([1 - cv2.dilate(z, np.ones((25, 25), np.uint8)) for z in zonen.values()]); q = Z.ausschnitt(Z.lies(NAME, k), x, y, s, s, voll, frei); m = (Z.rand(zonen[k], 9, 4) * (1 - cv2.GaussianBlur(eis, (0, 0), 1)))[..., None]; grund = grund * (1 - m) + q * m
    fleck = leer(); [cv2.circle(fleck, q, 7, 1, -1) for q in ((626, 1320), (579, 1427), (658, 550), (614, 649))]; grund = cv2.inpaint(np.clip(grund, 0, 255).astype(np.uint8), fleck, 5, cv2.INPAINT_TELEA).astype(np.float32)      # verirrte helle Punkte
    e = Z.Ebenen(NAME, licht); e.grund(grund)
    for k in ZONEN: e.dazu(k, voll.astype(np.float32), Z.rand(zonen[k], 21, 4) * (1 - cv2.GaussianBlur(eis, (0, 0), 1)), art="pflicht")
    d = np.abs(lab(an) - lab(voll)); d = cv2.GaussianBlur(d.sum(2).astype(np.float32), (0, 0), 5); a = np.clip((d - 1.2) / 5, 0, 1); a = np.maximum(a, cv2.GaussianBlur(eis, (0, 0), 1)); e.dazu("laternen", an.astype(np.float32), a, art="pflicht")
    e.dazu("laube", *laube_gross(an, masken["alles"], eis), art="alles")      # vor den kleinen Dingen, damit die Eule auf dem Gerüst davor sitzt
    for n, k in enumerate(KLEIN, 1):
        art, x, f, b, _ = KLEIN[k]; u, v, s = ort(k); m = masken[k].astype(np.float32); q = holen(NAME, k, m, u, v, s, an); g = umriss_gross(NAME, k, m, u, v, s, 11, 25)
        if art == "windlicht": e.dazu(k, *mit_schein(q, g, np.maximum(lichtfleck(x, f - 4, 84, 50, .34), lichtfleck(x, f - 30, 52, 52, .3))), art="freiwillig", ab=n); continue
        sch = Z.umriss((x + 30, f + 42, 58, 15)) if k == "klein5" else Z.umriss((x + 8, f + 1, 26, 6)); e.dazu(k, *Z.mit_schatten(q, g, sch, .3 if k == "klein5" else .45, 5, (52, 38, 26)), art="freiwillig", ab=n)
    e.fertig()

if __name__ == "__main__" and sys.argv[1] == "ebenen": ebenen()
