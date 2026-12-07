# Harte Grenzen zwischen zwei Gartenbereichen: Der untere Bereich liegt vorn (Baustein B, Phase 4, Vorschlag von
# Claude, 07.12.2026).
#
# Wo oben im unteren Bild etwas Hohes steht (Dach, Bäume, Weinbergmauer mit Himmel), wirkt eine Blende wie ein Fehler.
# In echter Perspektive verdeckt das Nahe (unten im Bild) das Ferne (oben). Dann liegt der untere Bereich über dem
# oberen (uebergang.vorne = "unten" beim oberen Bereich in garten/garten.json), und sein oberer Rand bekommt eine
# Durchsicht (Alphakanal in frisch.webp, bei Bedarf auch voll.webp):
#
#   python garten/werkstatt/vorne.py himmel <ordner> <stufe> <bis_zeile> <r,g,b> [nah fern]
#       Macht den Himmel durchsichtig: Bildpunkte bis bis_zeile, die der Himmelsfarbe nahe sind und mit dem Himmel am
#       oberen Rand zusammenhängen. Die Farbe am Rand wird vom Himmel befreit (kein heller Saum um Zweige).
#   python garten/werkstatt/vorne.py kronen <ordner> <stufe> <tiefe> [seed]
#       Schneidet den oberen Rand als Baumkronen aus: Bögen verschiedener Größe, darauf kleine Blattbögen. tiefe: wie
#       weit die Kronen höchstens in das Bild reichen.
#   python garten/werkstatt/vorne.py zeige <unten> <oben> <ueber> <ausgabe.png>
#       Zeigt die Naht wie die App: der obere Bereich dahinter, der untere davor, frisch und voll.
import json
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def lade(ordner, stufe):
    return Image.open(f'garten/buehne/{ordner}/{stufe}.webp').convert('RGBA')


def speichere(bild, ordner, stufe):
    bild.save(f'garten/buehne/{ordner}/{stufe}.webp', 'WEBP', quality=82, method=6)


def himmel(ordner, stufe, bis, farbe, nah=14.0, fern=46.0, loecher=31):
    im = lade(ordner, stufe)
    a = np.array(im).astype(float)
    ref = np.array(farbe, float)
    d = np.sqrt(((a[..., :3] - ref) ** 2).sum(axis=2))
    al = np.clip((d - nah) / (fern - nah), 0, 1)
    al[bis:] = 1
    # nur, was mit dem Himmel am oberen Rand zusammenhängt (Flutfüllung über halb durchsichtige Punkte)
    frei = al < 0.6
    H, W = frei.shape
    erreicht = np.zeros_like(frei)
    stapel = [(0, x) for x in range(W) if frei[0, x]]
    for p in stapel:
        erreicht[p] = True
    while stapel:
        y, x = stapel.pop()
        for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= yy < bis and 0 <= xx < W and frei[yy, xx] and not erreicht[yy, xx]:
                erreicht[yy, xx] = True
                stapel.append((yy, xx))
    nahe = np.array(Image.fromarray((erreicht * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
    # Himmel zwischen Zweigen, der nicht mit dem oberen Rand zusammenhängt: nur ganz himmelfarbene Punkte
    umfeld = np.array(Image.fromarray((erreicht * 255).astype('uint8')).filter(ImageFilter.MaxFilter(loecher))) > 0
    loch = umfeld & ~nahe & (d < nah + 6)
    al = np.where(nahe | loch, al, 1.0)
    # Farbe am Rand vom Himmel befreien
    sicher = np.maximum(al, 0.05)[..., None]
    rgb = np.clip((a[..., :3] - (1 - al[..., None]) * ref) / sicher, 0, 255)
    a[..., :3] = np.where(al[..., None] < 1, rgb, a[..., :3])
    a[..., 3] = np.minimum(a[..., 3], al * 255)
    speichere(Image.fromarray(a.astype('uint8'), 'RGBA'), ordner, stufe)
    return int((al < 0.5).sum())


def kronen(ordner, stufe, tiefe, seed=7):
    im = lade(ordner, stufe)
    W, H = im.size
    rnd = random.Random(seed)
    k = 4  # feiner rechnen, dann verkleinern (glatte Kante)
    rand = np.full(W * k, float(tiefe * k))
    xs = np.arange(W * k) / k
    # große Kronen: Bögen, deren Scheitel zwischen 0 und tiefe * 0.6 liegt, dazwischen tiefe Einschnitte
    x = -40.0
    while x < W + 40:
        r = rnd.uniform(35, 80)
        scheitel = rnd.uniform(0, tiefe * 0.6)
        mitte = x + r * 0.8
        innen = np.clip(r * r - (xs - mitte) ** 2, 0, None)
        bogen = np.where(innen > 0, scheitel + r - np.sqrt(innen), np.inf)
        rand = np.minimum(rand, bogen * k)
        x += r * rnd.uniform(1.5, 2.1)
    # schmale, tiefe Kerben zwischen zwei Kronen schließen (Öffnung: erst Minimum, dann Maximum über 28 Punkte)
    fenster = 28 * k
    pad = np.pad(rand, fenster // 2, mode='edge')
    tal = np.lib.stride_tricks.sliding_window_view(pad, fenster + 1).min(axis=1)
    pad = np.pad(tal, fenster // 2, mode='edge')
    rand = np.lib.stride_tricks.sliding_window_view(pad, fenster + 1).max(axis=1)[: W * k]
    # kleine Blattbögen entlang der Kante
    for _ in range(int(W / 7)):
        mitte = rnd.uniform(0, W)
        r = rnd.uniform(5, 13)
        i = int(mitte * k)
        oben = rand[min(len(rand) - 1, max(0, i))] / k - r * rnd.uniform(0.3, 0.9)
        innen = np.clip(r * r - (xs - mitte) ** 2, 0, None)
        bogen = np.where(innen > 0, oben + r - np.sqrt(innen), np.inf)
        rand = np.minimum(rand, bogen * k)
    maske = np.zeros((H * k // 8, W * k), np.uint8)  # nur der obere Teil wird gebraucht
    hoch = maske.shape[0]
    ys = np.arange(hoch)[:, None]
    maske[ys >= rand[None, :]] = 255
    m = Image.fromarray(maske).resize((W, hoch // k), Image.LANCZOS)
    alpha = Image.new('L', (W, H), 255)
    alpha.paste(m, (0, 0))
    r_, g_, b_, a_ = im.split()
    a_ = Image.fromarray(np.minimum(np.array(a_), np.array(alpha)))
    speichere(Image.merge('RGBA', (r_, g_, b_, a_)), ordner, stufe)
    return int(rand.max() / k)


def zeige(unten, oben, ueber, ziel):
    reihen = []
    for stufe in ('frisch', 'voll'):
        o = lade(oben, stufe).resize((1024, 1536))
        u = lade(unten, 'frisch').resize((1024, 1536))
        if stufe == 'voll':
            # volle Ebenen über frisch, nur in den Zonen der Beete, wie in der App
            v = lade(unten, 'voll').resize((1024, 1536))
            daten = json.load(open(f'garten/buehne/{unten}/bereich.json', encoding='utf-8'))
            zonen = Image.new('L', (1024, 1536), 0)
            for beet in daten['beete']:
                z = beet['zone']
                for f in (z if isinstance(z[0][0], list) else [z]):
                    ImageDraw.Draw(zonen).polygon([tuple(p) for p in f], fill=255)
            leer = Image.new('RGBA', (1024, 1536), (0, 0, 0, 0))
            u = Image.alpha_composite(u, Image.composite(v, leer, zonen))
        H = 300
        leinwand = Image.new('RGBA', (1024, 2 * H - ueber), (255, 0, 255, 255))
        leinwand.paste(o.crop((0, 1536 - H, 1024, 1536)), (0, 0))
        leinwand.alpha_composite(u.crop((0, 0, 1024, H)), (0, H - ueber))
        reihen.append(leinwand)
    gesamt = Image.new('RGB', (1024, sum(r.height for r in reihen) + 10), 'white')
    gesamt.paste(reihen[0].convert('RGB'), (0, 0))
    gesamt.paste(reihen[1].convert('RGB'), (0, reihen[0].height + 10))
    gesamt.save(ziel)


if __name__ == '__main__':
    w = sys.argv[1:]
    if w and w[0] == 'himmel':
        print(himmel(w[1], w[2], int(w[3]), [int(x) for x in w[4].split(",")], *[float(x) for x in w[5:7]], *[int(x) for x in w[7:8]]))
    elif w and w[0] == 'kronen':
        print(kronen(w[1], w[2], int(w[3]), *[int(x) for x in w[4:5]]))
    elif w and w[0] == 'zeige':
        zeige(w[1], w[2], int(w[3]), w[4])
    else:
        sys.exit('Aufruf siehe Kopf der Datei')
