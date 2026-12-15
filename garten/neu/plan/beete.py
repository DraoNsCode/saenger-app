# Beete mit gleichem Rahmen in allen Zuständen (fünfte Prüfung, Punkt 3; Daniels Idee vom 15.12.2026, Grund getrennt
# von den Modulen; Umsetzung Vorschlag von Claude). grund.py hat diese Beete aus dem vollen Bild ohne Pflanzen gemalt
# (KI, ausgerichtet; Rahmen, Steine, Pergola bleiben). Daraus:
#   frisch = der Grund ohne Pflanzen, nur wo er sich vom vollen Bild unterscheidet (der Rahmen kommt aus dem vollen Bild)
#   jung   = wie frisch, in der Erde aber die Pflanzen der bisherigen jungen Ebene
# Die Kiesfläche zc-ablauf rechnet gehoelz.py (drei Bäumchen auf dem Grund), nicht dieses Skript.
#
#   python beete.py <plan>      rechnet immer von roh/vor-nachbessern/beete-* (Sicherungen beim ersten Lauf)
import json, os, shutil, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1]
S = "roh/vor-nachbessern/"
L = json.load(open(f"{plan}/zustand/lagen.json"))
# Station: Ausschnitt in grund.py (dort hat die KI gemalt), Erde zu einer Fläche schließen (nicht beim Ring)
BEETE = {
    "st-abschluss": ((466, 14768, 881, 15048), True),
    "nn-abschluss": ((529, 13160, 852, 13432), True),
    "ac-auftakt": ((109, 12249, 604, 12568), True),
    "tn-vorzeichen": ((266, 3813, 571, 4044), True),
    "zc-zeichen": ((440, 9260, 783, 9559), False),
    "pk-hoeren": ((425, 5855, 923, 6201), True),
    "nb-linie": ((455, 18451, 838, 18726), True),
    "pk-abschluss": ((394, 5569, 852, 5882), True),
}
if not os.path.exists(S + "beete-lagen.json"): json.dump({b: L[b] for b in BEETE}, open(S + "beete-lagen.json", "w"))
ALT = json.load(open(S + "beete-lagen.json"))
for b in BEETE:
    for zu in ALT[b]:
        if not os.path.exists(S + f"beete-{b}-{zu}.png"): shutil.copy(f"{plan}/zustand/{b}-{zu}.png", S + f"beete-{b}-{zu}.png")
V = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGB")).astype(np.float32)
GR = np.asarray(Image.open(f"{plan}/grund.png").convert("RGB")).astype(np.float32)

for st, ((cx0, cy0, cx1, cy1), schliessen) in BEETE.items():
    # Zone: alte Zone und alles, was der Grund in seinem Ausschnitt ändert
    d_all = np.abs(GR[cy0:cy1, cx0:cx1] - V[cy0:cy1, cx0:cx1]).max(-1) > 6
    ys, xs = np.nonzero(d_all)
    zx0, zy0, zx1, zy1 = cx0 + xs.min() - 6, cy0 + ys.min() - 6, cx0 + xs.max() + 7, cy0 + ys.max() + 7
    for zu in ALT[st]:
        ax, ay, aw, ah = ALT[st][zu]
        zx0, zy0, zx1, zy1 = min(zx0, ax), min(zy0, ay), max(zx1, ax + aw), max(zy1, ay + ah)
    zx0, zy0, zx1, zy1 = max(0, zx0), max(0, zy0), min(1024, zx1), min(V.shape[0], zy1)
    w, h = zx1 - zx0, zy1 - zy0
    v = V[zy0:zy1, zx0:zx1]; g = GR[zy0:zy1, zx0:zx1]
    geaendert = ndimage.binary_dilation(np.abs(g - v).max(-1) > 6, iterations=2)
    a_fr = cv2.GaussianBlur(geaendert.astype(np.float32), (0, 0), 1.2)
    ebenen = {"frisch": (g, a_fr)}
    if "jung" in ALT[st]:
        # Erde im Grund (braun, wo die KI geändert hat) = Platz der jungen Pflanzen
        gi = g.astype(int)
        erde = geaendert & (gi[..., 0] > gi[..., 1] + 8) & (gi[..., 0] > gi[..., 2] + 12) & (gi.mean(-1) < 160)
        erde = ndimage.binary_closing(ndimage.binary_opening(erde, iterations=2), iterations=8)
        lb, n = ndimage.label(erde); gr = ndimage.sum(erde, lb, range(1, n + 1))
        erde = np.isin(lb, 1 + np.nonzero(gr > 0.3 * gr.max())[0])
        if schliessen: erde = ndimage.binary_fill_holes(erde)
        erde = ndimage.binary_erosion(erde, iterations=3)
        # bisherige junge Ebene über dem vollen Bild, auf die Zone gebracht
        ax, ay, aw, ah = ALT[st]["jung"]
        alt = np.asarray(Image.open(S + f"beete-{st}-jung.png").convert("RGBA")).astype(np.float32)
        jv = v.copy(); sl = (slice(ay - zy0, ay - zy0 + ah), slice(ax - zx0, ax - zx0 + aw))
        aa = alt[..., 3:4] / 255; jv[sl] = jv[sl] * (1 - aa) + alt[..., :3] * aa
        if st == "pk-hoeren":
            # weiße Knospen der jungen Pfingstrosen wirkten wie Blüten (fünfte Prüfung, Punkt 2): grüne Knospen
            hsv = cv2.cvtColor(np.clip(jv, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(int)
            weiss = ndimage.binary_dilation((hsv[..., 2] > 165) & (hsv[..., 1] < 110) & erde, iterations=1)
            hell = jv.mean(-1, keepdims=True) / 230
            jv = np.where(weiss[..., None], np.array([88, 146, 58], np.float32) * (0.6 + 0.5 * hell), jv)
        e_w = cv2.GaussianBlur(erde.astype(np.float32), (0, 0), 1.5)[..., None]
        ebenen["jung"] = (g * (1 - e_w) + jv * e_w, np.maximum(a_fr, e_w[..., 0]))
    for zu, (bild, alpha) in ebenen.items():
        e = np.zeros((h, w, 4), np.uint8)
        e[..., :3] = np.clip(bild, 0, 255).astype(np.uint8); e[..., 3] = np.clip(alpha * 255, 0, 255).astype(np.uint8)
        Image.fromarray(e, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
        L[st][zu] = [int(zx0), int(zy0), int(w), int(h)]
    print(st, "Zone", L[st]["frisch"], "geändert", int(geaendert.sum()), "Erde jung", int(erde.sum()) if "jung" in ALT[st] else "-")
json.dump(L, open(f"{plan}/zustand/lagen.json", "w"), ensure_ascii=False, indent=1)
