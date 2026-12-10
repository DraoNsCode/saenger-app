"""Gartenräume für die Ansicht „Gartenräume auf Papier“ (Garten-Neustart, Vorschlag von Claude, 11.12.2026).

Ein Raum ist ein Z-Image-Bild (1024 x 1536, Eingabe in garten/neu/raeume.json): ein ummauerter Garten als
Diorama auf hellem Papier, Tor vorn unten und hinten oben. Z-Image malt immer mit Fluchtpunkt: Der Raum wird nach
hinten schmaler. Untereinander gestapelt passt das nicht (Daniel, 11.12.2026: „Wenn man das in Fluchtperspektive
machen will, müssten nachfolgende Räume immer kleiner werden“). Dieses Werkzeug
  1. macht das Papier durchsichtig (nur Papier, das mit dem Bildrand oder einem Papierpunkt verbunden ist),
  2. rechnet den Fluchtpunkt heraus: Jede Bildzeile wird um s(y) = BREIT / Breite(y) vergrößert, die Seitenmauern
     stehen danach parallel, hinten ist alles so groß wie vorn (schräg von oben ohne Fluchtpunkt),
  3. setzt das vordere Tor auf (512, VORN) und die Linie durch beide Tore senkrecht,
  4. verlängert den Weg vor dem vorderen Tor, damit er bis zum hinteren Tor des Raums darunter reicht.

Aufruf: python garten/neu/raum.py   (baut alle Räume aus garten/neu/raeume.json nach garten/neu/bilder/)
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HIER = os.path.dirname(os.path.abspath(__file__))
BREIT = 860        # Breite des Raums (Außenkante der Mauern) nach dem Entzerren, Bildpunkte bei 1024 Breite
VORN = 1400        # Boden am vorderen Tor auf der Leinwand vor dem Zuschneiden
VERBINDUNG = 330   # Weg vor dem vorderen Tor (Abstand zum hinteren Tor des Raums darunter)


def papierfarbe(a):
    rand = np.concatenate([a[:16].reshape(-1, 3), a[-16:].reshape(-1, 3), a[:, :16].reshape(-1, 3), a[:, -16:].reshape(-1, 3)])
    return np.median(rand, axis=0)


def freistellen(im, punkte=(), schwelle=70):
    """RGBA mit durchsichtigem Papier. Farbe zu Alpha nur im Papierbereich, der mit dem Rand verbunden ist."""
    rgb = im.convert('RGB')
    a = np.asarray(rgb).astype(np.float32)
    p = papierfarbe(a)
    marke = rgb.copy()
    w, h = rgb.size
    saat = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]
    for q in saat + [tuple(q) for q in punkte]:
        ImageDraw.floodfill(marke, q, (255, 0, 255), thresh=schwelle)
    m = np.asarray(marke).astype(int)
    papier = (m[..., 0] == 255) & (m[..., 1] == 0) & (m[..., 2] == 255)
    d = np.abs(a - p).max(axis=2)
    alpha = np.ones(d.shape, np.float32)
    alpha[papier] = np.clip((d[papier] - 4) / 40.0, 0, 1)
    # Farbe zu Alpha: Pixel = alpha * Farbe + (1 - alpha) * Papier
    farbe = a.copy()
    sicher = np.maximum(alpha, 1e-3)
    farbe[papier] = np.clip((a[papier] - (1 - alpha[papier])[:, None] * p) / sicher[papier][:, None], 0, 255)
    rgba = Image.fromarray(np.dstack([farbe, alpha * 255]).astype(np.uint8), 'RGBA')
    weich = np.asarray(rgba.getchannel('A').filter(ImageFilter.GaussianBlur(0.8)))
    rgba.putalpha(Image.fromarray(np.minimum(weich, np.asarray(rgba.getchannel('A')))))
    return rgba


def kanten(frei, yb, yf):
    """Linke und rechte Außenkante des Raums als Geraden x = a*y + b, robust gegen Bäume und Ranken."""
    a = np.asarray(frei)[..., 3] > 200
    ys, xl, xr = [], [], []
    for y in range(int(yb) + 20, int(yf) - 10, 6):
        r = np.where(a[y])[0]
        if len(r) < 10:
            continue
        ys.append(y); xl.append(r.min()); xr.append(r.max())
    ys, xl, xr = map(np.array, (ys, xl, xr))

    def fit(x):
        m = np.ones(len(ys), bool)
        for _ in range(6):
            p = np.polyfit(ys[m], x[m], 1)
            res = np.abs(np.polyval(p, ys) - x)
            m = res < max(8, np.percentile(res, 60))
        return p
    return fit(xl), fit(xr)


def entzerre(frei, e):
    """Fluchtpunkt herausrechnen. Gibt das Bild und die Lage der Tore auf der neuen Leinwand zurück."""
    W, H = frei.size
    xb, yb = e['hinten']
    xf, yf = e['vorn']
    pl, pr = kanten(frei, yb, yf)
    mitte = lambda y: xf + (xb - xf) * (y - yf) / (yb - yf)
    # Breite aus der linken Kante und der Mitte (rechts liegt oft der gemalte Schatten), außer der Raum gibt
    # 'kante': 'rechts' oder 'beide' an
    seite = e.get('kante', 'links')
    if seite == 'links':
        breite = lambda y: 2 * (mitte(y) - np.polyval(pl, y))
    elif seite == 'rechts':
        breite = lambda y: 2 * (np.polyval(pr, y) - mitte(y))
    else:
        breite = lambda y: np.polyval(pr, y) - np.polyval(pl, y)
    ys = np.arange(H, dtype=float)
    # über der hinteren Mauer und unter der vorderen den Maßstab festhalten
    s = BREIT / breite(np.clip(ys, yb - e.get('ueberHinten', 40), yf))
    Y = np.cumsum(s)
    Y = Y - Y[int(round(yf))] + VORN
    oben, unten = int(np.floor(Y[0])), int(np.ceil(Y[-1]))
    ziel = np.arange(oben, unten, dtype=float)
    yq = np.interp(ziel, Y, ys)
    sq = np.interp(ziel, Y, s)
    X = np.arange(1024, dtype=float)
    xq = mitte(yq)[:, None] + (X[None, :] - 512) / sq[:, None]
    yq2 = np.repeat(yq[:, None], 1024, axis=1)
    arr = np.asarray(frei).astype(np.float32)
    x0 = np.floor(xq).astype(int); y0 = np.floor(yq2).astype(int)
    fx = (xq - x0)[..., None]; fy = (yq2 - y0)[..., None]
    ok = (x0 >= 0) & (x0 < W - 1) & (y0 >= 0) & (y0 < H - 1)
    x0 = np.clip(x0, 0, W - 2); y0 = np.clip(y0, 0, H - 2)
    o = (arr[y0, x0] * (1 - fx) * (1 - fy) + arr[y0, x0 + 1] * fx * (1 - fy)
         + arr[y0 + 1, x0] * (1 - fx) * fy + arr[y0 + 1, x0 + 1] * fx * fy)
    o[~ok] = 0
    bild = Image.fromarray(o.clip(0, 255).astype(np.uint8), 'RGBA')
    hinten = float(np.interp(yb, ys, Y)) - oben
    return bild, {'vorn': VORN - oben, 'hinten': hinten, 'massstab': [float(s[int(yf)]), float(s[int(yb)])]}


def verbinden(bild, tore, e):
    """Weg vor dem vorderen Tor verlängern: das gemalte Wegstück direkt vor dem Tor senkrecht strecken."""
    W, H = bild.size
    vorn = int(round(tore['vorn']))
    neu = Image.new('RGBA', (W, vorn + VERBINDUNG + 20), (0, 0, 0, 0))
    neu.alpha_composite(bild.crop((0, 0, W, min(H, neu.size[1]))))
    a = np.asarray(neu).astype(np.float32)
    y0 = vorn + e.get('stueckAb', 12)
    stueck = a[y0:y0 + e.get('stueckLang', 50)].copy()
    st = Image.fromarray(stueck.astype(np.uint8), 'RGBA').resize((W, VERBINDUNG), Image.BICUBIC)
    s = np.asarray(st).astype(np.float32)
    t = np.linspace(0, 1, VERBINDUNG)[:, None]
    s[..., 3] *= np.clip((1 - t) / 0.2, 0, 1)
    halb = e.get('wegHalb', 75)
    x = np.arange(W)
    s[..., 3] *= np.clip((halb - np.abs(x - 512)) / 25.0, 0, 1)[None, :]
    unten = a[y0:y0 + VERBINDUNG]
    n = unten.shape[0]
    ober = s[:n]
    al_o = ober[..., 3:4] / 255
    al_u = unten[..., 3:4] / 255
    unten[..., :3] = np.where(al_o > al_u, ober[..., :3], unten[..., :3])
    unten[..., 3:4] = np.maximum(al_o, al_u) * 255
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')


def zuschneiden(bild, tore):
    """Oben auf den Inhalt zuschneiden, einige Bildpunkte Rand."""
    al = np.asarray(bild)[..., 3]
    zeilen = np.where(al.max(axis=1) > 8)[0]
    oben = max(0, int(zeilen[0]) - 8)
    return bild.crop((0, oben, bild.size[0], bild.size[1])), {k: (v - oben if k in ('vorn', 'hinten') else v) for k, v in tore.items()}


def baue(e, roh):
    frei = freistellen(Image.open(roh), e.get('papierPunkte', []))
    bild, tore = entzerre(frei, e)
    bild = verbinden(bild, tore, e)
    return zuschneiden(bild, tore)


if __name__ == '__main__':
    daten = json.load(open(os.path.join(HIER, 'raeume.json'), encoding='utf-8'))
    aus = os.path.join(HIER, 'bilder')
    os.makedirs(aus, exist_ok=True)
    nur = set(sys.argv[1:])
    for e in daten['raeume']:
        if nur and e['id'] not in nur:
            continue
        bild, tore = baue(e, os.path.join(HIER, 'roh', e['id'] + '.webp'))
        bild.save(os.path.join(aus, e['id'] + '.webp'), quality=86, method=6)
        e['bild'] = {'groesse': list(bild.size), 'vorn': round(tore['vorn'], 1), 'hinten': round(tore['hinten'], 1)}
        print(e['id'], bild.size, 'vorn', round(tore['vorn']), 'hinten', round(tore['hinten']), 'Maßstab vorn/hinten', [round(v, 2) for v in tore['massstab']])
    json.dump(daten, open(os.path.join(HIER, 'raeume.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
