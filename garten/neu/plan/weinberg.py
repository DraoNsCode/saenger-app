# Weinberg jung aus dem vollen Bild rechnen (Vorschlag von Claude, 12.12.2026, nach der zweiten frischen Prüfung).
# Frisch ist neu gemalt (kahle Rebstöcke am Spalier von der Seite, Steuerkanten mit Spalier, Auftrag g2frwb); die
# KI-Fassungen für jung stellten die Reben auf braune Erde. Jung ist deshalb das volle Bild mit grünem statt goldenem
# Laub und ohne Trauben: dieselben Stöcke, dasselbe Spalier, dasselbe Gras.
#
#   python weinberg.py <plan> [station ...]
#
# Gerechnet wird nur im Band des Spaliers (Latten bei +64 und +122 Bildpunkten unter der Oberkante des Kastens,
# gemessen im vollen Bild), ohne den Weg. Sicherung in roh/vor-nachbessern/, Ansicht in roh/weinberg-<station>.png.
import json, os, sys, shutil
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1]
stationen = sys.argv[2:] or ["rf-synkope", "rf-gruppen"]
L = json.load(open(f"{plan}/zustand/lagen.json"))
P = json.load(open(f"{plan}/plan.json", encoding="utf-8"))
G = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGB"))
weg = np.array(P["weg"]); wb = P["wegbreite"]
os.makedirs("roh/vor-nachbessern", exist_ok=True)

for st in stationen:
    x, y, w, h = L[st]["jung"]
    voll = G[y:y + h, x:x + w].copy()
    v = voll.astype(int)
    hsv = cv2.cvtColor(voll, cv2.COLOR_RGB2HSV).astype(int)
    H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    band = np.zeros(H.shape, bool); band[15:140, :] = True
    nah = weg[(weg[:, 1] >= y) & (weg[:, 1] < y + h)]
    band[:, int(nah[:, 0].min() - wb / 2 - 12):int(nah[:, 0].max() + wb / 2 + 12)] = False
    latte = np.zeros(H.shape, bool); latte[59:70, :] = True; latte[117:128, :] = True
    latte &= S < 140                                           # sichtbare helle Latte bleibt
    # Trauben: rote bis violette Trauben haben fast die Farbe der Stämme; sie sind aber breite Büschel, Stämme dünn
    rot = (v[..., 0] > v[..., 1] + 25) & (V < 170) & ((H <= 13) | (H >= 140)) & band   # Trauben rot bis violett, Laub orange (H um 20)
    rot[:68, :] = False; rot[128:, :] = False
    # Stämme: das einzige Rotbraune unter der unteren Latte; ihre Spalten bleiben, alles andere Rote ist Traube
    unten = (v[..., 0] > v[..., 1] + 20) & (V < 170)
    spalte = ndimage.binary_dilation(unten[132:158].mean(0) > 0.5, iterations=4)
    traube = ndimage.binary_closing(rot & ~spalte[None, :], iterations=2)
    traube = ndimage.binary_opening(traube, iterations=2)
    kreis = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    traube |= cv2.morphologyEx(ndimage.binary_closing(rot, iterations=2).astype(np.uint8), cv2.MORPH_OPEN, kreis) > 0
    traube |= (v[..., 2] > v[..., 0]) & (v[..., 2] > v[..., 1]) & (V < 130) & band
    traube = ndimage.binary_dilation(traube, iterations=4) & band
    # Laub golden bis orange (Gras darüber ist gelbgrüner, Farbton ab 33); Stämme (rotbraun, dunkel) bleiben
    stamm = (H < 14) & (V < 130)
    laub = (S > 120) & (V > 90) & (H >= 8) & (H <= 29) & ~stamm & band & ~latte & ~traube
    neu = hsv.copy()
    neu[..., 0] = np.where(laub, np.clip(H + 22, 0, 179), H)
    neu[..., 1] = np.where(laub, (S * 0.9).astype(int), S)
    neu[..., 2] = np.where(laub, (V * 0.9).astype(int), V)
    jung = cv2.cvtColor(neu.astype(np.uint8), cv2.COLOR_HSV2RGB)
    jung = cv2.inpaint(np.ascontiguousarray(jung), traube.astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA)
    geaendert = ndimage.binary_dilation(laub | traube, iterations=3)
    a = cv2.GaussianBlur(geaendert.astype(np.float32), (0, 0), 1.5)

    ziel = f"{plan}/zustand/{st}-jung.png"
    if not os.path.exists(f"roh/vor-nachbessern/{st}-jung.png"): shutil.copy(ziel, f"roh/vor-nachbessern/{st}-jung.png")
    Image.fromarray(np.dstack([jung, np.clip(a * 255, 0, 255).astype(np.uint8)]), "RGBA").save(ziel)
    Image.fromarray(np.vstack([jung, voll])).save(f"roh/weinberg-{st}.png")
    print(st, "Laub", int(laub.sum()), "Trauben", int(traube.sum()))
