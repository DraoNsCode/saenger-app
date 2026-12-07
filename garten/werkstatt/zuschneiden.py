# Schneidet die Beet-Ebenen „jung“ eines Bereichs auf ihre Zone zu (Baustein B, Phase 4, Vorschlag von Claude, 07.12.2026).
#
# einpassen.py legt jede junge Ebene als ganzes Bild ab, gebraucht wird aber nur die Zone des Beets. Zugeschnitten
# lädt die App je Bereich etwa ein Drittel. Das Werkzeug schneidet die Zone mit 64 Bildpunkten Rand aus (für den
# weichen Übergang), speichert unter demselben Namen und trägt die Lage als „jungLage“ [x, y] in bereich.json ein.
# garten/buehne.js setzt die Ebene dann an diese Stelle. Schon zugeschnittene Ebenen (mit jungLage) bleiben, wie sie sind.
#
#   python garten/werkstatt/zuschneiden.py <ordner> [<ordner> ...]      (Ordner unter garten/buehne/)
import json
import sys

from PIL import Image

RAND = 64  # die Maske in buehne.js ist mit 22 Pixeln weichgezeichnet, bei 64 Pixeln ist davon nichts mehr übrig


def punkte(zone):
    flaechen = zone if isinstance(zone[0][0], (list, tuple)) else [zone]
    return [p for f in flaechen for p in f]


def zuschneiden(ordner):
    pfad = f'garten/buehne/{ordner}/'
    b = json.load(open(pfad + 'bereich.json', encoding='utf-8'))
    B, H = b['groesse']
    vorher = nachher = 0
    for beet in b['beete']:
        if not beet.get('jung') or beet.get('jungLage'):
            continue
        xs = [p[0] for p in punkte(beet['zone'])]
        ys = [p[1] for p in punkte(beet['zone'])]
        box = (max(0, min(xs) - RAND), max(0, min(ys) - RAND), min(B, max(xs) + RAND), min(H, max(ys) + RAND))
        datei = pfad + beet['jung']
        im = Image.open(datei).convert('RGB')
        vorher += len(open(datei, 'rb').read())
        im.crop(box).save(datei, 'WEBP', quality=82, method=6)
        nachher += len(open(datei, 'rb').read())
        beet['jungLage'] = [box[0], box[1]]
    open(pfad + 'bereich.json', 'w', encoding='utf-8', newline='\n').write(json.dumps(b, ensure_ascii=False, indent=1) + '\n')
    return vorher, nachher


if __name__ == '__main__':
    for o in sys.argv[1:]:
        v, n = zuschneiden(o)
        print(o, f'{v // 1024} KB -> {n // 1024} KB')
