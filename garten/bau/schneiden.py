# Schneidet die Zustände eines Bausteins aus seinem Blatt und legt sie deckungsgleich übereinander.
# Ein Blatt ist EIN KI-Bild auf blauem Grund, auf dem derselbe Baustein in allen Zuständen untereinander steht. So haben
# alle Zustände dieselbe Einfassung, denselben Blickwinkel und denselben Maßstab.
#   python schneiden.py blaetter.json
# blaetter.json: {"name": {"blatt": datei, "zeilen": [[y0, y1], ...], "zustaende": [...], "breite": 600, "fuss": 110, "gleich": false}}
import json, sys
from pathlib import Path
import cv2
import numpy as np

HIER = Path(__file__).parent


def maske(bild):
    """Deckung und Farbe eines Blatts auf blauem Grund. Baustein: deckend. Schatten auf dem Blau: dunkel und durchsichtig.
    Blau ist die eine Farbe, die im Garten sonst nicht vorkommt, deshalb lassen sich auch helle Steine sauber trennen."""
    rand = np.r_[bild[:24].reshape(-1, 3), bild[-24:].reshape(-1, 3), bild[:, :24].reshape(-1, 3), bild[:, -24:].reshape(-1, 3)]
    grund = np.median(rand, axis=0).astype(np.float32)
    f = bild.astype(np.float32)
    # Wie blau ist ein Punkt, verglichen mit dem Grund? (b - r, unabhängig von der Helligkeit)
    hell = f.max(2) + 1
    blau = (f[..., 0] - f[..., 2]) / hell
    ziel = (grund[0] - grund[2]) / (grund.max() + 1)
    gruen = (f[..., 1] - f[..., 2]) / hell
    ist_grund = np.clip((blau / ziel - 0.45) / 0.35, 0, 1) * np.clip((gruen / ((grund[1] - grund[2]) / (grund.max() + 1)) - 0.2) / 0.3, 0, 1)
    # dunkle Blätter wirken auch bläulich: Grund und Schatten sind nie so dunkel
    ist_grund *= np.clip((f[..., 0] / grund[0] - 0.50) / 0.12, 0, 1)
    # nur blaue Flächen ab einer gewissen Größe sind Grund (kleine Durchblicke zwischen Blättern auch, Glanzpunkte nicht)
    fest = (ist_grund > 0.5).astype(np.uint8)
    n, teile, zahlen, _ = cv2.connectedComponentsWithStats(fest, connectivity=4)
    klein = np.isin(teile, [i for i in range(1, n) if zahlen[i, cv2.CC_STAT_AREA] < 25])
    ist_grund[cv2.dilate(klein.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
    ding = 1 - cv2.GaussianBlur(ist_grund, (0, 0), 0.6)
    ding = np.clip((ding - 0.25) / 0.6, 0, 1)
    # Schatten: Grund, der dunkler ist als der Rand. Deckkraft so, dass Schwarzviolett darüber gleich dunkel wirkt
    licht = cv2.GaussianBlur(f.mean(2), (0, 0), 1.5) / grund.mean()
    schatten = np.clip((0.93 - licht) / 0.30, 0, 1) * 0.42
    schatten[:6], schatten[-6:] = 0, 0
    deck = ding + (1 - ding) * schatten
    # Randpunkte ohne blauen Stich: Farbe vom nächsten Punkt im Innern des Bausteins
    innen = (ding > 0.97).astype(np.uint8)
    innen = cv2.erode(innen, np.ones((3, 3), np.uint8))
    _, naechste = cv2.distanceTransformWithLabels(1 - innen, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(innen > 0)
    karte = np.zeros(naechste.max() + 1, np.int64)
    karte[naechste[ys, xs]] = ys * bild.shape[1] + xs
    rein = f.reshape(-1, 3)[karte[naechste]]
    nah = cv2.distanceTransform(1 - innen, cv2.DIST_L2, 5)
    blaustich = np.clip((nah - 0.2) / 1.0, 0, 1)[..., None] * (blau > 0.02)[..., None]
    farbe = f * (1 - blaustich) + rein * blaustich
    dunkel = np.float32([52, 30, 44])
    anteil = (ding / np.maximum(deck, 1e-3))[..., None]
    farbe = farbe * anteil + dunkel * (1 - anteil)
    return np.clip(farbe, 0, 255).astype(np.uint8), deck.astype(np.float32)


def fuss_ausrichten(bezug, bild, hoehe):
    """Verschiebung und Maßstab, mit denen die vordere Einfassung auf der des ersten Zustands liegt."""
    g0 = cv2.cvtColor(bezug[-hoehe:], cv2.COLOR_BGR2GRAY)
    best = (-1, 1.0, 0, 0)
    for s in np.arange(0.95, 1.0501, 0.005):
        g = cv2.resize(cv2.cvtColor(bild, cv2.COLOR_BGR2GRAY), None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        t = g0[8:-8, 60:-60]
        if g.shape[0] < t.shape[0] or g.shape[1] < t.shape[1]:
            continue
        r = cv2.matchTemplate(cv2.GaussianBlur(g, (0, 0), 3), cv2.GaussianBlur(t, (0, 0), 3), cv2.TM_CCOEFF_NORMED)
        _, v, _, (x, y) = cv2.minMaxLoc(r)
        if v > best[0]:
            best = (v, s, 60 - x, bezug.shape[0] - hoehe + 8 - y)
    return best


def main():
    plan = json.load(open(HIER / sys.argv[1], encoding='utf-8'))
    nur = sys.argv[2:]
    ziel = HIER / 'teile'
    ziel.mkdir(exist_ok=True)
    masse_datei = ziel / 'masse.json'
    masse = json.load(open(masse_datei, encoding='utf-8')) if masse_datei.exists() else {}
    for name, p in plan.items():
        if nur and name not in nur:
            continue
        blatt = cv2.imread(str(HIER / 'blatt' / p['blatt']))
        farbe, a = maske(blatt)
        stuecke = []
        for (y0, y1) in p['zeilen']:
            stuecke.append((farbe[y0:y1], a[y0:y1], blatt[y0:y1]))
        hoch = max(s[0].shape[0] for s in stuecke) + 60
        breit = blatt.shape[1]
        lagen = []
        bezug = stuecke[0][2]
        for i, (b, m, roh) in enumerate(stuecke):
            if i == 0 or p.get('gleich'):
                v, s, dx, dy = 1, 1.0, 0, bezug.shape[0] - b.shape[0]
            else:
                v, s, dx, dy = fuss_ausrichten(bezug, roh, p.get('fuss', 110))
            M = np.float32([[s, 0, dx], [0, s, dy + hoch - bezug.shape[0]]])
            rgb = cv2.warpAffine(b, M, (breit, hoch), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
            al = cv2.warpAffine(m, M, (breit, hoch), flags=cv2.INTER_LINEAR)
            lagen.append((rgb, al))
            print(f'{name} {p["zustaende"][i]}: Treffer {v:.2f}, Maßstab {s:.3f}, Versatz {dx},{dy}')
        alle = np.max([l[1] for l in lagen], axis=0) > 0.05
        ys, xs = np.where(alle)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        f = p['breite'] / (x1 - x0)
        for (rgb, al), z in zip(lagen, p['zustaende']):
            r = cv2.resize(rgb[y0:y1, x0:x1], None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
            m = cv2.resize(al[y0:y1, x0:x1], None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
            bgra = np.dstack([r, np.round(m * 255).astype(np.uint8)])
            cv2.imwrite(str(ziel / f'{name}-{z}.webp'), bgra, [cv2.IMWRITE_WEBP_QUALITY, 82])
        masse[name] = {'breite': r.shape[1], 'hoehe': r.shape[0], 'zustaende': p['zustaende']}
    json.dump(masse, open(masse_datei, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
