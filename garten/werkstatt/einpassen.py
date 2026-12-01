# Passt Beet-Ebenen in ein Idealbild ein (Baustein B, Phase 4, Vorschlag von Claude, 01.12.2026).
#
# Weg: Das Idealbild „voll“ bleibt unverändert. Jede Ebene (frisch oder jung eines Beets) ist eine einzelne
# Bildbearbeitung des Idealbilds. Die Bearbeitung malt das ganze Bild neu, etwas verschoben und heller. Deshalb
# übernimmt das Werkzeug nur die Zone des Beets, verschiebt sie so, dass der Rasen rundherum am besten passt,
# gleicht ihre Farben am Rasen rundherum an das Idealbild an und setzt sie weich ins Idealbild.
#
#   python garten/werkstatt/einpassen.py <auftrag.json>
#
# auftrag.json: {"ideal": "pfad.webp", "ziel": "ordner/", "rand": 50,
#                "ebenen": [{"name": "tulpen-frisch", "quelle": "bild.png", "zone": [[x, y], ...]}, ...],
#                "grund": ["tulpen-frisch", ...]}
# Ausgabe: je Ebene <ziel>/<name>.webp (Idealbild mit eingesetzter Zone), <ziel>/voll.webp (das Idealbild)
# und <ziel>/frisch.webp (Idealbild mit allen unter „grund“ genannten Ebenen). Braucht Pillow.
import json
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat


def zonenmaske(groesse, zone, weich=0):
    m = Image.new('L', groesse, 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in zone], fill=255)
    return m.filter(ImageFilter.GaussianBlur(weich)) if weich else m


def schiebe(bild, dx, dy):
    return bild.transform(bild.size, Image.AFFINE, (1, 0, dx, 0, 1, dy), resample=Image.BILINEAR)


def einpassen(ideal, quelle, zone, rand=50):
    xs = [p[0] for p in zone]
    ys = [p[1] for p in zone]
    kasten = (max(0, min(xs) - rand), max(0, min(ys) - rand), min(ideal.width, max(xs) + rand), min(ideal.height, max(ys) + rand))
    # Ring: der Kasten um die Zone ohne die (etwas vergrößerte) Zone, dort ist Rasen in beiden Bildern
    ring = Image.new('L', ideal.size, 0)
    ImageDraw.Draw(ring).rectangle(kasten, fill=255)
    ring = ImageChops.subtract(ring, zonenmaske(ideal.size, zone).filter(ImageFilter.MaxFilter(21)))
    ring_k = ring.crop(kasten)
    o_k = ideal.convert('L').crop(kasten)

    def fehler(dx, dy):
        e_k = schiebe(quelle, dx, dy).convert('L').crop(kasten)
        return ImageStat.Stat(ImageChops.difference(o_k, e_k), ring_k).mean[0]

    beste = min((fehler(dx, dy), dx, dy) for dx in range(-16, 17, 4) for dy in range(-16, 17, 4))
    _, bx, by = beste
    beste = min((fehler(dx, dy), dx, dy) for dx in range(bx - 3, bx + 4) for dy in range(by - 3, by + 4))
    f, dx, dy = beste
    e = schiebe(quelle, dx, dy)
    # Farben: Mittel und Streuung je Kanal im Ring auf die des Idealbilds bringen
    so = ImageStat.Stat(ideal, ring)
    se = ImageStat.Stat(e, ring)
    kanaele = []
    for k, kanal in enumerate(e.split()):
        s = max(0.7, min(1.4, so.stddev[k] / max(se.stddev[k], 1)))
        m_o, m_e = so.mean[k], se.mean[k]
        kanaele.append(kanal.point(lambda v, s=s, m_o=m_o, m_e=m_e: max(0, min(255, round((v - m_e) * s + m_o)))))
    e = Image.merge('RGB', kanaele)
    nach = ImageStat.Stat(ImageChops.difference(ideal.convert('L').crop(kasten), e.convert('L').crop(kasten)), ring_k).mean[0]
    return e, {'versatz': [dx, dy], 'fehler_vorher': round(f, 1), 'fehler_nachher': round(nach, 1)}


def main(auftrag_pfad):
    a = json.load(open(auftrag_pfad, encoding='utf-8'))
    ideal = Image.open(a['ideal']).convert('RGB')
    rand = a.get('rand', 50)
    ziel = a['ziel']
    ideal.save(ziel + 'voll.webp', 'WEBP', quality=82, method=6)
    flicken = {}
    for eb in a['ebenen']:
        e, info = einpassen(ideal, Image.open(eb['quelle']).convert('RGB'), eb['zone'], rand)
        m = zonenmaske(ideal.size, eb['zone'], 10)
        flicken[eb['name']] = (e, m)
        Image.composite(e, ideal, m).save(ziel + eb['name'] + '.webp', 'WEBP', quality=82, method=6)
        print(eb['name'], info)
    grund = ideal
    for n in a.get('grund', []):
        e, m = flicken[n]
        grund = Image.composite(e, grund, m)
    grund.save(ziel + 'frisch.webp', 'WEBP', quality=82, method=6)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('Aufruf: python garten/werkstatt/einpassen.py <auftrag.json>')
    main(sys.argv[1])
