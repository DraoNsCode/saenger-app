# python hole.py <praefix> <url> [url ...]  -> laedt, speichert <praefix>-1.png ..., Kontaktbogen <praefix>-bogen.png (je 390 breit)
import sys, urllib.request
from PIL import Image
pre, urls = sys.argv[1], sys.argv[2:]
ims = []
for i, u in enumerate(urls, 1):
    f = f"{pre}-{i}.png"; urllib.request.urlretrieve(u, f); im = Image.open(f).convert("RGB"); ims.append(im)
    print(f, im.size)
w = 390; hs = [round(im.height * w / im.width) for im in ims]
bog = Image.new("RGB", (len(ims) * (w + 8), max(hs)), "white")
for i, im in enumerate(ims): bog.paste(im.resize((w, hs[i]), Image.LANCZOS), (i * (w + 8), 0))
bog.save(f"{pre}-bogen.png"); print("bogen", bog.size)
