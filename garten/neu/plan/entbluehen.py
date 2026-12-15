# Junge Ebene per Rechnung statt per KI: im vollen Bild die Blüten eines Beets durch Blätter von daneben ersetzen,
# nur innerhalb der Zone der frischen Ebene. Ergebnis: dieselben Pflanzen, dieselbe Einfassung, keine Blüte.
# Seit 12.12.2026 für Beete, bei denen die KI „jung“ nicht traf (Rosenbogen ohne Bogen, Ringe statt Rosen, Blätter wie Funkien).
#   python entbluehen.py <plan> <station> <art> [weichzeichnen] [nähe zu Blättern]
#   art: weiss | rot | beere (nur kräftiges Rot) | gelb | gelb2 (gelb und orange, ohne Terrakotta) | lila | bunt (alles, was nicht grün und nicht dunkel ist)
# Bewährt: weiss 7 11 (Rosenbogen), sonst 9 41. Schreibt <plan>/zustand/<station>-jung.png und den Eintrag in lagen.json.
# Mit der Umgebungsvariable QUELLE=jung wird statt des vollen Bilds die vorhandene junge Ebene bereinigt (Rittersporn).
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
plan, st, art = sys.argv[1], sys.argv[2], sys.argv[3]
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.argv = sys.argv[1:]
erw = int(sys.argv[3]) if len(sys.argv) > 3 else 7
L = json.load(open(f"{plan}/zustand/lagen.json"))
x, y, w, h = L[st]["frisch"] if "frisch" in L[st] else L[st]["jung"]
zone = np.asarray(Image.open(f"{plan}/zustand/{st}-frisch.png").convert("RGBA"))[..., 3] > 128
basis = Image.open(f"{plan}/gemalt.png").convert("RGBA").crop((x, y, x + w, y + h))
alt_alpha = None
if os.environ.get("QUELLE") == "jung":
    alt = Image.open(f"{plan}/zustand/{st}-jung.png").convert("RGBA")
    alt_alpha = np.asarray(alt)[..., 3]
    basis.alpha_composite(alt)
a = np.asarray(basis.convert("RGB")).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
hell = a.mean(-1)
gruen = (g > r + 15) & (g > b + 15)
nah = np.asarray(Image.fromarray((gruen * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(int(sys.argv[4]) if len(sys.argv) > 4 else 11))) > 0
if art == "weiss": bl = (hell > 150) & (np.abs(r - b) < 55) & ~((g > r + 25) & (hell < 170))
if art == "rot": bl = (r > g + 10) & (r > 110)
if art == "beere": bl = (r > g + 70) & (r > b + 60) & (r > 120)   # nur kräftiges Rot (Erdbeeren), kein Holz
if art == "lila": bl = (b > g + 15) & (r > g - 10)
if art == "bunt": bl = (~gruen & (hell > 105)) | (r > g + 30)
if art == "gelb2": bl = (r > 170) & (g > 120) & (r > b + 80)
if art == "gelb": bl = (r > 150) & (g > 90) & (r > b + 70) & ~(g > r + 5)
bl = np.asarray(Image.fromarray((bl * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(erw / 2))) > 40
bl &= nah & zone
blatt = a[gruen & ~bl & zone]
dunkel = np.percentile(blatt, 30, axis=0); hellf = np.percentile(blatt, 70, axis=0)
t = np.asarray(Image.fromarray((np.random.default_rng(3).random(bl.shape) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))) / 255.0
t = (t - t.min()) / (t.max() - t.min() + 1e-6)
farbe = dunkel * (1 - t[..., None]) + hellf * t[..., None]
neu = a.astype(float); offen = bl.copy()
quelle_ok = (gruen if alt_alpha is not None else (gruen | (hell < 90))) & ~bl
H, W = bl.shape
for d in (22, 34, 48, 64):
    for dy, dx in ((0, d), (d, 0), (0, -d), (-d, 0), (d, d), (-d, d), (d, -d), (-d, -d)):
        ys, xs = np.where(offen)
        sy, sx = ys + dy, xs + dx
        gut = (sy >= 0) & (sy < H) & (sx >= 0) & (sx < W)
        ys, xs, sy, sx = ys[gut], xs[gut], sy[gut], sx[gut]
        k = quelle_ok[sy, sx]
        neu[ys[k], xs[k]] = a[sy[k], sx[k]]
        offen[ys[k], xs[k]] = False
neu[offen] = farbe[offen]
print("ohne Quelle", int(offen.sum()))
alpha = np.asarray(Image.fromarray((bl * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)))
if alt_alpha is not None: alpha = np.maximum(alpha, alt_alpha)
ebene = Image.fromarray(np.dstack([np.clip(neu, 0, 255).astype(np.uint8), alpha]), "RGBA")
ebene.save(f"{plan}/zustand/{st}-jung.png"); L[st]["jung"] = [x, y, w, h]; json.dump(L, open(f"{plan}/zustand/lagen.json", "w"))
voll = Image.open(f"{plan}/gemalt.png").convert("RGBA").crop((x, y, x + w, y + h))
j = voll.copy(); j.alpha_composite(ebene)
f = voll.copy(); f.alpha_composite(Image.open(f"{plan}/zustand/{st}-frisch.png").convert("RGBA"))
o = Image.new("RGB", (w * 3 + 20, h), "white")
for i, im in enumerate((f, j, voll)): o.paste(im.convert("RGB"), (i * (w + 10), 0))
o.save(f"roh/entbluehen-{st}.png")  # frisch | jung | voll zum Ansehen
print(st, art, "Blütenpixel", int(bl.sum()))
