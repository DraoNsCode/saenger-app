# Lädt Ergebnisse des Spaces und legt einen Prüfbogen an.
#   python hole.py <ziel-praefix> <url> [url ...] [--kanten steuer/t1-kanten.png]
# Prüfbogen: je Bild in Handygröße (390 breit) und daneben das Bild mit den Kanten des Lageplans darüber,
# damit man sieht, ob die KI Weg und Beete dort gemalt hat, wo der Plan sie vorgibt.
import sys, urllib.request
from PIL import Image, ImageChops
args = sys.argv[1:]
kanten = None
if "--kanten" in args:
    i = args.index("--kanten"); kanten = args[i + 1]; del args[i:i + 2]
pre, urls = args[0], args[1:]
ims = []
for i, u in enumerate(urls, 1):
    f = f"{pre}-{i}.png"
    urllib.request.urlretrieve(u, f)
    im = Image.open(f).convert("RGB"); ims.append(im); print(f, im.size)
w = 390
teile = []
for im in ims:
    h = round(im.height * w / im.width)
    teile.append(im.resize((w, h), Image.LANCZOS))
    if kanten:
        k = Image.open(kanten).convert("L").resize(im.size)
        rot = Image.new("RGB", im.size, (255, 0, 40))
        mit = Image.composite(rot, im, k.point(lambda v: 255 if v > 60 else 0))
        teile.append(mit.resize((w, h), Image.LANCZOS))
bog = Image.new("RGB", (len(teile) * (w + 8), max(t.height for t in teile)), "white")
for i, t in enumerate(teile):
    bog.paste(t, (i * (w + 8), 0))
bog.save(f"{pre}-bogen.png"); print("bogen", bog.size)
