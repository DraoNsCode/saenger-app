# Teile für den Vergleich der drei Zeichenstile (Vorschlag, 17.12.2026, GARTEN-PLAN.md Abschnitt 6).
# Stile: g = gemaltes Bilderbuch, w = Aquarell mit Tusche, k = altes Kräuterbuch.
# Blätter in blatt/stile/<stil>-<teil>.webp, fertige Teile in teile/stile/<stil>-<name>.webp. Seite: geruest/garten-stile.html
#   python stile.py [schritt …]      Schritte: siehe SCHRITTE, ohne Angabe alle
import json, sys
import cv2
import numpy as np
from schneiden import HIER, maske
import boden as B

BLATT, ZIEL = HIER / 'blatt' / 'stile', HIER / 'teile' / 'stile'
GUETE = [cv2.IMWRITE_WEBP_QUALITY, 80]
MASSE = {}


def blaustich(f):
    return (f[..., 0] - f[..., 2]) / (f.max(2) + 1)


def naechste_farbe(f, gut):
    """Jeder Punkt bekommt die Farbe des nächsten guten Punkts; dazu der Abstand dorthin."""
    ab, nr = cv2.distanceTransformWithLabels(1 - gut.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(gut)
    karte = np.zeros(nr.max() + 1, np.int64)
    karte[nr[ys, xs]] = ys * f.shape[1] + xs
    return f.reshape(-1, 3)[karte[nr]], ab


def lade(name, wasser=False):
    """Blatt, freigestellt: Farbe und Deckung. Oranger Grund wird zu Blau getauscht.
    wasser: Das Ding schwimmt, dunkles Blau zwischen den Blättern bleibt."""
    b = cv2.imread(str(BLATT / f'{name}.webp'))
    rand = np.r_[b[:24].reshape(-1, 3), b[:, :24].reshape(-1, 3)]
    orange = np.median(rand[:, 2]) > np.median(rand[:, 0])
    if orange:
        b = b[..., ::-1].copy()
    # Grund überall gleich hell machen (beim Aquarell ist er fleckig und ergäbe sonst Schatten)
    f = b.astype(np.float32)
    blau, hell = blaustich(f), f.mean(2)
    g = ((blau > np.median(blau[:24]) * 0.75) & (hell > np.median(hell[:24]) * 0.86)).astype(np.float32)
    dicht = cv2.GaussianBlur(g, (0, 0), 70)
    nah = cv2.GaussianBlur(hell * g, (0, 0), 70) / np.maximum(dicht, 1e-3)
    gleich = (blau > 0.3) & (dicht > 0.02)
    f[gleich] *= (np.median(hell[:24]) / np.maximum(nah, 40))[gleich][:, None]
    farbe, deck = maske(np.clip(f, 0, 255).astype(np.uint8))
    farbe = farbe.astype(np.float32)
    grund_nah = cv2.distanceTransform((deck > 0.3).astype(np.uint8), cv2.DIST_L2, 5)
    if not wasser:
        # dunkelblaue Schatten (Schraffur im Kräuterbuch) sind Schatten, kein Ding
        bl = cv2.GaussianBlur(blaustich(f), (0, 0), 0.8)
        bg = cv2.GaussianBlur((f[..., 0] - f[..., 1]) / (f.max(2) + 1), (0, 0), 0.8)
        weich = np.clip((bl - 0.20) / 0.15, 0, 1) * np.clip((bg - 0.07) / 0.06, 0, 1) * (deck > 0.5)
        n, nr, z, _ = cv2.connectedComponentsWithStats((weich > 0.5).astype(np.uint8))
        gross = np.isin(nr, [i for i in range(1, n) if z[i, 4] > 160])
        schatten = np.minimum(weich, cv2.GaussianBlur(cv2.dilate(gross.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.8))
        deck = deck * (1 - schatten) + 0.36 * schatten
        farbe = farbe * (1 - schatten[..., None]) + np.float32([52, 30, 44]) * schatten[..., None]
        blau_rest = (blaustich(farbe) > 0.16) & (farbe[..., 0] > farbe[..., 1] * 1.04) & (deck > 0.5)
    else:
        blau_rest = np.zeros(deck.shape, bool)
    # Saum: am Rand mischt sich das Blau des Grunds ein. Farbe von weiter innen nehmen.
    innen = (deck > 0.97) & (grund_nah > 3.2) & ~blau_rest
    rein, ab = naechste_farbe(farbe, innen)
    saum = ((grund_nah < 3.2) | blau_rest) & ((deck > 0.45) | (deck > 0.02) & (farbe.max(2) > 90)) & (ab < 7)      # dunkel und dünn ist Schatten
    s = cv2.GaussianBlur(saum.astype(np.float32), (0, 0), 0.5)[..., None] * saum[..., None]
    farbe = farbe * (1 - s) + rein * s
    return (farbe[..., ::-1] if orange else farbe).copy(), deck


def nur_grosse(deck, mindest, naht=9):
    """Spritzer und lose Striche weg; Schatten nur nahe am Ding."""
    fest = cv2.dilate((deck > 0.5).astype(np.uint8), np.ones((naht, naht), np.uint8))
    n, nr, z, _ = cv2.connectedComponentsWithStats(fest)
    gut = np.isin(nr, [i for i in range(1, n) if z[i, 4] > mindest]).astype(np.uint8)
    ab = cv2.distanceTransform(1 - (gut & (deck > 0.5)).astype(np.uint8), cv2.DIST_L2, 5)
    return np.where(gut > 0, deck, np.where(deck > 0.5, 0, deck) * np.clip((46 - ab) / 24, 0, 1))


def schreibe(name, f, d, guete=GUETE):
    bild = np.dstack([np.clip(f, 0, 255), np.clip(d, 0, 1) * 255]).round().astype(np.uint8)
    cv2.imwrite(str(ZIEL / f'{name}.webp'), bild, guete)
    return bild


def speichern(name, farbe, deck, breite=None, seite=None):
    """Zuschneiden und verkleinern. seite = Kante eines gleich großen Quadrats."""
    ys, xs = np.where(deck > 0.04)
    r = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    f, d = farbe[r], deck[r]
    m = breite / f.shape[1] if breite else seite / (f.shape[0] * f.shape[1]) ** 0.5
    bild = schreibe(name, *(cv2.resize(t, None, fx=m, fy=m, interpolation=cv2.INTER_AREA) for t in (f, d)))
    MASSE[name] = [bild.shape[1], bild.shape[0]]


def paar(name, breite, art='fuss', vorher=None, wasser=False, daten=None):
    """Leer (oben) und voll (unten) aus einem Blatt, deckungsgleich. fuss = an der Einfassung, mitte = Mitte auf Mitte."""
    farbe, deck = daten or lade(name, wasser)
    zeilen = cv2.blur((deck > 0.5).sum(1).astype(np.float32)[:, None], (1, 5))[:, 0]
    frei = [y for y in range(380, 900) if zeilen[y] <= zeilen[380:900].min() + 1]
    trenn = frei[-1] if art == 'fuss' else frei[len(frei) // 2]
    st = []
    for a, b in ((0, trenn), (trenn, deck.shape[0])):
        f, d = farbe[a:b].copy(), deck[a:b].copy()
        if vorher:
            f, d = vorher(f, d, a == 0)
        d = nur_grosse(d, 2500, 3 if wasser else 9)
        fest = cv2.morphologyEx((d > 0.9).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        unten = np.where(fest.sum(1) > 60)[0].max()
        sockel = fest[max(0, unten - 230):unten] if art == 'fuss' else fest
        xs, ys = np.where(sockel.sum(0) > 3)[0], np.where(fest.sum(1) > 3)[0]
        st.append((f, d, xs.min(), xs.max(), ys.min(), unten))
    aus = []
    for f, d, x0, x1, y0, y1 in st:
        s = (st[1][3] - st[1][2]) / (x1 - x0) if art == 'fuss' else 1.0
        dy = 1300 - s * y1 if art == 'fuss' else 700 - (y0 + y1) / 2
        M = np.float32([[s, 0, 700 - s * (x0 + x1) / 2], [0, s, dy]])
        aus.append((cv2.warpAffine(f, M, (1400, 1500), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE), cv2.warpAffine(d, M, (1400, 1500), flags=cv2.INTER_LINEAR)))
    ys, xs = np.where(np.maximum(aus[0][1], aus[1][1]) > 0.05)
    r = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    m = breite / (xs.max() + 1 - xs.min())
    for lage, z in zip(aus, ('leer', 'voll')):
        bild = schreibe(f'{name}-{z}', *(cv2.resize(t[r], None, fx=m, fy=m, interpolation=cv2.INTER_AREA) for t in lage))
    MASSE[name] = [bild.shape[1], bild.shape[0]]


def lab_von(f):
    return cv2.cvtColor(np.clip(f, 0, 255).astype(np.float32) / 255, cv2.COLOR_BGR2LAB)


def kahl(f, d, leer):
    """Leeres Beet: hineingemalte Pflänzchen durch Erde ersetzen."""
    if leer:
        lab = lab_von(f)
        gruen = ((lab[..., 1] < -5) | (lab[..., 1] > 30)) & (d > 0.9)
        n, nr, z, _ = cv2.connectedComponentsWithStats(cv2.dilate(gruen.astype(np.uint8), np.ones((9, 9), np.uint8)))
        weg = np.isin(nr, [i for i in range(1, n) if 120 < z[i, 4] < 6000]).astype(np.uint8)
        f = cv2.inpaint(np.clip(f, 0, 255).astype(np.uint8), weg, 9, cv2.INPAINT_TELEA).astype(np.float32)
    return f, d


# Brunnen: Mitte, Halbachsen des Rands und Höhe der Wand, leer und voll, am Blatt gemessen
BECKEN = {'g': [(505, 328, 367, 198, 52), (511, 1000, 446, 272, 70)], 'w': [(503, 342, 369, 196, 65), (511, 1010, 435, 269, 85)], 'k': [(506, 339, 402, 188, 80), (511, 1012, 423, 227, 90)]}


def brunnen(s):
    """Die Form kommt aus den gemessenen Ellipsen, sonst reißen orange Spiegelungen und Grasbüschel Löcher in den Rand."""
    _, ding = lade(f'{s}-brunnen')
    f = cv2.imread(str(BLATT / f'{s}-brunnen.webp')).astype(np.float32)
    h, w = ding.shape
    d = np.zeros((h, w), np.float32)
    for i, (cx, cy, a, b, hoch) in enumerate(BECKEN[s]):
        def form(mehr):
            m = np.zeros((h, w), np.uint8)
            for y in range(0, hoch + 1, 4):
                cv2.ellipse(m, (cx, cy + y), (a + mehr, b + mehr), 0, 0, 360, 1, -1)
            return m
        lab = lab_von(f)
        gras = ((lab[..., 1] < -9) & (lab[..., 2] > 9) & (form(30) > 0)).astype(np.uint8)
        kern, aussen = form(-9), form(3)
        gras = cv2.dilate(gras, np.ones((7, 7), np.uint8)) & aussen
        stein = np.maximum(kern, ((ding > 0.8) & (aussen > 0)).astype(np.uint8))
        stein = cv2.morphologyEx(stein, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        orange = ((lab[..., 1] > 17) & (lab[..., 2] > 30) & (aussen > 0)).astype(np.uint8)
        f = cv2.inpaint(np.clip(f, 0, 255).astype(np.uint8), gras | cv2.dilate(orange, np.ones((5, 5), np.uint8)) | ((cv2.dilate(stein, np.ones((9, 9), np.uint8)) > 0) & (stein == 0)).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32)
        k = cv2.GaussianBlur(stein.astype(np.float32), (0, 0), 1.0)
        sch = cv2.GaussianBlur(cv2.warpAffine(k, np.float32([[1, 0, 30], [0, 1, 12]]), (w, h)), (0, 0), 5) * 0.34
        if i == 0:      # leeres Becken: kein Wasser mehr
            lab = lab_von(f)
            nass = cv2.GaussianBlur(np.clip((9 - lab[..., 2]) / 7, 0, 1), (0, 0), 2)[..., None]
            ton = np.median(lab[(stein > 0) & (lab[..., 0] > 60) & (lab[..., 2] > 6)], axis=0)
            neu = np.dstack([lab[..., 0] * 0.93 + 3, np.full((h, w), ton[1]), np.full((h, w), ton[2])]).astype(np.float32)
            f = f * (1 - nass * k[..., None]) + cv2.cvtColor(neu, cv2.COLOR_LAB2BGR) * 255 * nass * k[..., None]
        dd = k + (1 - k) * sch
        teil = slice(0, 660) if i == 0 else slice(660, h)
        anteil = (k / np.maximum(dd, 1e-3))[..., None]
        f[teil] = (f * anteil + np.float32([52, 30, 44]) * (1 - anteil))[teil]
        d[teil] = dd[teil]
    paar(f'{s}-brunnen', 380, daten=(f, d))


def rosen(s):
    for n, b in (('rot', 640), ('gelb', 620), ('rosa', 640)):
        paar(f'{s}-{n}', b, vorher=kahl)


def seerosen(s):
    for n in ('weiss', 'rose', 'gold'):
        paar(f'{s}-{n}', 600, art='mitte', wasser=True)


def bogen(s):
    f, d = lade({'k': 'k-bogen'}.get(s, f'{s}-bogen-mauer'))
    if s == 'k':
        d[845:, 318:704] = 0      # gemalter Boden im Durchgang
        d[915:] = 0
        d[868:, :140] = 0
        d[868:, 892:] = 0
    else:
        d[{'g': 985, 'w': 1010}[s]:] = 0
    speichern(f'{s}-bogen', f, nur_grosse(d, 400), breite=600)


def mauer(s):
    """Niedrige Mauer mit Durchgang für den Weg: Decksteine und eine Reihe darunter, gespiegelt aneinandergelegt."""
    name, y0, y1, x0, x1 = {'g': ('g-bogen-mauer', 1079, 1250, 0, 1024), 'w': ('w-bogen-mauer', 1126, 1284, 75, 950), 'k': ('k-mauer', 1150, 1302, 200, 842)}[s]
    f, d = lade(name)
    st = np.dstack([f, d * 255])[y0:y1, x0:x1]
    hoch = 100
    st = cv2.resize(st, None, fx=hoch / st.shape[0], fy=hoch / st.shape[0], interpolation=cv2.INTER_AREA)
    lang = np.tile(np.hstack([st, st[:, ::-1]]), (1, 4, 1))[:, 40:40 + 1024].copy()
    deck = np.ones((hoch + 18, 1024), np.float32)
    deck[:22] = lang[:22, :, 3] / 255      # Oberkante so uneben wie gemalt
    ab = np.abs(np.arange(1024) - 512) - 72      # Schatten läuft zum Durchgang hin aus
    deck[hoch:] = (0.34 * (1 - np.arange(18) / 18))[:, None] * np.clip(ab / 18, 0, 1)
    bild = np.vstack([lang[..., :3], np.full((18, 1024, 3), (52, 30, 44), np.float32)])
    for i in range(16):
        bild[:hoch, 439 - i] *= 0.6 + 0.4 * i / 16
        bild[:hoch, 584 + i] *= 0.82 + 0.18 * i / 16
    deck[:, 440:584] = 0
    schreibe(f'{s}-mauer', bild, deck)
    MASSE[f'{s}-mauer'] = [1024, hoch + 18]


def walze(form, cx, cy, a, b, hoch):
    for y in range(0, hoch + 1, 3):
        cv2.ellipse(form, (cx, cy + y), (a, b), 0, 0, 360, 1, -1)


def weich(form):
    return cv2.GaussianBlur(form.astype(np.float32), (0, 0), 1.1)


def dinge(s):
    """Kleine Bilder und Trittsteine."""
    grenzen = {'rotkehlchen': (40, 600 if s == 'g' else 585), 'ente': (605 if s == 'g' else 590, 985), 'frosch': (990, 1500)}
    for n, (a, b) in grenzen.items():
        f, d = lade(f'{s}-tiere', wasser=True)
        if n == 'rotkehlchen':      # nur der Schatten am Boden wird durchsichtig, das dunkle Auge bleibt
            f2, d2 = lade(f'{s}-tiere')
            f[425:b], d[425:b] = f2[425:b], d2[425:b]
        t = np.zeros_like(d)
        t[a:b] = d[a:b]
        fest = cv2.morphologyEx((t > 0.9).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        speichern(f'{s}-{n}', f, nur_grosse(np.where((t > 0.5) & (cv2.dilate(fest, np.ones((5, 5))) == 0), 0, t), 4000, 5), seite=180)
    if s != 'g':      # die Glaskugel gibt es im Bilderbuchstil schon (teile/klein-…)
        # Kugel: Der Holzstab hat die Farbe des Grunds, deshalb die Form gemessen statt gesucht
        f = cv2.imread(str(BLATT / f'{s}-{"steine" if s == "k" else "kugel"}.webp')).astype(np.float32)
        form = np.zeros(f.shape[:2], np.uint8)
        if s == 'k':
            cv2.circle(form, (510, 170), 99, 1, -1)
            cv2.fillPoly(form, [np.int32([(462, 255), (560, 255), (561, 272), (538, 288), (538, 333), (486, 333), (484, 288), (462, 272)])], 1)
        else:
            cv2.circle(form, (514, 474), 225, 1, -1)
            cv2.fillPoly(form, [np.int32([(453, 690), (581, 690), (577, 905), (455, 905)])], 1)
        speichern(f'{s}-glaskugel', f, weich(form), seite=150)
    roh = cv2.imread(str(BLATT / f'{s}-steine.webp')).astype(np.float32)
    formen = []
    if s == 'k':
        for cx, oben in ((282, 367), (738, 369), (282, 655), (738, 656), (282, 895), (738, 898)):
            m = np.zeros(roh.shape[:2], np.uint8)
            walze(m, cx, oben + 80, 182, 75, 50)
            formen.append(m)
        lab = lab_von(roh)
        gras = cv2.dilate(((lab[..., 1] < -8) & (lab[..., 2] > 8)).astype(np.uint8), np.ones((9, 9), np.uint8))
        orange = ((lab[..., 1] > 20) & (lab[..., 2] > 30)).astype(np.uint8)
        roh = cv2.inpaint(roh.astype(np.uint8), gras | orange & cv2.dilate(sum(formen).clip(0, 1).astype(np.uint8), np.ones((3, 3), np.uint8)), 5, cv2.INPAINT_TELEA).astype(np.float32)
    else:
        _, d = lade(f'{s}-steine')
        d[:0 if s == 'w' else 445] = 0
        fest = cv2.erode((d > 0.9).astype(np.uint8), np.ones((7, 7), np.uint8))
        n, nr, z, _ = cv2.connectedComponentsWithStats(fest)
        for k in sorted(range(1, n), key=lambda k: (z[k, 1] // 120, z[k, 0])):
            if z[k, 4] > 20000:
                m = np.zeros(d.shape, np.uint8)
                cv2.fillConvexPoly(m, cv2.convexHull(np.argwhere(nr == k)[:, ::-1].astype(np.int32)), 1)
                formen.append(cv2.dilate(m, np.ones((3, 3), np.uint8)))
    for i, m in enumerate(formen[:6]):
        k = weich(m)
        sch = cv2.GaussianBlur(cv2.warpAffine(k, np.float32([[1, 0, 16], [0, 1, 20]]), k.shape[::-1]), (0, 0), 7) * 0.45
        d = k + (1 - k) * sch
        a = (k / np.maximum(d, 1e-3))[..., None]
        speichern(f'{s}-stein{i + 1}', roh * a + np.float32([86, 62, 22]) * (1 - a), d, breite=230)


AUSSEN = {   # äußere Kante der Brücke ohne Blumenkästen
    'g': [(378, 206), (404, 206), (404, 300), (634, 300), (628, 206), (662, 206), (702, 240), (738, 300), (768, 380), (794, 470), (820, 570), (846, 680), (874, 790), (872, 818), (846, 822), (840, 992), (850, 1012), (194, 1012), (200, 992), (198, 822), (170, 816), (172, 795), (196, 720), (218, 640), (240, 555), (262, 475), (284, 405), (306, 335), (328, 285), (352, 232)],
    'w': [(385, 202), (410, 202), (410, 298), (616, 298), (612, 202), (642, 203), (668, 222), (698, 272), (724, 330), (750, 400), (780, 490), (806, 580), (832, 660), (850, 712), (847, 738), (828, 742), (824, 928), (842, 1012), (190, 1012), (214, 930), (204, 742), (186, 736), (186, 706), (204, 655), (226, 585), (250, 500), (274, 425), (294, 365), (314, 306), (336, 256), (360, 218)],
    'k': [(240, 166), (256, 157), (272, 165), (292, 240), (298, 290), (526, 290), (524, 214), (510, 210), (512, 192), (540, 164), (572, 157), (622, 182), (672, 246), (714, 338), (748, 436), (778, 536), (797, 620), (797, 650), (788, 655), (792, 912), (750, 912), (748, 880), (299, 882), (299, 918), (266, 918), (268, 656), (256, 652), (256, 520), (262, 430), (252, 330), (245, 250)]}


BRETTER = {'g': [(404, 303), (638, 303), (792, 950), (850, 1012), (194, 1012), (246, 950)], 'w': [(398, 301), (624, 301), (774, 900), (842, 1012), (190, 1012), (260, 900)],
           'k': [(298, 291), (526, 291), (592, 340), (652, 480), (744, 780), (752, 882), (298, 882)]}


def bruecke(s):
    f, d = lade(f'{s}-bruecke')
    d[1012:] = 0
    if s != 'k':     # vordere Kante des untersten Bretts
        for i in range(16):
            f[996 + i] = f[996 + i] * (0.62 + 0.0 * i)
    d = nur_grosse(d, 2000)
    lab = lab_von(f)
    bunt = (((lab[..., 1] < -9) | (lab[..., 1] > 40)) & (d > 0.3)).astype(np.uint8)
    cv2.fillPoly(bunt, [np.int32(BRETTER[s])], 0)
    if s == 'k':      # Pfosten, vor denen Blätter hängen
        bunt[640:, 250:302] = 0
        bunt[640:, 745:800] = 0
    n, nr, z, _ = cv2.connectedComponentsWithStats(bunt)
    bunt = np.isin(nr, [i for i in range(1, n) if z[i, 4] > 45]).astype(np.uint8)
    bunt = cv2.GaussianBlur(cv2.dilate(bunt, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 0.8)
    form = np.zeros(d.shape, np.uint8)
    cv2.fillPoly(form, [np.int32(AUSSEN[s])], 1)
    form = cv2.GaussianBlur(form.astype(np.float32), (0, 0), 0.9)
    ys, xs = np.where(d > 0.04)
    r = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    m = 470 / (xs.max() + 1 - xs.min())
    for z, dd in (('leer', d * form * (1 - bunt)), ('voll', d)):
        bild = schreibe(f'{s}-bruecke-{z}', *(cv2.resize(t[r], None, fx=m, fy=m, interpolation=cv2.INTER_AREA) for t in (f, dd)))
    MASSE[f'{s}-bruecke'] = [bild.shape[1], bild.shape[0]]


def boot(s):
    f, d = lade(f'{s}-boot', wasser=True)
    speichern(f'{s}-boot', f, nur_grosse(np.where(np.indices(d.shape)[0] < 240, 0, d), 60000), breite=330)


# ---------- Boden und Wasser ----------
PAPIER = {'g': (0, '#ffffff'), 'w': (0.30, '#fff9ee'), 'k': (0.20, '#e9dcb4')}
SAND = {'g': '#efd8ae', 'w': '#f7ecd2', 'k': '#e6d2a2'}
FARBEN = {'rosen': '#dfaa9c', 'sonne': '#c58040', 'hecke': '#86ab5c', 'teich': '#5fa8c0', 'stein': '#b7bcbb'}


def glatt(punkte, sigma=28):
    """Wegpunkte zu einer ruhigen Kurve ohne Knicke."""
    k = B.kurve(punkte)
    r = np.vstack([np.repeat(k[:1], 200, 0), k, np.repeat(k[-1:], 200, 0)]).astype(np.float32)
    r = np.dstack([cv2.GaussianBlur(r[:, i:i + 1], (0, 0), sigma) for i in (0, 1)])[200:-200, 0]
    return [punkte[0]] + r[30:-30:30].tolist() + [punkte[-1]]


def ring(cx, cy, a, b):
    """Geschlossener Weg; Anfang und Ende liegen übereinander, damit keine Naht entsteht."""
    return [[cx + a * np.sin(t), cy + b * np.cos(t)] for t in np.linspace(-0.4, 2 * np.pi + 0.4, 46)]


WEG_ROSEN = {'breite': 124, 'wege': [
    glatt([[512, 2190], [505, 2100], [300, 1990], [185, 1860], [300, 1720], [620, 1620], [836, 1480], [846, 1310], [740, 1150], [600, 1080]]),
    ring(512, 880, 262, 200),
    glatt([[424, 680], [270, 600], [176, 470], [176, 320], [245, 215], [380, 140], [490, 90], [516, 40], [514, -20], [512, -90]])]}


def hexe(f):
    return '#%02x%02x%02x' % tuple(int(round(v)) for v in f[::-1])


def getoent(s, farbe):
    a, p = PAPIER[s]
    return hexe(B.bgr(farbe) * (1 - a) + B.bgr(p) * a)


def fein(q, sigma):
    return q - cv2.GaussianBlur(q, (0, 0), sigma)


def streifen(s):
    """Der Weg aus dem Blatt, abgerollt (boden.quellen mit dem eigenen Blatt des Stils)."""
    if s == 'g':
        return B.quellen()
    st, _ = B.quellen(f'stile/{s}-boden.webp', {'w': 85, 'k': 62}[s])
    q = cv2.imread(str(BLATT / f'{s}-boden.webp')).astype(np.float32)
    return st, fein(q[930:1480, 925:1150], 70) if s == 'w' else fein(cv2.GaussianBlur(q[380:900, 900:1150], (0, 0), 0.9), 24)


def wasserstruktur(s):
    q = cv2.imread(str(BLATT / f'{s}-wasser.webp')).astype(np.float32)
    y0, y1, sig = {'g': (760, 2000, 40), 'w': (1110, 1990, 90), 'k': (780, 1880, 60)}[s]
    return fein(q[y0:y1], sig)


def kante(s, bild, plan, rng, nass=False):
    """Tuschestrich und Punkte am Wegrand, wie sie die KI in diesen Stilen malt."""
    if s == 'g' or 'weg' not in plan:
        return bild
    h, w = bild.shape[:2]
    fein_ = cv2.GaussianBlur
    ab = np.full((h, w), 1e6, np.float32)
    for p in plan['weg'].get('wege') or [plan['weg']['punkte']]:
        m = np.ones((h + 400, w), np.uint8)
        cv2.polylines(m, [np.int32(B.kurve(p) + [0, 200])], False, 0, 1)
        ab = np.minimum(ab, cv2.distanceTransform(m, cv2.DIST_L2, 5)[200:200 + h])
    rand = ab - plan['weg']['breite'] / 2 + cv2.resize(fein_(rng.normal(0, 1, (h // 4, w // 4)).astype(np.float32), (0, 0), 6), (w, h)) * 14
    druck = np.clip(0.75 + cv2.resize(fein_(rng.normal(0, 1, (h // 8, w // 8)).astype(np.float32), (0, 0), 5), (w, h)) * 5, 0.25, 1)
    tinte = np.float32([70, 72, 92]) if s == 'w' else np.float32([38, 52, 66])
    strich = np.exp(-(rand / (1.1 if s == 'w' else 1.7)) ** 2) * druck * (0.62 if s == 'w' else 0.72)
    ton = B.bgr(plan['farbe']) * (0.62 if s == 'w' else 0.5)
    bild = bild.astype(np.float32)
    saum = np.exp(-np.clip(rand, 0, None) / 26) * (rand > 0) * (0.20 if s == 'w' else 0.26)
    bild = bild * (1 - saum[..., None]) + ton * saum[..., None]
    if nass:
        return np.clip(bild * (1 - strich[..., None]) + tinte * strich[..., None], 0, 255).astype(np.uint8)
    punkte = np.zeros((h * 2, w * 2), np.float32)
    ys, xs = np.where((rand > 5) & (rand < 90))
    wahl = rng.choice(len(ys), min(len(ys), 26000 if s == 'w' else 60000))
    gut = rng.random(len(wahl)) < np.exp(-rand[ys[wahl], xs[wahl]] / (17 if s == 'w' else 22)) * 0.16
    for k in wahl[gut]:
        cv2.circle(punkte, (int(xs[k] * 2 + rng.integers(2)), int(ys[k] * 2 + rng.integers(2))), int(rng.integers(2, 6 if s == 'w' else 5)), float(rng.uniform(0.25, 0.7)), -1, cv2.LINE_AA)
    punkte = cv2.resize(punkte, (w, h), interpolation=cv2.INTER_AREA) * (rand > 3)
    bild = bild * (1 - punkte[..., None]) + ton * 0.8 * punkte[..., None]
    return np.clip(bild * (1 - strich[..., None]) + tinte * strich[..., None], 0, 255).astype(np.uint8)


def boeden(s):
    st, grund = streifen(s)
    wasser = wasserstruktur(s)
    oben = lambda f: {'hoehe': 520, 'farbe': f, 'weg': {'breite': 124, 'punkte': [[512, 535], [512, 380], [512, 250], [580, 110], [640, -15]]}}
    unten = lambda f: {'hoehe': 200, 'farbe': f, 'weg': {'breite': 124, 'punkte': [[450, 220], [480, 130], [512, 50], [512, -15]]}}
    plaene = {
        'boden-rosen': {'hoehe': 2160, 'farbe': FARBEN['rosen'], 'weg': WEG_ROSEN},
        'boden-teich': {'hoehe': 2160, 'farbe': FARBEN['teich'], 'weg': {'breite': 152, 'wege': [[[512, 2190], [512, 2140], [512, 2090]], [[512, 50], [512, 10], [512, -30]]]}},
        'boden-unten-sonne': unten(FARBEN['sonne']), 'boden-oben-hecke': oben(FARBEN['hecke']),
        'boden-unten-hecke': unten(FARBEN['hecke']), 'boden-oben-stein': oben(FARBEN['stein'])}
    for name, p in plaene.items():
        nass = name == 'boden-teich'
        p = dict(p, farbe=getoent(s, p['farbe']), weg=dict(p['weg'], farbe=SAND[s], kraft={'g': 0.8, 'w': 0.5, 'k': 0.7}[s]), streuen=not nass)
        kraft = {'g': 1.0, 'w': 1.15, 'k': 0.8}[s] if not nass else {'g': 1.0, 'w': 0.9, 'k': 0.8}[s]
        bild = B.boden(p, st, (wasser if nass else grund) * kraft)
        bild = kante(s, bild, p, np.random.default_rng(7), nass)
        cv2.imwrite(str(ZIEL / f'{s}-{name}.webp'), bild, [cv2.IMWRITE_WEBP_QUALITY, 55 if s == 'k' else 74])
        MASSE[f'{s}-{name}'] = [1024, p['hoehe']]


SCHRITTE = ['rosen', 'brunnen', 'seerosen', 'bogen', 'mauer', 'dinge', 'bruecke', 'boot', 'boeden']
if __name__ == '__main__':
    ZIEL.mkdir(parents=True, exist_ok=True)
    datei = ZIEL / 'masse.json'
    MASSE.update(json.load(open(datei, encoding='utf-8')) if datei.exists() else {})
    for t in sys.argv[1:] or SCHRITTE:
        for s in 'gwk':
            globals()[t](s)
        print(t, 'fertig', flush=True)
    json.dump(MASSE, open(datei, 'w', encoding='utf-8', newline='\n'), indent=1)
