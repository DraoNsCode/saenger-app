# Setzt ein Stück aus einer Bearbeitung in einen Bereich ein, ohne die Bearbeitung auszurichten (Baustein B, Phase 4,
# Vorschlag von Claude, 07.12.2026). Für freie Flächen ohne Beete (Rasen, Weg), wenn die KI das übrige Bild verschoben
# hat, das gewünschte Stück aber taugt, etwa ein Weg über eine Wiese bis zum Bildrand für den Übergang zum nächsten
# Bereich. Die mittlere Farbe wird an einem Ring rund um das Stück an das Original angeglichen.
#
#   python garten/werkstatt/flicken.py <ordner> <bearbeitet.png> "<x,y x,y ...>" [weich] [stufen]
#       Vieleck in Bildpunkten bei 1024 x 1536, weich: Breite der weichen Kante (Vorgabe 12), stufen: frisch,voll
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def flicken(ordner, bearbeitet, punkte, weich=12, stufen=('frisch', 'voll')):
    neu = Image.open(bearbeitet).convert('RGB').resize((1024, 1536), Image.LANCZOS)
    maske = Image.new('L', (1024, 1536), 0)
    ImageDraw.Draw(maske).polygon(punkte, fill=255)
    ring = np.array(maske.filter(ImageFilter.MaxFilter(41))) > 0
    innen = np.array(maske) > 0
    ring &= ~innen
    weiche = maske.filter(ImageFilter.GaussianBlur(weich / 2))
    for stufe in stufen:
        pfad = f'garten/buehne/{ordner}/{stufe}.webp'
        alt = Image.open(pfad)
        modus = alt.mode
        a = np.array(alt.convert('RGB')).astype(float)
        n = np.array(neu).astype(float)
        # Farbabgleich: nur das Mittel je Kanal im Ring (die Streuung anzugleichen machte auf glattem Rasen den Weg blass)
        for c in range(3):
            n[..., c] += a[..., c][ring].mean() - n[..., c][ring].mean()
        n = Image.fromarray(np.clip(n, 0, 255).astype('uint8'))
        erg = Image.composite(n, alt.convert('RGB'), weiche)
        if modus == 'RGBA':
            erg = erg.convert('RGBA')
            erg.putalpha(alt.getchannel('A'))
        erg.save(pfad, 'WEBP', quality=82, method=6)
    return int(innen.sum())


if __name__ == '__main__':
    w = sys.argv[1:]
    if len(w) < 3:
        sys.exit('Aufruf siehe Kopf der Datei')
    pkt = [tuple(int(v) for v in p.split(',')) for p in w[2].split()]
    print(flicken(w[0], w[1], pkt, int(w[3]) if len(w) > 3 else 12, tuple(w[4].split(',')) if len(w) > 4 else ('frisch', 'voll')))
