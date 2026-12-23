"""Unterlage für die leere Scheune (zweite Fassung, 23.12.2026): python garten/scheune/grund2.py
Aus dem frei gemalten Raum (blatt/v2/anlage.webp) wird die Rückwand höher gezogen, Regale, Werkbank und Halbtür
werden grob hineingezeichnet. Danach übermalt die KI das ganze Bild (img2img), wie im Garten."""
from PIL import Image, ImageDraw, ImageFilter
B, H = 1024, 2048
q = Image.open('garten/scheune/blatt/v2/anlage.webp').convert('RGB')
bild = Image.new('RGB', (B, H))
bild.paste(q.crop((0, 0, 1024, 560)), (0, 0))                                    # Dach, Heuboden, Balken
wand = q.crop((0, 556, 900, 1230)).resize((1024, 850), Image.LANCZOS)            # Rückwand
bild.paste(wand, (0, 556))
boden = q.crop((0, 1200, 1024, 2016)).resize((1024, 690), Image.LANCZOS)         # Boden
bild.paste(boden, (0, 1358))

def fleck(kasten, quelle, weich=18):
    """Wandstück über etwas legen, das weg soll"""
    x0, y0, x1, y1 = kasten
    st = quelle.resize((x1 - x0, y1 - y0), Image.LANCZOS)
    m = Image.new('L', st.size, 0); ImageDraw.Draw(m).rectangle((weich, weich, st.width - weich, st.height - weich), fill=255)
    bild.paste(st, (x0, y0), m.filter(ImageFilter.GaussianBlur(weich / 2)))
mauer = q.crop((400, 910, 830, 1030))
fleck((425, 690, 1044, 1010), mauer.transpose(Image.FLIP_LEFT_RIGHT))
fleck((425, 950, 1044, 1320), mauer)

d = ImageDraw.Draw(bild)
def schatten(poly, dichte=110, weich=9):
    m = Image.new('L', (B, H), 0); ImageDraw.Draw(m).polygon(poly, fill=dichte)
    bild.paste(Image.new('RGB', (B, H), (44, 36, 78)), (0, 0), m.filter(ImageFilter.GaussianBlur(weich)))
def brett(x0, x1, y, dicke=24, tief=30):
    schatten([(x0 + 26, y + dicke), (x1 + 34, y + dicke), (x1 + 34, y + dicke + 62), (x0 + 60, y + dicke + 62)])
    for x in (x0 + 50, x1 - 74):
        d.polygon([(x, y + dicke), (x + 24, y + dicke), (x + 24, y + 86), (x, y + 60)], fill=(112, 62, 38))
    d.polygon([(x0 + 14, y - tief), (x1 - 6, y - tief), (x1, y), (x0, y)], fill=(176, 108, 62))
    d.line([(x0 + 14, y - tief + 9), (x1 - 8, y - tief + 9)], fill=(192, 126, 76), width=6)
    d.rectangle((x0, y, x1, y + dicke), fill=(132, 74, 44))
brett(446, 1000, 905)
brett(446, 1000, 1112)
# Werkbank: Platte von oben, Beine, Schatten auf dem Boden
schatten([(470, 1400), (1024, 1400), (1024, 1560), (560, 1560)], 130, 16)
for x in (470, 940):
    d.rectangle((x, 1370, x + 52, 1545), fill=(116, 66, 42)); d.rectangle((x, 1370, x + 16, 1545), fill=(164, 98, 56))
for x in (560, 890):
    d.rectangle((x, 1370, x + 34, 1480), fill=(78, 46, 48))
d.polygon([(470, 1262), (1000, 1262), (1024, 1352), (440, 1352)], fill=(182, 114, 66))
for y in (1290, 1320):
    d.line([(455, y), (1020, y)], fill=(160, 96, 56), width=4)
d.rectangle((440, 1352, 1024, 1386), fill=(128, 72, 44))
# Halbtür: unten zu, oben Garten
gruen = q.crop((120, 740, 200, 1010)).resize((236, 300), Image.LANCZOS)
bild.paste(gruen, (128, 812))
d.rectangle((118, 1090, 372, 1392), fill=(150, 88, 50))
for i in range(5):
    d.line([(118 + i * 51, 1096), (118 + i * 51, 1388)], fill=(112, 62, 38), width=5)
d.rectangle((112, 1084, 378, 1112), fill=(182, 116, 66))
d.line([(126, 1380), (364, 1124)], fill=(120, 68, 42), width=22)
bild.filter(ImageFilter.GaussianBlur(1.2)).save('garten/scheune/vorgabe/grund.webp', quality=95)
