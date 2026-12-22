# Zustände des Rosengartens aus dem fertigen Bild (22.12.2026, Vorschlag von Claude), gleicher Weg wie teich_zustand.py
#   python garten/bau/rosen_zustand.py vorlagen   -> vorgabe/rosen-z-*.webp: grob, zum Übermalen (leer 0,6; Ausschnitte 0,4 bis 0,45)
#   python garten/bau/rosen_zustand.py stoecke    -> vorgabe/rosen-z-beet*.webp: Rosenstöcke für die leeren Beete (0,4)
#   python garten/bau/rosen_zustand.py gross      -> vorgabe/rosen-z-gross.webp: Rosenbogen und Glaskugel grob im ganzen Bild (0,55, Seed 7)
#   python garten/bau/rosen_zustand.py ebenen     -> teile/rosen/: Grundbild, Ebenen und plan.json aus den Übermalungen in blatt/rosen/
import json, os, sys
from grundlage import *
from rosen_grund import tupfen
from rosen_grund2 import pflaster
VOLL = "garten/bau/blatt/rosen/voll.webp"; B, H = 1024, 1856; ERDE = (52, 74, 104)
ZONEN = {"eins": [(545, 1440), (600, 1350), (745, 1275), (930, 1270), (1024, 1330), (1024, 1770), (860, 1775), (740, 1745), (640, 1660), (610, 1590), (545, 1540)],
         "zwei": [(0, 930), (90, 900), (280, 910), (385, 990), (415, 1110), (470, 1165), (468, 1325), (385, 1355), (330, 1320), (290, 1290), (165, 1375), (185, 1470), (120, 1555), (0, 1575)],
         "drei": [(665, 330), (750, 308), (970, 318), (1005, 460), (975, 570), (925, 665), (905, 700), (912, 800), (1024, 815), (1024, 1150), (960, 1165), (800, 1125), (740, 1075), (690, 1045), (632, 985), (625, 900), (572, 830), (572, 740), (640, 660), (735, 640), (668, 560)]}
BECKEN = ((452, 541), (102, 64))
# Ausschnitt: x, y, Seite; darin eine Sache: Bild, x, Fuß, Breite, spiegeln
AUSSCHNITTE = {"klein1": (395, 1340, 320), "klein3": (540, 860, 320), "ende": (290, 400, 320)}
DINGE = {"klein1": ("garten/bau/teile/stile/g-rotkehlchen.webp", 488, 1578, 118, 0), "klein3": ("garten/bau/teile/stile/g-rotkehlchen.webp", 640, 1104, 112, 1)}

def bild(): # verstreute Blüten außerhalb der drei Gruppen werden Blattgrün, sonst sieht man nicht, was ein Rosenbeet ist
    i = cv2.imread(VOLL); a = lab(i); yy, xx = np.mgrid[:H, :B]
    wo = ((xx > 850) & (yy > 225) & (yy < 345) & (a[..., 1] > 11)) | ((((xx - 110) ** 2 + (yy - 326) ** 2 < 260) | ((xx - 92) ** 2 + (yy - 681) ** 2 < 420)) & (a[..., 1] > 4))
    wo &= ~((yy > 318) & (xx < 955) & (a[..., 2] < 14)); s = cv2.GaussianBlur(cv2.dilate(wo.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.5)
    for k, v in ((0, a[..., 0] * .72), (1, -9), (2, 21)): a[..., k] = a[..., k] * (1 - s) + v * s
    return bgr(a)

def stiele(i, x, y, hoch, breit, zahl, seed, dick=6):
    """Zurückgeschnittene Rosenstöcke: kahle Stiele mit kleinen Austrieben."""
    r = np.random.default_rng(seed)
    for n in range(zahl):
        t = (n + r.uniform(.2, .8)) / zahl - .5; p = np.array([x + t * breit * .45, y + r.normal() * 5]); q = np.array([x + t * breit * 1.1 + r.normal() * 5, y - hoch * r.uniform(.6, 1)]); m = (p + q) / 2 + [r.normal() * 6, -hoch * .1]
        for a, b, d in ((p, m, dick), (m, q, dick - 2)): cv2.line(i, tuple(int(v) for v in a), tuple(int(v) for v in b), [int(v + r.normal() * 8) for v in (52, 82, 112)], max(2, d), cv2.LINE_AA)
        if r.random() < .8: cv2.line(i, tuple(int(v) for v in m), tuple(int(v) for v in m + [r.choice([-1, 1]) * hoch * .22, -hoch * .28]), (58, 92, 118), max(2, dick - 3), cv2.LINE_AA)
        for z in (q, m): cv2.ellipse(i, tuple(int(v) for v in z + r.normal(0, 4, 2)), (7, 4), r.uniform(0, 180), 0, 360, (74, 132, 112) if r.random() < .7 else (78, 88, 150), -1, cv2.LINE_AA)

def erde(i, x, y, a, b, seed):
    r = np.random.default_rng(seed); w = np.linspace(0, 2 * np.pi, 22, endpoint=False); f = r.uniform(.86, 1.12, 22)
    m = vieleck((H, B), np.stack([x + a * np.cos(w) * f, y + b * np.sin(w) * f], 1)); i = weich(i, m, np.full_like(i, ERDE), 2.5)
    return tupfen(i, m, [(48, 69, 98), (58, 81, 112)], int(a * b / 420), (7, 18), seed)

def vorlagen():
    voll = bild(); i = voll.copy(); st = pflaster().astype(np.float32); ort = np.s_[1320:1375, 600:740]
    st = np.clip(st * (np.median(voll[ort].reshape(-1, 3), 0) / np.median(st[ort].reshape(-1, 3), 0)), 0, 255).astype(np.uint8)
    for f in ZONEN.values(): i = weich(i, vieleck(i.shape, f), st, 5)
    oben = vieleck(i.shape, [(660, 325), (750, 305), (975, 315), (1010, 460), (985, 640), (900, 680), (720, 655), (665, 560)]); i = weich(i, oben, np.full_like(i, (52, 104, 104)), 6)
    i = tupfen(i, oben, [(50, 104, 104), (56, 112, 112)], 60, (26, 60), 11)
    for n, e in enumerate(((820, 1590, 225, 160), (185, 1165, 215, 105), (70, 1465, 105, 80), (830, 640, 88, 36), (745, 965, 108, 48), (905, 1115, 150, 72))): i = erde(i, *e, n + 20)
    for n, e in enumerate(((730, 1560, 85, 120, 5), (880, 1520, 95, 130, 5), (840, 1680, 80, 120, 4), (960, 1650, 85, 100, 4), (95, 1165, 80, 120, 5), (225, 1130, 90, 120, 5), (290, 1215, 70, 90, 4), (65, 1480, 75, 100, 5), (880, 1110, 85, 130, 5), (975, 1100, 70, 80, 3))): stiele(i, *e, n + 40)
    for x, y, h, n in ((832, 640, 95, 60), (743, 955, 95, 61)):                                                  # kahle Stämmchen
        cv2.line(i, (x, y), (x + 3, y - h), (48, 76, 104), 13, cv2.LINE_AA); stiele(i, x + 3, y - h + 6, 95, 150, 6, n, 7)
    cv2.ellipse(i, *BECKEN, 0, 0, 360, (112, 128, 140), -1, cv2.LINE_AA); cv2.ellipse(i, (BECKEN[0][0] + 6, BECKEN[0][1] + 12), (82, 44), 0, 0, 360, (128, 146, 158), -1, cv2.LINE_AA)
    s = np.zeros((H, B), np.uint8); cv2.ellipse(s, *BECKEN, 0, 175, 330, 1, 26); m = np.zeros((H, B), np.uint8); cv2.ellipse(m, *BECKEN, 0, 0, 360, 1, -1); i = weich(i, s & m, np.full_like(i, (74, 84, 94)), 4)
    kn = np.zeros((H, B), np.uint8); cv2.ellipse(kn, (455, 540), (14, 17), 0, 0, 360, 1, -1); i = weich(i, kn, voll, 1.5)
    for x, y in ((395, 560), (500, 566), (478, 585)): cv2.ellipse(i, (x, y), (8, 4), 30, 0, 360, (62, 104, 150), -1, cv2.LINE_AA)
    cv2.imwrite("garten/bau/vorgabe/rosen-z-leer.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
    x, y, s = AUSSCHNITTE["ende"]; cv2.imwrite("garten/bau/vorgabe/rosen-z-trocken.webp", cv2.resize(i[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 92])
    masken = {}
    for k, (x, y, seite) in AUSSCHNITTE.items():
        i = voll.copy()
        if k in DINGE: d, dx, fuss, br, sp = DINGE[k]; m = legen(i, d, dx, fuss, br, sp, (40, 46, 70))
        if k == "ende":                                                                                               # das Wasser sprudelt
            m = np.zeros((H, B), np.float32); cv2.ellipse(m, *BECKEN, 0, 0, 360, 1, -1); f = i.copy()
            for s_ in (-1, 1):
                for w_, h_ in ((22, 46), (40, 40), (58, 30)): cv2.ellipse(f, (453 + s_ * w_ // 2, 520), (w_ // 2, h_), 0, 180, 360, (246, 240, 226), 4, cv2.LINE_AA)
                cv2.ellipse(f, (453 + s_ * 42, 548), (18, 7), 0, 0, 360, (240, 232, 212), 3, cv2.LINE_AA)
            cv2.line(f, (453, 522), (453, 468), (250, 246, 236), 7, cv2.LINE_AA); i = cv2.addWeighted(f, .8, i, .2, 0); cv2.rectangle(m, (392, 462), (514, 545), 1, -1)
        masken[k] = m > .3
        cv2.imwrite(f"garten/bau/vorgabe/rosen-z-{k}.webp", cv2.resize(i[y:y + seite, x:x + seite], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 92])
    np.savez_compressed("garten/bau/vorgabe/rosen-z-masken.npz", **masken)

# Rosenstöcke im leeren Garten: x, Fuß, Höhe, Breite, Zahl der Stiele. Im ganzen Bild wischt die KI sie weg, deshalb vergrößerte Ausschnitte (0,4)
STOECKE = ((655, 1530, 84, 96, 4), (765, 1490, 104, 122, 5), (890, 1515, 112, 130, 5), (985, 1580, 92, 96, 4), (735, 1625, 92, 112, 5), (865, 1665, 108, 128, 5),
           (62, 1125, 88, 104, 5), (195, 1105, 100, 124, 5), (310, 1165, 88, 104, 4), (120, 1225, 88, 112, 5), (55, 1470, 84, 96, 4), (950, 1120, 84, 104, 4))
BEETE = {"beet1": (512, 1330, 512), "beet2": (0, 940, 400), "beet2b": (0, 1300, 320), "beet3": (704, 900, 320)}

def erdgrund():
    """Fertiges Bild mit der nackten Erde aus blatt/rosen/leer-erde.webp in den Beeten."""
    voll = bild(); leer = cv2.imread("garten/bau/blatt/rosen/leer-erde.webp"); m = np.maximum.reduce([vieleck(voll.shape, f) for f in ZONEN.values()])
    leer = angleichen(leer, voll, cv2.dilate(m, np.ones((61, 61), np.uint8)) < 1)
    return weich(voll, m, leer, 6)

def strauch(i, x, y, hoch, breit, zahl, seed):
    """Zurückgeschnittene Rose: dünne, gebogene Stiele mit Seitentrieben, unten dunkel, oben rötlich, kleine Austriebe."""
    r = np.random.default_rng(seed); s = np.zeros((H, B), np.uint8); cv2.ellipse(s, (x + 20, y + 5), (int(breit * .46), 11), 8, 0, 360, 1, -1); i = weich(i, s, (i * .66).astype(np.uint8), 5)
    def zweig(p, q, d0, d1, aus):
        m = (p + q) / 2 + r.normal(0, 7, 2); w = np.linspace(0, 1, 16)[:, None]; k = (1 - w) ** 2 * p + 2 * w * (1 - w) * m + w ** 2 * q
        for n in range(15):
            t = n / 15; f = np.array((38, 58, 82)) * (1 - t) + np.array((62, 82, 128)) * t
            cv2.line(i, tuple(int(v) for v in k[n]), tuple(int(v) for v in k[n + 1]), f.tolist(), max(2, round(d0 + (d1 - d0) * t)), cv2.LINE_AA)
        for n in r.choice(np.arange(5, 16), aus, replace=False):
            o = k[n] + r.normal(0, 3, 2); cv2.ellipse(i, tuple(int(v) for v in o), (7, 4), r.uniform(0, 180), 0, 360, (72, 142, 128) if r.random() < .75 else (74, 92, 164), -1, cv2.LINE_AA)
        return k
    for n in range(zahl):
        t = (n + r.uniform(.25, .75)) / zahl - .5
        k = zweig(np.array([x + t * breit * .22, y + r.normal() * 3]), np.array([x + t * breit * 1.05, y - hoch * r.uniform(.62, 1) * (1 - abs(t) * .4)]), 7, 3, 4)
        if r.random() < .75: o = k[r.integers(6, 10)]; zweig(o, o + [np.sign(t + .01) * hoch * r.uniform(.2, .34), -hoch * r.uniform(.2, .34)], 4, 2, 2)
    return i

def stoecke():
    i = erdgrund()
    for n, s in enumerate(STOECKE): i = strauch(i, *s, n + 90)
    cv2.imwrite("garten/bau/vorgabe/rosen-z-stoecke.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
    for k, (x, y, s) in BEETE.items(): cv2.imwrite(f"garten/bau/vorgabe/rosen-z-{k}.webp", cv2.resize(i[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 92])

# Große und kleine Dinge, die ins ganze Bild gehören (22.12.2026). Daniel: Der Rosenbogen fügt sich schlecht ein, statt des Korbs die Glaskugel.
# Beide werden grob in der Sicht des Bildes gezeichnet (Tiefe 0,62 und Höhe 0,78 der Breite, gemessen am Brunnen) und im ganzen Bild übermalt, wie die Enten im Teich.
BOGEN = dict(mitte=478, fuss=378, innen=92, hoch=190, tief=92)
KUGEL = (252, 806, 37)                                      # Mitte x, y, Halbmesser; der Stab reicht 40 Punkte darunter

def bogenlinie(r, tief=0, n=60):
    b = BOGEN; w = np.linspace(np.pi, 0, n); g = np.stack([b["mitte"] + r * np.cos(w), b["fuss"] - .78 * (b["hoch"] + r * np.sin(w)) - .62 * tief], 1)
    return np.vstack([[[b["mitte"] - r, b["fuss"] - .62 * tief]], g, [[b["mitte"] + r, b["fuss"] - .62 * tief]]])

def rosenlaub(i, m, punkte, seed):
    """Laub und Rosen aus den gemalten Rosenbüschen des Bildes auf die Stellen setzen, unregelmäßig."""
    voll = bild(); r = np.random.default_rng(seed)
    quellen = [(700, 405, 26), (747, 407, 26), (776, 453, 25), (820, 404, 28), (855, 495, 27), (892, 441, 26), (745, 519, 22), (924, 519, 24), (696, 472, 24), (752, 728, 29), (822, 758, 27), (660, 830, 26), (715, 786, 28), (795, 838, 26)]
    for x, y, g in punkte:                                                                                     # Blätter
        for _ in range(int(g)):
            p = np.array([x, y]) + r.normal(0, 13, 2); f = np.array([(52, 78, 62), (60, 96, 78), (70, 118, 98), (44, 62, 50)][r.integers(4)]) + r.normal(0, 5, 3)
            e = (int(r.uniform(8, 14)), int(r.uniform(5, 8))); w = r.uniform(0, 180); cv2.ellipse(i, tuple(int(v) for v in p), e, w, 0, 360, f.tolist(), -1, cv2.LINE_AA); cv2.ellipse(m, tuple(int(v) for v in p), e, w, 0, 360, 1, -1)
    for x, y, g in punkte:
        if r.random() > .62: continue
        qx, qy, h = quellen[r.integers(len(quellen))]; q = voll[qy - h:qy + h, qx - h:qx + h]; z = int(r.uniform(28, 44)); q = cv2.resize(q, (z, z), interpolation=cv2.INTER_AREA)
        a = lab(q); k = ((a[..., 1] > 12)).astype(np.uint8); k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(np.float32)[..., None]
        px, py = int(x + r.normal() * 7) - z // 2, int(y + r.normal() * 7) - z // 2
        if px < 0 or py < 0: continue
        o = np.s_[py:py + z, px:px + z]; i[o] = (i[o] * (1 - k) + q * k).astype(np.uint8); m[o] = np.maximum(m[o], k[..., 0].astype(np.uint8))

def gross():
    i = bild(); b = BOGEN; m = np.zeros((H, B), np.uint8); sch = np.zeros((H, B), np.uint8)
    # Schatten auf dem Boden, Licht von links oben
    for r_ in (b["innen"], b["innen"] + 20):
        for tief in (0, b["tief"]):
            q = bogenlinie(r_, tief); fuss = b["fuss"] - .62 * tief; h = fuss - q[:, 1]; s_ = np.stack([q[:, 0] + h * .62, fuss + h * .16], 1).astype(np.int32); cv2.polylines(sch, [s_], False, 1, 20)
    i = weich(i, sch, (i * np.array([.74, .66, .62])).astype(np.uint8), 4)
    def holz(q, dick, f, versatz=0):
        cv2.polylines(i, [np.int32(q)], False, f, dick, cv2.LINE_AA); cv2.polylines(m, [np.int32(q)], False, 1, dick)
    hinten, vorn = bogenlinie(b["innen"] + 8, b["tief"]), bogenlinie(b["innen"] + 8)
    holz(hinten, 13, (104, 128, 142))
    for k in range(8, len(vorn) - 8, 6): holz(np.array([vorn[k], hinten[k]]), 7, (122, 148, 162))                 # Querlatten oben
    # Bewuchs: links dicht vom Boden bis über den Scheitel, rechts lückig
    r = np.random.default_rng(12); punkte = []
    for k in range(len(vorn)):
        t = k / (len(vorn) - 1); dicht = .95 if t < .62 else .55
        for tief in np.linspace(0, 1, 4):
            if r.random() < dicht: p = vorn[k] * (1 - tief) + hinten[k] * tief + r.normal(0, 5, 2); punkte.append((p[0], p[1] - 4, 5))
    for y in np.linspace(b["fuss"] - 4, b["fuss"] - 148, 9): punkte.append((b["mitte"] - b["innen"] - 14 + r.normal() * 6, y, 6))
    for y in (b["fuss"] - 6, b["fuss"] - 26, b["fuss"] - 60, b["fuss"] - 118, b["fuss"] - 138): punkte.append((b["mitte"] + b["innen"] + 16 + r.normal() * 5, y, 4))
    punkte = [punkte[k] for k in r.permutation(len(punkte))]; hinter = [p for p in punkte if r.random() < .75]; rosenlaub(i, m, hinter, 5)
    holz(vorn, 15, (134, 160, 174)); holz(vorn - [3, 1], 6, (168, 190, 200))                                       # vorderer Bogen aus altem, hellem Holz
    vor = [(vorn[k][0] + r.normal() * 7, vorn[k][1] + r.normal() * 7, 4) for k in (3, 9, 14, 21, 26, 33, 41, 52)] + [(b["mitte"] - b["innen"] - 8, b["fuss"] - y, 5) for y in (10, 52, 104)] + [(b["mitte"] + b["innen"] + 8, b["fuss"] - 14, 4)]
    rosenlaub(i, m, vor, 8)
    # Glaskugel auf einem Holzstab, von schräg oben
    x, y, q = KUGEL; k = np.zeros((H, B), np.uint8); s = np.zeros((H, B), np.uint8); cv2.ellipse(s, (x + 44, y + 52), (38, 19), 8, 0, 360, 1, -1); cv2.line(s, (x + 2, y + 74), (x + 30, y + 58), 1, 7)
    i = weich(i, s, (i * np.array([.62, .56, .54])).astype(np.uint8), 4)
    cv2.line(i, (x, y + 20), (x, y + 76), (66, 96, 124), 11, cv2.LINE_AA); cv2.line(i, (x - 3, y + 20), (x - 3, y + 74), (92, 128, 156), 4, cv2.LINE_AA); cv2.line(k, (x, y + 20), (x, y + 76), 1, 11)
    for d, f in ((q, (112, 92, 44)), (q - 4, (140, 116, 58))): cv2.circle(i, (x, y), d, f, -1, cv2.LINE_AA)
    for (dx, dy), (a_, b_), w, f in (((-4, -10), (25, 17), -12, (172, 152, 92)), ((-9, -15), (14, 9), -20, (206, 192, 140)), ((10, 15), (20, 9), -14, (104, 128, 124)), ((13, 19), (11, 5), -16, (120, 140, 176))): cv2.ellipse(i, (x + dx, y + dy), (a_, b_), w, 0, 360, f, -1, cv2.LINE_AA)
    cv2.ellipse(i, (x - 13, y - 18), (7, 4), -28, 0, 360, (238, 238, 226), -1, cv2.LINE_AA); cv2.circle(k, (x, y), q, 1, -1)
    cv2.imwrite("garten/bau/vorgabe/rosen-z-gross.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94]); np.savez_compressed("garten/bau/vorgabe/rosen-z-gross-masken.npz", bogen=m > 0, kugel=k > 0, schatten=(sch > 0) | (s > 0))

def licht(i):
    """Heller als beim Teich: Der Rosengarten kam dunkler und bräunlicher aus der KI als das Maßstabsbild. Für Grund und Ebenen gleich."""
    a = lab(np.clip(i, 0, 255)); l = a[..., 0] / 100; a[..., 0] = 100 * (l + .34 * l * (1 - l) * l ** .35 - .012); a[..., 1] = a[..., 1] * 1.24 + .4; a[..., 2] = a[..., 2] * 1.18 - 1
    return bgr(a).astype(np.float32)

def ausschnitt(name, x, y, s, vorbild, frei=None):
    """Übermalten Ausschnitt an seine Stelle legen, grobe Farbe wie im Vorbild (gemessen, wo nichts Neues steht)."""
    a = cv2.resize(cv2.imread(f"garten/bau/blatt/rosen/{name}.webp"), (s, s), interpolation=cv2.INTER_AREA).astype(np.float32); o = np.s_[y:y + s, x:x + s]
    v = vorbild[o].astype(np.float32); g = np.ones((s, s), np.float32) if frei is None else frei[o].astype(np.float32); w = s / 8
    d = cv2.GaussianBlur((v - a) * g[..., None], (0, 0), w) / (cv2.GaussianBlur(g, (0, 0), w)[..., None] + 1e-3)
    i = vorbild.astype(np.float32).copy(); i[o] = np.clip(a + d, 0, 255)
    m = np.zeros((H, B), np.float32); r = 14; m[y + (r if y else 0):y + s - r, x + (r if x else 0):x + s - (r if x + s < B else 0)] = 1
    return i, cv2.GaussianBlur(m, (0, 0), 6)

def kugel(quelle, x=250, y=802, g=.68):
    """Glaskugel mit Stab aus der Übermalung, kleiner als die KI sie malte, mit eigenem Schatten nach rechts unten."""
    k0 = (247, 774, 62); a = quelle[690:950, 170:330].astype(np.float32); m = np.zeros(a.shape[:2], np.float32)
    cv2.circle(m, (k0[0] - 170, k0[1] - 690), k0[2], 1, -1, cv2.LINE_AA); cv2.fillPoly(m, [np.array([(68, 146), (89, 146), (86, 232), (75, 232)], np.int32)], 1, cv2.LINE_AA)
    q = lab(a.astype(np.uint8)); q[..., 0] = q[..., 0] * 1.06 + 2; q[..., 1] = q[..., 1] * .7 - 5; q[..., 2] = q[..., 2] * .75 - 11; r = np.zeros_like(m); cv2.circle(r, (k0[0] - 170, k0[1] - 690), k0[2], 1, -1)
    a = a * (1 - r[..., None]) + bgr(q) * r[..., None]                                                               # blauer, sonst verschwindet sie auf dem Handy im Pflaster
    n = (round(a.shape[1] * g), round(a.shape[0] * g)); a, m = (cv2.resize(q, n, interpolation=cv2.INTER_AREA) for q in (a, m)); x0, y0 = round(x - (k0[0] - 170) * g), round(y - (k0[1] - 690) * g)
    b_ = np.zeros((H, B, 3), np.float32); al = np.zeros((H, B), np.float32); o = np.s_[y0:y0 + n[1], x0:x0 + n[0]]; b_[o] = a; al[o] = cv2.GaussianBlur(m, (0, 0), .7)
    fx, fy = round(x + 4 * g), round(y + 148 * g); s = np.zeros((H, B), np.float32)
    cv2.line(s, (fx, fy), (fx + 34, fy + 9), 1, 7, cv2.LINE_AA); cv2.ellipse(s, (fx + 58, fy + 14), (32, 17), 8, 0, 360, 1, -1, cv2.LINE_AA); cv2.ellipse(s, (fx + 1, fy), (9, 4), 0, 0, 360, 1, -1, cv2.LINE_AA)
    s = cv2.GaussianBlur(s, (0, 0), 2.2) * .62; ges = al + (1 - al) * s
    return (b_ * al[..., None] + np.array([46, 44, 70]) * ((1 - al) * s)[..., None]) / np.maximum(ges, 1e-4)[..., None], ges

def schmal(i):
    """Weg unten von 290 auf 160 verengen, damit er in die Lücke der Terrassenmauer passt (22.12.2026). Für Grund und Ebenen gleich."""
    yy, xx = np.mgrid[:H, :B].astype(np.float32); y = np.arange(H); t = np.clip((y - 1610) / 211, 0, 1); t = t * t * (3 - 2 * t); s = xx.copy()
    links = np.interp(y, [1600, 1650, 1700, 1726, 1750, 1800, 1826, 1856], [240, 248, 272, 296, 326, 368, 382, 396]); rechts = np.interp(y, [1600, 1650, 1700, 1726, 1750, 1800, 1826, 1856], [480, 500, 532, 565, 590, 628, 655, 690])
    for k in range(1611, H): s[k] = np.interp(xx[k], [0, links[k] + 66 * t[k], rechts[k] - 47 * t[k], B - 1], [0, links[k], rechts[k], B - 1])
    return cv2.remap(i.astype(np.float32), s, yy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

def ebenen():
    voll = bild(); z = np.load("garten/bau/vorgabe/rosen-z-masken.npz"); grund = erdgrund().astype(np.float32); zonen = {}
    for k, f in ZONEN.items(): zonen[k] = vieleck(voll.shape, f).astype(np.float32)
    beete = cv2.dilate(np.maximum.reduce(list(zonen.values())), np.ones((25, 25), np.uint8)); beete = cv2.GaussianBlur(beete, (0, 0), 5)
    for k, (x, y, s) in BEETE.items():
        q, m = ausschnitt(k, x, y, s, erdgrund()); m = (m * beete)[..., None]; grund = grund * (1 - m) + q * m
    becken = np.zeros((H, B), np.float32); cv2.ellipse(becken, *BECKEN, 0, 0, 360, 1, -1); nass = np.maximum(becken, z["ende"].astype(np.float32))
    q, _ = ausschnitt("trocken", *AUSSCHNITTE["ende"], voll, cv2.dilate(nass, np.ones((21, 21), np.uint8)) < .5); m = cv2.GaussianBlur(becken, (0, 0), 2)[..., None]; grund = grund * (1 - m) + q * m
    # Schatten des Rosenbuschs auf dem Weg: ohne Busch liegt dort Sand (Stück von rechts oben)
    f = vieleck(voll.shape, [(322, 1322), (398, 1212), (412, 1186), (440, 1186), (482, 1215), (476, 1275), (420, 1362), (312, 1362)]).astype(np.float32)
    f = cv2.GaussianBlur(f, (0, 0), 3)[..., None]; grund = grund * (1 - f) + np.roll(grund, (42, -92), (0, 1)) * f
    ziel = "garten/bau/teile/rosen"; os.makedirs(ziel, exist_ok=True); plan = {"ebenen": []}
    def sichern(name, b_, alpha, **mehr):
        b_, alpha = schmal(b_), schmal(alpha)
        ys, xs = np.where(alpha > .01); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        cv2.imwrite(f"{ziel}/{name}.webp", np.dstack([licht(b_), np.clip(alpha, 0, 1) * 255])[y0:y1, x0:x1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
        plan["ebenen"].append(dict(name=name, x=int(x0), y=int(y0), b=int(x1 - x0), h=int(y1 - y0), **mehr))
    cv2.imwrite(f"{ziel}/grund.webp", licht(schmal(grund)).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    def rand(m, r, w): return cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))), (0, 0), w)
    for k in ZONEN: sichern(k, voll.astype(np.float32), rand(zonen[k], 41, 6), art="pflicht")
    q, _ = ausschnitt("ende", *AUSSCHNITTE["ende"], voll, cv2.dilate(nass, np.ones((21, 21), np.uint8)) < .5)
    for x in (412, 497):                                                                                              # die KI malte die Ringe im Wasser wie Reifen
        k = np.zeros((H, B), np.uint8); cv2.ellipse(k, (x, 549), (23, 14), 0, 0, 360, 1, -1); o = np.s_[525:573, x - 34:x + 34]
        q[o] = weich(q[o], k[o], cv2.GaussianBlur(cv2.inpaint(q[o].astype(np.uint8), k[o], 5, cv2.INPAINT_TELEA), (0, 0), 1), 2)
    sichern("brunnen", q, rand(nass, 5, 2), art="pflicht")
    def knapp(name, m, versatz=(6, 7), kraft=.4, r=3):
        x, y, s = AUSSCHNITTE[name]; q, _ = ausschnitt(name, x, y, s, voll, cv2.dilate(m, np.ones((31, 31), np.uint8)) < .5)
        a = rand(m, r, 1.2); sch = cv2.GaussianBlur(np.roll(m, versatz, (0, 1)), (0, 0), 6) * kraft; al = a + (1 - a) * sch
        return (q * a[..., None] + np.array([38, 44, 66]) * ((1 - a) * sch)[..., None]) / np.maximum(al, 1e-4)[..., None], al
    for n, k in ((1, "klein1"), (3, "klein3")): sichern(k, *knapp(k, z[k].astype(np.float32)), art="freiwillig", ab=n)
    # Kugel und Bogen kommen aus einer leichten Übermalung des ganzen Bilds, mit weichem Rand samt Schatten übernommen
    g = np.load("garten/bau/vorgabe/rosen-z-gross-masken.npz"); mk, mb = g["kugel"].astype(np.float32), g["bogen"].astype(np.float32); sch = g["schatten"].astype(np.float32)
    gross_ = cv2.imread("garten/bau/blatt/rosen/gross.webp"); neu = np.maximum(np.maximum(mk, mb), sch)
    gross_ = angleichen(gross_, voll, cv2.dilate(neu, np.ones((41, 41), np.uint8)) < .5)
    fest = 1 - rand(np.maximum.reduce(list(zonen.values())), 41, 6)                                                   # wo sich der Grund durch Üben ändert, nur knapp ausschneiden
    sichern("klein2", *kugel(gross_), art="freiwillig", ab=2)
    unten = np.zeros((H, B), np.float32); unten[600:] = 1
    q = lab(gross_.astype(np.uint8)); bl = ((q[..., 1] > 17) & (cv2.dilate(mb, np.ones((45, 45), np.uint8)) > .5)).astype(np.uint8)            # Blüten, die die KI über die Vorlage hinaus malte
    n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(bl, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))); bl = np.isin(l, [k for k in range(1, n) if st[k, 4] > 60]).astype(np.float32); mb = np.maximum(mb, bl)
    sichern("bogen", gross_, np.maximum(rand(mb, 7, 1.5), rand(np.maximum(mb, sch * (1 - unten)), 23, 7) * fest * np.clip((np.arange(H)[:, None] - 104) / 20, 0, 1)), art="alles")
    json.dump(plan, open(f"{ziel}/plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)

def bauen(namen):
    """Einen Zustand zusammensetzen, so wie die App es täte."""
    ziel = "garten/bau/teile/rosen"; i = cv2.imread(f"{ziel}/grund.webp").astype(np.float32)
    for e in json.load(open(f"{ziel}/plan.json", encoding="utf-8"))["ebenen"]:
        if e["name"] not in namen: continue
        t = cv2.imread(f"{ziel}/{e['name']}.webp", cv2.IMREAD_UNCHANGED).astype(np.float32); a = t[..., 3:] / 255; s = np.s_[e["y"]:e["y"] + e["h"], e["x"]:e["x"] + e["b"]]
        i[s] = i[s] * (1 - a) + t[..., :3] * a
    return np.clip(i, 0, 255).astype(np.uint8)

if __name__ == "__main__":
    if sys.argv[1] == "vorlagen": vorlagen()
    if sys.argv[1] == "stoecke": stoecke()
    if sys.argv[1] == "gross": gross()
    if sys.argv[1] == "ebenen": ebenen()
