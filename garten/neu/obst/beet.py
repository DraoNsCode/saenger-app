# Masken fuer Beete und Einsetzen der Ergebnisse.
#   python beet.py maske <voll.png> <zonen.json> <ausgabeordner>
#   python beet.py einsetzen <voll.png> <zonen.json> <beet> <ergebnis.png> <ausgabe.png>
# zonen.json: {"beet": {"zone": [[x,y],...], "fenster": [x0,y0,x1,y1]}}
import sys, json
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

def zonenmaske(groesse, zone, wachsen=0, weich=0, versatz=(0, 0)):
    m = Image.new('L', groesse, 0)
    ImageDraw.Draw(m).polygon([(x - versatz[0], y - versatz[1]) for x, y in zone], fill=255)
    if wachsen: m = m.filter(ImageFilter.MaxFilter(wachsen * 2 + 1))
    if weich: m = m.filter(ImageFilter.GaussianBlur(weich))
    return m

cmd = sys.argv[1]
voll = Image.open(sys.argv[2]).convert('RGB')
zonen = json.load(open(sys.argv[3], encoding='utf-8'))
if cmd == 'maske':
    for name, z in zonen.items():
        x0, y0, x1, y1 = z['fenster']
        f = voll.crop((x0, y0, x1, y1)).convert('RGBA')
        m = zonenmaske(f.size, z['zone'], wachsen=10, weich=5, versatz=(x0, y0))
        f.putalpha(Image.eval(m, lambda v: 255 - v))
        f.save(f"{sys.argv[4]}/{name}.webp", quality=92, alpha_quality=100)
        print(name, f.size)
else:
    name, erg, aus = sys.argv[4], sys.argv[5], sys.argv[6]
    z = zonen[name]; x0, y0, x1, y1 = z['fenster']
    r = Image.open(erg).convert('RGB')
    if r.size != (x1 - x0, y1 - y0): r = r.resize((x1 - x0, y1 - y0), Image.LANCZOS)
    m = zonenmaske(r.size, z['zone'], wachsen=6, weich=4, versatz=(x0, y0))
    neu = voll.copy(); teil = voll.crop((x0, y0, x1, y1)); teil.paste(r, (0, 0), m); neu.paste(teil, (x0, y0))
    neu.save(aus)
    a = np.asarray(voll).astype(int); b = np.asarray(neu).astype(int)
    aussen = np.asarray(zonenmaske(voll.size, z['zone'], wachsen=16)) == 0
    print(name, 'Abweichung ausserhalb der Zone:', np.abs(a - b).sum(2)[aussen].max())
