# Nebel über den Bereichen, die noch nicht offen sind (Daniel, 23.12.2026: „verschlossen sein, bspw. durch eine Art Nebel“).
#   python garten/bau/nebel.py  -> teile/nebel/decke.webp, rand.webp, schwaden.webp (danach node garten/bau/app.mjs)
# decke: 1024 x 2048 Bildpunkte im Garten, wiederholt sich nahtlos nach oben. rand: 1024 x 1024, die oberste Hälfte der Decke, läuft nach
# unten in Schwaden aus. schwaden: 1024 x 512, wiederholt sich seitlich, zieht langsam über die Grenze.
# Gespeichert in halber Größe: Nebel ist weich, man sieht es nicht.
import os
import cv2
import numpy as np
B, H = 512, 1024

def rauschen(saat, nx0, ny0, oktaven=5, h=H):
    """Weiches Rauschen 0 bis 1, das sich in beiden Richtungen nahtlos wiederholt. ny0 größer als bei Quadraten: Die Schwaden liegen quer."""
    z = np.random.default_rng(saat); s = np.zeros((h, B), np.float32)
    for o in range(oktaven):
        nx, ny = nx0 * 2 ** o, ny0 * 2 ** o; f = np.pad(z.random((ny, nx)).astype(np.float32), 4, mode="wrap")
        y, x = np.meshgrid((np.arange(h, dtype=np.float32) + .5) * ny / h + 3.5, (np.arange(B, dtype=np.float32) + .5) * nx / B + 3.5, indexing="ij"); s += cv2.remap(f, x, y, cv2.INTER_CUBIC) * .55 ** o
    return np.clip((s - np.percentile(s, 2)) / (np.percentile(s, 98) - np.percentile(s, 2)), 0, 1)

def farbe(form, tiefe):
    """Licht von links oben wie im Garten: helle und kühle Seiten der Schwaden."""
    p = np.pad(form, 40, mode="wrap"); l = cv2.GaussianBlur(cv2.Sobel(p, cv2.CV_32F, 1, 0, ksize=5) * .5 + cv2.Sobel(p, cv2.CV_32F, 0, 1, ksize=5), (0, 0), 5)[40:-40, 40:-40]
    w = np.clip(.62 + .3 * np.clip(l / (3 * l.std()), -1, 1) + .25 * (tiefe - .5), 0, 1)[..., None]
    return np.array([244, 249, 250], np.float32) * w + np.array([214, 206, 196], np.float32) * (1 - w)          # BGR

weich = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))

def nebel():
    form, tiefe = rauschen(3, 2, 7), rauschen(8, 3, 22); f = farbe(form, tiefe); dicht = np.clip(.88 + .11 * form, 0, .985)
    y = np.linspace(0, 1, B, dtype=np.float32)[:, None]; r = weich((1 - y) * 2.9 - .32 + (form[:B] - .5) * .8) * weich((1 - y) / .12)
    s1, s2 = rauschen(21, 2, 3, h=256), rauschen(5, 4, 9, h=256); v = np.linspace(0, 1, 256, dtype=np.float32)[:, None]; s = weich(s1 * 1.7 - .55) * (.6 + .4 * s2) * weich(v / .35) * weich((1 - v) / .35) * .8
    return dict(decke=(f, dicht), rand=(f[:B], dicht[:B] * r), schwaden=(farbe(s1, s2), s))

if __name__ == "__main__":
    os.makedirs("garten/bau/teile/nebel", exist_ok=True)
    for n, (f, a) in nebel().items(): p = f"garten/bau/teile/nebel/{n}.webp"; cv2.imwrite(p, np.dstack([f, a * 255]).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82]); print(n, a.shape, os.path.getsize(p) // 1024, "KB")
