# Beete als Module auf einem eigenen Grund (Daniels Idee, 15.12.2026: Hintergrund getrennt von den Modulen; Umsetzung
# Vorschlag von Claude). Erst der Kreuzgang (fünfte Prüfung: die Beete lagen in zwei Reihen nebeneinander, je Reihe zwei
# Steine, nicht eindeutig; Rahmen wechselten mit dem Zustand, junge Hecken ausgefranst).
#
# Grund: Hof ohne Beete (grund.py, von der KI gemalt). Modul je Beet: Rahmen und Erde aus „frisch“ (sauber, ohne
# Pflanzen), innen der Inhalt des Zustands (frisch: Erde mit Keimlingen; jung: aus der Ebene jung; voll: aus dem
# fertigen Bild), Blüten, die im vollen Beet über den Rahmen hängen, liegen darüber. So bleibt der Rahmen in allen
# Zuständen gleich. Die Beete stehen versetzt, links und rechts im Wechsel auf vier Höhen, jeder Stein auf Höhe seines
# Beets. Schreibt das volle Bild im Hof, die Ebenen frisch und jung, lagen.json und die Steine in zonen.json.
#
#   python module.py <plan>      rechnet immer von roh/vor-nachbessern/module-* (Sicherungen beim ersten Lauf)
import json, os, shutil, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1]
S = "roh/vor-nachbessern/"
L = json.load(open(f"{plan}/zustand/lagen.json"))
Z = json.load(open(f"{plan}/zonen.json", encoding="utf-8"))
BEETE = ["zk-dreiklang", "zk-durmoll", "zk-einsatz", "zk-abschluss"]      # in Wegrichtung (unten zuerst)
HOF = (100, 4335, 935, 5320)                                               # Innenhof zwischen den Mauern
MITTEN = [5135, 4935, 4735, 4535]                                          # neue Mitte je Beet (200 auseinander)
RAND = 16                                                                  # Ebene etwas größer als das Beet (Schatten)

# Sicherungen beim ersten Lauf
if not os.path.exists(S + "module-gemalt.png"): shutil.copy(f"{plan}/gemalt.png", S + "module-gemalt.png")
if not os.path.exists(S + "module-lagen.json"): json.dump({b: L[b] for b in BEETE}, open(S + "module-lagen.json", "w"))
for b in BEETE:
    for zu in L[b]:
        if not os.path.exists(S + f"module-{b}-{zu}.png"): shutil.copy(f"{plan}/zustand/{b}-{zu}.png", S + f"module-{b}-{zu}.png")
ALT = json.load(open(S + "module-lagen.json"))
VOLL = np.asarray(Image.open(S + "module-gemalt.png").convert("RGB")).astype(np.float32)       # Beete am alten Platz
GRUND = np.asarray(Image.open(f"{plan}/grund.png").convert("RGB")).astype(np.float32)           # Hof ohne Beete
JETZT = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGBA")).copy()

x0h, y0h, x1h, y1h = HOF
hof = GRUND[y0h:y1h, x0h:x1h].copy()                       # neues volles Bild im Hof (Grund, darauf die Beete)
# Schatten der linken Mauer: im Bild fast halb so hell wie der Rasen und mit harter Kante bei x 186 (wirkte wie ein
# Fehler). Weicher und heller: Helligkeit je Spalte auf einen Verlauf von 80 % (an der Mauer) bis 100 % (x 200) heben.
_l = cv2.cvtColor(np.clip(hof, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB)[..., 0].astype(np.float32)
_spalte = ndimage.uniform_filter1d(np.median(_l, axis=0), 9)
_rasen = np.median(_spalte[110:300])
_xs = np.arange(hof.shape[1]) + x0h
_ziel = _rasen * np.clip(0.8 + 0.2 * (_xs - 112) / (200 - 112), 0.8, 1.0)
_gain = np.where((_xs >= 112) & (_xs < 215), np.clip(_ziel / np.maximum(_spalte, 1), 1.0, 1.9), 1.0)
_gain = ndimage.uniform_filter1d(_gain, 11); _gain[_xs < 112] = 1.0
_lab = cv2.cvtColor(np.clip(hof / 255, 0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)       # nur die Helligkeit heben
_lab[..., 0] = np.clip(_lab[..., 0] * _gain[None, :], 0, 100)
# der Schatten ist bläulich grau gemalt; aufgehellt wirkte er wie ein Schleier: Farbton zum Rasen hin ziehen
_w = np.clip((_gain - 1) / 0.4, 0, 1)[None, :, None] * 0.8
_rasen_ab = np.median(_lab[:, 200 - x0h:400 - x0h, 1:].reshape(-1, 2), axis=0)
_lab[..., 1:] = _lab[..., 1:] * (1 - _w) + _rasen_ab * _w
hof = cv2.cvtColor(_lab, cv2.COLOR_LAB2RGB) * 255
ebenen = {}


def erde_rechteck(e):
    r, g, b, a = (e[..., i].astype(int) for i in range(4))
    erde = ndimage.binary_opening((r > g + 12) & (r > b + 30) & (a > 200), iterations=2)
    lb, n = ndimage.label(erde); m = lb == np.argmax(ndimage.sum(erde, lb, range(1, n + 1))) + 1
    ys, xs = np.nonzero(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def abgerundet(h, w, x0, y0, x1, y1, r):
    m = np.zeros((h, w), np.uint8)
    cv2.rectangle(m, (x0 + r, y0), (x1 - r, y1), 1, -1); cv2.rectangle(m, (x0, y0 + r), (x1, y1 - r), 1, -1)
    for qx, qy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)): cv2.circle(m, (qx, qy), r, 1, -1)
    return m.astype(np.float32)


for i, b in enumerate(BEETE):
    bx, by, bw, bh = ALT[b]["frisch"]
    fr = np.asarray(Image.open(S + f"module-{b}-frisch.png").convert("RGBA")).astype(np.float32)
    ex0, ey0, ex1, ey1 = erde_rechteck(fr)                                  # Erde im Modul (Koordinaten der Ebene)
    # Umriss des Beets (Hecke mit ihrem Schatten): wo frisch vom Grund am alten Platz abweicht
    gr = GRUND[by:by + bh, bx:bx + bw]
    d = np.abs(cv2.GaussianBlur(fr[..., :3], (0, 0), 2) - cv2.GaussianBlur(gr, (0, 0), 2)).max(-1) > 18
    d = ndimage.binary_opening(d & (fr[..., 3] > 100), iterations=2)
    lb, n = ndimage.label(d); d = lb == np.argmax(ndimage.sum(d, lb, range(1, n + 1))) + 1
    d = ndimage.binary_fill_holes(ndimage.binary_closing(ndimage.binary_fill_holes(d), iterations=6))
    d = ndimage.binary_opening(d, iterations=4)
    ys, xs = np.nonzero(d); oy0, oy1 = ys.min(), ys.max() + 1
    aussen = cv2.GaussianBlur(d.astype(np.float32), (0, 0), 1.5)
    innen = cv2.GaussianBlur(abgerundet(bh, bw, ex0 - 2, ey0 - 2, ex1 + 2, ey1 + 2, 10), (0, 0), 1.5)
    # Inhalt je Zustand, im Rahmen von frisch
    zustaende = {"frisch": fr[..., :3]}
    if "jung" in ALT[b]:
        ju = np.asarray(Image.open(S + f"module-{b}-jung.png").convert("RGBA")).astype(np.float32)
        zustaende["jung"] = fr[..., :3] * (1 - innen[..., None]) + ju[..., :3] * innen[..., None]
    vo = VOLL[by:by + bh, bx:bx + bw]
    v = vo.astype(int)
    bluete = ((v.min(-1) > 170) & (v.max(-1) - v.min(-1) < 80)) | ((v[..., 2] > v[..., 0] + 25) & (v[..., 2] > v[..., 1] + 15))
    ueber = ndimage.binary_dilation(ndimage.binary_opening(bluete, iterations=1), iterations=1) & (aussen > 0.5)
    ueber = cv2.GaussianBlur(ueber.astype(np.float32), (0, 0), 0.8)
    voll = fr[..., :3] * (1 - innen[..., None]) + vo * innen[..., None]
    zustaende["voll"] = voll * (1 - ueber[..., None]) + vo * ueber[..., None]
    # neuer Platz: Mitte der Hecke auf MITTEN[i], x bleibt
    ny = int(round(MITTEN[i] - by - (oy0 + oy1) / 2))                          # Verschiebung der Ebene in y
    nby = by + ny
    px, py = bx - x0h, nby - y0h
    for zu, bild in zustaende.items():
        ebenen.setdefault(b, {})[zu] = (bild, aussen, (bx, nby))
    teil = hof[py:py + bh, px:px + bw]
    hof[py:py + bh, px:px + bw] = teil * (1 - aussen[..., None]) + zustaende["voll"] * aussen[..., None]
    # Stein auf Höhe der Beetmitte, zum eigenen Beet hin versetzt
    Z[b]["stelle"] = [496 if bx < 512 else 528, MITTEN[i]]
    print(b, "Erde", (ex1 - ex0, ey1 - ey0), "Umriss", (int(xs.min() + bx), int(oy0 + nby), int(xs.max() + bx), int(oy1 + nby)), "verschoben um", ny, "Stein", Z[b]["stelle"])

# volles Bild schreiben (nur der Hof)
JETZT[y0h:y1h, x0h:x1h, :3] = np.clip(hof, 0, 255).astype(np.uint8)
Image.fromarray(JETZT, "RGBA").save(f"{plan}/gemalt.png")
# Ebenen: der Hof mit allen Beeten voll, nur das eigene Beet im Zustand; Ebene = Beet und Schattenrand
for b, zs in ebenen.items():
    for zu in ALT[b]:
        bild, aussen, (bx, nby) = zs[zu]
        X0, Y0 = bx - RAND, nby - RAND; bw, bh = aussen.shape[1] + 2 * RAND, aussen.shape[0] + 2 * RAND
        e = np.zeros((bh, bw, 4), np.float32)
        e[..., :3] = hof[Y0 - y0h:Y0 - y0h + bh, X0 - x0h:X0 - x0h + bw]
        a = np.pad(aussen, RAND)
        e[..., :3] = e[..., :3] * (1 - a[..., None]) + np.pad(bild, ((RAND, RAND), (RAND, RAND), (0, 0)), mode="edge") * a[..., None]
        e[..., 3] = cv2.GaussianBlur((ndimage.binary_dilation(a > 0.02, iterations=4)).astype(np.float32), (0, 0), 2) * 255
        Image.fromarray(np.clip(e, 0, 255).astype(np.uint8), "RGBA").save(f"{plan}/zustand/{b}-{zu}.png")
        L[b][zu] = [int(X0), int(Y0), int(bw), int(bh)]
json.dump(L, open(f"{plan}/zustand/lagen.json", "w"), ensure_ascii=False, indent=1)
json.dump(Z, open(f"{plan}/zonen.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
# Ansicht: frisch | jung | voll des ganzen Hofs
os.makedirs("roh", exist_ok=True)
teile = []
for zu in ("frisch", "jung", "voll"):
    t = JETZT[y0h:y1h, x0h:x1h, :3].astype(np.float32).copy()
    if zu != "voll":
        for b in BEETE:
            z = zu if zu in L[b] else None
            if not z: continue
            X0, Y0, bw, bh = L[b][z]
            e = np.asarray(Image.open(f"{plan}/zustand/{b}-{z}.png").convert("RGBA")).astype(np.float32)
            aa = e[..., 3:4] / 255; sl = t[Y0 - y0h:Y0 - y0h + bh, X0 - x0h:X0 - x0h + bw]
            t[Y0 - y0h:Y0 - y0h + bh, X0 - x0h:X0 - x0h + bw] = sl * (1 - aa) + e[..., :3] * aa
    teile.append(t)
Image.fromarray(np.clip(np.hstack([np.pad(t, ((0, 0), (0, 8), (0, 0)), constant_values=255) for t in teile]), 0, 255).astype(np.uint8)).save("roh/module-kreuzgang.png")
