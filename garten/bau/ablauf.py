# Gemeinsamer Ablauf für die Zustände eines Bereichs ab Gruppe 2 (22.12.2026, Vorschlag von Claude), zusammengefasst aus kreuzgang_zustand.py und abend_zustand.py.
# Ein Bereich beschreibt nur noch: das fertige Bild, wie es leer aussieht, seine Zonen, die kleinen Dinge und das große Stück.
#   vorlagen(): vergrößerte Ausschnitte nach vorgabe/<name>-z-*.webp      ebenen(): teile/<name>/ aus den Übermalungen in blatt/<name>/
import os
from werkzeug import *
from umrisse import umriss_gross
import zustand as Z
QUAL = [cv2.IMWRITE_WEBP_QUALITY, 94]

def heller(staerke=.3, mitte=.3, plus=.016, bunt=1.18):
    """Etwas mehr Licht und Farbkraft, für Grund und alle Ebenen gleich."""
    def f(i): a = lab(np.clip(i, 0, 255)); l = a[..., 0] / 100; a[..., 0] = 100 * (l + staerke * l * (1 - l) * (l - mitte) + plus); a[..., 1:] *= bunt; return bgr(a).astype(np.float32)
    return f

def erde(i, m, seed, farben=((44, 60, 84), (58, 76, 104), (38, 50, 74), (66, 88, 118)), keim=(96, 164, 128), keime=2800):
    """Nackte Pflanzerde mit flachen Zügen und wenigen Keimlingen."""
    r = np.random.default_rng(seed); i = weich(i, m, np.full_like(i, np.mean(farben, 0)), 4); ys, xs = np.where(cv2.erode(m, np.ones((13, 13), np.uint8)) > 0)
    for n in r.integers(0, len(ys), len(ys) // 280): blatt(i, xs[n], ys[n], r.uniform(8, 22), r.uniform(3, 8), r.normal() * 14, np.array(farben[r.integers(len(farben))], float))
    for n in r.integers(0, len(ys), len(ys) // keime):
        for s in (-1, 1): blatt(i, xs[n] + s * 6, ys[n] - 5, 8, 4, s * -28, keim)
    return i

def stempel(i, v, ziel, quelle, form, weich_=5, spiegeln=False):
    """Echtes gemaltes Stück aus v (Mitte quelle) weich an die Stelle ziel legen. form: Maske um ziel."""
    dx, dy = int(ziel[0] - quelle[0]), int(ziel[1] - quelle[1]); q = v[:, ::-1] if spiegeln else v; dx = int(ziel[0] - (B - 1 - quelle[0])) if spiegeln else dx; return weich(i, form, np.roll(q, (dy, dx), (0, 1)), weich_)

def zone(p):
    """Maske aus einem Vieleck oder aus mehreren."""
    m = leer()
    for q in ([p] if np.isscalar(p[0][0]) else p): cv2.fillPoly(m, [np.int32(q)], 1, cv2.LINE_AA)
    return m

def weg_maske(v, bedingung, zu=61):
    """Weg auch unter Blättern und Schatten: Sandfarbe suchen, Lücken schließen."""
    a = lab(cv2.GaussianBlur(v, (0, 0), 2)); m = bedingung(a[..., 0], a[..., 1], a[..., 2]).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (51, 51))); n, l, st, _ = cv2.connectedComponentsWithStats(m); m = (l == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (zu, zu)); return cv2.morphologyEx(cv2.copyMakeBorder(m, zu, zu, zu, zu, cv2.BORDER_REPLICATE), cv2.MORPH_CLOSE, k)[zu:-zu, zu:-zu]

def fuellen(i, v, m, vorbild, rand=4):
    """Fläche mit einem gemalten Stück aus v (y0, y1, x0, x1) gespiegelt gekachelt füllen."""
    y0, y1, x0, x1 = vorbild; q = v[y0:y1, x0:x1]; k = np.hstack([q, q[:, ::-1]]); k = np.vstack([k, k[::-1]]); k = np.tile(k, (H // k.shape[0] + 1, B // k.shape[1] + 1, 1))[:H, :B]; return weich(i, m, k, rand)

class Bereich:
    def __init__(s, name, bild, leer_malen, zonen, aus, klein, gross, licht, dunkel=(56, 50, 58), schnitt=None, folge=None, nach_grund=None, lage=None):
        s.name, s.bild, s.leer, s.zonen, s.aus, s.klein, s.gross, s.licht, s.dunkel, s.schnitt, s.folge, s.nach_grund, s.lage = name, bild, leer_malen, zonen, aus, klein, gross, licht, dunkel, schnitt or zonen, folge, nach_grund, lage or {}

    def ort(s, k, g=300): _, x, f, _, _ = s.klein[k]; return min(max(0, x - g // 2), B - g), min(max(0, f - int(g * .68)), H - g), g

    def klein_legen(s, k, voll):
        art, x, fuss, br, sp = s.klein[k]; t = cv2.imread(f"garten/bau/teile/klein-{art}.webp", -1); t[..., 3] = cv2.GaussianBlur(cv2.erode(t[..., 3], np.ones((3, 3), np.uint8)), (0, 0), .8); p = f"garten/bau/vorgabe/.{s.name}.png"; cv2.imwrite(p, t); i = voll.copy(); m = legen(i, p, x - br // 2, fuss, br, sp, s.dunkel); os.remove(p); return i, m

    def vorlagen(s):
        voll = s.bild(); l = s.leer(voll.copy()); masken = {}; v = f"garten/bau/vorgabe/{s.name}-z-"; cv2.imwrite(v + "leer.webp", l, QUAL)
        for k, (x, y, g) in s.aus.items(): Z.ablegen(f"{s.name}-z-{k}", l, x, y, g)
        for k in s.klein: i, m = s.klein_legen(k, voll); masken[k] = m > .3; Z.ablegen(f"{s.name}-z-{k}", i, *s.ort(k))
        n, malen, (x, y, g), _ = s.gross; m = leer(); i = malen(voll.copy(), m); masken["alles"] = m > 0; Z.ablegen(f"{s.name}-z-alles", i, x, y, g); np.savez_compressed(v + "masken.npz", **masken)

    def grund(s, voll):
        g = voll.astype(np.float32); zonen = {k: zone(p).astype(np.float32) for k, p in s.schnitt.items()}; frei = np.minimum.reduce([1 - cv2.dilate(z, np.ones((45, 45), np.uint8)) for z in zonen.values()])
        for k, teil in s.folge or [(k, None) for k in s.aus]:
            z = zonen[k] if teil is None else zone(teil).astype(np.float32); x, y, q = s.aus[k]; neu = Z.ausschnitt(Z.lies(s.name, k), x, y, q, q, voll, frei); m = Z.rand(z, 13, 4)[..., None]; g = g * (1 - m) + neu * m
        return s.nach_grund(g, voll) if s.nach_grund else g

    def ebenen(s, erste=()):
        """erste: Ebenen, die hinter den anderen liegen sollen (Reihenfolge der Zonen bleibt sonst)."""
        voll = s.bild(); masken = np.load(f"garten/bau/vorgabe/{s.name}-z-masken.npz"); e = Z.Ebenen(s.name, s.licht); e.grund(s.grund(voll)); fern = lambda m, w=41: (cv2.dilate(m.astype(np.float32), np.ones((w, w), np.uint8)) < .5).astype(np.float32)
        for k, p in s.schnitt.items():
            a = Z.rand(zone(p).astype(np.float32), 25, 4); a = s.lage[k](a, voll) if k in s.lage else a; e.dazu(k, voll.astype(np.float32), a, art="pflicht")
        for n, (k, (art, x, f, b, _)) in enumerate(s.klein.items(), 1):
            u, v, g = s.ort(k); m = masken[k].astype(np.float32); q = Z.ausschnitt(Z.lies(s.name, k), u, v, g, g, voll, fern(m)); a = umriss_gross(s.name, k, m, u, v, g, 13, 27); l = lab(np.clip(q, 0, 255)); l[..., 1:] *= .92; l[..., 0] *= 1.16 if art == "igel" else 1; e.dazu(k, *Z.mit_schatten(bgr(l).astype(np.float32), a, Z.umriss((x + int(b * .3), f - 4, int(b * .6), max(8, int(b * .15)))), .5, 4, s.dunkel), art="freiwillig", ab=n)
        n, _, (x, y, g), sch = s.gross; m = masken["alles"].astype(np.float32); q = Z.ausschnitt(Z.lies(s.name, "alles"), x, y, g, g, voll, fern(m)); a = umriss_gross(s.name, "alles", m, x, y, g, 9, 23); e.dazu(n, *Z.mit_schatten(q, a, Z.umriss(sch), .45, 7, s.dunkel), art="alles"); e.fertig()
