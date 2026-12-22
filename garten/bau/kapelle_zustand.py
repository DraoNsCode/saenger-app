# Zustände der Kapelle aus dem fertigen Bild (22.12.2026, Vorschlag von Claude)
#   python garten/bau/kapelle_zustand.py vorlagen  -> vorgabe/kapelle-z-*.webp: Fenster leuchten und Tür offen, Kletterrosen, Tauben
#   python garten/bau/kapelle_zustand.py ebenen    -> teile/kapelle/ aus den Übermalungen in blatt/kapelle/
# Das fertige Bild ist hier der leere Zustand: Fenster dunkel, Tür zu.
import sys
from werkzeug import *
from terrassen_zustand import greifen
import zustand as Z
NAME = "kapelle"
bogen_ = lambda x, u, b, h: [(x - b, u), (x - b, u - h), *[(x + b * np.cos(a), u - h + b * 1.25 * np.sin(a)) for a in np.linspace(np.pi, 2 * np.pi, 11)], (x + b, u)]
FENSTER = [bogen_(163, 818, 14, 58), bogen_(276, 826, 16, 60), bogen_(168, 454, 9, 52), bogen_(229, 454, 14, 50)]
TUER = bogen_(499, 934, 38, 134)
AUS = {"kapelle": (60, 590, 520), "turm": (90, 340, 200), "rosen": (340, 620, 360), "tauben": (200, 400, 250)}
TAUBEN = [(272, 508, 48, 0), (322, 506, 44, 1), (412, 502, 46, 1)]

def bild():
    i = cv2.imread("garten/bau/blatt/kapelle/voll-roh.webp"); m = leer(); [cv2.ellipse(m, (x, y), (a, b), 0, 0, 360, 1, -1) for x, y, a, b in PUNKTE]; return cv2.inpaint(i, m, 6, cv2.INPAINT_TELEA)
PUNKTE = [(666, 1327, 13, 13), (55, 1235, 14, 12), (98, 1236, 12, 12), (98, 1552, 26, 14)]                # verirrte Farbkleckse

def licht_an(i, m):
    """Warmes Licht: Fenster und offene Tür, Schein auf Wand, Schwelle und Weg."""
    voll = i.copy(); yy, xx = np.mgrid[:H, :B]
    def schein(x, y, a, b, k): nonlocal i; g = np.exp(-(((xx - x) / a) ** 2 + ((yy - y) / b) ** 2) * 1.6)[..., None] * k; i = np.clip(i + (np.array((120, 204, 255), float) - i) * g * (.35 + .65 * i / 255), 0, 255).astype(np.uint8)
    for x, y, a, b in ((163, 780, 60, 74), (276, 786, 60, 74), (166, 420, 36, 52), (229, 420, 40, 52), (503, 655, 50, 50), (499, 860, 100, 120)): schein(x, y, a, b, .34)
    s = vieleck((H, B), [(470, 934), (540, 934), (612, 984), (650, 1050), (662, 1120), (590, 1120), (570, 1050), (530, 990)]); i = weich(i, s, np.clip(i * .55 + np.array((120, 204, 255)) * .45, 0, 255).astype(np.uint8), 14)
    for p in FENSTER:
        p = np.array(p, float); c = p.mean(0); cv2.fillPoly(i, [np.int32(p)], (84, 188, 250), cv2.LINE_AA); cv2.fillPoly(m, [np.int32(p)], 1); cv2.fillPoly(i, [np.int32(c + (p - c) * [.6, .7] + [0, 6])], (160, 232, 255), cv2.LINE_AA); x0, x1, y0, y1 = p[:, 0].min(), p[:, 0].max(), p[:, 1].min(), p[:, 1].max()
        cv2.line(i, (int(c[0]), int(y0)), (int(c[0]), int(y1)), (62, 84, 120), 3, cv2.LINE_AA)
        for t in (.36, .68): cv2.line(i, (int(x0), int(y0 + (y1 - y0) * t)), (int(x1), int(y0 + (y1 - y0) * t)), (62, 84, 120), 3, cv2.LINE_AA)
    cv2.circle(i, (503, 655), 20, (90, 194, 250), -1, cv2.LINE_AA); cv2.circle(m, (503, 655), 22, 1, -1); cv2.circle(i, (503, 655), 12, (164, 234, 255), -1, cv2.LINE_AA); cv2.line(i, (483, 655), (523, 655), (62, 84, 120), 3, cv2.LINE_AA); cv2.line(i, (503, 635), (503, 675), (62, 84, 120), 3, cv2.LINE_AA)
    p = np.array(TUER, float); cv2.fillPoly(i, [np.int32(p)], (70, 160, 226), cv2.LINE_AA); cv2.fillPoly(m, [np.int32(p)], 1); cv2.fillPoly(i, [np.int32(np.array((499, 934)) + (p - (499, 934)) * [.62, .8])], (118, 206, 250), cv2.LINE_AA); cv2.ellipse(i, (499, 852), (18, 30), 0, 0, 360, (180, 240, 255), -1, cv2.LINE_AA)
    cv2.fillPoly(i, [np.int32([(478, 934), (520, 934), (508, 880), (490, 880)])], (92, 140, 196), cv2.LINE_AA)                                   # Mittelgang
    for s_ in (-1, 1): cv2.fillPoly(i, [np.int32([(499 + s_ * 38, 936), (499 + s_ * 38, 806), (499 + s_ * 34, 782), (499 + s_ * 27, 790), (499 + s_ * 26, 926)])], (44, 66, 112) if s_ < 0 else (34, 52, 92), cv2.LINE_AA)      # Türflügel nach innen offen
    for x in (491, 507): cv2.line(i, (x, 878), (x, 862), (226, 246, 255), 4, cv2.LINE_AA)
    return i

def rosen(i, m):
    """Kletterrosen links und rechts an der Tür hoch und darüber zusammen."""
    r = np.random.default_rng(12); bahn = []
    for s in (-1, 1): bahn.append(np.array([(499 + s * (62 + 7 * np.sin(t * 9 + s)), 934 - t * 150) for t in np.linspace(0, 1, 30)] + [(499 + s * 62 * np.cos(a) + r.normal() * 2, 786 - 66 * np.sin(a)) for a in np.linspace(.1, np.pi / 2 * (.96 if s < 0 else .8), 18)]))
    sch = leer(); [cv2.polylines(sch, [np.int32(b + [7, 6])], False, 1, 26) for b in bahn]; i = schatten(i, sch, .74, 4); punkte = []
    for b in bahn: cv2.polylines(i, [np.int32(b)], False, (58, 74, 92), 5, cv2.LINE_AA)
    for b in bahn:
        for n in range(150):
            p = b[r.integers(len(b))]; d = r.uniform(4, 17) * (1.15 - .4 * (n % 3 == 0)); w = r.uniform(0, 2 * np.pi); x, y = p[0] + np.cos(w) * d * .8, p[1] + np.sin(w) * d; blatt(i, x, y, r.uniform(5, 9), r.uniform(3, 5), r.uniform(0, 180), np.array([(56, 92, 62), (72, 118, 80), (92, 146, 104), (62, 104, 84)][r.integers(4)], float)); cv2.circle(m, (int(x), int(y)), 8, 1, -1)
        for p in b[1::4]: punkte.append((p[0] + r.normal() * 8, p[1] + r.normal() * 5, r.uniform(8, 12)))
    for x, y, q in punkte:
        for a, f in ((1, (118, 96, 206)), (.72, (150, 126, 232)), (.4, (186, 170, 246))): blatt(i, x - (1 - a) * 3, y - (1 - a) * 4, q * a, q * a * .9, r.uniform(0, 90), np.array(f, float) * r.uniform(.94, 1.05))
        cv2.circle(m, (int(x), int(y)), int(q + 1), 1, -1)
    return i

def tauben(i, m):
    p = "garten/bau/vorgabe/.klein.png"; t = cv2.imread("garten/bau/teile/klein-taube.webp", -1); t[..., :3] = np.clip(t[..., :3] * np.array([.96, .94, .97]), 0, 255); cv2.imwrite(p, t)
    for x, f, b, s in TAUBEN: m |= (legen(i, p, x - b // 2, f, b, s, (40, 40, 90)) > .3).astype(np.uint8)
    return i

if __name__ == "__main__" and sys.argv[1] == "vorlagen":
    import os
    masken = {}; m = leer(); an = licht_an(bild(), m); masken["kapelle"] = m > 0; cv2.imwrite("garten/bau/vorgabe/kapelle-z-an.webp", an, [cv2.IMWRITE_WEBP_QUALITY, 94])
    for k in ("kapelle", "turm"): Z.ablegen(f"{NAME}-z-{k}", an, *AUS[k])
    for k, f in (("rosen", rosen), ("tauben", tauben)): m = leer(); i = f(an.copy(), m); masken[k] = m > 0; Z.ablegen(f"{NAME}-z-{k}", i, *AUS[k])
    os.remove("garten/bau/vorgabe/.klein.png"); np.savez_compressed(f"garten/bau/vorgabe/{NAME}-z-masken.npz", **masken)

def licht(i):
    a = lab(np.clip(i, 0, 255)); l = a[..., 0] / 100; a[..., 0] = 100 * (l + .3 * l * (1 - l) * (l - .3) + .008); a[..., 1:] *= 1.18; return bgr(a).astype(np.float32)

def ebenen():
    from umrisse import umriss_gross, holen
    voll = bild(); masken = np.load(f"garten/bau/vorgabe/{NAME}-z-masken.npz"); an = cv2.imread("garten/bau/vorgabe/kapelle-z-an.webp"); e = Z.Ebenen(NAME, licht); e.grund(voll)
    # Licht: Fenster und Tür aus den übermalten Ausschnitten, der weiche Schein ringsum aus der Rechnung
    hell = an.astype(np.float32); offen = masken["kapelle"].astype(np.float32)
    for k in ("kapelle", "turm"): x, y, s = AUS[k]; q = holen(NAME, k, offen, x, y, s, an, 21); m = np.zeros((H, B), np.float32); m[y:y + s, x:x + s] = 1; m = (cv2.GaussianBlur(cv2.dilate(offen, np.ones((13, 13), np.uint8)), (0, 0), 3) * m)[..., None]; hell = hell * (1 - m) + q * m
    yy, xx = np.mgrid[:H, :B]; innen = cv2.GaussianBlur(vieleck((H, B), [(475, 806), (482, 780), (499, 768), (516, 780), (523, 806), (523, 902), (475, 902)]).astype(np.float32), (0, 0), 2)[..., None]; weichlicht = cv2.GaussianBlur(hell, (0, 0), 7); g = np.exp(-(((xx - 499) / 20) ** 2 + ((yy - 846) / 34) ** 2))[..., None] * .55; hell = hell * (1 - innen) + (weichlicht * (1 - g) + np.array((190, 240, 255)) * g) * innen      # Licht in der Tür ohne Kanten
    d = cv2.GaussianBlur(np.abs(an.astype(np.float32) - voll).sum(2), (0, 0), 4); a = np.maximum(np.clip((d - 3) / 16, 0, 1), cv2.GaussianBlur(cv2.dilate(offen, np.ones((15, 15), np.uint8)), (0, 0), 3)); e.dazu("licht", hell, a, art="pflicht")
    for k, sch in (("rosen", None), ("tauben", None)):
        x, y, s = AUS[k]; m = masken[k].astype(np.float32); q = holen(NAME, k, m, x, y, s, an, 21); g = umriss_gross(NAME, k, m, x, y, s, 7, 17)
        if k == "tauben": w = np.float32([[1.22, 0, 346 - 1.22 * 272], [0, 1.22, 505 - 1.22 * 507]]); q, g = cv2.warpAffine(q, w, (B, H), flags=cv2.INTER_CUBIC), cv2.warpAffine(g, w, (B, H))           # etwas größer und weg vom weißen Turm
        e.dazu(k, *Z.mit_schatten(q, g, np.roll(g, (6, 7), (0, 1)), .34 if k == "rosen" else 0, 3, (90, 74, 84)), art="alles")
    e.fertig()

if __name__ == "__main__" and sys.argv[1] == "ebenen": ebenen()
