# Freiwillige Details neu auf die fertigen Bereiche setzen (22.12.2026, Vorschlag von Claude, nach Daniels Rückmeldung): Jedes Ding kommt je Bereich nur einmal in derselben Haltung vor,
# die großen Abschlussstücke sind schräg von oben gesehen wie der Garten. Beete und Grund bleiben, wie sie sind.
#   python garten/bau/details.py vorlagen   -> vorgabe/details-*.webp (kleine Dinge zu viert auf einem Bogen, große einzeln)
#   python garten/bau/details.py ebenen     -> teile/<bereich>/ aus den Übermalungen in blatt/details/fertig-*.webp
# Nach jedem <bereich>_zustand.py ebenen muss dieser Schritt noch einmal laufen, danach verbinden.py und lauf.py.
import cv2, json, sys
import numpy as np
from grundlage import lab, bgr
import zustand as Z
H, B = Z.H, Z.B
NACHT = (.98, .80, .70)                                                     # Abendlicht auf Dingen, die nicht selbst leuchten (B, G, R)
# Ebene: (Motiv, Mitte x, Fuß y, Breite, gespiegelt, weiteres)
NEU = {
 "lavendel": {"klein1": ("eidechse", 716, 1586, 84, 0, dict(bunt=.72)), "klein2": ("kupferkanne", 900, 1782, 106, 1, {}), "klein3": ("falter-drei", 350, 470, 96, 0, dict(fliegt=46)), "klein4": ("falter", 682, 716, 46, 1, dict(fliegt=22)), "klein5": ("spatz-schaut", 862, 1500, 58, 0, {}), "klein6": ("lavendelkorb", 152, 1706, 112, 0, {}),
              "bank": ("bank", 158, 1124, 256, 0, {})},
 "stein": {"klein1": ("murmel-liegt", 662, 1354, 128, 0, {}), "klein2": ("steine-hoch", 172, 1560, 74, 0, {}), "klein3": ("murmel-paar", 296, 1612, 104, 0, {}), "klein4": ("wasseramsel", 902, 1128, 92, 1, {}), "klein5": ("schuh", 258, 992, 82, 0, {}), "klein6": ("steine-flach", 466, 566, 96, 0, {}),
           "muehle": ("muehle", 852, 694, 292, 0, {})},
 "wein": {"klein1": ("igel-geht", 330, 1786, 96, 0, {}), "klein2": ("kuerbisse", 128, 1520, 104, 0, {}), "klein3": ("igel-familie", 894, 1330, 108, 0, {}), "klein5": ("igel-apfel", 142, 800, 104, 0, {}), "klein6": ("zuber", 742, 462, 96, 0, {}),
          "klein7": ("weinkrug", 930, 1782, 78, 0, {}), "klein8": ("apfelkorb", 74, 1000, 102, 1, {}), "klein9": ("spatz-pickt", 716, 1128, 70, 0, {}), "wagen": ("wagen", 852, 724, 330, 0, {})},
 "kreuzgang": {"klein1": ("katze-schlaeft", 226, 1580, 106, 0, {}), "klein2": ("traenke", 338, 754, 118, 0, {}), "klein3": ("buch", 806, 474, 82, 0, {}), "klein4": ("toepfe", 716, 730, 108, 0, {}), "klein5": ("katze-putzt", 950, 1808, 84, 0, {}), "klein6": ("eimer", 636, 1476, 84, 0, {}),
               "glocke": ("glocke", 800, 1776, 268, 0, {})},
 "terrassen": {"klein2": ("giesskanne", 668, 1330, 100, 0, {}), "klein3": ("rabe-pickt", 190, 982, 120, 0, {}), "klein4": ("windrad-weiss", 856, 830, 92, 0, {}), "klein5": ("rabe-fliegt", 938, 172, 112, 0, dict(fliegt=60)), "klein6": ("tomatenkorb", 634, 548, 96, 0, {})},
 "hecken": {"klein1": ("steinhase", 130, 1590, 86, 0, dict(bunt=.3)), "klein2": ("hoernchen-rennt", 700, 1330, 124, 0, dict(bunt=.78, ton=(.98, 1, .93))), "klein3": ("urne", 836, 1164, 92, 0, {}), "klein4": ("hoernchen-nuss", 428, 1086, 88, 0, dict(bunt=.78, ton=(.98, 1, .93))), "klein6": ("hoernchen-graebt", 958, 720, 100, 0, dict(bunt=.78, ton=(.98, 1, .93)))},
 "abend": {"klein1": ("eule-schlaeft", 276, 106, 54, 0, dict(ton=NACHT)), "klein2": ("kerzenglaeser", 326, 1604, 84, 0, dict(schein=1, bunt=.7, ton=(.72, .84, .92))), "klein3": ("eule-fliegt", 800, 420, 124, 0, dict(ton=NACHT, fliegt=70)), "klein4": ("gluehwuermchen", 420, 1010, 150, 0, {})}}
GROSS = {"lavendel": "bank", "stein": "muehle", "wein": "wagen", "kreuzgang": "glocke"}
S_KLEIN, S_GROSS = 256, 440                                                 # Seite der Ausschnitte im Garten

def motiv(name, breite, sp):
    """Motiv mit Deckung und gemaltem Schatten in Gartengröße, dazu Mitte und Fuß des Dings im Ausschnitt."""
    t = cv2.imread(f"garten/bau/teile/details/{name}.webp", -1).astype(np.float32); s = cv2.imread(f"garten/bau/teile/details/{name}-schatten.webp", 0).astype(np.float32) / 255
    if sp: t, s = t[:, ::-1].copy(), s[:, ::-1].copy()
    if name in GROSS.values(): n, l, st, _ = cv2.connectedComponentsWithStats((t[..., 3] > 127).astype(np.uint8)); t[..., 3] *= cv2.dilate((l == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((3, 3), np.uint8))
    ys, xs = np.where(t[..., 3] > 127); g = breite / (np.ptp(xs) + 1); w = lambda q: cv2.resize(q, (round(q.shape[1] * g), round(q.shape[0] * g)), interpolation=cv2.INTER_AREA); return w(t), w(s), round((xs.min() + xs.max()) / 2 * g), round(ys.max() * g)

def gluehwuermchen(x, y, b, seed=8):
    """Schwarm kleiner Lichter über dem Gras: warmer Punkt mit weichem Schein."""
    r = np.random.default_rng(seed); yy, xx = np.mgrid[:H, :B]; a, f = np.zeros((H, B), np.float32), np.zeros((H, B, 3), np.float32); f[:] = (120, 232, 236)
    for k in range(11): u, v, g = x + r.uniform(-.5, .5) * b, y - 60 + r.uniform(-.5, .5) * b * .8, r.uniform(2.4, 4.2); d = np.hypot(xx - u, yy - v); a = np.maximum(a, np.maximum(np.clip(g + .7 - d, 0, 1), .42 * np.exp(-(d / (g * 3.4)) ** 2))); f[d < g] = (190, 250, 252)
    return f, np.where(a > .012, a, 0)

def lichtfleck(x, y, a, b, kraft):
    yy, xx = np.mgrid[:H, :B]; g = np.exp(-(((xx - x) / a) ** 2 + ((yy - y) / b) ** 2) * 1.6) * kraft; return np.where(g > .012, g, 0).astype(np.float32)

def form(e):
    """Farbe, Deckung und Schatten des Motivs im ganzen Bild."""
    n, x, f, b, sp, o = e; t, s, mx, my = motiv(n, b, sp); t[..., :3] *= np.array(o.get("ton", (1, 1, 1))); l = lab(np.clip(t[..., :3], 0, 255).astype(np.uint8)); l[..., 1:] *= o.get("bunt", .92); t[..., :3] = bgr(l)
    h, w = s.shape; x0, y0 = x - mx, f - my; u0, u1, v0, v1 = max(0, x0), min(B, x0 + w), max(0, y0), min(H, y0 + h); k = np.s_[v0 - y0:v1 - y0, u0 - x0:u1 - x0]; q, a, c = np.zeros((H, B, 3), np.float32), np.zeros((H, B), np.float32), np.zeros((H, B), np.float32)
    q[v0:v1, u0:u1] = t[k][..., :3]; a[v0:v1, u0:u1] = t[k][..., 3] / 255; c[v0:v1, u0:u1] = s[k]
    if "fliegt" in o: ys, _ = np.where(a > .3); fuss = ys.max(); c = cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[.8, 0, x * .2 + 14], [0, .34, fuss - .34 * (ys.min() + ys.max()) / 2 + o["fliegt"] * .5]]), (B, H)), (0, 0), 3) * .26
    else: c = np.maximum(c * .95, cv2.GaussianBlur(Z.umriss((x, f - max(3, int(b * .05)), int(b * .34), max(4, int(b * .07)))), (0, 0), 2.6) * (.4 if b < 200 else 0))
    return q, a, cv2.GaussianBlur(c, (0, 0), 1.2)

def auf(i, q, a): a = a[..., None]; return i * (1 - a) + q * a

def grundbild(n):
    """Fertiger Bereich ohne die Details, die ersetzt werden."""
    return Z.bauen(n, lambda e: e["name"] not in NEU[n]).astype(np.float32)

def dunkel(n): return (52, 38, 26) if n == "abend" else (46, 40, 56)

def setzen(n):
    i = grundbild(n); m = {}
    for k, e in sorted(NEU[n].items(), key=lambda z: z[1][2]):
        if e[0] == "gluehwuermchen": i = auf(i, *gluehwuermchen(*e[1:4])); continue
        q, a, s = form(e); s = s * (1 - a)
        if "schein" in e[5]: i = auf(i, np.full((H, B, 3), (110, 200, 250), np.float32), np.maximum(lichtfleck(e[1], e[2] - 6, 110, 60, .36), lichtfleck(e[1], e[2] - 40, 70, 60, .3)) * (1 - a))
        else: i = auf(i, np.full((H, B, 3), dunkel(n), np.float32), s)
        i = auf(i, q, a); m[k] = a
    return np.clip(i, 0, 255).astype(np.uint8), m

def ort(n, k, m):
    s = S_GROSS if k in GROSS.values() else S_KLEIN; ys, xs = np.where(m > .3); x, y = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2; return int(min(max(0, x - s // 2), B - s)), int(min(max(0, y - s // 2), H - s)), s

def bogen():
    """Reihenfolge der kleinen Dinge: immer vier aus demselben Bereich, wenn es aufgeht."""
    return [(n, k) for n in NEU for k, e in NEU[n].items() if k not in GROSS.values() and e[0] != "gluehwuermchen"]

def vorlagen():
    bild = {n: setzen(n) for n in NEU}; w = []
    for n, k in bogen(): i, m = bild[n]; x, y, s = ort(n, k, m[k]); w.append(cv2.resize(i[y:y + s, x:x + s], (512, 512), interpolation=cv2.INTER_CUBIC))
    for b in range(0, len(w), 4): z = (w[b:b + 4] + w[:4])[:4]; cv2.imwrite(f"garten/bau/vorgabe/details-{b // 4}.webp", np.vstack([np.hstack(z[:2]), np.hstack(z[2:])]), [cv2.IMWRITE_WEBP_QUALITY, 94])
    for n, k in GROSS.items(): i, m = bild[n]; x, y, s = ort(n, k, m[k]); cv2.imwrite(f"garten/bau/vorgabe/details-{k}.webp", cv2.resize(i[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 94])

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])()
