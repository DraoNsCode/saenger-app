# Gemalte Nähte zwischen zwei Gartenbereichen (Baustein B, Phase 4, Vorschlag von Claude, 07.12.2026).
#
# Daniel (04.12.2026): „Übergänge zwischen den Etappen ordentlich machen.“ Statt die Bilder übereinander auszublenden,
# liegt zwischen zwei Bereichen ein Streifen (Lücke), den die KI malt: Der Weg des oberen Bereichs läuft hindurch bis
# in die Öffnung der Grenze des unteren. Die Naht deckt dazu ein paar Zeilen beider Bilder mit ab, damit der Anschluss
# nahtlos wird. Diese Zeilen dürfen keine Beete enthalten, sonst stünde dort immer derselbe Zustand.
#
#   python garten/werkstatt/naht.py vorlage <unten> <oben> <a> <luecke> <b> <vorlage.png>
#       Setzt die unteren a Zeilen des oberen Bereichs, einen grauen Streifen (luecke) und die oberen b Zeilen des
#       unteren Bereichs untereinander, aus den vollen Bildern (garten/buehne/<ordner>/voll.webp). a + luecke + b = 1024
#       ergibt ein quadratisches Bild für die Bildbearbeitung.
#   python garten/werkstatt/naht.py einsetzen <vorlage.png> <bearbeitet.png> <a> <luecke> <b> <oben> <unten> <ausgabe.webp>
#       Richtet die Bearbeitung an der Vorlage aus (Maßstab und Verschiebung, verglichen außerhalb des Streifens) und
#       schneidet die Naht heraus: oben Zeilen des oberen Bereichs, den Streifen, unten Zeilen des unteren Bereichs.
#       Die Zeichenseite blendet die Naht an ihren Rändern weich ein.
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

GRAU = (190, 190, 190)


def vorlage(unten, oben, a, luecke, b, ziel):
    u = Image.open(f'garten/buehne/{unten}/voll.webp').convert('RGB')
    o = Image.open(f'garten/buehne/{oben}/voll.webp').convert('RGB')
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
    beste = None
    s = 0.9
    while s <= 1.12:
        for dx in range(-24, 25, 4):
            for dy in range(-24, 25, 4):
                f = fehler(o2, m2, nb, s, dx, dy, W // k, H // k)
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


def einsetzen(vorlage_pfad, bearbeitet, a, luecke, b, oben, unten, ziel):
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
    t.crop((0, a - oben, W, a + luecke + unten)).save(ziel, 'WEBP', quality=84, method=6)
    info['groesse'] = [W, oben + luecke + unten]
    return info


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'vorlage':
        print(vorlage(sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]))
    elif len(sys.argv) > 1 and sys.argv[1] == 'einsetzen':
        z = [int(x) for x in sys.argv[4:9]]
        print(einsetzen(sys.argv[2], sys.argv[3], *z, sys.argv[9]))
    else:
        sys.exit(__doc__ if __doc__ else 'Aufruf siehe Kopf der Datei')
