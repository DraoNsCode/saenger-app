# Stellt ein gemaltes Fundstück frei (Abzeichen als Gartenscheune, OPTIK.md „Abzeichen in Worten“).
# Erwartet ein Bild mit einem Gegenstand auf hellem, fast weißem Grund, wie es die Eingabe-Vorlage im Skill garten-grafik erzeugt.
# Durchsichtig wird: der helle Grund, der vom Rand her zusammenhängt, und große, fast reinweiße Flächen,
# die der Gegenstand einschließt (etwa in Henkeln und Bügeln). Helle Stellen im Gegenstand selbst bleiben.
#
#   python garten/werkstatt/freistellen.py <eingabe> <ausgabe.webp> [groesse] [--maske a.png,b.png]
#
# Braucht Pillow (python -m pip install pillow). groesse ist die längste Kante der Ausgabe, Vorgabe 360.
#
# Mit --maske (01.12.2026) bestimmt nicht die Helligkeit, sondern eine Maske, was bleibt: eine oder mehrere
# Bilddateien gleicher Größe, deren Alphakanal (oder Helligkeit) den Gegenstand weiß zeigt; mehrere werden vereinigt.
# Nötig bei hellen Gegenständen (Tuch, Kristall), sonst werden helle Stellen im Gegenstand durchsichtig.
# Die Masken liefert etwa SAM 3 über den Hugging-Face-Space prithivMLmods/SAM3-Demo (Stichwort wie „honey jar“),
# siehe Skill garten-grafik. Der gemalte Schatten liegt außerhalb der Maske und fällt weg.
import sys
from collections import deque

from PIL import Image, ImageChops, ImageFilter


def ist_hell(r, g, b):
    return min(r, g, b) > 228 or ((r + g + b) / 3 > 214 and max(r, g, b) - min(r, g, b) < 26)


def maske_aus(dateien, groesse):
    gesamt = Image.new('L', groesse, 0)
    for d in dateien:
        m = Image.open(d)
        m = m.getchannel('A') if 'A' in m.getbands() else m.convert('L')
        gesamt = ImageChops.lighter(gesamt, m.resize(groesse))
    return gesamt.point(lambda v: 255 if v > 127 else 0)


def speichern(bild, alpha, ausgabe, groesse):
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.2))  # weiche Kante
    rgba = bild.copy()
    rgba.putalpha(alpha)
    rgba = rgba.crop(alpha.point(lambda v: 255 if v > 20 else 0).getbbox())
    rgba.thumbnail((groesse, groesse), Image.LANCZOS)
    rgba.save(ausgabe, 'WEBP', quality=88, method=6)
    return rgba.size


def freistellen(eingabe, ausgabe, groesse=360, masken=None):
    bild = Image.open(eingabe).convert('RGB')
    if masken:
        return speichern(bild, maske_aus(masken, bild.size), ausgabe, groesse)
    w, h = bild.size
    px = bild.load()
    hell = [[ist_hell(*px[x, y]) for x in range(w)] for y in range(h)]
    weg = [[False] * w for _ in range(h)]
    gesehen = [[False] * w for _ in range(h)]
    for sy in range(h):
        for sx in range(w):
            if not hell[sy][sx] or gesehen[sy][sx]:
                continue
            # zusammenhängende helle Fläche einsammeln
            teil, am_rand, summe = [], False, 0
            gesehen[sy][sx] = True
            schlange = deque([(sx, sy)])
            while schlange:
                x, y = schlange.popleft()
                teil.append((x, y))
                summe += sum(px[x, y]) / 3
                if x in (0, w - 1) or y in (0, h - 1):
                    am_rand = True
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and hell[ny][nx] and not gesehen[ny][nx]:
                        gesehen[ny][nx] = True
                        schlange.append((nx, ny))
            if am_rand or (len(teil) > 300 and summe / len(teil) > 238):
                for x, y in teil:
                    weg[y][x] = True
    alpha = Image.new('L', (w, h), 255)
    a = alpha.load()
    for y in range(h):
        for x in range(w):
            if weg[y][x]:
                a[x, y] = 0
    return speichern(bild, alpha, ausgabe, groesse)


if __name__ == '__main__':
    args = sys.argv[1:]
    masken = None
    if '--maske' in args:
        i = args.index('--maske')
        masken = args[i + 1].split(',')
        del args[i:i + 2]
    if len(args) < 2:
        sys.exit('Aufruf: python garten/werkstatt/freistellen.py <eingabe> <ausgabe.webp> [groesse] [--maske a.png,b.png]')
    print(freistellen(args[0], args[1], int(args[2]) if len(args) > 2 else 360, masken))
