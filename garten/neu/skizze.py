# Lageskizze des neuen Gartens (Garten-Neustart, Vorschlag von Claude, 10.12.2026, GARTEN-NEUSTART.md).
# Der ganze Garten ist EINE Skizze in flachen Farben: ein Blickwinkel (schräg von oben, ohne Fluchtpunkt),
# ein Maßstab, ein durchgehender Weg. Die KI malt sie danach Stück für Stück aus (malen.py), so dass alles
# zusammenpasst. Erste Probe: zwei Bereiche.
#   python garten/neu/skizze.py <ausgabe.png>
import math
import random
import sys

from PIL import Image, ImageDraw, ImageFilter

B = 1024
H = 2600
WEG = 104  # Wegbreite, überall gleich

FARBE = {
    'gras': (118, 160, 72), 'gras2': (100, 145, 62), 'sand': (222, 196, 140), 'sandrand': (190, 160, 105),
    'erde': (112, 74, 44), 'rahmen': (140, 96, 56), 'wasser': (92, 150, 190), 'ufer': (150, 130, 90),
    'stamm': (96, 64, 40), 'krone': (78, 128, 58), 'krone2': (108, 160, 74), 'schatten': (70, 98, 48),
    'hecke': (52, 96, 52), 'hecke2': (80, 128, 70), 'holz': (150, 110, 70),
}


def weg_x(y):
    t = (H - y) / 1300.0
    return 512 + 175 * math.sin(2 * math.pi * t * 0.9)


def zeichne(aus):
    rnd = random.Random(7)
    bild = Image.new('RGB', (B, H), FARBE['gras'])
    d = ImageDraw.Draw(bild)
    # Grasflecken für etwas Struktur
    for _ in range(900):
        x, y = rnd.randrange(B), rnd.randrange(H)
        r = rnd.randrange(8, 30)
        d.ellipse([x - r, y - r * 0.6, x + r, y + r * 0.6], fill=FARBE['gras2'])

    # Bach quer unten (Bereich 1), Holzsteg über den Weg
    def bach(y0):
        pts_o = [(x, y0 + 18 * math.sin(x / 90.0)) for x in range(-20, B + 40, 20)]
        pts_u = [(x, y0 + 70 + 14 * math.sin(x / 70.0 + 1)) for x in range(B + 40, -40, -20)]
        d.polygon(pts_o + pts_u, fill=FARBE['ufer'])
        pts_o = [(x, y0 + 10 + 18 * math.sin(x / 90.0)) for x in range(-20, B + 40, 20)]
        pts_u = [(x, y0 + 60 + 14 * math.sin(x / 70.0 + 1)) for x in range(B + 40, -40, -20)]
        d.polygon(pts_o + pts_u, fill=FARBE['wasser'])
    bach(2330)

    # Weg
    for y in range(-10, H + 10, 4):
        x = weg_x(y)
        d.ellipse([x - WEG / 2 - 6, y - 8, x + WEG / 2 + 6, y + 8], fill=FARBE['sandrand'])
    for y in range(-10, H + 10, 4):
        x = weg_x(y)
        d.ellipse([x - WEG / 2, y - 6, x + WEG / 2, y + 6], fill=FARBE['sand'])
    # Steg über den Bach
    xs = weg_x(2365)
    d.rectangle([xs - 70, 2322, xs + 70, 2408], fill=FARBE['holz'])
    for i in range(8):
        d.line([xs - 70, 2322 + i * 12, xs + 70, 2322 + i * 12], fill=(120, 86, 52), width=2)

    def beet(cx, cy, w, h, pflanze, farben):
        d.rounded_rectangle([cx - w / 2 - 8, cy - h / 2 - 8, cx + w / 2 + 8, cy + h / 2 + 10], 10, fill=(90, 60, 36))
        d.rounded_rectangle([cx - w / 2 - 8, cy - h / 2 - 8, cx + w / 2 + 8, cy + h / 2], 10, fill=FARBE['rahmen'])
        d.rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2 - 8], fill=FARBE['erde'])
        if pflanze == 'reihen':
            for i, f in enumerate(farben):
                ry = cy - h / 2 + 18 + i * (h - 30) / max(1, len(farben) - 1) if len(farben) > 1 else cy
                for x in range(int(cx - w / 2 + 14), int(cx + w / 2 - 10), 18):
                    d.ellipse([x - 7, ry - 9, x + 7, ry + 5], fill=(60, 110, 50))
                    d.ellipse([x - 6, ry - 12, x + 6, ry - 2], fill=f)
        elif pflanze == 'kohl':
            for x in range(int(cx - w / 2 + 26), int(cx + w / 2 - 10), 44):
                for y in range(int(cy - h / 2 + 24), int(cy + h / 2 - 14), 44):
                    d.ellipse([x - 18, y - 16, x + 18, y + 14], fill=(96, 150, 110))
                    d.ellipse([x - 9, y - 9, x + 9, y + 7], fill=(150, 190, 140))

    def baum(cx, cy, r, frucht=None):
        d.ellipse([cx - r * 0.9, cy - 16, cx + r * 1.1, cy + 22], fill=FARBE['schatten'])
        d.rectangle([cx - 9, cy - r * 0.9, cx + 9, cy + 4], fill=FARBE['stamm'])
        d.ellipse([cx - r, cy - r * 2.0, cx + r, cy - r * 0.35], fill=FARBE['krone'])
        d.ellipse([cx - r * 0.75, cy - r * 1.95, cx + r * 0.45, cy - r * 0.85], fill=FARBE['krone2'])
        if frucht:
            rr = random.Random(cx * 7 + cy)
            for _ in range(14):
                fx = cx + rr.uniform(-r * 0.75, r * 0.75)
                fy = cy - r * 1.2 + rr.uniform(-r * 0.6, r * 0.6)
                d.ellipse([fx - 6, fy - 6, fx + 6, fy + 6], fill=frucht)

    def hecke(y0, luecke_x):
        for x0, x1 in ((-20, luecke_x - WEG / 2 - 30), (luecke_x + WEG / 2 + 30, B + 20)):
            d.rounded_rectangle([x0, y0 - 6, x1, y0 + 46], 16, fill=(40, 76, 40))
            d.rounded_rectangle([x0, y0 - 26, x1, y0 + 30], 16, fill=FARBE['hecke'])
            d.rounded_rectangle([x0 + 6, y0 - 24, x1 - 6, y0 - 4], 12, fill=FARBE['hecke2'])

    # Bereich 1: Obstwiese am Bach (unten, y 1300..2600)
    beet(250, 2120, 300, 150, 'reihen', [(220, 60, 60), (240, 200, 60), (220, 60, 60), (240, 200, 60)])
    beet(790, 1890, 280, 150, 'reihen', [(250, 230, 120)] * 4)
    baum(250, 1830, 95, (200, 40, 40))
    beet(800, 1560, 300, 140, 'reihen', [(240, 240, 240), (200, 80, 160), (90, 120, 220)])
    baum(860, 2180, 90, (220, 60, 50))
    baum(140, 1530, 80, (200, 40, 40))
    beet(330, 1440, 260, 130, 'reihen', [(250, 150, 60)] * 3)
    # Grenze: niedrige Hecke quer, Lücke für den Weg
    hecke(1290, weg_x(1290))
    # Bereich 2: Gemüsegarten (oben, y 0..1300)
    for i, (cx, cy) in enumerate([(230, 1110), (800, 1040), (240, 820), (790, 700), (250, 500), (800, 380), (260, 170)]):
        if i % 2 == 0:
            beet(cx, cy, 320, 150, 'kohl', [])
        else:
            beet(cx, cy, 300, 150, 'reihen', [(230, 120, 40), (90, 160, 60), (230, 120, 40), (90, 160, 60)])
    bild = bild.filter(ImageFilter.GaussianBlur(1.2))
    bild.save(aus)


if __name__ == '__main__':
    zeichne(sys.argv[1])
