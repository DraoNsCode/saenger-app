# Zustände des Rosengartens aus dem fertigen Bild (22.12.2026, Vorschlag von Claude), gleicher Weg wie teich_zustand.py
#   python garten/bau/rosen_zustand.py vorlagen   -> vorgabe/rosen-z-*.webp: grob, zum Übermalen (leer 0,6; Ausschnitte 0,4 bis 0,45)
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
AUSSCHNITTE = {"klein1": (395, 1340, 320), "klein2": (90, 660, 320), "klein3": (540, 860, 320), "bogen": (240, 0, 500), "ende": (290, 400, 320)}
DINGE = {"klein1": ("garten/bau/teile/stile/g-rotkehlchen.webp", 488, 1578, 118, 0), "klein3": ("garten/bau/teile/stile/g-rotkehlchen.webp", 640, 1104, 112, 1), "bogen": ("garten/bau/teile/stile/g-bogen.webp", 322, 352, 336, 0)}

def bild(): # verstreute Blüten außerhalb der drei Gruppen werden Blattgrün, sonst sieht man nicht, was ein Rosenbeet ist
    i = cv2.imread(VOLL); a = lab(i); yy, xx = np.mgrid[:H, :B]
    wo = ((xx > 850) & (yy > 225) & (yy < 345) & (a[..., 1] > 11)) | ((xx < 170) & (yy > 290) & (yy < 720) & (a[..., 1] > 13))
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
        if k == "klein2":                                                                                             # Korb mit geschnittenen Rosen
            m = np.zeros((H, B), np.float32); r = np.random.default_rng(8)
            for f, b_, c in (((262, 880), (62, 26), (40, 46, 66)),): cv2.ellipse(i, f, b_, 0, 0, 360, c, -1, cv2.LINE_AA)
            cv2.fillPoly(i, [np.array([(190, 830), (300, 830), (286, 882), (204, 882)], np.int32)], (70, 122, 172), cv2.LINE_AA); cv2.ellipse(i, (245, 882), (41, 11), 0, 0, 180, (62, 108, 154), -1, cv2.LINE_AA)
            for yy in range(838, 884, 9): cv2.line(i, (196, yy), (294, yy), (52, 94, 138), 2, cv2.LINE_AA)
            cv2.ellipse(i, (245, 832), (57, 62), 0, 180, 360, (58, 102, 148), 7, cv2.LINE_AA)
            for n in range(26):
                p = (int(r.uniform(194, 296)), int(r.uniform(806, 834))); c = [(66, 70, 206), (96, 196, 246), (178, 160, 240), (66, 122, 88)][n % 4]
                cv2.circle(i, p, int(r.uniform(9, 13)), c, -1, cv2.LINE_AA); cv2.circle(i, (p[0] - 2, p[1] - 2), 4, [int(min(255, v + 26)) for v in c], -1, cv2.LINE_AA)
            cv2.rectangle(m, (184, 764), (306, 896), 1, -1)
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

if __name__ == "__main__":
    if sys.argv[1] == "vorlagen": vorlagen()
    if sys.argv[1] == "stoecke": stoecke()
    if sys.argv[1] == "ebenen": ebenen()
