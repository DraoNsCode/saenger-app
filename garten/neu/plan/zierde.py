# Zierbeete ohne Blüte (Vorschlag von Claude, 12.12.2026, nach der zweiten frischen Prüfung: „Zierbeete in voller
# Blüte schon bei ‚nichts geschafft‘, man sieht nicht, was ein Lernbeet ist“). Blühen soll nur, was man geschafft hat.
# Die Zierbeete bleiben grün und dicht, nur Blüten, Trauben und Herbstlaub werden zu Blättern.
#
#   python zierde.py <plan>
#
# Rechnet immer von der Sicherung roh/vor-nachbessern/gemalt-vor-zierde.png aus (beim ersten Lauf angelegt) und schreibt
# nur die eigenen Stellen ins Grundbild zurück, also beliebig oft wiederholbar, ohne spätere Änderungen anderswo zu löschen.
# Reihenfolge der Skripte: zierde.py, weinberg.py, kulisse.py (jedes rechnet von seiner eigenen Sicherung). Ansicht vorher | nachher je Stelle in roh/zierde-<name>.png.
import os, sys, shutil
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1]
SICHER = "roh/vor-nachbessern/gemalt-vor-zierde.png"
if not os.path.exists(SICHER): shutil.copy(f"{plan}/gemalt.png", SICHER)
G = np.asarray(Image.open(SICHER).convert("RGBA")).copy()
JETZT = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGBA")).copy()
STELLEN = []


def hsv_von(a): return cv2.cvtColor(np.ascontiguousarray(a.astype(np.uint8)), cv2.COLOR_RGB2HSV).astype(int)


def mit_blatt_fuellen(a, maske, blatt):
    """Pixel der Maske aus Blattpixeln in der Nähe füllen (verschobene Kopien, wie entbluehen.py), Rest Blattfarbe."""
    neu = a.copy(); offen = maske.copy(); H, W = maske.shape
    for d in (6, 10, 16, 24, 34, 48):
        for dy, dx in ((0, d), (d, 0), (0, -d), (-d, 0), (d, d), (-d, d), (d, -d), (-d, -d)):
            ys, xs = np.where(offen); sy, sx = ys + dy, xs + dx
            ok = (sy >= 0) & (sy < H) & (sx >= 0) & (sx < W)
            ys, xs, sy, sx = ys[ok], xs[ok], sy[ok], sx[ok]
            k = blatt[sy, sx]
            neu[ys[k], xs[k]] = a[sy[k], sx[k]]; offen[ys[k], xs[k]] = False
    if offen.any(): neu[offen] = np.median(a[blatt], axis=0)
    return neu


def setzen(name, x0, y0, x1, y1, neu, maske, weich=1.2):
    alt = G[y0:y1, x0:x1, :3].astype(np.float32)
    w = cv2.GaussianBlur(ndimage.binary_dilation(maske, iterations=1).astype(np.float32), (0, 0), weich)[..., None]
    erg = alt * (1 - w) + neu.astype(np.float32) * w
    G[y0:y1, x0:x1, :3] = np.clip(erg, 0, 255).astype(np.uint8)
    STELLEN.append((x0, y0, x1, y1))
    Image.fromarray(np.hstack([alt, erg]).clip(0, 255).astype(np.uint8)).save(f"roh/zierde-{name}.png")
    print(name, "geändert", int(maske.sum()))


def umfaerben(hsv, maske, farbton, satt, hell, streuung=0.3):
    """Farbton der Maske auf Grün setzen, Helligkeitsverlauf bleibt (Form und Licht der gemalten Dinge bleiben)."""
    neu = hsv.copy()
    neu[..., 0] = np.where(maske, farbton + (hsv[..., 0] - hsv[..., 0][maske].mean()) * streuung if maske.any() else farbton, hsv[..., 0])
    neu[..., 1] = np.where(maske, np.clip(hsv[..., 1] * satt, 0, 255), hsv[..., 1])
    neu[..., 2] = np.where(maske, np.clip(hsv[..., 2] * hell, 0, 255), hsv[..., 2])
    return cv2.cvtColor(np.clip(neu, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB)


def reben(name, x0, y0, x1, y1):
    """Herbstlaub (gold, orange) wird Sommerlaub, reife Trauben werden grüne, unreife Trauben."""
    a = G[y0:y1, x0:x1, :3].astype(int); hsv = hsv_von(a); H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    traube = (((a[..., 0] > a[..., 1] + 25) & ((H <= 13) | (H >= 140)) & (S > 110) & (V < 170)) |
              ((a[..., 2] > a[..., 0]) & (a[..., 2] > a[..., 1]) & (V < 130)))
    traube = ndimage.binary_opening(traube, iterations=1)
    lab, n = ndimage.label(traube)
    gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    traube = np.isin(lab, [i + 1 for i in range(n) if gr[i] >= 25])
    laub = (S > 192) & (V > 130) & (H >= 8) & (H <= 30)         # Holz (S 155 bis 185) und Sand (S um 95) bleiben
    rgb = umfaerben(hsv, laub, 42, 0.85, 0.9).astype(int)
    rgb = umfaerben(hsv_von(rgb), traube, 36, 0.75, 1.3, streuung=0).astype(int)
    setzen(name, x0, y0, x1, y1, rgb, laub | traube)


def bluetenbusch(name, x0, y0, x1, y1):
    """Gelbe und orange Blüten eines Strauchs werden runde Blätter desselben Strauchs."""
    a = G[y0:y1, x0:x1, :3].astype(int); hsv = hsv_von(a); H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    bl = (H >= 8) & (H <= 32) & (S > 70) & (V > 140)
    bl = ndimage.binary_dilation(ndimage.binary_opening(bl, iterations=1), iterations=1)
    rgb = umfaerben(hsv, bl, 50, 0.9, 0.62)
    setzen(name, x0, y0, x1, y1, rgb, bl)


def topfbluemchen(name, x0, y0, x1, y1):
    """Weiße, lila und gelbe Blüten in den Töpfen werden hellgrüne Knospen; Topfränder (grau, länglich) bleiben."""
    a = G[y0:y1, x0:x1, :3].astype(int); hsv = hsv_von(a); H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    weiss = (V > 205) & (S < 60)
    lila = (a[..., 2] > a[..., 1] + 20) & (a[..., 0] > a[..., 1] - 5) & (V > 50)
    gelb = (H >= 15) & (H <= 32) & (S > 120) & (V > 170)
    grau = (S < 55) & (V > 95)
    lab, n = ndimage.label(grau)
    gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    topf = ndimage.binary_dilation(np.isin(lab, [i + 1 for i in range(n) if gr[i] > 350]), iterations=2)   # Topfränder: große graue Flächen
    bl = ndimage.binary_dilation(weiss | lila | gelb, iterations=1) & ~topf
    knospe = np.array([118, 168, 72], float)
    neu = knospe[None, None] * np.clip(V / 215.0, 0.45, 1.15)[..., None]
    setzen(name, x0, y0, x1, y1, neu, bl, weich=0.7)


# Zier-Reben im Weinberg: seit 15.12.2026 Buchshecken (kulisse.py, nach der dritten frischen Prüfung: grüne Zier-Reben
# sahen aus wie Lernreihen „jung“). Hier nicht mehr schreiben, sonst überdeckt ein neuer Lauf die Hecken.
# reben("weinberg-unten-l", 0, 2660, 462, 2775)
# reben("weinberg-unten-r", 562, 2660, 1024, 2775)
# reben("weinberg-oben", 565, 2280, 1024, 2424)
bluetenbusch("schatten-oben", 650, 3150, 920, 3345)
bluetenbusch("schatten-unten", 650, 3700, 1024, 3920)
topfbluemchen("kraeutertoepfe", 20, 13130, 430, 14480)
for x0, y0, x1, y1 in STELLEN: JETZT[y0:y1, x0:x1] = G[y0:y1, x0:x1]
Image.fromarray(JETZT, "RGBA").save(f"{plan}/gemalt.png")
