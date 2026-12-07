# Gemalte Nähte zwischen zwei Gartenbereichen (Baustein B, Phase 4, Vorschlag von Claude, 07.12.2026).
#
# Daniel (04.12.2026): „Übergänge zwischen den Etappen ordentlich machen.“ Statt die Bilder nur übereinander
# auszublenden, liegt zwischen zwei Bereichen ein Streifen (Lücke), den die KI malt: Der Weg läuft hindurch, harte
# Grenzen (Dach, Waldrand, Himmel) bekommen einen Übergang. Die Naht liegt in der App zwischen den beiden Bereichen:
# Der obere legt seinen unteren Rand (uebergang) über die Naht, die Naht blendet an ihrem unteren Rand über den
# unteren Bereich aus (hier fest ins Bild gerechnet).
#
#   python garten/werkstatt/naht.py vorlage <unten> <oben> <a> <luecke> <b> <vorlage.png> [stufe_oben] [stufe_unten]
#       Setzt die unteren a Zeilen des oberen Bereichs, einen grauen Streifen (luecke) und die oberen b Zeilen des
#       unteren Bereichs untereinander. stufe: frisch oder voll (Vorgabe voll). Wo Beete in den Rand reichen, frisch
#       nehmen, sonst malt die KI das volle Beet in die Naht, die immer gleich bleibt.
#       a + luecke + b = 1024 ergibt ein quadratisches Bild für die Bildbearbeitung.
#   python garten/werkstatt/naht.py einsetzen <vorlage.png> <bearbeitet.png> <a> <luecke> <b> <oben> <unten> <ausgabe.webp> [von bis welle]
#       Richtet die Bearbeitung an der Vorlage aus (Maßstab und Verschiebung, verglichen außerhalb des Streifens),
#       gleicht die Farbe an und schneidet die Naht heraus: oben Zeilen des oberen Bereichs, den Streifen, unten
#       Zeilen des unteren Bereichs. Die unteren Zeilen blenden aus (von, bis in Zeilen ab Beginn des unteren Rands,
#       welle: unregelmäßige Kante wie in garten/garten.js). Vorgabe: von = unten / 4, bis = unten * 0.85, welle 7.
import math
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

GRAU = (190, 190, 190)


def bild(ordner, stufe):
    return Image.open(f'garten/buehne/{ordner}/{stufe}.webp').convert('RGB').resize((1024, 1536), Image.LANCZOS)


def vorlage(unten, oben, a, luecke, b, ziel, stufe_oben='voll', stufe_unten='voll'):
    u = bild(unten, stufe_unten)
    o = bild(oben, stufe_oben)
    W, H = o.size
    v = Image.new('RGB', (W, a + luecke + b), GRAU)
    v.paste(o.crop((0, H - a, W, H)), (0, 0))
    v.paste(u.crop((0, 0, W, b)), (0, a + luecke))
    v.save(ziel)
    return v.size


def ausrichten(v, n, a, luecke):
    # Vergleich nur außerhalb des Streifens (mit 20 Zeilen Abstand), grob auf halber Größe, dann fein
    W, H = v.size
    maske = Image.new('L', (W, H), 255)
    ImageDraw.Draw(maske).rectangle((0, a - 20, W, a + luecke + 20), fill=0)

    def fehler(o, m, nb, s, dx, dy, w, h):
        t_ = nb.resize((max(1, round(w * s)), max(1, round(h * s))), Image.BILINEAR)
        ox, oy = (t_.width - w) // 2 + dx, (t_.height - h) // 2 + dy
        t = Image.new('L', (w, h), 128)
        t.paste(t_, (-ox, -oy))
        return ImageStat.Stat(ImageChops.difference(o, t), m).mean[0]

    nb = n.convert('L').resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(2))
    k = 2
    o2 = v.convert('L').resize((W // k, H // k)).filter(ImageFilter.GaussianBlur(1))
    m2 = maske.resize((W // k, H // k))
    nb2 = nb.resize((W // k, H // k))
    beste = None
    s = 0.9
    while s <= 1.12:
        for dx in range(-24, 25, 4):
            for dy in range(-24, 25, 4):
                f = fehler(o2, m2, nb2, s, dx, dy, W // k, H // k)
                if not beste or f < beste[0]:
                    beste = (f, s, dx * k, dy * k)
        s = round(s + 0.02, 3)
    o = v.convert('L').filter(ImageFilter.GaussianBlur(2))
    _, s0, dx0, dy0 = beste
    beste = None
    for s in [s0 - 0.01, s0, s0 + 0.01]:
        for dx in range(dx0 - 4, dx0 + 5, 2):
            for dy in range(dy0 - 4, dy0 + 5, 2):
                f = fehler(o, maske, nb, s, dx, dy, W, H)
                if not beste or f < beste[0]:
                    beste = (f, s, dx, dy)
    f, s, dx, dy = beste
    gross = n.resize((W, H), Image.LANCZOS).resize((round(W * s), round(H * s)), Image.LANCZOS)
    t = v.copy()
    t.paste(gross, (-((gross.width - W) // 2 + dx), -((gross.height - H) // 2 + dy)))
    return t, {'massstab': round(s, 3), 'verschiebung': [dx, dy], 'rand': round(f, 1)}


def welle(i):
    return math.sin(i / 173 * 2 * math.pi + 1.3) * 0.5 + math.sin(i / 71 * 2 * math.pi + 0.4) * 0.3 + math.sin(i / 29 * 2 * math.pi + 2.1) * 0.2


def einsetzen(vorlage_pfad, bearbeitet, a, luecke, b, oben, unten, ziel, von=None, bis=None, wl=7):
    v = Image.open(vorlage_pfad).convert('RGB')
    n = Image.open(bearbeitet).convert('RGB')
    t, info = ausrichten(v, n, a, luecke)
    # Farbe an die Vorlage angleichen (außerhalb des Streifens gemessen)
    W, H = v.size
    m = Image.new('L', (W, H), 255)
    ImageDraw.Draw(m).rectangle((0, a - 20, W, a + luecke + 20), fill=0)
    sv, st = ImageStat.Stat(v, m), ImageStat.Stat(t, m)
    kan = [c.point(lambda x, d=sv.mean[i] - st.mean[i]: max(0, min(255, round(x + d)))) for i, c in enumerate(t.split())]
    t = Image.merge('RGB', kan)
    naht = t.crop((0, a - oben, W, a + luecke + unten)).convert('RGBA')
    # unterer Rand blendet über den unteren Bereich aus
    von = unten / 4 if von is None else von
    bis = unten * 0.85 if bis is None else bis
    d = np.array(naht).astype(float)
    hoch = d.shape[0]
    versatz = np.array([wl * welle(i) for i in range(W)])
    for z in range(unten):
        tt = z
        x = np.clip((tt - von - versatz) / (bis - von), 0, 1)
        g = 1 - x
        d[hoch - unten + z, :, 3] = 255 * g * g * (3 - 2 * g)
    Image.fromarray(d.astype('uint8'), 'RGBA').save(ziel, 'WEBP', quality=84, method=6)
    info['groesse'] = [W, hoch]
    return info


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'vorlage':
        z = [int(x) for x in sys.argv[4:7]]
        print(vorlage(sys.argv[2], sys.argv[3], *z, sys.argv[7], *sys.argv[8:10]))
    elif len(sys.argv) > 1 and sys.argv[1] == 'einsetzen':
        z = [int(x) for x in sys.argv[4:9]]
        rest = [float(x) for x in sys.argv[10:13]]
        print(einsetzen(sys.argv[2], sys.argv[3], *z, sys.argv[9], *rest))
    else:
        sys.exit('Aufruf siehe Kopf der Datei')
