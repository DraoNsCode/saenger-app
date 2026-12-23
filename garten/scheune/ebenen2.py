"""Zweite Fassung: Dinge samt gemaltem Schatten aus den übermalten Ausschnitten lösen (23.12.2026).
  python garten/scheune/ebenen2.py            alle, schreibt teile/*.webp und scheune.json
  python garten/scheune/ebenen2.py nur a,b    nur einzelne Dinge
Umriss: GrabCut im großen Ausschnitt, die Skizze gibt vor, wo das Ding liegt. Schatten: gemalte Helligkeit gegen die leere Scheune."""
import sys, os, json, glob
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from PIL import Image
import setzen2 as s
B2, T = "garten/scheune/blatt/v2/", "garten/scheune/teile/"
# Ding -> Ausschnitt. Ernte gibt es in zwei Stufen, der Rest einmal.
WO = {"wimpelkette": "dach", "schwalben": "dach", "amsel": "dach", "glocke": "glocke", "eule": "glocke", "laterne": "balken", "chorblatt": "balken", "neues-lied": "balken",
      "erntekrone": "kranz-ohne", "teil-a": "kranz-ohne", "teil-b": "kranz-ohne", "teil-c": "kranz-ohne", "achtel": "brett1", "stimme-chor": "brett1", "schnell": "brett1",
      "punkt-bogen": "brett2", "dreiklang": "brett2", "floete": "floete", "hoch-tief": "bank", "spruenge": "bank", "schlag": "bank", "esel": "tuer",
      "katze": "links", "ziffern": "links", "notennamen": "links", "geige": "mitte-ohne", "akkordeon": "mitte-ohne", "trommel": "mitte-ohne",
      "kreuz-be": "vorn-ohne", "takt": "vorn-ohne", "hahn": "vorn"}
DUENN = {"laterne": .3, "chorblatt": .3, "neues-lied": .55, "erntekrone": .3, "wimpelkette": 1, "geige": 1, "glocke": .25}  # bis zu welchem Teil der Höhe
def DUENN_BIS(n, y0, us):
    ys = np.where(us.max(1) > .3)[0]; g = ys.min() + DUENN[n] * (ys.max() - ys.min()); return (np.arange(us.shape[0]) <= g).astype(np.float32)[:, None]
NACH = {"neues-lied": -34, "chorblatt": -8}  # nach dem Malen bis an den Balken schieben
NAH = {"floete": "brett2"}  # Ausschnitt mit anderem Namen
def feld(k): return s.AUS[NAH.get(k, k.replace("-ohne", ""))]
def umriss(n, st):
    o, x0, y0, art = s.platz(n, st); H, B = RAUM.shape[:2]; m = np.zeros((H, B), np.float32); h, b = o.shape[:2]
    a, c = max(0, -x0), min(b, B - x0); d = min(h, H - y0); m[y0:y0 + d, x0 + a:x0 + c] = o[:d, a:c, 3] / 255
    if art == "tuer": m[s.TUER[3] - 2:] = 0; m[:, :s.TUER[0]] = 0; m[:, s.TUER[2]:] = 0
    return m
def loese(n, st):
    k = WO[n]; f = f"{B2}gemalt/{k}-{st}.webp"; f = f if os.path.exists(f) else f"{B2}gemalt/{k}-2.webp"
    g = cv2.imread(f); X0, Y0, X1, Y1 = feld(k); q = g.shape[1] / (X1 - X0); u = umriss(n, st)
    nb = np.zeros_like(u)
    if "ohne" not in k:
        for o in WO:
            if o != n and WO[o].replace("-ohne", "") == k.replace("-ohne", ""): nb = np.maximum(nb, umriss(o, st))
    ys, xs = np.where(u > .3); P = 46; x0, y0, x1, y1 = max(X0, xs.min() - P), max(Y0, ys.min() - P), min(X1, xs.max() + P + (230 if s.P[n][1] > 1390 else 60)), min(Y1, ys.max() + P)
    x1, y1 = min(x1, 1024), min(y1, 2048)
    t = g[round((y0 - Y0) * q):round((y1 - Y0) * q), round((x0 - X0) * q):round((x1 - X0) * q)]; gr = t.shape[1::-1]
    um, nm = (cv2.resize(m[y0:y1, x0:x1], gr, interpolation=cv2.INTER_LINEAR) for m in (u, nb))
    ke = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(r * q) + 1,) * 2)
    fest = (um > .5).astype(np.uint8); innen, aussen = cv2.erode(fest, ke(3.5)), cv2.dilate(fest, ke(7))
    m = np.full(fest.shape, cv2.GC_BGD, np.uint8); m[aussen > 0] = cv2.GC_PR_BGD; m[fest > 0] = cv2.GC_PR_FGD; m[innen > 0] = cv2.GC_FGD; m[(nm > .5) & (innen == 0)] = cv2.GC_BGD
    cv2.setRNGSeed(1); cv2.grabCut(t, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 2, cv2.GC_INIT_WITH_MASK)
    a = np.isin(m, (1, 3)).astype(np.uint8)
    if n not in ("wimpelkette", "geige", "laterne"): a = cv2.morphologyEx(a, cv2.MORPH_OPEN, ke(.8))
    a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), .45 * q)
    r = (x1 - x0, y1 - y0); al = cv2.resize(a, r, interpolation=cv2.INTER_AREA); al = np.clip((al - .18) / .72, 0, 1)
    # Dünnes (Schnur, Bügel, Geigenbogen) verliert GrabCut: dort einen schmalen Streifen des Gemalten nehmen, die Farbe rundum passt ja
    us = u[y0:y1, x0:x1]; duenn = np.clip(us - cv2.morphologyEx(us, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))), 0, 1)
    if n in DUENN: st_ = cv2.GaussianBlur(cv2.dilate((duenn > .35).astype(np.float32), np.ones((5, 5))), (0, 0), 1); al = np.maximum(al, st_ * DUENN_BIS(n, y0, us))
    farb = cv2.resize(t, r, interpolation=cv2.INTER_AREA).astype(np.float32); leer = RAUM[y0:y1, x0:x1]
    # Farbe des Ausschnitts an die leere Scheune angleichen: nur dort messen, wo weder Ding noch Schatten liegt
    weg = cv2.dilate(np.maximum(u, nb)[y0:y1, x0:x1], np.ones((5, 5))) < .02
    lg, lr = farb.mean(2), leer.mean(2); frei = weg & (lg > lr * .8)
    if frei.sum() < 200: frei = weg if weg.sum() > 50 else np.ones_like(weg)
    fak = np.clip(np.median(leer[frei], 0) / np.maximum(np.median(farb[frei], 0), 1), .85, 1.18); farb = np.clip(farb * fak, 0, 255)
    # Schatten: gemalt dunkler als leer, geglättet, nur rund um das Ding und nie auf Nachbarn
    skz = s.setze(RAUM, RAUM, n, st, True)[y0:y1, x0:x1]; nah = np.clip(cv2.GaussianBlur(cv2.dilate(skz, np.ones((9, 9))), (0, 0), 5) * 2.6, 0, 1); gew = np.clip(1 - al * 1.6, 0, 1) * (cv2.dilate(nb[y0:y1, x0:x1], np.ones((7, 7))) < .1)
    gl = lambda b, w, r: cv2.GaussianBlur(b * w, (0, 0), r) / np.maximum(cv2.GaussianBlur(w, (0, 0), r), 1e-3)
    gew = gew.astype(np.float32); ver = gl(farb.mean(2), gew, 2.6) / np.maximum(gl(leer.mean(2), gew, 2.6), 4)
    sch = np.maximum(np.clip((.98 - ver) * 1.3, 0, .66) * nah, .8 * skz)
    rand = np.ones_like(sch); w = 12
    for i in range(w):
        for sl, am in (((i, slice(None)), y0 == 0), ((-1 - i, slice(None)), y1 == 2048), ((slice(None), i), x0 == 0), ((slice(None), -1 - i), x1 == 1024)):
            if not am: rand[sl] = np.minimum(rand[sl], i / w)
    sch = cv2.GaussianBlur(sch * rand, (0, 0), 1.6) * rand
    if n in ("wimpelkette", "schwalben", "eule", "amsel"): sch *= .5
    ga = al + (1 - al) * sch; dunkel = np.array((58, 34, 36), np.float32)
    rgb = (farb * al[..., None] + dunkel * ((1 - al) * sch)[..., None]) / np.maximum(ga, 1e-3)[..., None]
    b = np.dstack([rgb, ga * 255]).clip(0, 255).round().astype(np.uint8); b[ga < .01] = 0
    ys, xs = np.where(ga > .02); c = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); b = b[c[1]:c[3], c[0]:c[2]]
    yd, xd = np.where(al > .5); name = n if not isinstance(s.P[n][2], tuple) else f"{n}-{st}"
    Image.fromarray(cv2.cvtColor(b, cv2.COLOR_BGRA2RGBA)).save(f"{T}{name}.webp", quality=90, method=4)
    ding = [int(x0 + xd.min()), int(y0 + yd.min()), int(xd.max() - xd.min() + 1), int(yd.max() - yd.min() + 1)]
    dy = NACH.get(n, 0); ding[1] += dy
    return name, {"x": int(x0 + c[0]), "y": int(y0 + c[1] + dy), "b": b.shape[1], "h": b.shape[0], "ding": ding}
def zeige(st, ziel, nur=None):
    r = RAUM.copy()
    J = json.load(open("garten/scheune/scheune.json"))
    for n in J["folge"]:
        k = n if n in J["teile"] else f"{n}-{st}"; t = J["teile"][k]; b = np.asarray(Image.open(f"{T}{k}.webp").convert("RGBA")).astype(np.float32)
        a = b[..., 3:] / 255; z = r[t["y"]:t["y"] + t["h"], t["x"]:t["x"] + t["b"]]; z[:] = z * (1 - a) + b[..., 2::-1] * a
    cv2.imwrite(ziel, r.round().clip(0, 255).astype(np.uint8))
RAUM = s.leer()
if __name__ == "__main__" and sys.argv[1:2] == ["zeige"]: zeige(int(sys.argv[2]), sys.argv[3])
elif __name__ == "__main__":
    nur = sys.argv[2].split(",") if sys.argv[1:2] == ["nur"] else list(WO)
    with ThreadPoolExecutor(8) as e: neu = dict(e.map(lambda a: loese(*a), [(n, st) for n in nur for st in ((1, 2) if isinstance(s.P[n][2], tuple) else (2,))]))
    p = "garten/scheune/scheune.json"; alt = json.load(open(p)) if len(nur) < len(WO) else {"teile": {}}
    Image.open(s.RAUM).convert("RGB").save(T + "raum.webp", quality=88, method=4)
    json.dump({"b": 1024, "h": 2048, "folge": sorted(s.P, key=lambda n: (s.P[n][3] != "haengt" and 1, {'akkordeon': 1630}.get(n, s.P[n][1]))), "teile": {**alt["teile"], **neu}}, open(p, "w"), indent=1); print(len(neu), "Ebenen")
