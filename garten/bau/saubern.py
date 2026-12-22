# Verschwommene Stellen ausbessern (22.12.2026, Vorschlag von Claude, nach Daniels Rückmeldung zu den Übergängen), gearbeitet wird an den fertigen Teilen in teile/.
#   python garten/bau/saubern.py vorlagen   -> vorgabe/flick-*.webp: echtes gemaltes Wegstück statt Farbverlauf, dann übermalt die KI den Ausschnitt
#   python garten/bau/saubern.py anwenden   -> Flicken aus blatt/details/flick-*.webp in grund.webp und Ebenen (nur einmal, auf frisch gerechneten Teilen; danach details.py ebenen)
import cv2, json, sys
import numpy as np
from grundlage import lab, bgr
import zustand as Z
H, B = Z.H, Z.B
FLICK = {"wein-tor": ("wein", 300, 60, 460), "kreuz-tor": ("kreuzgang", 300, 20, 460), "kreuz-weg": ("kreuzgang", 300, 560, 480), "terr-eins": ("terrassen", 0, 170, 460), "terr-zwei": ("terrassen", 560, 610, 464), "alpenrosen": ("stein", 0, 436, 500)}
TOR = {"wein-tor": [(424, 300), (430, 240), (470, 204), (540, 204), (584, 232), (600, 280), (602, 400), (640, 420), (646, 486), (500, 470), (424, 430)], "kreuz-tor": [(448, 200), (460, 150), (490, 122), (520, 114), (552, 122), (580, 150), (590, 200), (592, 330), (600, 420), (450, 420), (448, 330)]}
BODEN = {"kreuz-weg": [(448, 640), (620, 640), (620, 740), (644, 784), (440, 760), (424, 784), (440, 710)], "terr-eins": [(0, 278), (372, 300), (390, 326), (378, 388), (340, 430), (320, 446), (180, 436), (0, 452)], "terr-zwei": [(640, 730), (860, 716), (1024, 700), (1024, 880), (900, 872), (700, 850), (640, 800)]}

def poly(p): m = np.zeros((H, B), np.uint8); cv2.fillPoly(m, [np.int32(p)], 1); return m
def weich(i, m, neu, w): a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), w)[..., None]; return i * (1 - a) + neu * a
def kachel(v, y0, y1, x0, x1): q = v[y0:y1, x0:x1]; k = np.hstack([q, q[:, ::-1]]); k = np.vstack([k, k[::-1]]); return np.tile(k, (H // k.shape[0] + 1, B // k.shape[1] + 1, 1))[:H, :B].astype(np.float32)

def schattenband(oben, unten, seed):
    """Schatten des Tors auf dem Weg, oben und unten mit Pinselkante statt Verlauf."""
    r = np.random.default_rng(seed); x = np.arange(B); z = lambda k: np.interp(x, np.linspace(0, B, 90), cv2.GaussianBlur(r.normal(0, k * 2, (1, 90)), (0, 0), 1.3)[0]); yy = np.arange(H)[:, None]; return ((yy > oben(x) + z(5)) & (yy < unten(x) + z(4))).astype(np.float32)

def unterlage(k):
    n, x, y, s = FLICK[k]; i = cv2.imread(f"garten/bau/teile/{n}/grund.webp").astype(np.float32); v = i.copy()
    if k == "wein-tor":
        m = poly(TOR[k]); f = weich(kachel(v, 1560, 1700, 400, 500), (np.arange(B) > 480)[None].repeat(H, 0).astype(np.uint8), np.roll(v, (-1340, 64), (0, 1)), 14); f = f * (1 + .06 * np.clip((330 - np.arange(H)[:, None, None]) / 120, 0, 1)); b = schattenband(lambda q: 322 + 0 * q, lambda q: 418 + (q - 430) * .16, 3)[..., None]; i = weich(i, m, f * (1 - b * np.array((.14, .36, .31))), 2)
    if k == "kreuz-tor":
        m = poly(TOR[k]) & (np.arange(H)[:, None] < 400); f = kachel(v, 420, 560, 480, 590); b = schattenband(lambda q: 224 + 0 * q, lambda q: 352 - (q - 448) * .32, 5)[..., None]; i = weich(i, m.astype(np.uint8), f * (1 - b * np.array((.10, .34, .30))), 2)
    if k == "kreuz-weg": i = weich(i, poly(BODEN[k]), kachel(v, 1200, 1330, 470, 560) * .5 + v * .5, 8)
    if k == "alpenrosen": i = Z.bauen("stein", lambda e: e["art"] == "pflicht").astype(np.float32)
    return np.clip(i, 0, 255).astype(np.uint8)

def vorlagen():
    for k, (n, x, y, s) in FLICK.items(): cv2.imwrite(f"garten/bau/vorgabe/flick-{k}.webp", cv2.resize(unterlage(k)[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 94])

DURCHGANG = {"wein-tor": (196, 500, 420, 650), "kreuz-tor": (112, 408, 444, 604)}                          # Zeilen und Spalten, auf die der gemalte Durchgang gelegt wird

def lies(k):
    """Übermalten Flicken an seine Stelle holen, grobe Farbe wie die Unterlage."""
    n, x, y, s = FLICK[k]; u = unterlage(k).astype(np.float32); q = cv2.resize(cv2.imread(f"garten/bau/blatt/details/flick-{k}.webp"), (s, s), interpolation=cv2.INTER_AREA).astype(np.float32); o = np.s_[y:y + s, x:x + s]
    d = cv2.GaussianBlur(u[o] - q, (0, 0), 60 if k == "alpenrosen" else 34); i = u.copy(); i[o] = np.clip(q + d, 0, 255)
    if k in TOR:                                                                                         # Durchgang des Heckengartens übernehmen: Er ist gemalt, nicht gerechnet. Licht und Schatten bekommen die Farben des neuen Orts.
        m = poly(TOR[k]).astype(bool); y0, y1, x0, x1 = DURCHGANG[k]; l = lab(np.clip(i, 0, 255).astype(np.uint8))[..., 0]; gr = (np.percentile(l[m], 15) + np.percentile(l[m], 80)) / 2; hell = i[m & (l > gr)].mean(0); dunk = i[m & (l <= gr)].mean(0); dunk = hell + (dunk - hell) * .8
        v = Z.bauen("hecken")[144:398, 472:588].astype(np.float32); vh, vd = v[20:100].reshape(-1, 3).mean(0), v[140:185].reshape(-1, 3).mean(0); v = hell + (v - vh) * np.clip((hell - dunk) / (vh - vd), .5, 1.5); q = cv2.resize(v, (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC); i[y0:y1, x0:x1] = q
    return i

def ebene(n, k): p = f"garten/bau/teile/{n}/{k}.webp"; e = [e for e in json.load(open(f"garten/bau/teile/{n}/plan.json", encoding="utf-8"))["ebenen"] if e["name"] == k][0]; return p, cv2.imread(p, -1).astype(np.float32), np.s_[e["y"]:e["y"] + e["h"], e["x"]:e["x"] + e["b"]]
def sichern(p, t): cv2.imwrite(p, np.clip(t, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])

def ebene_neu(n, k, f, a):
    z = f"garten/bau/teile/{n}/"; d = json.load(open(z + "plan.json", encoding="utf-8")); ys, xs = np.where(a > .012); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; sichern(z + k + ".webp", np.dstack([f, a * 255])[y0:y1, x0:x1])
    for e in d["ebenen"]:
        if e["name"] == k: e.update(x=int(x0), y=int(y0), b=int(x1 - x0), h=int(y1 - y0))
    json.dump(d, open(z + "plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)

def anwenden():
    neu = {k: lies(k) for k in FLICK}; grund = {n: cv2.imread(f"garten/bau/teile/{n}/grund.webp").astype(np.float32) for n in ("wein", "kreuzgang", "terrassen")}
    for k, m in list(TOR.items()) + list(BODEN.items()): n = FLICK[k][0]; grund[n] = weich(grund[n], poly(m), neu[k], 3 if k in TOR else 8)
    for n, i in grund.items(): cv2.imwrite(f"garten/bau/teile/{n}/grund.webp", np.clip(i, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    i = cv2.imread("garten/bau/teile/lavendel/grund.webp").astype(np.float32); m = poly([(716, 206), (912, 206), (904, 250), (914, 288), (752, 290), (744, 246)]); grund["lavendel"] = weich(i, m, np.roll(i, 584, 1), 2.5)      # verkünstelte Steine rechts durch echte von links ersetzt
    cv2.imwrite("garten/bau/teile/lavendel/grund.webp", np.clip(grund["lavendel"], 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    # blühende Tore: im Durchgang denselben Weg zeigen wie im leeren Tor
    p, t, o = ebene("wein", "laube"); a = lab(np.clip(t[..., :3], 0, 255).astype(np.uint8)); m = poly([(436, 206), (600, 200), (606, 408), (606, 452), (438, 452)])[o].astype(bool); laub = (a[..., 1] > 26) | (a[..., 2] < -10) | ((a[..., 0] < 26) & (np.arange(H)[:, None].repeat(B, 1)[o] < 330)); offen = cv2.morphologyEx((m & ~laub).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    z, l, st, _ = cv2.connectedComponentsWithStats(offen); offen = (l == 1 + np.argmax(st[1:, 4])).astype(np.uint8); unten = np.clip((452 - np.arange(H, dtype=np.float32)) / 18, 0, 1)[:, None].repeat(B, 1)[o]; t[..., 3] *= 1 - cv2.GaussianBlur(offen.astype(np.float32), (0, 0), 1.2) * unten; sichern(p, t)      # Durchgang ausgeschnitten, dort sieht man den Weg des leeren Tors
    p, t, o = ebene("kreuzgang", "pergola"); a = lab(np.clip(t[..., :3], 0, 255).astype(np.uint8)); m = poly(TOR["kreuz-tor"])[o].astype(bool); sand = m & (a[..., 1] > -3) & (a[..., 2] > 8); sand = cv2.morphologyEx(sand.astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); w = cv2.GaussianBlur(sand.astype(np.float32), (0, 0), 1)[..., None]; t[..., :3] = t[..., :3] * (1 - w) + grund["kreuzgang"][o] * w; sichern(p, t)
    leer = cv2.imread("garten/bau/teile/stein/grund.webp"); g = lab(cv2.GaussianBlur(leer, (0, 0), 1.5)); erde = ((g[..., 1] > 3) & (g[..., 2] > 5) & (g[..., 0] < 42)).astype(np.uint8); erde = cv2.morphologyEx(cv2.morphologyEx(erde, cv2.MORPH_CLOSE, np.ones((45, 45), np.uint8)), cv2.MORPH_OPEN, np.ones((25, 25), np.uint8))
    p, t, o = ebene("stein", "vier"); al = np.zeros((H, B), np.float32); al[o] = t[..., 3]; alt = np.zeros((H, B, 3), np.float32); alt[o] = t[..., :3]; i = neu["alpenrosen"]; a = lab(cv2.GaussianBlur(np.clip(i, 0, 255).astype(np.uint8), (0, 0), .8)); nah = cv2.dilate((al > 128).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))) > 0
    m = nah & ((a[..., 1] > 14) | ((a[..., 1] < -4) & (a[..., 0] < 62)) | (a[..., 0] < 34)) & (poly([(290, 510), (480, 510), (480, 756), (417, 756), (404, 668), (367, 632), (325, 632), (290, 586)]) == 0); m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); z, l, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(l, [q for q in range(1, z) if st[q, 4] > 260]).astype(np.uint8)
    d = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8); s = cv2.GaussianBlur(cv2.warpAffine(d, np.float32([[1, 0, 5], [0, 1, 7]]), (B, H)), (0, 0), 2.5) * .34 * (1 - d); g = d + s; f = (i * d[..., None] + np.array((38, 44, 56), np.float32) * s[..., None]) / np.maximum(g, 1e-4)[..., None]; ebene_neu("stein", "vier", f, g)
    for k in ("eins", "zwei", "drei"):                                                                   # zwischen den Pflanzen scheint die Erde des leeren Beets durch, vorher lagen sie auf blankem Fels
        p, t, o = ebene("stein", k); a = lab(cv2.GaussianBlur(np.clip(t[..., :3], 0, 255).astype(np.uint8), (0, 0), .7)); bunt = np.hypot(a[..., 1], a[..., 2]); pfl = ((bunt > 24) | (a[..., 1] < -5) | (a[..., 2] < -14)).astype(np.uint8); pfl = cv2.morphologyEx(pfl, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); z, l, st, _ = cv2.connectedComponentsWithStats(pfl); pfl = np.isin(l, [q for q in range(1, z) if st[q, 4] > 60]).astype(np.uint8)
        d = np.clip(cv2.GaussianBlur(pfl.astype(np.float32), (0, 0), .9) * 1.3, 0, 1); s = cv2.GaussianBlur(cv2.warpAffine(d, np.float32([[1, 0, 4], [0, 1, 6]]), d.shape[::-1]), (0, 0), 2.5) * .4 * (1 - d); e = cv2.GaussianBlur(erde[o].astype(np.float32), (0, 0), 3); v = t[..., 3] / 255; al = d * v + s; neu_f = (t[..., :3] * (d * v)[..., None] + np.array((22, 30, 40), np.float32) * s[..., None]) / np.maximum(al, 1e-4)[..., None]
        t[..., :3] = t[..., :3] * (1 - e[..., None]) + neu_f * e[..., None]; t[..., 3] = 255 * (v * (1 - e) + al * e); sichern(p, t)
    for q in (grund["wein"],):                                                                           # Kringel in der Erde
        q[1722:1758, 668:712] = weich(q, poly([(672, 1726), (708, 1726), (708, 1754), (672, 1754)]), np.roll(q, (-34, 0), (0, 1)), 3)[1722:1758, 668:712]
    cv2.imwrite("garten/bau/teile/wein/grund.webp", np.clip(grund["wein"], 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    p, t, o = ebene("wein", "eins"); y, x = 1626 - o[0].start, 652 - o[1].start; w = np.zeros((44, 44), np.uint8); cv2.ellipse(w, (22, 22), (20, 20), 0, 0, 360, 1, -1); w = cv2.GaussianBlur(w.astype(np.float32), (0, 0), 2)[..., None]; t[y:y + 44, x:x + 44] = t[y:y + 44, x:x + 44] * (1 - w) + t[y - 4:y + 40, x + 40:x + 84] * w; sichern(p, t)      # dunkler Ring unter der Rebe
    p, t, o = ebene("hecken", "kugel"); y, x = 1634 - o[0].start, 656 - o[1].start; r = np.s_[y:y + 28, x:x + 26]; m = np.zeros((28, 26), np.uint8); cv2.ellipse(m, (13, 14), (13, 14), 0, 0, 360, 1, -1); w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5)[..., None]; t[r] = t[r] * (1 - w) + t[y + 2:y + 30, x - 30:x - 4] * w; sichern(p, t)      # grüner Kringel im Kies
    # Pavillon: statt des runden Flecks auf dem Weg ein schmaler Schatten am Sockel
    p, t, o = ebene("hecken", "pavillon"); weg = np.zeros((H, B), np.uint8); weg[560:, 313:] = 1; q = weg[o].astype(bool) & (t[..., 3] < 150); t[..., 3][q] = 0; s = cv2.GaussianBlur(np.maximum(Z.umriss((196, 712, 158, 84)), 0), (0, 0), 3)[o] * 70 * (t[..., 3] < 60); s[:, :60] = 0; f = s > t[..., 3]; t[..., :3][f] = (46, 52, 62); t[..., 3] = np.maximum(t[..., 3], s); sichern(p, t)

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])()
