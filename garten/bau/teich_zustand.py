# Zustände des Seerosenteichs aus dem fertigen Bild (17.12.2026, Vorschlag von Claude)
#   python garten/bau/teich_zustand.py vorlagen            -> vorgabe/teich-z-leer.webp, teich-z-dinge.webp (grob, zum Übermalen)
#   python garten/bau/teich_zustand.py ebenen <leer> <dinge>  -> geruest-Bilder in teile/teich/
# Das fertige Bild bleibt unangetastet. Aus den Übermalungen wird nur die jeweilige Stelle übernommen, mit weichem Rand.
import json, os, sys
from grundlage import *
VOLL = "garten/bau/blatt/teich/voll.webp"
B, H = 1024, 1856
ZONEN = {"eins": [(590, 1130), (690, 1085), (1024, 1060), (1024, 1612), (870, 1610), (700, 1640), (580, 1500), (590, 1300)],
         "zwei": [(0, 835), (110, 830), (330, 855), (405, 950), (400, 1060), (335, 1125), (250, 1172), (90, 1180), (0, 1174)],
         "drei": [(705, 440), (850, 415), (1024, 420), (1024, 650), (860, 655), (720, 610)]}
# junge Blätter, mit denen der Teich am Anfang schwimmt: x, y, halbe Breite, Richtung des Einschnitts
BLAETTER = [(660, 1445, 40, 20), (815, 1290, 30, 140), (905, 1480, 36, 250), (160, 960, 32, 30), (255, 1030, 24, 200), (90, 1065, 22, 100), (815, 535, 28, 60), (925, 590, 22, 190)]
#        Bild        x    Fuß  Breite spiegeln Mindestzahl freiwilliger Übungen
DINGE = [([("ente", 790, 1050, 130, 0)], 1), ([("frosch", 596, 1540, 150, 0)], 2), ([("ente", 34, 1300, 128, 1)], 3), ([("frosch", 298, 985, 108, 1)], 4),
         ([("ente", 12, 1352, 58, 1), ("ente", 84, 1368, 54, 1)], 5), ([("frosch", 792, 1148, 98, 0)], 6), ([("ente", 430, 1440, 118, 0)], 7)]
BOOT = ("boot", 60, 735, 285)

def legen(i, datei, x, fuss, breite, spiegeln=0):
    t = cv2.imread(datei, cv2.IMREAD_UNCHANGED); t = t[:, ::-1] if spiegeln else t
    h = round(t.shape[0] * breite / t.shape[1]); t = cv2.resize(t, (breite, h), interpolation=cv2.INTER_AREA).astype(np.float32)
    y = fuss - h; x0, x1 = max(0, x), min(B, x + breite); t = t[:, x0 - x:x1 - x]; a = t[..., 3:] / 255
    z = np.zeros((H, B), np.float32); z[y:fuss, x0:x1] = t[..., 3]                                         # weicher Schatten im Wasser
    z = cv2.GaussianBlur(np.roll(z, (6, 5), (0, 1)), (0, 0), 5)[..., None] / 255 * .4
    i[:] = (i * (1 - z) + np.array([58, 44, 26]) * z).astype(np.uint8)
    t[..., :3] = t[..., :3] * .84 + cv2.GaussianBlur(i, (0, 0), 40)[y:fuss, x0:x1] * .16      # etwas Licht der Umgebung
    i[y:fuss, x0:x1] = i[y:fuss, x0:x1] * (1 - a) + t[..., :3] * a
    m = np.zeros((H, B), np.float32); m[y:fuss, x0:x1] = a[..., 0]
    return m

def vorlagen():
    voll = cv2.imread(VOLL); i = voll.copy()
    for k, f in ZONEN.items(): i = wasser(i, vieleck(i.shape, f), 10)
    for x, y, q, w in BLAETTER:
        cv2.ellipse(i, (x + 5, y + 7), (q, int(q * .62)), 0, 0, 360, (74, 60, 44), -1, cv2.LINE_AA)
        cv2.ellipse(i, (x, y), (q, int(q * .62)), 0, w + 18, w + 342, (84, 150, 136), -1, cv2.LINE_AA)
        cv2.ellipse(i, (x - q // 5, y - q // 6), (int(q * .55), int(q * .3)), 0, 0, 360, (112, 176, 160), -1, cv2.LINE_AA)
    cv2.imwrite("garten/bau/vorgabe/teich-z-leer.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
    i = voll.copy(); masken = []
    for stuecke, ab in DINGE: masken.append(np.maximum.reduce([legen(i, f"garten/bau/teile/stile/g-{n}.webp", x, f, b, s) for n, x, f, b, s in stuecke]))
    masken.append(legen(i, "garten/bau/teile/stile/g-boot.webp", *BOOT[1:]))
    r = np.random.default_rng(3); m = np.zeros((H, B), np.float32)                        # Blumenkästen außen an beiden Geländern
    for x0, y0, x1, y1 in [(432, 285, 444, 520), (606, 285, 634, 520)]:
        for k in range(150):
            t = r.uniform(); s = -1 if x0 < 500 else 1; x = x0 + (x1 - x0) * t + s * r.uniform(0, 30); y = y0 + (y1 - y0) * t + r.normal() * 8
            farbe = (60, 118, 70) if k < 95 else ((62, 62, 214) if r.random() < .7 else (140, 130, 238)); q = r.uniform(6, 11) if k < 95 else r.uniform(5, 8)
            farbe = [int(np.clip(v + r.normal() * 14, 0, 255)) for v in farbe]
            cv2.ellipse(i, (int(x), int(y)), (int(q), int(q * .8)), r.uniform(0, 180), 0, 360, farbe, -1, cv2.LINE_AA); cv2.circle(m, (int(x), int(y)), int(q) + 4, 1, -1)
    masken.append(m)
    cv2.imwrite("garten/bau/vorgabe/teich-z-dinge.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
    np.savez_compressed("garten/bau/vorgabe/teich-z-masken.npz", *[(m > .3) for m in masken])

FROESCHE = {1: (510, 1330), 3: (190, 790), 5: (680, 960)}; AUS = 320        # Ausschnitte, vergrößert übermalt, sonst werden Frösche zu Vögeln

def froesche():
    i = cv2.imread(VOLL)
    for n, (x, y) in FROESCHE.items():
        for s in DINGE[n][0]: legen(i, "garten/bau/teile/stile/g-frosch.webp", *s[1:])
        a = cv2.cvtColor(cv2.resize(i[y:y + AUS, x:x + AUS], (1024, 1024), interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2HSV).astype(np.float32)
        g = (a[..., 0] > 32) & (a[..., 0] < 75) & (a[..., 1] > 150); a[g, 1] *= .82; a[g, 2] *= .92
        cv2.imwrite(f"garten/bau/vorgabe/teich-frosch{n}.webp", cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_HSV2BGR), [cv2.IMWRITE_WEBP_QUALITY, 92])

def angleichen(neu, voll, gueltig):
    """Grobe Farbe des übermalten Bilds an das fertige angleichen, gemessen nur dort, wo beide dasselbe zeigen."""
    g = gueltig.astype(np.float32); s = 70
    n = cv2.GaussianBlur(g, (0, 0), s)[..., None] + 1e-4
    d = cv2.GaussianBlur((voll.astype(np.float32) - neu.astype(np.float32)) * g[..., None], (0, 0), s) / n
    return np.clip(neu.astype(np.float32) + d, 0, 255)

def ebenen(leerdatei, dingedatei):
    voll = cv2.imread(VOLL); leer, dinge = cv2.imread(leerdatei), cv2.imread(dingedatei)
    z = np.load("garten/bau/vorgabe/teich-z-masken.npz"); masken = [z[k].astype(np.float32) for k in z.files]
    nass = (np.arange(H)[:, None] > 400) & (pflanzen(voll) == 0)
    steine = cv2.dilate(pflanzen(voll), np.ones((9, 9), np.uint8)) > 0
    for f in ([(0, 1085), (335, 1085), (335, 1125), (250, 1180), (0, 1185)], [(870, 1470), (1024, 1460), (1024, 1612), (870, 1610)]):
        leer = wasser(leer, vieleck(leer.shape, f), 8)                  # Reste der großen Blätter
    leer = angleichen(leer, voll, nass & ~steine)
    dinge = angleichen(dinge, voll, nass & ~steine & (cv2.dilate(np.maximum.reduce(masken), np.ones((41, 41), np.uint8)) < .5))
    ziel = "garten/bau/teile/teich"; os.makedirs(ziel, exist_ok=True); plan = {"ebenen": []}
    grund = voll.astype(np.float32); zonen = {}
    for k, f in ZONEN.items():
        m = cv2.GaussianBlur(vieleck(voll.shape, f).astype(np.float32), (0, 0), 14)[..., None]; zonen[k] = m
        grund = grund * (1 - m) + leer * m
    def sichern(name, bild, alpha, **mehr):
        alpha = alpha[..., 0] if alpha.ndim == 3 else alpha
        ys, xs = np.where(alpha > .01); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        aus = np.dstack([np.clip(bild, 0, 255), alpha * 255])[y0:y1, x0:x1].astype(np.uint8)
        cv2.imwrite(f"{ziel}/{name}.webp", aus, [cv2.IMWRITE_WEBP_QUALITY, 88])
        plan["ebenen"].append(dict(name=name, x=int(x0), y=int(y0), b=int(x1 - x0), h=int(y1 - y0), **mehr))
    cv2.imwrite(f"{ziel}/grund.webp", np.clip(grund, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    for k in ZONEN: sichern(k, voll.astype(np.float32), np.clip(zonen[k] * 1.02, 0, 1), art="pflicht")
    def rand(m, r, w): return cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))), (0, 0), w)
    sichern("bruecke", dinge, rand(masken[-1], 9, 3), art="pflicht")
    for n, (st, ab) in enumerate(DINGE): sichern(f"klein{n + 1}", dinge, rand(masken[n], 39, 8), art="freiwillig", ab=ab)
    sichern("boot", dinge, rand(masken[-2], 45, 9), art="alles")
    json.dump(plan, open(f"{ziel}/plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)

def bauen(namen):
    """Einen Zustand zusammensetzen, so wie die App es täte."""
    ziel = "garten/bau/teile/teich"; i = cv2.imread(f"{ziel}/grund.webp").astype(np.float32)
    for e in json.load(open(f"{ziel}/plan.json", encoding="utf-8"))["ebenen"]:
        if e["name"] not in namen: continue
        t = cv2.imread(f"{ziel}/{e['name']}.webp", cv2.IMREAD_UNCHANGED).astype(np.float32); a = t[..., 3:] / 255; s = np.s_[e["y"]:e["y"] + e["h"], e["x"]:e["x"] + e["b"]]
        i[s] = i[s] * (1 - a) + t[..., :3] * a
    return np.clip(i, 0, 255).astype(np.uint8)

if __name__ == "__main__":
    if sys.argv[1] == "vorlagen": vorlagen()
    if sys.argv[1] == "froesche": froesche()
    if sys.argv[1] == "ebenen": ebenen(*sys.argv[2:4])
