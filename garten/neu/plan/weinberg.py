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

# Voll angleichen (dritte frische Prüfung, 12.12.2026): bei rf-synkope war die linke Reihe im vollen Bild grün, also
# jung = voll. Ihr grünes Laub bekommt Farbton, Sättigung und Helligkeit des goldenen Laubs der rechten Reihe.
# Geht von der Sicherung aus und schreibt nur diesen Streifen, ein zweiter Lauf ändert nichts.
GOLD = {"rf-synkope": "links"}
SICH = "roh/vor-nachbessern/gemalt-vor-weinberg-gold.png"
if any(st in GOLD for st in stationen):
    if not os.path.exists(SICH): shutil.copy(f"{plan}/gemalt.png", SICH)
    alt_g = np.asarray(Image.open(SICH).convert("RGB"))
    G = G.copy()
    for st in stationen:
        if st not in GOLD: continue
        x, y, w, h = L[st]["jung"]
        b = alt_g[y:y + h, x:x + w].copy()
        hsv = cv2.cvtColor(b, cv2.COLOR_RGB2HSV).astype(float)
        H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
        nah = weg[(weg[:, 1] >= y) & (weg[:, 1] < y + h)]
        wl, wr = int(nah[:, 0].min() - wb / 2 - 12) - x, int(nah[:, 0].max() + wb / 2 + 12) - x
        band = np.zeros(H.shape, bool); band[15:140, :] = True
        links, rechts = band.copy(), band.copy(); links[:, wl:] = False; rechts[:, :wr] = False
        gold = rechts & (S > 120) & (V > 90) & (H >= 8) & (H <= 29)
        laubzeilen = np.zeros(H.shape, bool); laubzeilen[60:122, :] = True   # rechts liegt das Laub in diesen Zeilen, darüber Gras
        gruen = links & laubzeilen & (S > 90) & (V > 80) & (H >= 30) & (H <= 60)
        gruen = ndimage.binary_opening(gruen, iterations=1)
        hg, sg, vg = (np.median(c[gold]) for c in (H, S, V))
        hq, sq, vq = (np.median(c[gruen]) for c in (H, S, V))
        hsv[..., 0] = np.where(gruen, np.clip(hg + (H - hq) * 0.6, 0, 179), H)
        hsv[..., 1] = np.where(gruen, np.clip(S * sg / sq, 0, 255), S)
        hsv[..., 2] = np.where(gruen, np.clip(V * vg / vq, 0, 255), V)
        neu_b = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
        a = cv2.GaussianBlur(gruen.astype(np.float32), (0, 0), 0.8)[..., None]
        jetzt = G[y:y + h, x:x + w].astype(np.float32)
        G[y:y + h, x:x + w] = np.where(a > 0.001, b * (1 - a) + neu_b * a, jetzt).astype(np.uint8)   # nur das Laub schreiben
        print(st, "gold", int(gruen.sum()), "Farbton grün", hq, "-> gold", hg)
    Image.fromarray(G).save(f"{plan}/gemalt.png")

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
    band_t = band.copy(); band_t[140:178, :] = band[100, :][None, :]   # Spalten wie band, Zeilen bis 178 (tief hängende Trauben)
    rot = (v[..., 0] > v[..., 1] + 25) & (V < 170) & ((H <= 13) | (H >= 140)) & band_t   # Trauben rot bis violett, Laub orange (H um 20)
    rot[:68, :] = False; rot[178:, :] = False      # bis 178: auch tief hängende Trauben (vierte Prüfung: jung trug Trauben)
    # Stämme: das einzige Rotbraune unter der unteren Latte; ihre Spalten bleiben, alles andere Rote ist Traube
    unten = (v[..., 0] > v[..., 1] + 20) & (V < 170)
    spalte = ndimage.binary_dilation(unten[132:158].mean(0) > 0.5, iterations=4)
    traube = ndimage.binary_closing(rot & ~spalte[None, :], iterations=2)
    traube = ndimage.binary_opening(traube, iterations=2)
    kreis = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))
    traube |= cv2.morphologyEx(ndimage.binary_closing(rot, iterations=2).astype(np.uint8), cv2.MORPH_OPEN, kreis) > 0
    traube |= (v[..., 2] > v[..., 0]) & (v[..., 2] > v[..., 1]) & (V < 130) & band_t
    # Dunkle Traubenbüschel, die in einer Stammspalte hängen (vierte Prüfung: rf-gruppen jung trug Trauben): Farbton
    # rot bis violett (Stämme sind orangebraun, Farbton 14 bis 17); was bis zum Boden reicht (ab Zeile 163), ist Stamm
    dunkel = ((H <= 11) | (H >= 140)) & (S > 90) & (V < 200) & (v[..., 0] > v[..., 1] + 25) & band_t
    dunkel |= (((V < 80) & ((H <= 17) | (H >= 105))) | ((H >= 105) & (V < 130) & (S > 40))) & band_t   # fast schwarze
    # und blauviolette Beeren (rechte Reihe)
    dunkel = ndimage.binary_opening(ndimage.binary_closing(dunkel, iterations=2), iterations=1)
    lab_d, n_d = ndimage.label(ndimage.binary_dilation(dunkel, structure=np.ones((17, 3), bool)))
    unten_d = {int(i) for i in np.unique(lab_d[163:]) if i}
    for i in range(1, n_d + 1):
        t_ = (lab_d == i) & dunkel
        if i not in unten_d and t_.sum() >= 25: traube |= t_
    traube = ndimage.binary_dilation(traube, iterations=4) & band_t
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
