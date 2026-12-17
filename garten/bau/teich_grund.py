# Grundlage des Seerosenteichs: python garten/bau/teich_grund.py <anlage.png> <vorbild.png>
# anlage = Bild aus dem ersten Malgang (strenge Vorgabe), vorbild = Maßstab für Farben und Seerosen
# Ergebnis: garten/bau/vorgabe/teich-grund-<zustand>.webp, voll und ohne Seerosen, dazu die Zonen
import sys
from grundlage import *
roh, vorbild = cv2.imread(sys.argv[1]), cv2.imread(sys.argv[2])
i = ruhig(roh)
for f in ([(0, 388), (150, 380), (300, 395), (345, 440), (345, 560), (300, 630), (0, 635)],              # alle Seerosen heraus
          [(0, 830), (260, 830), (395, 930), (395, 1085), (250, 1115), (0, 1120)],
          [(655, 400), (1024, 385), (1024, 640), (655, 640)], [(845, 780), (905, 780), (905, 830), (845, 830)],
          [(525, 1290), (1024, 1280), (1024, 1600), (860, 1560), (750, 1660), (660, 1655), (525, 1560)]):
    i = wasser(i, vieleck(i.shape, f), 8)
h = cv2.cvtColor(i, cv2.COLOR_BGR2HSV); f = np.zeros(h.shape[:2], bool); f[1500:, 520:] = True          # gelbe Blumen unten sind keine Übung
gelb = f & (h[..., 0] > 12) & (h[..., 0] < 32) & (h[..., 1] > 90) & (h[..., 2] > 110)
h[gelb, 0] = 40; h[gelb, 2] = (h[gelb, 2] * .72).astype(np.uint8); i = cv2.cvtColor(h, cv2.COLOR_HSV2BGR)
# Wasser in den Farben des Vorbilds
a, z = lab(i), lab(vorbild)
def nass(q): return (q[..., 2] < -3) & (q[..., 1] < 4) & (np.arange(q.shape[0])[:, None] > 380)
m, n = nass(a), nass(z)
s = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3)
for k in range(3):
    neu = (a[..., k] - a[m, k].mean()) * .9 + z[n, k].mean()
    a[..., k] = a[..., k] * (1 - s) + neu * s
i = bgr(a)
# Ufer unten mit Wegansatz in der Mitte, der Weg läuft oben durch die Mauer weiter
r = np.random.default_rng(4); form = i.shape
kante = [(x, 1790 + r.normal() * 14) for x in range(-20, 1060, 45)]
i = weich(i, vieleck(form, kante + [(1060, 1880), (-20, 1880)]), np.full_like(i, (60, 132, 118)), 4)
for _ in range(90):
    x, y = r.uniform(0, 1024), r.uniform(1780, 1856); cv2.ellipse(i, (int(x), int(y)), (int(r.uniform(10, 34)), int(r.uniform(8, 22))), r.uniform(0, 180), 0, 360, [int(v + r.normal() * 14) for v in (58, 136, 124)], -1, cv2.LINE_AA)
sand = (136, 190, 222)
i = weich(i, vieleck(form, [(452, 1758), (520, 1742), (584, 1764), (592, 1880), (436, 1880)]), np.full_like(i, sand), 4)
i = weich(i, vieleck(form, [(446, -10), (566, -10), (566, 215), (590, 262), (440, 262), (446, 215)]), np.full_like(i, sand), 3)
leer = i.copy(); cv2.imwrite("garten/bau/vorgabe/teich-grund-leer.webp", leer, [cv2.IMWRITE_WEBP_QUALITY, 93])
zonen = {}
i, z1 = einfuegen(i, vorbild, (588, 1370, 1024, 1740), (588, 1262), 1.0)
i, z2 = einfuegen(i, vorbild, (600, 940, 1024, 1285), (693, 1076), .78)
zonen["eins"] = np.maximum(z1, z2)
i, zonen["zwei"] = einfuegen(i, vorbild, (0, 600, 400, 850), (-12, 860), 1.12)
i, zonen["drei"] = einfuegen(i, vorbild, (755, 380, 1024, 620), (712, 412), 1.16)
cv2.imwrite("garten/bau/vorgabe/teich-grund-voll.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 93])
cv2.imwrite("garten/bau/vorgabe/teich-zonen.png", np.dstack([(zonen[k] * 255).astype(np.uint8) for k in ("eins", "zwei", "drei")]))
