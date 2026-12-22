# Freiwillige Details neu auf die fertigen Bereiche setzen (22.12.2026, Vorschlag von Claude, nach Daniels Rückmeldung): Jedes Ding kommt je Bereich nur einmal in derselben Haltung vor,
# die großen Abschlussstücke sind schräg von oben gesehen wie der Garten. Beete und Grund bleiben, wie sie sind.
#   python garten/bau/details.py vorlagen   -> vorgabe/details-*.webp (kleine Dinge zu viert auf einem Bogen, große einzeln)
#   python garten/bau/details.py ebenen     -> teile/<bereich>/ aus den Übermalungen in blatt/details/fertig-*.webp
# Nach jedem <bereich>_zustand.py ebenen muss dieser Schritt noch einmal laufen (im Steingarten danach imbild.py einsetzen bruecke), danach verbinden.py und lauf.py.
import cv2, json, sys
import numpy as np
from grundlage import lab, bgr
import zustand as Z
H, B = Z.H, Z.B
NACHT = (.98, .80, .70)                                                     # Abendlicht auf Dingen, die nicht selbst leuchten (B, G, R)
# Ebene: (Motiv, Mitte x, Fuß y, Breite, gespiegelt, weiteres)
NEU = {
 "lavendel": {"klein1": ("eidechse", 716, 1586, 84, 0, dict(bunt=.72, mass=.86, satt=.8)), "klein2": ("kupferkanne", 900, 1782, 106, 1, {}), "klein3": ("falter-drei", 350, 470, 96, 0, dict(fliegt=46)), "klein4": ("falter", 682, 716, 46, 1, dict(fliegt=22)), "klein5": ("spatz-schaut", 862, 1500, 58, 0, {}), "klein6": ("lavendelkorb", 152, 1706, 112, 0, {}),
              "bank": ("bank", 158, 1124, 256, 0, {})},
 "stein": {"klein1": ("murmel-liegt", 662, 1354, 128, 0, dict(nach=(20, 24))), "klein2": ("steine-hoch", 172, 1560, 74, 0, {}), "klein3": ("murmel-blume", 296, 1612, 84, 0, {}), "klein4": ("wasseramsel", 902, 1128, 92, 1, {}), "klein5": ("schuh", 258, 992, 82, 0, dict(mass=.76)), "klein6": ("steine-flach", 466, 566, 96, 0, {})},
 "wein": {"klein1": ("igel-geht", 330, 1786, 96, 0, {}), "klein2": ("kuerbisse", 128, 1520, 104, 0, dict(mass=1.2)), "klein3": ("igel-familie", 894, 1330, 108, 0, dict(mass=1.18)), "klein5": ("igel-apfel", 142, 800, 104, 0, {}), "klein6": ("zuber", 742, 462, 96, 0, {}),
          "klein7": ("weinkrug", 930, 1782, 78, 0, dict(hell=7)), "klein8": ("apfelkorb", 74, 1000, 102, 1, {}), "klein9": ("spatz-pickt", 716, 1128, 70, 0, dict(satt=.85)), "wagen": ("wagen", 852, 724, 330, 0, {})},
 "kreuzgang": {"klein1": ("katze-schlaeft", 226, 1580, 106, 0, dict(satt=.82, hell=-4)), "klein2": ("traenke", 338, 754, 118, 0, {}), "klein3": ("buch", 806, 474, 82, 0, {}), "klein4": ("toepfe", 716, 730, 108, 0, {}), "klein5": ("katze-putzt", 950, 1808, 84, 0, dict(nach=(-316, -140), satt=.82, hell=-4)), "klein6": ("eimer", 636, 1476, 84, 0, {}),
               "glocke": ("glocke", 800, 1776, 268, 0, {})},
 "terrassen": {"klein2": ("giesskanne", 668, 1330, 100, 0, {}), "klein3": ("rabe-pickt", 190, 982, 120, 0, {}), "klein4": ("windrad-weiss", 856, 830, 92, 0, dict(mass=.9, satt=.9, hell=-4)), "klein5": ("rabe-fliegt", 938, 172, 112, 0, dict(fliegt=60)), "klein6": ("tomatenkorb", 634, 548, 96, 0, {})},
 "hecken": {"pavillon": ("pavillon", 50, 728, 485, 0, dict(wurf=(92, 664, 236, 100))), "klein1": ("steinhase", 130, 1590, 86, 0, dict(bunt=.3)), "klein2": ("hoernchen-rennt", 700, 1330, 124, 0, dict(bunt=.78, ton=(.98, 1, .93), mass=.84, satt=.9)), "klein3": ("urne", 836, 1164, 92, 0, {}), "klein4": ("hoernchen-nuss", 428, 1086, 88, 0, dict(bunt=.78, ton=(.98, 1, .93), mass=.84, satt=.9)), "klein6": ("hoernchen-graebt", 958, 720, 100, 0, dict(bunt=.78, ton=(.98, 1, .93), mass=.84, satt=.9))},
 "abend": {"laube": ("laube", 85, 656, 480, 0, dict(schein=3.2)), "klein1": ("eule-schlaeft", 276, 106, 54, 0, dict(ton=NACHT)), "klein2": ("kerzenglaeser", 326, 1604, 84, 0, dict(schein=1, bunt=.7, ton=(.72, .84, .92))), "klein3": ("eule-fliegt", 800, 420, 124, 0, dict(ton=NACHT, fliegt=70)), "klein4": ("gluehwuermchen", 420, 1010, 150, 0, {})},
 "rosen": {"klein2": ("schildkroete", 246, 846, 104, 0, dict(satt=.9))},
 # letzte fünf Bereiche (große Stücke dort aus gruppe3_gross.py)
 "obst": {"klein1": ("amsel", 626, 1100, 84, 0, {}), "klein2": ("vogelhaus", 838, 424, 72, 0, {}), "klein3": ("lamm", 126, 918, 122, 0, {}), "klein4": ("narzissentopf", 316, 352, 68, 0, {}), "klein5": ("nest", 742, 506, 78, 0, {}), "klein6": ("kueken", 676, 1776, 96, 0, {}), "klein7": ("milchkanne", 972, 1192, 66, 0, {}), "klein8": ("primelkiste", 112, 1524, 108, 0, {})},
 "hof": {"klein1": ("taube", 182, 100, 80, 0, dict(nach=(604, 0))), "klein2": ("krug-blau", 236, 386, 74, 0, {}), "klein3": ("zitronenkorb", 122, 1560, 104, 0, {}), "klein4": ("besen", 190, 1794, 130, 0, {}), "klein5": ("hauswurz", 962, 1216, 92, 0, {}), "klein6": ("brotkorb", 660, 1236, 100, 0, {}), "klein7": ("hocker", 934, 1806, 84, 0, {}), "klein8": ("rotkehlchen", 700, 1752, 62, 0, {})},
 "gemuese": {"klein1": ("huhn", 262, 484, 104, 0, {}), "klein2": ("moehrenkorb", 92, 1000, 102, 0, {}), "klein3": ("maulwurf", 800, 1372, 94, 0, {}), "klein4": ("handschuhe", 112, 1594, 96, 0, {}), "klein5": ("zwiebeln", 96, 520, 84, 0, {}), "klein6": ("schnecke", 936, 1794, 68, 0, {}), "klein7": ("zinkkanne", 272, 1796, 104, 0, {})},
 "kraeuter": {"klein1": ("blaumeise", 692, 1316, 60, 0, {}), "klein2": ("kraeutertopf", 664, 474, 86, 0, {}), "klein3": ("moerser", 326, 470, 86, 0, {}), "klein4": ("kraeuterbund", 236, 1446, 122, 0, {}), "klein5": ("teekanne", 836, 1326, 106, 0, {}), "klein6": ("kamillenkorb", 62, 1366, 96, 0, {}), "klein7": ("erdschale", 166, 1804, 104, 0, {})},
 "korn": {"klein1": ("hase", 336, 1796, 92, 0, {}), "klein2": ("picknickkorb", 66, 1822, 112, 0, {}), "klein3": ("feldmaus", 470, 1206, 56, 0, {}), "klein4": ("sonnenblumen", 650, 356, 74, 0, {}), "klein5": ("rebhuhn", 574, 1508, 94, 0, {}), "klein6": ("mohnkrug", 706, 700, 62, 0, {}), "klein7": ("kornsack", 708, 1838, 92, 0, {})}}
GROSS = {"lavendel": "bank", "wein": "wagen", "kreuzgang": "glocke", "hecken": "pavillon", "abend": "laube"}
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

def lichtschein(e): g = e[5]["schein"]; return np.maximum(lichtfleck(e[1], e[2] - 6 * g, 110 * g, 60 * g, .36), lichtfleck(e[1], e[2] - 40 * g, 70 * g, 60 * g, .3))

def form(e):
    """Farbe, Deckung und Schatten des Motivs im ganzen Bild."""
    n, x, f, b, sp, o = e; t, s, mx, my = motiv(n, b, sp); t[..., :3] *= np.array(o.get("ton", (1, 1, 1))); l = lab(np.clip(t[..., :3], 0, 255).astype(np.uint8)); l[..., 1:] *= o.get("bunt", .92); t[..., :3] = bgr(l)
    h, w = s.shape; x0, y0 = x - mx, f - my; u0, u1, v0, v1 = max(0, x0), min(B, x0 + w), max(0, y0), min(H, y0 + h); k = np.s_[v0 - y0:v1 - y0, u0 - x0:u1 - x0]; q, a, c = np.zeros((H, B, 3), np.float32), np.zeros((H, B), np.float32), np.zeros((H, B), np.float32)
    q[v0:v1, u0:u1] = t[k][..., :3]; a[v0:v1, u0:u1] = t[k][..., 3] / 255; c[v0:v1, u0:u1] = s[k]
    if "wurf" in o: c = cv2.GaussianBlur(Z.umriss(o["wurf"]).astype(np.float32), (0, 0), 4) * .3                    # eigener Schlagschatten, wenn der gemalte am Blattrand abgeschnitten ist
    elif "fliegt" in o: ys, _ = np.where(a > .3); fuss = ys.max(); c = cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[.8, 0, x * .2 + 14], [0, .34, fuss - .34 * (ys.min() + ys.max()) / 2 + o["fliegt"] * .5]]), (B, H)), (0, 0), 3) * .26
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
        if "schein" in e[5]: i = auf(i, np.full((H, B, 3), (110, 200, 250), np.float32), lichtschein(e) * (1 - a))
        else: i = auf(i, np.full((H, B, 3), dunkel(n), np.float32), s)
        i = auf(i, q, a); m[k] = a
    return np.clip(i, 0, 255).astype(np.uint8), m

def ort(n, k, m):
    ys, xs = np.where(m > .3); s = max(S_GROSS, min(B, max(np.ptp(xs), np.ptp(ys)) + 60) // 8 * 8) if k in GROSS.values() else S_KLEIN; x, y = (xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2; return int(min(max(0, x - s // 2), B - s)), int(min(max(0, y - s // 2), H - s)), s

ROH = ("laube", "murmel-blume", "spatz-pickt", "windrad-weiss", "kornsack")                                                                   # hier hat die Übermalung etwas verdorben (dritter Kopf, Blatt davor, Stiel verschwindet)

def ebenen():
    """Übermalte Ausschnitte zurückholen, Umriss im Großen suchen, Ebenen und plan.json der Bereiche erneuern."""
    from umrisse import greifen
    from concurrent.futures import ThreadPoolExecutor
    platz = {q: p for p, q in enumerate(bogen())}
    ersetzt = {("obst", "klein3"), ("obst", "klein4"), ("obst", "klein6"), ("gemuese", "klein7"), ("hof", "klein4"), ("hof", "klein7"), ("hof", "klein8")}      # seit 23.12.2026 im Bild gemalt: besser.py
    def bereich(n):
        voll, m = setzen(n); z = f"garten/bau/teile/{n}/"; d = json.load(open(z + "plan.json", encoding="utf-8")); vorn = {e["name"] for e in d["ebenen"]}; d["ebenen"] += [dict(name=k, art="freiwillig", ab=j + 1) for j, k in enumerate(NEU[n]) if k not in vorn and (n, k) not in ersetzt]; alt = {e["name"]: e for e in d["ebenen"]}
        for k, e in NEU[n].items():
            if (n, k) in ersetzt: continue
            if e[0] == "gluehwuermchen": f, al = gluehwuermchen(*e[1:4])
            else:
                _, a, s = form(e); x, y, g = ort(n, k, a)
                if e[0] in ROH and k in GROSS.values(): q = np.zeros((1024, 1024, 3), np.uint8)
                elif k in GROSS.values(): q = cv2.imread(f"garten/bau/blatt/details/fertig-{k}.webp")
                else: p = platz[(n, k)]; q = cv2.imread(f"garten/bau/blatt/details/fertig-{p // 4}.webp"); u, v = p % 2 * 512, p % 4 // 2 * 512; q = q[v:v + 512, u:u + 512]
                q = cv2.resize(voll[y:y + g, x:x + g], q.shape[1::-1], interpolation=cv2.INTER_CUBIC) if e[0] in ROH else q; w = q.shape[0]; rein = cv2.resize(voll[y:y + g, x:x + g], (w, w), interpolation=cv2.INTER_CUBIC).astype(np.float32); vor = cv2.resize(a[y:y + g, x:x + g], (w, w)); fern = (cv2.dilate(vor, np.ones((31, 31), np.uint8)) < .5).astype(np.float32); b = w / 6
                q = np.clip(q.astype(np.float32) + cv2.GaussianBlur((rein - q) * fern[..., None], (0, 0), b) / (cv2.GaussianBlur(fern, (0, 0), b)[..., None] + 1e-3), 0, 255)                  # Farbe ringsum wie im Garten
                r = greifen(q, (vor > .5).astype(np.uint8), 11 if w > 600 else 7, 13 if w > 600 else 7); r = np.maximum(cv2.GaussianBlur(r, (0, 0), 1), 0); r = np.minimum(r, cv2.dilate(vor, np.ones((9, 9), np.uint8)))
                f = np.zeros((H, B, 3), np.float32); t = np.zeros((H, B), np.float32); f[y:y + g, x:x + g] = cv2.resize(q, (g, g), interpolation=cv2.INTER_AREA); t[y:y + g, x:x + g] = cv2.resize(r, (g, g), interpolation=cv2.INTER_AREA)
                licht = "schein" in e[5]; farbe = (110, 200, 250) if licht else dunkel(n); s = lichtschein(e) if licht else s; s = s * (1 - t); al = t + s
                f = (f * t[..., None] + np.array(farbe, np.float32) * s[..., None]) / np.maximum(al, 1e-4)[..., None]
            o = e[5] if e[0] != "gluehwuermchen" else {}
            if o:                                                                                        # nach dem Malen: Größe um den Fußpunkt, Farbkraft, Helligkeit
                g = o.get("mass", 1); M = np.float32([[g, 0, e[1] * (1 - g)], [0, g, e[2] * (1 - g)]]); v = cv2.warpAffine(np.dstack([f * al[..., None], al]), M, (B, H), flags=cv2.INTER_AREA if g < 1 else cv2.INTER_CUBIC) if g != 1 else None
                if v is not None: al = np.clip(v[..., 3], 0, 1); f = v[..., :3] / np.maximum(al, 1e-3)[..., None]
                l = lab(np.clip(f, 0, 255).astype(np.uint8)); l[..., 1:] *= o.get("satt", 1); l[..., 0] += o.get("hell", 0); f = bgr(l).astype(np.float32)
            if e[0] != "gluehwuermchen" and k not in GROSS.values(): f = np.where(al[..., None] > .02, cv2.GaussianBlur(f * al[..., None], (0, 0), .6) / np.maximum(cv2.GaussianBlur(al, (0, 0), .6), 1e-3)[..., None], f)      # so weich wie der gemalte Grund
            ys, xs = np.where(al > .012); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; cv2.imwrite(z + k + ".webp", np.dstack([np.clip(f, 0, 255), np.clip(al, 0, 1) * 255])[y0:y1, x0:x1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); dx, dy = e[5].get("nach", (0, 0)) if e[0] != "gluehwuermchen" else (0, 0); alt[k].update(x=int(x0 + dx), y=int(y0 + dy), b=int(x1 - x0), h=int(y1 - y0))
        json.dump(d, open(z + "plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
    with ThreadPoolExecutor(3) as p: list(p.map(bereich, sys.argv[2:] or NEU))

def bogen():
    """Reihenfolge der kleinen Dinge: immer vier aus demselben Bereich, wenn es aufgeht."""
    return [(n, k) for n in NEU for k, e in NEU[n].items() if k not in GROSS.values() and e[0] != "gluehwuermchen"]

def vorlagen():
    """Ohne Angabe alle, sonst nur die Bögen und großen Stücke der genannten Bereiche."""
    nur = sys.argv[2:] or list(NEU); alle = bogen(); w = {}
    def eins(n): i, m = setzen(n); return n, i, m
    from concurrent.futures import ThreadPoolExecutor
    braucht = [b for b in range(0, len(alle), 4) if any(n in nur for n, k in alle[b:b + 4])]; namen = {n for b in braucht for n, k in (alle[b:b + 4] + alle[:4])[:4]} | {n for n in GROSS if n in nur}
    with ThreadPoolExecutor(3) as p: bild = {n: (i, m) for n, i, m in p.map(eins, namen)}
    def aus(n, k, g): i, m = bild[n]; x, y, s = ort(n, k, m[k]); return cv2.resize(i[y:y + s, x:x + s], (g, g), interpolation=cv2.INTER_CUBIC)
    for b in braucht: z = [aus(n, k, 512) for n, k in (alle[b:b + 4] + alle[:4])[:4]]; cv2.imwrite(f"garten/bau/vorgabe/details-{b // 4}.webp", np.vstack([np.hstack(z[:2]), np.hstack(z[2:])]), [cv2.IMWRITE_WEBP_QUALITY, 94])
    for n, k in GROSS.items():
        if n in nur: cv2.imwrite(f"garten/bau/vorgabe/details-{k}.webp", aus(n, k, 1024), [cv2.IMWRITE_WEBP_QUALITY, 94])

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])()
