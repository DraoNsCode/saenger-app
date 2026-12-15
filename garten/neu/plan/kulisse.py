# Kulisse statt Zierbeet (Vorschlag von Claude, 15.12.2026, nach der dritten frischen Prüfung: „Zierpflanzen sehen bei
# ‚nichts geschafft‘ schon aus wie fertige oder wachsende Lernbeete“; Rosen, Lavendel, Zier-Reben, blühende Obstbäume,
# leere Töpfe). Was kein Lernbeet ist, bekommt eine Form, die es als Lernbeet nicht gibt:
#   - Rosenbüsche, Rosenrabatten und Lavendel werden geschnittener Buchs (Kugeln, Einfassungen),
#   - Zier-Reben im Weinberg werden Buchshecken (auf der Mauer bleibt die Mauer sichtbar),
#   - die Obstbäume tragen eine Blätterkrone statt Blüten,
#   - die zwei leeren Töpfe im Kräutergarten bekommen ein Kraut aus einem Nachbartopf.
# Der Buchs wird gerechnet und getupft: Höhenkarte aus dem Abstand zum Rand (gewölbt), Licht von links oben, darauf
# viele kleine Pinseltupfer in der Farbe des Lichts an ihrer Stelle, Schlagschatten nach rechts unten.
#
#   python kulisse.py <plan>
#
# Geht immer von den Sicherungen aus (roh/vor-nachbessern/gemalt-vor-kulisse.png und kulisse-<station>-<zustand>.png)
# und schreibt nur die eigenen Stellen zurück. Ebenen der Stationen, die eine geänderte Stelle überdecken, werden dort
# durchsichtig (außer an geschützten Dingen wie dem Rosenbogen), damit frisch und jung dieselbe Kulisse zeigen.
# Ansicht vorher | nachher je Stelle in roh/kulisse-<name>.png.
import json, os, sys, shutil
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1]
SICHER = "roh/vor-nachbessern/gemalt-vor-kulisse.png"
if not os.path.exists(SICHER): shutil.copy(f"{plan}/gemalt.png", SICHER)
G = np.asarray(Image.open(SICHER).convert("RGB")).astype(np.float32)
NEU = G.copy()
JETZT = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGBA")).copy()
L = json.load(open(f"{plan}/zustand/lagen.json"))
GEAENDERT = np.zeros(G.shape[:2], bool)
STELLEN = []
rng = np.random.default_rng(7)

BUCHS = (np.array([26, 58, 32], np.float32), np.array([126, 164, 66], np.float32))     # Schatten, Licht
LAUB = (np.array([34, 74, 36], np.float32), np.array([150, 186, 84], np.float32))      # Obstbaumkrone, heller
LICHT = np.array([-0.45, -0.65, 0.62]); LICHT /= np.linalg.norm(LICHT)


def hsv_von(a): return cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(int)


def gras_fuellen(a, maske, r=5):
    """Stellen aus der Umgebung füllen: Farbe per Inpaint, bei größeren Stellen dazu die Pinselstruktur (Hochpass)
    eines gleich großen Stücks daneben, sonst bleibt ein glatter Fleck."""
    if not maske.any(): return a
    # Helle Blüten am Rand nicht ins Füllen ziehen (sonst blasser Fleck): dort vorher die mittlere Grasfarbe
    q = a.copy(); hsv = hsv_von(a)
    nah = ndimage.binary_dilation(maske, iterations=14) & ~maske
    hellb = nah & (hsv[..., 2] > 195) & (hsv[..., 1] < 70)
    if (nah & ~hellb).any(): q[ndimage.binary_dilation(hellb, iterations=2) & ~maske] = np.median(a[nah & ~hellb], axis=0)
    grob = cv2.inpaint(np.clip(q, 0, 255).astype(np.uint8), maske.astype(np.uint8) * 255, r, cv2.INPAINT_TELEA).astype(np.float32)
    if maske.sum() < 400: return grob
    hp = a - cv2.GaussianBlur(a, (0, 0), 4)
    ys, xs = np.where(maske); H, W = maske.shape
    bw, bh = xs.max() - xs.min() + 6, ys.max() - ys.min() + 6
    best = None
    for dy, dx in ((0, bw), (0, -bw), (bh, 0), (-bh, 0), (bh // 2, bw), (bh // 2, -bw)):
        sy, sx = ys + dy, xs + dx
        ok = (sy >= 0) & (sy < H) & (sx >= 0) & (sx < W)
        ok[ok] &= ~maske[sy[ok], sx[ok]]
        if best is None or ok.mean() > best[0]: best = (ok.mean(), sy, sx, ok)
    _, sy, sx, ok = best
    tex = np.zeros_like(a); tex[ys[ok], xs[ok]] = hp[sy[ok], sx[ok]]
    return cv2.GaussianBlur(grob, (0, 0), 2) * maske[..., None] + grob * (1 - maske[..., None]) + tex


RASEN = [(875, 6055), (700, 6160), (875, 16555)]   # saubere Rasenstücke 140 x 140 (gesucht: über 97 % Rasenfarbe)
RASEN_GROSS = (700, 6160, 244)                     # das einzige saubere große Stück (Laubengang rechts)


def rasen_klon(a, maske):
    """Größere Stellen mit echter gemalter Rasenstruktur füllen (Poisson-Klonen, cv2.seamlessClone): die Struktur kommt
    von einem sauberen Rasenstück, die Farbe passt sich am Rand der Stelle an. Glätten allein ergab verwaschene Flecken."""
    if not maske.any(): return a
    p = 6
    out = cv2.copyMakeBorder(np.clip(a, 0, 255).astype(np.uint8), p, p, p, p, cv2.BORDER_REFLECT)
    m = np.pad(ndimage.binary_dilation(maske, iterations=2), p)
    lab, n = ndimage.label(m)
    for i, sl in enumerate(ndimage.find_objects(lab)):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        rx, ry, k = (*RASEN[i % len(RASEN)], 140) if max(h, w) <= 140 else RASEN_GROSS
        t = G[ry:ry + k, rx:rx + k]           # größer als das Stück: gespiegelt anfügen (sichtbare Naht, selten)
        t = np.concatenate([t, t[::-1]] * (h // (2 * k) + 1))[:h] if h > k else t[:h]
        t = np.concatenate([t, t[:, ::-1]] * (w // (2 * k) + 1), axis=1)[:, :w] if w > k else t[:, :w]
        src = out.copy(); src[sl] = np.clip(t, 0, 255).astype(np.uint8)
        mm = ((lab == i + 1) * 255).astype(np.uint8)
        mitte = (sl[1].start + w // 2, sl[0].start + h // 2)
        out = cv2.seamlessClone(src, out, mm, mitte, cv2.NORMAL_CLONE)
    return out[p:-p, p:-p].astype(np.float32)


def licht(maske, wölbung, hoehe=None):
    """Helligkeit 0..1 einer gewölbten Form: Normale aus der Höhenkarte, Licht von links oben."""
    if hoehe is None:
        d = ndimage.distance_transform_edt(maske)
        r = np.minimum(d, wölbung) / wölbung
        hoehe = wölbung * np.sqrt(np.clip(1 - (1 - r) ** 2, 0, 1))
    hoehe = cv2.GaussianBlur(hoehe.astype(np.float32), (0, 0), 2.0)
    gy, gx = np.gradient(hoehe)
    n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return np.clip((n * LICHT).sum(-1), 0, 1)


def tupfen(maske, f, farben, dichte=9, r=(3, 6), streu=0.14, licht_min=0.1):
    """Form mit Pinseltupfern malen. f: Helligkeit 0..1. Gibt Farbe und Deckkraft (Tupfer reichen etwas über den Rand)."""
    h, w = maske.shape
    dunkel, hell = farben
    f = licht_min + (1 - licht_min) * f
    grund = dunkel + (hell - dunkel) * f[..., None]
    bild = grund * 0.85; deck = cv2.GaussianBlur(ndimage.binary_erosion(maske, iterations=2).astype(np.float32), (0, 0), 1)
    ys, xs = np.where(maske)
    if len(ys) == 0: return bild, deck
    for durchgang, (dd, rr, hoch) in enumerate(((dichte, r, 1.0), (dichte * 3, (2, max(3, r[0])), 1.18))):
        n = max(1, len(ys) // dd)
        i = rng.choice(len(ys), n, replace=len(ys) < n)
        if durchgang == 1: i = i[f[ys[i], xs[i]] > 0.55]           # zweiter Durchgang: Lichter auf der hellen Seite
        for k in i[np.argsort(ys[i] + rng.uniform(-8, 8, len(i)))]:
            y, x = int(ys[k]), int(xs[k]); ra = int(rng.integers(rr[0], rr[1] + 1))
            c = np.clip(grund[y, x] * hoch * rng.uniform(1 - streu, 1 + streu) + rng.normal(0, 4, 3), 0, 255)
            ax = (ra, max(2, int(ra * rng.uniform(0.6, 0.9)))); wi = float(rng.uniform(0, 180))
            cv2.ellipse(bild, (x, y), ax, wi, 0, 360, c.tolist(), -1, cv2.LINE_AA)
            cv2.ellipse(deck, (x, y), ax, wi, 0, 360, 1.0, -1, cv2.LINE_AA)
    return cv2.GaussianBlur(bild, (0, 0), 0.6), np.clip(deck, 0, 1)


def malen(a, maske, wölbung, farben=BUCHS, schatten=0.35, hoehe=None, **kw):
    """Gewölbte Form getupft auf a setzen, mit Schlagschatten. Gibt Bild und geänderte Stellen."""
    bild, deck = tupfen(maske, licht(maske, wölbung, hoehe), farben, **kw)
    sm = cv2.GaussianBlur(np.roll(np.roll(maske, int(0.3 * wölbung) + 3, 0), 5, 1).astype(np.float32), (0, 0), 4)
    sm = sm * (1 - deck)
    a = a * (1 - schatten * sm[..., None])
    return a * (1 - deck[..., None]) + bild * deck[..., None], (deck > 0.02) | (sm > 0.03)


def setzen(name, x0, y0, x1, y1, neu, geaendert):
    alt = NEU[y0:y1, x0:x1].copy()
    NEU[y0:y1, x0:x1] = neu
    GEAENDERT[y0:y1, x0:x1] |= geaendert
    STELLEN.append((x0, y0, x1, y1))
    Image.fromarray(np.hstack([alt, neu]).clip(0, 255).astype(np.uint8)).save(f"roh/kulisse-{name}.png")
    print(name, "geändert", int(geaendert.sum()))


def busch(a):
    """Rosen und Lavendel: Blüten (rosa, rot, weiß, lila) und Laub (blaugrün oder dunkel); Rasen (Farbton um 45) nicht."""
    v = a.astype(int); hsv = hsv_von(a); H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    bluete = (((H <= 8) | (H >= 120)) & (S > 40) & (V > 70)) | ((V > 215) & (S < 45))
    laub = ((H >= 55) & (H <= 100) & (S > 60)) | ((V < 100) & (v[..., 1] >= v[..., 0]))
    sand = ndimage.binary_dilation((H >= 12) & (H <= 30) & (S < 140) & (V > 150), iterations=3)
    return (bluete | laub) & ~sand, bluete


def kugel(name, x0, y0, x1, y1, ellipsen, faktor=(0.47, 0.44), unten=0):
    """Je Ellipse (Mitte und Halbachsen im Ausschnitt, grob um einen Busch): der Busch darin wird eine Buchskugel in
    der Ellipse, die zu den Pixeln des Buschs passt (cv2.fitEllipse auf seiner Hülle)."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    m, bluete = busch(a)
    ges = np.zeros((h, w), bool); formen = []
    for (cx, cy, rx, ry) in ellipsen:
        roi = np.zeros((h, w), np.uint8); cv2.ellipse(roi, (cx, cy), (rx, ry), 0, 0, 360, 1, -1)
        mm = ndimage.binary_opening(m & (roi > 0), iterations=2)
        ys, xs = np.where(mm)
        hull = cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32))
        (ex, ey), (ea, eb), ew = cv2.fitEllipse(hull)
        form = np.zeros((h, w), np.uint8)
        cv2.ellipse(form, (int(ex), int(ey) + unten), (int(ea * faktor[0]), int(eb * faktor[1])), ew, 0, 360, 1, -1)
        # Kugel ganz im Ausschnitt halten (sonst gerade abgeschnitten): notfalls nach innen schieben
        fy, fx = np.where(form > 0)
        dx = min(0, w - 8 - fx.max()) + max(0, 8 - fx.min()); dy = min(0, h - 8 - fy.max()) + max(0, 8 - fy.min())
        if dx or dy: form = np.roll(np.roll(form, dy, 0), dx, 1)
        rest = ndimage.binary_dilation(mm, iterations=3) & (roi > 0)
        rest |= ndimage.binary_dilation(bluete & ~((hsv_von(a)[..., 2] > 215)) & ndimage.binary_dilation(roi > 0, iterations=25), iterations=2)
        formen.append(form > 0); ges |= rest
    a = gras_fuellen(a, ges, r=7)
    geaendert = ges.copy()
    for form in formen:
        wb = max(8, ndimage.distance_transform_edt(form).max())
        a, g = malen(a, form, wb); geaendert |= g
    setzen(name, x0, y0, x1, y1, a, geaendert)


def rabatte(name, x0, y0, x1, y1, polygone, schutz=None, wölbung=16):
    """Längliche Rosenrabatten in Polygonen (im Ausschnitt) werden Buchseinfassungen derselben Form."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    m, bluete = busch(a)
    ges = np.zeros((h, w), bool); formen = []
    for poly in polygone:
        roi = np.zeros((h, w), np.uint8); cv2.fillPoly(roi, [np.array(poly, np.int32)], 1)
        mm = m & (roi > 0)
        if schutz is not None: mm &= ~schutz
        rest = ndimage.binary_dilation(mm, iterations=3) & (roi > 0)
        form = ndimage.binary_fill_holes(ndimage.binary_closing(mm, iterations=8))
        form = ndimage.binary_opening(form, iterations=6)
        form = cv2.GaussianBlur(form.astype(np.float32), (0, 0), 5) > 0.5
        if schutz is not None: form &= ~schutz
        formen.append(form); ges |= rest
    if schutz is not None: ges &= ~schutz
    a = gras_fuellen(a, ges, r=7)
    geaendert = ges.copy()
    for form in formen:
        a, g = malen(a, form, wölbung); geaendert |= g
    setzen(name, x0, y0, x1, y1, a, geaendert)


def hecke(name, x0, y0, x1, y1, stuecke, entfernen, wölbung=24, fuellen=None):
    """Buchshecken als Bänder (links, rechts, oben, unten im Ausschnitt) mit welliger Oberkante und runden Enden;
    'entfernen': was außerhalb der Hecken verschwinden soll (Pfosten, hängende Trauben)."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    Y, X = np.mgrid[0:h, 0:w]
    welle = 2.5 * np.sin(X / 23.0) + 1.5 * np.sin(X / 9.0 + 1.3)
    m = np.zeros((h, w), bool)
    for links, rechts, oben, unten in stuecke:
        s = (Y >= oben + welle) & (Y < unten) & (X >= links) & (X < rechts)
        hh = (unten - oben) / 2
        for ende, richtung in ((links, 1), (rechts, -1)):
            if 0 < ende < w:
                cx = ende + richtung * hh
                s &= ~(((X - cx) * richtung < 0) & (((X - cx) / hh) ** 2 + ((Y - (oben + hh)) / hh) ** 2 > 1))
        m |= s
    weg = ndimage.binary_dilation(entfernen & ~m, iterations=2)
    a = gras_fuellen(a, weg, r=4) if fuellen is None else fuellen(a, weg)
    a, g = malen(a, m, wölbung, schatten=0.4)
    setzen(name, x0, y0, x1, y1, a, g | weg)


def pfosten_spalten(a, zeilen, anteil=0.45, streng=False):
    """Senkrechte Holzpfosten: Spalten, in denen in den gegebenen Zeilen überwiegend Holz (rotbraun) liegt.
    streng: vor einer Mauer (braungraue Steine zählen sonst als Holz)."""
    v = a.astype(int); hsv = hsv_von(a)
    if streng: holz = ((v[..., 0] > v[..., 1] + 25) & (hsv[..., 1] > 100) & (hsv[..., 2] < 180)) | ((hsv[..., 2] < 105) & (v[..., 0] >= v[..., 1]))
    else: holz = (v[..., 0] > v[..., 1] + 10) & (hsv[..., 1] > 70) & (hsv[..., 2] < 190)
    sp = holz[zeilen[0]:zeilen[1]].mean(0) > anteil
    sp = ndimage.binary_dilation(sp, iterations=3)
    m = np.zeros(holz.shape, bool); m[zeilen[0]:zeilen[1], :] = sp[None, :]
    return m


def trauben(a):
    v = a.astype(int); hsv = hsv_von(a)
    t = (v[..., 2] > v[..., 1] + 8) & (hsv[..., 2] < 150) & (hsv[..., 1] > 45)
    t |= (v[..., 0] > v[..., 1] + 30) & ((hsv[..., 0] >= 140) | (hsv[..., 0] <= 6)) & (hsv[..., 1] > 90) & (hsv[..., 2] < 170)
    return ndimage.binary_dilation(ndimage.binary_opening(t, iterations=1), iterations=2)


def krone(name, x0, y0, x1, y1, schutz=None, verbinden=0, rand=2, gross=1.25, aeste_weg=False):
    """Obstbaum: die Blüten werden eine getupfte Blätterkrone (Hülle der Blüten), Stamm und untere Äste bleiben."""
    a = NEU[y0:y1, x0:x1].copy(); v = a.astype(int); hsv = hsv_von(a); S, V = hsv[..., 1], hsv[..., 2]
    bl = ((V > 185) & (S < 75)) | ((v[..., 0] > v[..., 1] + 25) & (v[..., 2] > v[..., 1]) & (V > 150))
    bl = ndimage.binary_opening(bl, iterations=1)
    if schutz is not None: bl &= ~schutz      # z. B. Blüten des Lernbaums daneben
    lab, n = ndimage.label(bl)
    gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    hh = bl.shape[0]
    mitte = ndimage.center_of_mass(bl, lab, range(1, n + 1))
    # einzelne Wiesenblümchen und Blumen am Fuß des Baums bleiben (unterstes Drittel)
    bl = np.isin(lab, [i + 1 for i in range(n) if gr[i] >= 30 and mitte[i][0] < 0.68 * hh])
    # nur Blüten, die zur Krone gehören (nah an der Mitte der Blüten), keine Wiesenblumen am Rand
    lab2, n2 = ndimage.label(bl); m2 = np.array(ndimage.center_of_mass(bl, lab2, range(1, n2 + 1)))
    mm = np.median(m2, axis=0); ab = np.hypot(*(m2 - mm).T)
    bl = np.isin(lab2, [i + 1 for i in range(n2) if ab[i] <= 1.8 * np.median(ab) + 10])
    # Krone aus Blätterwolken: je Blüte eine Kugel (Radius etwas größer als die Blüte), Höhe = höchste Kugel;
    # dazwischen bleiben Äste sichtbar wie bei den gemalten Bäumen
    Y, X = np.mgrid[0:hh, 0:bl.shape[1]]
    hoehe = np.zeros(bl.shape, np.float32)
    blv = ndimage.binary_closing(bl, iterations=verbinden) if verbinden else bl   # nahe Blüten zu einer Krone
    lab2, n2 = ndimage.label(blv)
    for (cy, cx), g2 in zip(ndimage.center_of_mass(blv, lab2, range(1, n2 + 1)), ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))):
        rr = gross * np.sqrt(g2 / np.pi) + 4
        hoehe = np.maximum(hoehe, np.sqrt(np.clip(rr ** 2 - (X - cx) ** 2 - (Y - cy) ** 2, 0, None)).astype(np.float32))
    form = ndimage.binary_closing(hoehe > 0, iterations=3)
    a = gras_fuellen(a, ndimage.binary_dilation(bl, iterations=rand) & ~form, r=4)
    a, g = malen(a, form, 12, farben=LAUB, schatten=0.25, hoehe=hoehe, dichte=7, r=(2, 5), streu=0.16, licht_min=0.22)
    if aeste_weg:
        # fünfte Prüfung (15.12.2026): Äste, die neben der neuen Krone herausragen, wirkten wie verschwommene rotbraune
        # Stümpfe, dazu gelbe Wischer vom Füllen der Blüten. Alles außerhalb der Krone wird Rasen, nur der Stamm bleibt.
        v2 = a.astype(int); hs = hsv_von(a)
        braun = (v2[..., 0] > v2[..., 1] + 5) & (v2[..., 0] > v2[..., 2] + 15) & (hs[..., 2] < 200)
        gelb = (hs[..., 0] >= 15) & (hs[..., 0] <= 30) & (hs[..., 1] > 50) & (hs[..., 2] > 160)
        ys_, xs_ = np.nonzero(form)
        stamm = (np.abs(X - xs_.mean()) < 0.17 * (xs_.max() - xs_.min())) & (Y > ys_.mean() + 0.3 * (ys_.max() - ys_.mean()))
        rest = (braun | gelb) & ~ndimage.binary_dilation(form, iterations=2) & ~stamm
        if schutz is not None: rest &= ~ndimage.binary_dilation(schutz, iterations=12)
        rest = ndimage.binary_dilation(ndimage.binary_opening(rest, iterations=1), iterations=9) & ~form
        t0 = G[1080:1260, 620:800]; t0 = t0 - cv2.GaussianBlur(t0, (0, 0), 5)      # feine Rasenstruktur (Kapellenwiese)
        hh_, ww_ = a.shape[:2]
        t0 = np.concatenate([t0, t0[::-1]] * (hh_ // 360 + 1))[:hh_]; t0 = np.concatenate([t0, t0[:, ::-1]] * (ww_ // 360 + 1), axis=1)[:, :ww_]
        a = poisson_fuellen(a, rest, t0, rand_glatt=15); g |= rest
    setzen(name, x0, y0, x1, y1, a, g | bl)


def bluete_weg(name, x0, y0, x1, y1, frei=()):
    """Weiße Blüten in einer Hecke werden Laub: Farbe des nächsten Blattpunkts (bleibt scharf), etwas abgedunkelt.
    frei: Spalten (von, bis, absolut), die bleiben (Weg, Pfosten)."""
    a = NEU[y0:y1, x0:x1].copy(); hsv = hsv_von(a)
    bl = (hsv[..., 2] > 180) & (hsv[..., 1] < 80)
    for f0, f1 in frei: bl[:, f0 - x0:f1 - x0] = False
    bl = ndimage.binary_dilation(bl, iterations=2)
    blatt = ~bl & (hsv[..., 0] >= 35) & (hsv[..., 0] <= 90) & (hsv[..., 1] > 70)
    _, (iy, ix) = ndimage.distance_transform_edt(~blatt, return_indices=True)
    neu = a.copy(); neu[bl] = a[iy[bl], ix[bl]] * 0.92
    weich = cv2.GaussianBlur(bl.astype(np.float32), (0, 0), 1.0)[..., None]
    setzen(name, x0, y0, x1, y1, a * (1 - weich) + neu * weich, bl)


def topf_bepflanzen(name, ziel, quelle, oben):
    """Leeren Topf (Kasten ziel) mit Topf und Pflanze eines Nachbartopfs (Kasten quelle) übermalen, Topfböden und
    -mitten aufeinander. oben: wie hoch über dem Topfboden die Pflanze reicht. Die Grasfarbe wird angeglichen."""
    zx0, zy0, zx1, zy1 = ziel; qx0, qy0, qx1, qy1 = quelle
    zcx, qcx, hw, unten = (zx0 + zx1) // 2, (qx0 + qx1) // 2, 66, 12
    a = NEU[zy1 - oben:zy1 + unten, zcx - hw:zcx + hw].copy()
    q = G[qy1 - oben:qy1 + unten, qcx - hw:qcx + hw].copy()
    h, w = a.shape[:2]
    Y, X = np.mgrid[0:h, 0:w]
    m = (((X - hw) / (hw * 0.9)) ** 2 + ((Y - h * 0.52) / (h * 0.5)) ** 2 <= 1).astype(np.float32)
    m = cv2.GaussianBlur(m, (0, 0), 6)
    ring = (m > 0.1) & (m < 0.5)
    q = q + (a[ring].mean(0) - q[ring].mean(0))
    setzen(name, zcx - hw, zy1 - oben, zcx + hw, zy1 + unten, a * (1 - m[..., None]) + q * m[..., None], m > 0.05)


def seitenmauer(name, mitte, aussen, y0, y1, fuell_ab, fuell_bis, breite=24):
    """Kreuzgang: Seitenmauer als Ziegelkrone von oben wie die Mauern oben und unten (dritte Prüfung: umgeklappte
    Halbkreise ohne Dach). mitte: x der hellen Mauerkante; aussen: (von, bis) der Halbkreise samt Kante, ab Zeile
    fuell_ab (unter der Ansicht der oberen Mauer) aus der Umgebung gefüllt. Ziegel: rotes Band der oberen Mauer, um
    90 Grad gedreht. Gespiegelte Streifen ergaben doppelte Löcher und Linien, deshalb Füllen mit Struktur."""
    x0, x1 = min(aussen[0], mitte - breite) - 4, max(aussen[1], mitte + breite) + 14
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    m = np.zeros((h, w), bool); m[fuell_ab - y0:fuell_bis - y0, aussen[0] - x0:aussen[1] - x0] = True
    a = gras_fuellen(a, m, r=6)
    # Ziegelband: obere Mauer y 4235..4282, x 120..400, gedreht, auf Breite gebracht, senkrecht gekachelt
    z = np.rot90(G[4237:4280, 120:400], 1)                              # 280 hoch, 43 breit
    z = cv2.resize(z, (breite, z.shape[0]), interpolation=cv2.INTER_AREA)
    reihen = np.concatenate([z, z[::-1]] * (h // (2 * z.shape[0]) + 1))[:h]
    zl = mitte - breite // 2 - x0
    Y, X = np.mgrid[0:h, 0:w]
    zm = ((X >= zl) & (X < zl + breite)).astype(np.float32)
    zm = cv2.GaussianBlur(zm, (0, 0), 0.8)[..., None]
    band = np.zeros_like(a); band[:, zl:zl + breite] = reihen
    # dunkle Kante rechts am Band und Schatten auf dem Boden rechts davon (Licht von links oben)
    sch = np.zeros((h, w), np.float32); sch[:, zl + breite:zl + breite + 10] = 1
    sch = cv2.GaussianBlur(sch, (0, 0), 3) * (X >= zl + breite)
    a = a * (1 - 0.35 * sch[..., None])
    a = a * (1 - zm) + band * zm
    g = m | (zm[..., 0] > 0.02) | (sch > 0.02)
    setzen(name, x0, y0, x1, y1, a, g)


def fleck(name, x0, y0, x1, y1, tiefer=35):
    """Dunklen Fleck (Ring im Rasen) aus der Umgebung füllen: alles deutlich dunkler als der Rasen im Rechteck."""
    a = NEU[y0:y1, x0:x1].copy(); V = hsv_von(a)[..., 2]
    m = ndimage.binary_dilation(V < np.median(V) - tiefer, iterations=2)
    setzen(name, x0, y0, x1, y1, gras_fuellen(a, m, r=5), m)


def rasen(name, x0, y0, x1, y1, kasten, rand=6):
    """Ding im Kasten (absolut, x0 y0 x1 y1) samt Schatten durch Rasen aus der Umgebung ersetzen."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    m = np.zeros((h, w), bool)
    m[kasten[1] - y0 - rand:kasten[3] - y0 + rand + 4, kasten[0] - x0 - rand:kasten[2] - x0 + rand + 4] = True
    setzen(name, x0, y0, x1, y1, gras_fuellen(a, m, r=8), m)


def block(name, x0, y0, x1, y1, kasten=None, alt=None, r=18, ecken=None, rand=10, hoch=0):
    """Buchsblock mit runden Ecken: im Kasten (absolut) oder im Viereck ecken (vier Punkte, absolut, für schräge
    Kästen). Was vom alten Ding im Kasten alt (absolut) oder rand Pixel um das Viereck und hoch Pixel darüber übrig
    bleibt, wird Rasen."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    form = np.zeros((h, w), np.uint8)
    if ecken is None:
        cv2.rectangle(form, (kasten[0] - x0 + r, kasten[1] - y0), (kasten[2] - x0 - r, kasten[3] - y0), 1, -1)
        cv2.rectangle(form, (kasten[0] - x0, kasten[1] - y0 + r), (kasten[2] - x0, kasten[3] - y0 - r), 1, -1)
        for cx, cy in ((kasten[0] + r, kasten[1] + r), (kasten[2] - r, kasten[1] + r), (kasten[0] + r, kasten[3] - r), (kasten[2] - r, kasten[3] - r)):
            cv2.circle(form, (cx - x0, cy - y0), r, 1, -1)
        form = form > 0
        m = np.zeros((h, w), bool); m[alt[1] - y0:alt[3] - y0, alt[0] - x0:alt[2] - x0] = True
    else:
        cv2.fillPoly(form, [np.array([(px - x0, py - y0) for px, py in ecken], np.int32)], 1)
        scheibe = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
        form = cv2.morphologyEx(form, cv2.MORPH_OPEN, scheibe) > 0
        m = ndimage.binary_dilation(form, iterations=rand)
        for d in range(1, hoch + 1, 4): m |= np.roll(form, -d, 0)
    a = rasen_klon(a, m & ~ndimage.binary_erosion(form, iterations=3))
    a, g = malen(a, form, 20)
    setzen(name, x0, y0, x1, y1, a, g | m)


def topf_finden(a, kasten):
    """Topf im groben Kasten (im Ausschnitt) genau finden: Rand grau, rosa oder Terrakotta, dazu die Erde."""
    x0, y0, x1, y1 = kasten; e = 14
    t = a[max(0, y0 - e):y1 + e, max(0, x0 - e):x1 + e]; v = t.astype(int); hsv = hsv_von(t)
    m = ((hsv[..., 1] < 75) & (hsv[..., 2] > 95)) | ((hsv[..., 0] <= 22) & (hsv[..., 1] > 70) & (hsv[..., 2] > 60)) \
        | ((hsv[..., 2] < 115) & (v[..., 0] >= v[..., 1]))
    m = ndimage.binary_opening(m, iterations=2)
    lab, n = ndimage.label(m)
    if n == 0: return kasten
    gr = ndimage.sum(m, lab, range(1, n + 1)); sl = ndimage.find_objects(lab)[int(np.argmax(gr))]
    ox, oy = max(0, x0 - e), max(0, y0 - e)
    r = (sl[1].start + ox, sl[0].start + oy, sl[1].stop + ox, sl[0].stop + oy)
    # Kräuter über dem Rand zerteilen ihn manchmal: dann gilt der grobe Kasten
    if r[2] - r[0] < 0.7 * (x1 - x0) or r[3] - r[1] < 0.7 * (y1 - y0): return kasten
    return r


def fruechte_weg(name, x0, y0, x1, y1):
    """Rote Früchte an Zierbäumen (vierte Prüfung: „Bäumchen mit roten Früchten“ wirkt wie ein fertiges Lernbeet)
    werden Laub: kräftiges Rot aus der Umgebung füllen."""
    a = NEU[y0:y1, x0:x1].copy(); v = a.astype(int)
    m = (v[..., 0] > v[..., 1] + 60) & (v[..., 0] > v[..., 2] + 45) & (v[..., 0] > 110)
    m = ndimage.binary_dilation(m, iterations=3)
    setzen(name, x0, y0, x1, y1, cv2.inpaint(np.clip(a, 0, 255).astype(np.uint8), m.astype(np.uint8) * 255, 4, cv2.INPAINT_TELEA).astype(np.float32), m)


def flicken(name, x0, y0, x1, y1, ellipsen):
    """Dinge ohne Sinn (Wirbel im Rasen, lose Salatköpfe) werden Rasen: Ellipsen (Mitte, Halbachsen; absolut)."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    m = np.zeros((h, w), np.uint8)
    for cx, cy, rx, ry in ellipsen: cv2.ellipse(m, (cx - x0, cy - y0), (rx, ry), 0, 0, 360, 1, -1)
    setzen(name, x0, y0, x1, y1, rasen_klon(a, m > 0), m > 0)


def poisson_fuellen(a, maske, fuehrung, rand_glatt=0):
    """Füllt die Maske mit der Pinselstruktur (Gradienten) von fuehrung; die Farbe kommt vom Rand der Stelle (eigener
    Poisson-Löser je Stück, wie glatt_klon in gehoelz.py; cv2.seamlessClone ließ Altes halb durchscheinen)."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.linalg import spsolve
    out = np.clip(a, 0, 255).astype(np.float64).copy(); f = fuehrung.astype(np.float64); Hh, Ww = maske.shape
    # Randwerte wahlweise median-geglättet: Reste am Rand (Aststümpfe, Blümchen) färben die Füllung nicht
    rb = cv2.medianBlur(np.clip(a, 0, 255).astype(np.uint8), rand_glatt).astype(np.float64) if rand_glatt else out.copy()
    m = maske.copy(); m[0, :] = m[-1, :] = m[:, 0] = m[:, -1] = False
    lab, n = ndimage.label(m)
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i); k = len(ys)
        idx = -np.ones((Hh, Ww), np.int64); idx[ys, xs] = np.arange(k)
        rows, cols, vals = [np.arange(k)], [np.arange(k)], [np.full(k, 4.0)]
        rhs = np.zeros((k, 3))
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            qy, qx = ys + dy, xs + dx; qi = idx[qy, qx]; innen = qi >= 0
            rows.append(np.arange(k)[innen]); cols.append(qi[innen]); vals.append(np.full(innen.sum(), -1.0))
            rhs[~innen] += rb[qy[~innen], qx[~innen]]
            rhs += f[ys, xs] - f[qy, qx]
        A = coo_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(k, k)).tocsr()
        for c in range(3): out[ys, xs, c] = spsolve(A, rhs[:, c])
    return np.clip(out, 0, 255).astype(np.float32)


def toepfe_weg(name, x0, y0, x1, y1, kaesten, ki):
    """Zier-Töpfe ganz weg (fünfte Prüfung, 15.12.2026: 22 Buchstöpfe wirken wie Beete). Fußabdruck (Kasten bis zur
    Oberkante der Pflanze, mit Schatten) wird Rasen: Struktur aus dem KI-Grund ohne Töpfe (grund/ki-<ki>.png, Ausschnitt
    wie in grund.py; Lage egal, es zählt nur die Pinselstruktur), Farbe vom Rand."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    q = np.asarray(Image.open(f"{plan}/grund/ki-{ki}.png").convert("RGB"))
    kx0_, ky0_, kx1_, ky1_ = {"kraeuter": (0, 13080, 470, 14480)}[ki]
    fuehr = cv2.resize(q, (kx1_ - kx0_, ky1_ - ky0_), interpolation=cv2.INTER_AREA).astype(np.float32)[y0 - ky0_:y1 - ky0_, x0 - kx0_:x1 - kx0_]
    fuehr = fuehr - cv2.GaussianBlur(fuehr, (0, 0), 8)          # nur die Pinselstriche, nicht die großen Flecken der KI
    fuehr = np.concatenate([fuehr[120:], fuehr[::-1][:120]])        # oben im KI-Bild liegt der Heckenfuß (roter Strich)
    m = np.zeros((h, w), np.uint8)
    for (kx0, ky0, kx1, ky1), oben in kaesten:                      # mit Rand bis in sauberen Rasen (Schatten der Töpfe)
        cv2.rectangle(m, (kx0 - x0 - 18, oben - y0 - 12), (kx1 - x0 + 22, ky1 - y0 + 22), 1, -1)
    m = ndimage.binary_closing(m > 0, iterations=3)
    setzen(name, x0, y0, x1, y1, poisson_fuellen(a, m, fuehr), m)


def toepfe(name, x0, y0, x1, y1, toepfe_, kaesten):
    """Zier-Töpfe (Kasten, Oberkante der Pflanze; absolut) bekommen eine Buchskugel, flache Zier-Kästen ein
    Buchspolster. Was von den Kräutern darüber hinausragt, wird Rasen."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    weg = np.zeros((h, w), bool); formen = []
    for (kx0, ky0, kx1, ky1), oben in toepfe_:
        tx0, ty0, tx1, ty1 = topf_finden(a, (kx0 - x0, ky0 - y0, kx1 - x0, ky1 - y0))
        cx = (tx0 + tx1) // 2; rx = int((tx1 - tx0) * 0.43); ry = int(rx * 0.93)
        cy = int(ty0 + 0.55 * (ty1 - ty0) - ry)
        weg[oben - y0:ty0 + 2, tx0 - 22:tx1 + 22] = True
        f = np.zeros((h, w), np.uint8); cv2.ellipse(f, (cx, cy), (rx, ry), 0, 0, 360, 1, -1); formen.append((f > 0, rx))
    for (kx0, ky0, kx1, ky1), oben in kaesten:
        tx0, ty0, tx1, ty1 = topf_finden(a, (kx0 - x0, ky0 - y0, kx1 - x0, ky1 - y0))
        weg[oben - y0:ty0 + 8, tx0 - 6:tx1 + 6] = True
        f = np.zeros((h, w), np.uint8); r = 12
        k = (tx0 + 5, ty0 - 12, tx1 - 5, int(ty0 + 0.68 * (ty1 - ty0)))
        cv2.rectangle(f, (k[0] + r, k[1]), (k[2] - r, k[3]), 1, -1); cv2.rectangle(f, (k[0], k[1] + r), (k[2], k[3] - r), 1, -1)
        for qx, qy in ((k[0] + r, k[1] + r), (k[2] - r, k[1] + r), (k[0] + r, k[3] - r), (k[2] - r, k[3] - r)): cv2.circle(f, (qx, qy), r, 1, -1)
        formen.append((f > 0, 12))
    alle = np.zeros((h, w), bool)
    for f, _ in formen: alle |= f
    a = rasen_klon(a, weg & ~ndimage.binary_erosion(alle, iterations=4))
    geaendert = weg.copy()
    for f, wb in sorted(formen, key=lambda t: np.where(t[0])[0].mean()):      # von hinten nach vorn
        a, g = malen(a, f, wb, schatten=0.3); geaendert |= g
    setzen(name, x0, y0, x1, y1, a, geaendert)


# --- Weinberg: Zier-Reben werden Buchshecken --------------------------------------------------------------------
_a = NEU[2280:2440, 560:1024]
_ent = pfosten_spalten(_a, (110, 160)) | (trauben(_a) & (np.mgrid[0:160, 0:464][0] > 100))
hecke("weinberg-oben", 560, 2280, 1024, 2440, [(12, 480, 22, 146)], _ent)
_a = NEU[2650:2840, 0:1024]
_Y = np.mgrid[0:190, 0:1024][0]
_ent = (pfosten_spalten(_a, (100, 186), 0.5, streng=True) | (trauben(_a) & (_Y > 80) & (_Y < 130)))
_ent[:, 465:570] = False
hecke("weinberg-unten", 0, 2650, 1024, 2840, [(-10, 466, 22, 112), (570, 1034, 22, 112)], _ent, wölbung=20)

# --- Kreuzgang: Rosenbüsche werden Buchskugeln, Rosenrabatten am Weg Buchseinfassungen -------------------------------
kugel("rosen-oben", 0, 5700, 470, 6150, [(332, 125, 150, 112), (118, 300, 150, 138)])
_a = NEU[6480:6900, 260:680]; _Y, _X = np.mgrid[0:420, 0:420]; _v = _a.astype(int)
_bogen = (_Y < 75) & (_X > 55) & (_X < 230)                       # Querbalken des Rosenbogens (Station pk-punkt)
_bogen |= (_Y < 125) & (_X > 50) & (_X < 235) & (_v[..., 0] > _v[..., 1] + 15) & (_v[..., 2] < 110) & (_v[..., 0] < 200)
rabatte("rosen-weg", 260, 6480, 680, 6900,
        [[(15, 115), (110, 100), (160, 200), (215, 320), (225, 395), (120, 400), (20, 250)],
         [(200, 75), (275, 70), (335, 185), (400, 285), (400, 385), (325, 385), (275, 280), (225, 170)]],
        schutz=ndimage.binary_dilation(_bogen, iterations=3))

# --- Obstwiese: Lavendel wird eine Buchskugel, Obstbäume tragen eine Blätterkrone -------------------------------------
kugel("lavendel", 0, 18370, 290, 18600, [(145, 115, 120, 105)])
kugel("schneemann", 690, 18030, 930, 18290, [(120, 125, 100, 120)], faktor=(0.43, 0.39), unten=4)   # zwei Kugeln übereinander → eine
for i, k in enumerate([(20, 17770, 270, 18000), (40, 18060, 300, 18300), (710, 17600, 950, 17840), (780, 18230, 1024, 18500)]):
    krone(f"obstbaum-{i + 1}", *k)

# --- Kreuzgang: Seitenmauern mit Ziegelkrone statt umgeklappter Halbkreise ------------------------------------------
seitenmauer("kreuzgang-links", 94, (44, 104), 4283, 5340, 4340, 5317)   # Ziegel bis über den hellen Pfostenrest auf der unteren Mauer
seitenmauer("kreuzgang-rechts", 934, (924, 982), 4283, 5340, 4340, 5317)
fleck("kreuzgang-ring", 242, 5256, 286, 5299)                                    # dunkler Ring im Rasen (leichter Befund)

# --- Unter dem Schild von Bereich 4: Zier-Hochbeet (rechts halb aufgelöst, wirkte wie ein junges Lernbeet) wird ein
# Buchsblock in derselben Lage (Rasen allein wurde auf dieser Fläche ein verwaschener Fleck)
block("hochbeet-schild", 640, 12740, 980, 12990, (708, 12800, 902, 12910), alt=(700, 12790, 935, 12924))

# --- Gemüsegarten oben: Zierkästen mit Lauch und mit Radieschen/Salat (vierte Prüfung: wie fertige Lernbeete) werden
# Buchsblöcke in derselben schrägen Lage
block("gemuese-lauch", 0, 14610, 400, 14870, ecken=[(20, 14690), (336, 14668), (341, 14790), (25, 14822)], rand=12, hoch=30)
block("gemuese-salat", 560, 14590, 1000, 14870, ecken=[(598, 14632), (952, 14692), (934, 14830), (583, 14765)], rand=12, hoch=14)

# --- Kirschgarten: Zier-Kräuterkästen (silbrig, Salbei) und der Kasten mit violetten Blüten werden Buchsblöcke, die
# Zierbäume verlieren ihre roten Früchte (vierte Prüfung). Die zwei halb von Bäumen verdeckten Kästen darunter bleiben.
block("kirsch-silber", 0, 12550, 190, 12740, (-30, 12600, 145, 12712), alt=(0, 12570, 152, 12720))
block("kirsch-salbei", 160, 12560, 300, 12740, (180, 12600, 278, 12712), alt=(172, 12585, 286, 12720))
block("kirsch-violett", 800, 12590, 1024, 12770, (836, 12617, 1060, 12742), alt=(826, 12600, 1024, 12752))
fruechte_weg("kirsch-baum", 790, 12260, 970, 12480)
fruechte_weg("kirsch-zweig", 905, 12755, 1012, 12895)

# --- Kapelle: Zier-Reben links am Hang (über den kahlen Lernreben des Weinbergs) werden zwei Buchshecken
_a = NEU[1000:1320, 0:380]; _Y, _X = np.mgrid[0:320, 0:380]
hecke("kapelle-reben", 0, 1000, 380, 1320, [(-10, 330, 40, 112), (-10, 330, 150, 232)],
      (_X < 338) & (_Y > 30) & (_Y < 298), wölbung=20, fuellen=rasen_klon)

# --- Obstwiese: die zwei blühenden Zierbäume links bekommen eine Blätterkrone; der blühende Lernbaum (nb-abschluss)
# rechts daneben bleibt, damit er bei „voll“ als einziger blüht
_Y, _X = np.mgrid[0:400, 0:345]
krone("obstbaum-5", 0, 17030, 345, 17430, schutz=(_X > 284) & (_Y < 112), verbinden=4, rand=3, gross=1.0, aeste_weg=True)
krone("obstbaum-6", 20, 17360, 185, 17560)

# --- Gemüsegarten: weiß blühende Zierbäume und die blühende Hecke wirkten bei „nichts geschafft“ fertig (fünfte
# Prüfung, Punkt 5): Blätterkrone wie auf der Obstwiese, die Hecke ohne Blüten
for i, k in enumerate([(0, 16380, 140, 16580), (240, 16460, 385, 16620), (880, 15870, 1024, 16060)]):
    krone(f"gemuese-zierbaum-{i + 1}", *k)
bluete_weg("gemuese-hecke", 0, 16630, 1024, 16775, frei=[(412, 458), (556, 600)])

# --- Gemüsegarten: Wirbel im Rasen und zwei lose Salatköpfe auf der Wiese (vierte Prüfung, „Dinge ohne Sinn“)
flicken("gemuese-wirbel", 760, 15440, 1024, 15770, [(915, 15600, 118, 124)])
flicken("gemuese-salat-lose", 680, 16170, 950, 16390, [(764, 16252, 44, 41), (852, 16297, 52, 44)])
# Gelbe Scheibe im Rasen des Kirschgartens (vierte Prüfung, Punkt 12)
flicken("kirsch-scheibe", 690, 11010, 820, 11140, [(755, 11075, 22, 20)])

# --- Kräutergarten: die zwei leeren Zier-Töpfe bekommen Kräuter (Kästen der grauen Töpfe aus dem Bild gemessen) ----
# (vierte Prüfung: „rund 20 bepflanzte Töpfe und Kästen links vom Weg“ sehen wie fertige Lernbeete aus) → statt
# Kräutern Buchskugeln in den Töpfen und Buchspolster in den flachen Kästen. Grobe Kästen aus dem Bild, genau per Farbe.
# Fünfte Prüfung (15.12.2026): auch als Buchs wirken 22 Töpfe wie Beete. Nur vier runde Töpfe am Weg bleiben, die
# übrigen werden Rasen (toepfe_weg, Struktur aus dem KI-Grund ohne Töpfe).
toepfe_weg("kraeuter-toepfe-weg", 0, 13080, 470, 14470,
           [((45, 13275, 140, 13338), 13165), ((175, 13277, 272, 13340), 13190), ((47, 13477, 137, 13542), 13365),
            ((173, 13480, 270, 13543), 13405), ((55, 13678, 150, 13738), 13590), ((177, 13675, 265, 13735), 13580),
            ((303, 13683, 397, 13745), 13670), ((183, 13780, 278, 13843), 13765),
            ((55, 13980, 142, 14035), 13975), ((180, 13985, 270, 14043), 13980), ((298, 14075, 400, 14135), 14070),
            ((48, 14180, 137, 14235), 14175), ((182, 14185, 270, 14237), 14180), ((313, 14182, 400, 14235), 14177),
            ((183, 14290, 272, 14342), 14285), ((312, 14290, 400, 14345), 14285), ((43, 14385, 140, 14445), 14380),
            ((175, 14388, 265, 14445), 14383)], "kraeuter")
toepfe("kraeuter-toepfe", 0, 13080, 470, 14470,
       [((318, 13175, 412, 13235), 13160), ((305, 13372, 402, 13437), 13265), ((307, 13580, 395, 13638), 13460),
        ((303, 13875, 400, 13940), 13795)], [])

# --- zurückschreiben ------------------------------------------------------------------------------------------------
for x0, y0, x1, y1 in STELLEN: JETZT[y0:y1, x0:x1, :3] = np.clip(NEU[y0:y1, x0:x1], 0, 255).astype(np.uint8)
Image.fromarray(JETZT, "RGBA").save(f"{plan}/gemalt.png")

# Ebenen, die geänderte Stellen überdecken: dort durchsichtig, damit alle Zustände dieselbe Kulisse zeigen
SCHUTZ = {"pk-punkt": lambda e: (e[..., 0].astype(int) > e[..., 1].astype(int) + 15) & (e[..., 2] < 120)}   # Holz des Bogens
for st, zs in L.items():
    for zu, (x, y, w, h) in zs.items():
        g = GEAENDERT[y:y + h, x:x + w]
        sich = f"roh/vor-nachbessern/kulisse-{st}-{zu}.png"
        if not g.any() and not os.path.exists(sich): continue
        if not os.path.exists(sich): shutil.copy(f"{plan}/zustand/{st}-{zu}.png", sich)

        def freistellen(quelle):
            e = np.asarray(Image.open(quelle).convert("RGBA")).copy()
            frei = g & (e[..., 3] > 0)
            if st in SCHUTZ: frei &= ~ndimage.binary_dilation(SCHUTZ[st](e), iterations=2)
            weich = cv2.GaussianBlur(frei.astype(np.float32), (0, 0), 1.5)
            e[..., 3] = (e[..., 3] * (1 - weich)).astype(np.uint8)
            return e, frei
        # Fingerabdruck (15.12.2026): weicht die Ebene von dem ab, was kulisse.py zuletzt geschrieben hat, hat ein anderes
        # Werkzeug sie neu gerechnet (weinberg.py, gehoelz.py). Dann ist sie der neue Ausgangspunkt, nicht die alte Sicherung.
        jetzt_e = np.asarray(Image.open(f"{plan}/zustand/{st}-{zu}.png").convert("RGBA"))
        aus = f"roh/vor-nachbessern/kulisse-aus-{st}-{zu}.png"
        zuletzt = np.asarray(Image.open(aus).convert("RGBA")) if os.path.exists(aus) else freistellen(sich)[0]
        if zuletzt.shape != jetzt_e.shape or not np.array_equal(zuletzt, jetzt_e):
            shutil.copy(f"{plan}/zustand/{st}-{zu}.png", sich); print("Ebene", st, zu, "neu als Ausgangspunkt")
        e, frei = freistellen(sich)
        Image.fromarray(e, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png"); Image.fromarray(e, "RGBA").save(aus)
        print("Ebene", st, zu, "frei", int(frei.sum()))
