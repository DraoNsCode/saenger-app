"""Leere Scheune fertig machen: python garten/scheune/leer2.py <gemalt.png> → blatt/v2/leer.webp
Farbkraft und Hell-Dunkel an das frei gemalte Bild angleichen (Lab), Reste am linken Rand mit Mauer überdecken."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import cv2
lab = lambda b: cv2.cvtColor(b.astype('float32'), cv2.COLOR_RGB2LAB)
ist = Image.open(sys.argv[1]).convert('RGB')
def weg(ziel, quelle, weich=10):
    x0, y0, x1, y1 = ziel
    st = ist.crop((quelle[0], quelle[1], quelle[0] + x1 - x0, quelle[1] + y1 - y0))
    m = Image.new('L', st.size, 0); ImageDraw.Draw(m).rectangle((0 if x0 == 0 else weich, weich, st.width - weich, st.height - weich), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(weich / 2))
    ist.paste(st, (x0, y0), m)
weg((0, 880, 70, 1050), (40, 1040))
weg((0, 1225, 66, 1440), (46, 1010))
soll = np.asarray(Image.open('garten/scheune/blatt/v2/anlage.webp').convert('RGB')) / 255
a, b = lab(np.asarray(ist) / 255), lab(soll)
for k in range(3):
    s = min(1.35, b[..., k].std() / a[..., k].std())
    a[..., k] = (a[..., k] - a[..., k].mean()) * s + b[..., k].mean() * (.7 if k == 0 else 1) + a[..., k].mean() * (.3 if k == 0 else 0)
    print(k, round(s, 2))
Image.fromarray((np.clip(cv2.cvtColor(a, cv2.COLOR_LAB2RGB), 0, 1) * 255).round().astype('uint8')).save('garten/scheune/blatt/v2/leer.webp', quality=95)
