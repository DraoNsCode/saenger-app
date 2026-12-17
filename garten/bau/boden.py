# Rechnet den Boden eines Bereichs: ruhige Farbfläche mit gemalter Struktur, darauf der Weg in überall gleicher Breite.
# Die Struktur kommt aus EINEM KI-Bild (blatt/boden-und-weg.webp). Der Weg darin wird der Länge nach abgerollt und
# auf die eigene Kurve gelegt, der Grund bekommt die Farbe des Bereichs. Kein weiteres KI-Bild nötig, gleich für alle Bereiche.
#   python boden.py bereiche.json <name> [...]
import json, sys
from pathlib import Path
import cv2
import numpy as np

HIER = Path(__file__).parent


def bgr(hexfarbe):
    h = hexfarbe.lstrip('#')
    return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)


def kurve(punkte, n=80):
    """Weiche Kurve durch die Wegpunkte, danach in gleichen Abständen."""
    p = np.array([punkte[0]] + punkte + [punkte[-1]], float)
    aus = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
        aus.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return gleichmaessig(np.vstack(aus + [p[-2][None]]))


def gleichmaessig(linie, schritt=2.0):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(linie, axis=0).T))]
    neu = np.arange(0, s[-1], schritt)
    return np.c_[np.interp(neu, s, linie[:, 0]), np.interp(neu, s, linie[:, 1])]


def normalen(linie, glatt=8):
    d = np.gradient(linie, axis=0)
    d = np.c_[cv2.GaussianBlur(d[:, :1], (0, 0), glatt)[:, 0], cv2.GaussianBlur(d[:, 1:], (0, 0), glatt)[:, 0]]
    d /= np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-9
    return np.c_[-d[:, 1], d[:, 0]]


def quellen(blatt='boden-und-weg.webp', grenze=75):
    """Aus dem KI-Bild: der abgerollte Weg (Streifen) und die feine Struktur des Grunds."""
    q = cv2.imread(str(HIER / 'blatt' / blatt)).astype(np.float32)
    h, w = q.shape[:2]
    weich = cv2.GaussianBlur(q, (0, 0), 3)
    hell = (weich[..., 1] - 0.5 * weich[..., 2]) > grenze   # Sand ist viel grüner als der rosa Grund
    hell = cv2.morphologyEx(hell.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    n, teile, zahlen, _ = cv2.connectedComponentsWithStats(hell)
    weg = (teile == 1 + np.argmax(zahlen[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    mitte, rand = [], []
    for y in range(40, 1500, 2):
        xs = np.where(weg[y])[0]
        mitte.append([(xs.min() + xs.max()) / 2, y])
    m = np.array(mitte)
    m[:, 0] = cv2.GaussianBlur(m[:, :1].astype(np.float32), (0, 0), 10)[:, 0]
    m = gleichmaessig(m)
    nn = normalen(m)
    ab = cv2.distanceTransform(weg, cv2.DIST_L2, 5)
    halb = np.array([ab[int(y), int(np.clip(x, 0, w - 1))] for x, y in m], np.float32)
    halb = cv2.GaussianBlur(halb[:, None], (0, 0), 30)[:, 0]
    v = np.linspace(-0.93, 0.93, 160)
    xx = (m[:, 0, None] + nn[:, 0, None] * v * halb[:, None]).astype(np.float32)
    yy = (m[:, 1, None] + nn[:, 1, None] * v * halb[:, None]).astype(np.float32)
    streifen = cv2.remap(q, xx, yy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    g = q[260:1500, 835:1150]
    g = g - cv2.GaussianBlur(g, (0, 0), 24)
    return streifen, g


def kacheln(stueck, h, w):
    """Gespiegelt aneinandergelegt, so gibt es keine Kanten."""
    a = np.hstack([stueck, stueck[:, ::-1]])
    a = np.vstack([a, a[::-1]])
    return np.tile(a, (h // a.shape[0] + 1, w // a.shape[1] + 1, 1))[:h, :w]


def streuen(stueck, h, w, rng, p=180):
    """Struktur ohne Muster: Flicken von zufälligen Stellen, weich überlappt, die Stärke bleibt überall gleich."""
    p = min(p, stueck.shape[0] - 1, stueck.shape[1] - 1)
    fenster = np.outer(np.hanning(p + 2)[1:-1], np.hanning(p + 2)[1:-1]).astype(np.float32)[..., None]
    bild, gewicht = np.zeros((h + 2 * p, w + 2 * p, 3), np.float32), np.zeros((h + 2 * p, w + 2 * p, 1), np.float32)
    for y in range(0, h + p, p // 2):
        for x in range(0, w + p, p // 2):
            a, c = rng.integers(stueck.shape[0] - p), rng.integers(stueck.shape[1] - p)
            st = stueck[a:a + p, c:c + p]
            bild[y:y + p, x:x + p] += (st[:, ::-1] if rng.random() < 0.5 else st) * fenster
            gewicht[y:y + p, x:x + p] += fenster ** 2
    return (bild / np.sqrt(np.maximum(gewicht, 1e-6)))[p:p + h, p:p + w]


def boden(b, streifen, struktur):
    rng = np.random.default_rng(b.get('seed', 42))
    w, h = b.get('breite', 1024), b['hoehe']
    f = bgr(b['farbe'])
    # große weiche Farbwolken, darüber die feine gemalte Struktur
    grob = np.zeros((h, w), np.float32)
    for s, k in ((160, 1.0), (60, 0.45)):
        r = cv2.GaussianBlur(rng.normal(0, 1, (h // 8 + 1, w // 8 + 1)).astype(np.float32), (0, 0), sigmaX=s / 8 * 1.8, sigmaY=s / 8 * 0.6)
        grob += k * cv2.resize(r / r.std(), (w, h), interpolation=cv2.INTER_CUBIC)
    bild = f * (1 + 0.016 * grob[..., None]) + (streuen(struktur, h, w, rng) if b.get('streuen') else kacheln(struktur, h, w)) * 1.5
    if 'weg' not in b:
        return np.clip(bild, 0, 255).astype(np.uint8)
    br = b['weg'].get('breite', 118)
    wege = b['weg'].get('wege') or [b['weg']['punkte']]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    naechst, quer, laengs = np.full((h, w), 1e6, np.float32), np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
    for punkte in wege:   # mehrere Wege laufen ohne Kante ineinander: überall zählt der nächste
        linie = kurve(punkte)
        # jedem Punkt im Bild die nächste Stelle der Wegmitte zuordnen
        maske = np.ones((h, w), np.uint8)
        nr = np.full((h, w), -1, np.int32)
        for i, (x, y) in enumerate(linie):
            xi, yi = int(round(x)), int(round(y))
            if 0 <= xi < w and 0 <= yi < h:
                maske[yi, xi] = 0
                nr[yi, xi] = i
        ab, teile = cv2.distanceTransformWithLabels(maske, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        tabelle = np.zeros(teile.max() + 1, np.int32)
        wo = nr >= 0
        tabelle[teile[wo]] = nr[wo]
        i = tabelle[teile]
        nn = normalen(linie)
        q = (xx - linie[i, 0]) * nn[i, 0] + (yy - linie[i, 1]) * nn[i, 1]
        d = np.where((ab < br) & (ab < np.abs(q) + 4), np.abs(q), ab).astype(np.float32)   # am Ende des Wegs rund
        hier = d < naechst
        naechst[hier], quer[hier], laengs[hier] = d[hier], q[hier], i[hier]
    rauh = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 5)
    entfernt = naechst + rauh / rauh.std() * 1.1
    lang = streifen.shape[0]
    pos = laengs * (streifen.shape[1] / br) * 0.9 + b.get('seed', 42) * 37
    pos = np.abs((pos % (2 * (lang - 2))) - (lang - 2))   # hin und zurück, damit keine Kante entsteht
    vv = (quer / br + 0.5) * (streifen.shape[1] - 1)
    sand = cv2.remap(streifen, np.clip(vv, 0, streifen.shape[1] - 1).astype(np.float32), pos.astype(np.float32), cv2.INTER_LINEAR)
    ziel = bgr(b['weg'].get('farbe', '#efd8ae'))
    sand = ziel + (sand - np.median(streifen.reshape(-1, 3), axis=0)) * b['weg'].get('kraft', 0.8)
    deck = np.clip((br / 2 - entfernt) / 2.0 + 0.5, 0, 1)[..., None]
    saum = np.exp(-((entfernt - br / 2 - 2) / 4.5) ** 2)[..., None] * 0.22
    bild = bild * (1 - saum) + f * 0.6 * saum
    bild = bild * (1 - deck) + sand * deck
    return np.clip(bild, 0, 255).astype(np.uint8)


if __name__ == '__main__':
    plan = json.load(open(HIER / sys.argv[1], encoding='utf-8'))
    q = quellen()
    (HIER / 'teile').mkdir(exist_ok=True)
    for name in sys.argv[2:] or plan:
        ziel = HIER / 'teile' / f'boden-{name}.webp'
        cv2.imwrite(str(ziel), boden(plan[name], *q), [cv2.IMWRITE_WEBP_QUALITY, 82])
        print(name, ziel.stat().st_size // 1024, 'KB')
