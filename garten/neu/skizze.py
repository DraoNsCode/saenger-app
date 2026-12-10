# Lageskizze des neuen Gartens (Garten-Neustart, Vorschlag von Claude, 10.12.2026, GARTEN-NEUSTART.md).
# Der ganze Garten ist EINE Skizze: ein Blickwinkel (schräg von oben, ohne Fluchtpunkt, überall gleicher Maßstab),
# ein durchgehender Weg gleicher Breite. Die KI malt sie danach Stück für Stück aus, so dass alles zusammenpasst.
# Die Skizze ist schon leicht gemalt (Licht von links oben, Schatten nach rechts unten, Pinseltupfer), damit das
# Ergebnis plastisch und malerisch wird statt flach.
#   python garten/neu/skizze.py <ausgabe.png>
import math
import random
import sys

from PIL import Image, ImageDraw, ImageFilter

B = 1024
H = 2600
WEG = 104  # Wegbreite, überall gleich


def mische(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def weg_x(y):
    t = (H - y) / 1300.0
    return 512 + 175 * math.sin(2 * math.pi * t * 0.9)


class Skizze:
    def __init__(self, b, h, seed=7):
        self.rnd = random.Random(seed)
        self.bild = Image.new('RGB', (b, h), (116, 158, 70))
        self.d = ImageDraw.Draw(self.bild)
        self.b, self.h = b, h

    def tupfer(self, x0, y0, x1, y1, farben, n, laenge=(10, 26), dicke=(4, 9)):
        d, r = self.d, self.rnd
        for _ in range(n):
            x, y = r.uniform(x0, x1), r.uniform(y0, y1)
            l, w = r.uniform(*laenge), r.uniform(*dicke)
            a = r.uniform(-0.5, 0.5)
            dx, dy = math.cos(a) * l / 2, math.sin(a) * l / 2
            d.line([x - dx, y - dy, x + dx, y + dy], fill=r.choice(farben), width=int(w))

    def gras(self):
        self.tupfer(0, 0, self.b, self.h, [(104, 148, 62), (128, 170, 78), (96, 138, 58), (138, 176, 84)], 22000)
        self.tupfer(0, 0, self.b, self.h, [(238, 230, 200), (246, 214, 96), (200, 150, 210)], 700, (3, 5), (3, 5))

    def schatten(self, cx, cy, rx, ry):
        sch = Image.new('L', self.bild.size, 0)
        ImageDraw.Draw(sch).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=110)
        sch = sch.filter(ImageFilter.GaussianBlur(10))
        dunkel = Image.new('RGB', self.bild.size, (48, 78, 40))
        self.bild.paste(dunkel, (0, 0), sch)
        self.d = ImageDraw.Draw(self.bild)

    def weg(self, wx, y0, y1, breite=WEG):
        d = self.d
        for y in range(int(y0) - 10, int(y1) + 10, 3):
            x = wx(y)
            d.ellipse([x - breite / 2 - 7, y - 8, x + breite / 2 + 7, y + 8], fill=(176, 150, 98))
        for y in range(int(y0) - 10, int(y1) + 10, 3):
            x = wx(y)
            d.ellipse([x - breite / 2, y - 6, x + breite / 2, y + 6], fill=(224, 198, 142))
        r = self.rnd
        for _ in range(int((y1 - y0) * 1.2)):
            y = r.uniform(y0, y1)
            x = wx(y) + r.uniform(-breite / 2 + 8, breite / 2 - 8)
            d.line([x - 6, y, x + 6, y + r.uniform(-2, 2)], fill=r.choice([(236, 214, 160), (206, 178, 124), (214, 190, 136)]), width=3)

    def bach(self, y0):
        d = self.d
        o = [(x, y0 + 16 * math.sin(x / 90.0)) for x in range(-20, self.b + 40, 16)]
        u = [(x, y0 + 74 + 12 * math.sin(x / 70.0 + 1)) for x in range(self.b + 40, -40, -16)]
        d.polygon(o + u, fill=(128, 108, 70))
        o = [(x, y0 + 10 + 16 * math.sin(x / 90.0)) for x in range(-20, self.b + 40, 16)]
        u = [(x, y0 + 64 + 12 * math.sin(x / 70.0 + 1)) for x in range(self.b + 40, -40, -16)]
        d.polygon(o + u, fill=(84, 140, 182))
        self.tupfer(0, y0 + 20, self.b, y0 + 60, [(120, 176, 210), (70, 124, 168), (160, 200, 222)], 260, (12, 30), (2, 4))

    def steg(self, x, y0, y1, breite=150):
        d = self.d
        d.rectangle([x - breite / 2, y0, x + breite / 2, y1], fill=(146, 104, 62))
        for yy in range(int(y0), int(y1), 12):
            d.line([x - breite / 2, yy, x + breite / 2, yy], fill=(112, 78, 44), width=3)
        d.rectangle([x - breite / 2 - 8, y0 - 8, x - breite / 2, y1 + 4], fill=(110, 76, 44))
        d.rectangle([x + breite / 2, y0 - 8, x + breite / 2 + 8, y1 + 4], fill=(110, 76, 44))

    def beet(self, cx, cy, w, h, art, farben=()):
        # Schräg von oben: Oberseite verkürzt (h ist die Tiefe auf dem Boden), Vorderbrett sichtbar, Pflanzen aufrecht.
        d, r = self.d, self.rnd
        t = h * 0.62
        self.schatten(cx + 16, cy + t / 2 + 18, w / 2 + 12, 14)
        d.rectangle([cx - w / 2 - 9, cy - t / 2 - 7, cx + w / 2 + 9, cy + t / 2 + 4], fill=(128, 88, 52))   # Rand oben
        d.rectangle([cx - w / 2 - 9, cy + t / 2 + 4, cx + w / 2 + 9, cy + t / 2 + 26], fill=(98, 64, 36))   # Vorderbrett
        for xx in range(int(cx - w / 2 - 9), int(cx + w / 2 + 9), 40):
            d.line([xx, cy + t / 2 + 4, xx, cy + t / 2 + 26], fill=(80, 52, 30), width=2)
        d.rectangle([cx - w / 2, cy - t / 2, cx + w / 2, cy + t / 2], fill=(104, 70, 42))                     # Erde
        self.tupfer(cx - w / 2 + 4, cy - t / 2 + 3, cx + w / 2 - 4, cy + t / 2 - 3, [(92, 60, 36), (120, 82, 50)], int(w * t / 300), (6, 12), (3, 5))
        reihen = len(farben) if art == 'reihen' else (3 if art == 'kohl' else 4)
        for i in range(reihen):
            ry = cy - t / 2 + (i + 0.75) * t / reihen
            schritt = {'reihen': 22, 'kohl': 46, 'moehren': 15}[art]
            for x in range(int(cx - w / 2 + 16), int(cx + w / 2 - 8), schritt):
                x += r.uniform(-3, 3)
                if art == 'reihen':
                    f = farben[i]
                    d.line([x, ry, x, ry - 22], fill=(70, 120, 52), width=3)
                    d.ellipse([x - 9, ry - 10, x + 2, ry + 2], fill=(76, 132, 58))
                    d.ellipse([x - 8, ry - 36, x + 8, ry - 20], fill=f)
                    d.ellipse([x - 5, ry - 34, x, ry - 28], fill=mische(f, (255, 255, 255), 0.45))
                elif art == 'kohl':
                    d.ellipse([x - 21, ry - 26, x + 21, ry + 4], fill=(80, 132, 98))
                    d.ellipse([x - 13, ry - 24, x + 10, ry - 4], fill=(140, 184, 136))
                    d.ellipse([x - 8, ry - 22, x + 1, ry - 14], fill=(186, 214, 170))
                else:
                    d.line([x, ry, x - 6, ry - 24], fill=(84, 150, 60), width=3)
                    d.line([x, ry, x + 6, ry - 24], fill=(110, 170, 70), width=3)
                    d.line([x, ry, x, ry - 28], fill=(96, 160, 64), width=3)

    def baum(self, cx, cy, r, frucht=None, bluete=None):
        d = self.d
        self.schatten(cx + r * 0.45, cy + 6, r * 1.05, r * 0.32)
        d.rectangle([cx - 11, cy - r * 1.3, cx + 11, cy + 4], fill=(92, 62, 40))
        d.rectangle([cx - 11, cy - r * 1.3, cx - 4, cy + 4], fill=(122, 88, 58))
        ky = cy - r * 1.7
        d.ellipse([cx - r, ky - r * 0.85, cx + r, ky + r * 0.85], fill=(64, 112, 52))
        self.tupfer(cx - r * 0.85, ky - r * 0.75, cx + r * 0.85, ky + r * 0.7, [(58, 104, 48), (76, 128, 58), (92, 146, 66)], int(r * 4), (8, 16), (5, 9))
        self.tupfer(cx - r * 0.8, ky - r * 0.8, cx + r * 0.2, ky - r * 0.05, [(120, 170, 80), (138, 186, 90)], int(r * 1.6), (8, 14), (5, 8))
        rr = random.Random(int(cx * 7 + cy))
        for f, n in ((frucht, 16), (bluete, 40)):
            if not f:
                continue
            for _ in range(n):
                fx = cx + rr.uniform(-r * 0.75, r * 0.75)
                fy = ky + rr.uniform(-r * 0.6, r * 0.6)
                d.ellipse([fx - 6, fy - 6, fx + 6, fy + 6], fill=f)

    def hecke(self, y0, x0, x1, hoehe=34, tiefe=26):
        d = self.d
        self.schatten((x0 + x1) / 2 + 12, y0 + hoehe + 8, (x1 - x0) / 2 + 6, 14)
        d.rounded_rectangle([x0, y0, x1, y0 + tiefe + hoehe], 14, fill=(40, 74, 40))                 # Vorderseite
        d.rounded_rectangle([x0, y0 - 4, x1, y0 + tiefe], 14, fill=(70, 116, 58))                   # Oberseite
        self.tupfer(x0 + 6, y0, x1 - 6, y0 + tiefe - 4, [(84, 132, 66), (62, 108, 52), (100, 148, 76)], int((x1 - x0) / 2), (6, 12), (4, 7))
        self.tupfer(x0 + 6, y0 + tiefe + 2, x1 - 6, y0 + tiefe + hoehe - 4, [(34, 64, 34), (52, 88, 46)], int((x1 - x0) / 3), (6, 12), (4, 7))

    def speichern(self, aus):
        self.bild.filter(ImageFilter.GaussianBlur(0.6)).save(aus)


def probe(aus):
    s = Skizze(B, H)
    s.gras()
    s.bach(2330)
    s.weg(weg_x, 0, H)
    xs = weg_x(2365)
    s.steg(xs, 2318, 2412)
    # Bereich 1: Obstwiese am Bach (y 1300..2600)
    s.beet(250, 2120, 300, 150, 'reihen', [(214, 56, 56), (240, 200, 60), (214, 56, 56), (240, 200, 60)])
    s.baum(860, 2200, 90, frucht=(206, 44, 40))
    s.beet(790, 1890, 280, 150, 'reihen', [(246, 226, 110)] * 4)
    s.baum(250, 1850, 95, frucht=(206, 44, 40))
    s.beet(800, 1560, 300, 140, 'reihen', [(244, 244, 240), (196, 84, 160), (90, 118, 214)])
    s.baum(130, 1560, 80, bluete=(250, 236, 240))
    s.beet(260, 1420, 240, 120, 'reihen', [(250, 150, 60)] * 3)
    wx = weg_x(1290)
    s.hecke(1268, -20, wx - WEG / 2 - 30)
    s.hecke(1268, wx + WEG / 2 + 30, B + 20)
    # Bereich 2: Gemüsegarten (y 0..1300)
    for i, (cx, cy) in enumerate([(230, 1110), (800, 1040), (240, 820), (790, 700), (250, 500), (800, 380), (260, 170)]):
        art = ['kohl', 'moehren', 'reihen'][i % 3]
        s.beet(cx, cy, 320, 150, art, [(230, 120, 40), (90, 160, 60), (230, 120, 40), (90, 160, 60)])
    s.speichern(aus)


if __name__ == '__main__':
    probe(sys.argv[1])
