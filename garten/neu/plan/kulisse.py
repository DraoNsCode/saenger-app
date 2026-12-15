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


def hecke(name, x0, y0, x1, y1, stuecke, entfernen, wölbung=24):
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
    a = gras_fuellen(a, weg, r=4)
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


def krone(name, x0, y0, x1, y1):
    """Obstbaum: die Blüten werden eine getupfte Blätterkrone (Hülle der Blüten), Stamm und untere Äste bleiben."""
    a = NEU[y0:y1, x0:x1].copy(); v = a.astype(int); hsv = hsv_von(a); S, V = hsv[..., 1], hsv[..., 2]
    bl = ((V > 185) & (S < 75)) | ((v[..., 0] > v[..., 1] + 25) & (v[..., 2] > v[..., 1]) & (V > 150))
    bl = ndimage.binary_opening(bl, iterations=1)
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
    lab2, n2 = ndimage.label(bl)
    for (cy, cx), g2 in zip(ndimage.center_of_mass(bl, lab2, range(1, n2 + 1)), ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))):
        rr = 1.25 * np.sqrt(g2 / np.pi) + 4
        hoehe = np.maximum(hoehe, np.sqrt(np.clip(rr ** 2 - (X - cx) ** 2 - (Y - cy) ** 2, 0, None)).astype(np.float32))
    form = ndimage.binary_closing(hoehe > 0, iterations=3)
    a = gras_fuellen(a, ndimage.binary_dilation(bl, iterations=2) & ~form, r=4)
    a, g = malen(a, form, 12, farben=LAUB, schatten=0.25, hoehe=hoehe, dichte=7, r=(2, 5), streu=0.16, licht_min=0.22)
    setzen(name, x0, y0, x1, y1, a, g | bl)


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


def block(name, x0, y0, x1, y1, kasten, alt, r=18):
    """Rechteckiger Buchsblock mit runden Ecken im Kasten (absolut); was vom alten Ding im Kasten alt übrig bleibt,
    wird aus der Umgebung gefüllt."""
    a = NEU[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
    form = np.zeros((h, w), np.uint8)
    cv2.rectangle(form, (kasten[0] - x0 + r, kasten[1] - y0), (kasten[2] - x0 - r, kasten[3] - y0), 1, -1)
    cv2.rectangle(form, (kasten[0] - x0, kasten[1] - y0 + r), (kasten[2] - x0, kasten[3] - y0 - r), 1, -1)
    for cx, cy in ((kasten[0] + r, kasten[1] + r), (kasten[2] - r, kasten[1] + r), (kasten[0] + r, kasten[3] - r), (kasten[2] - r, kasten[3] - r)):
        cv2.circle(form, (cx - x0, cy - y0), r, 1, -1)
    form = form > 0
    m = np.zeros((h, w), bool); m[alt[1] - y0:alt[3] - y0, alt[0] - x0:alt[2] - x0] = True
    a = gras_fuellen(a, m & ~ndimage.binary_erosion(form, iterations=3), r=6)
    a, g = malen(a, form, 20)
    setzen(name, x0, y0, x1, y1, a, g | m)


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

# --- Kräutergarten: die zwei leeren Zier-Töpfe bekommen Kräuter (Kästen der grauen Töpfe aus dem Bild gemessen) ----
topf_bepflanzen("topf-oben", (319, 13174, 412, 13236), (173, 13479, 271, 13545), oben=170)
topf_bepflanzen("topf-unten", (184, 13779, 277, 13845), (303, 13683, 398, 13747), oben=74)   # darüber steht ein Topf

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
        e = np.asarray(Image.open(sich).convert("RGBA")).copy()
        frei = g & (e[..., 3] > 0)
        if st in SCHUTZ: frei &= ~ndimage.binary_dilation(SCHUTZ[st](e), iterations=2)
        weich = cv2.GaussianBlur(frei.astype(np.float32), (0, 0), 1.5)
        e[..., 3] = (e[..., 3] * (1 - weich)).astype(np.uint8)
        Image.fromarray(e, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
        print("Ebene", st, zu, "frei", int(frei.sum()))
