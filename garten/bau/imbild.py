# Große Stücke im Bild malen lassen und danach ausschneiden (22.12.2026, Daniels Hinweis: „die Elemente nicht einzeln, sondern im Bild“).
#   python garten/bau/imbild.py vorlagen            -> vorgabe/imbild-<stück>.webp: Ausschnitt des Bereichs mit der Skizze darin; die KI malt den ganzen Ausschnitt neu (img2img)
#   python garten/bau/imbild.py einsetzen <stück>   -> blatt/imbild/<stück>.webp am leeren Bild ausrichten und nur das Stück mit seinem Schatten als Ebene ablegen
# Nicht bewährt: nur eine Lücke im Bild ausfüllen lassen (inpaint). Farbe des Wassers und Ränder passen nicht, ohne Skizze stimmt die Größe nicht (Rehkopf über den ganzen Kiesstreifen).
import json
import sys
import cv2
import numpy as np
import zustand as Z
from grundlage import lab, bgr
O = dict(bereich="stein", ohne="muehle", x=424, y=230, s=600)
STUECK = {"bruecke": O}

def ohne(k): return Z.bauen(STUECK[k]["bereich"], lambda e: e["name"] not in (k, STUECK[k]["ohne"]))

def kies(i, x0, y0, x1, y1, dy):
    """Fläche mit Kies von weiter oben oder unten überdecken (Findling unter der Brücke)."""
    m = np.zeros(i.shape[:2], np.float32); cv2.rectangle(m, (x0, y0), (x1, y1), 1, -1); m = cv2.GaussianBlur(m, (0, 0), 7)[..., None]; return (i * (1 - m) + np.roll(i, -dy, 0) * m).astype(np.uint8)

def skizze_bruecke(i, nur=False, schatten=False):
    """Bohlenbrücke vom Kiesufer über den Bach, rechts vom Bildrand angeschnitten. Nur Farbe und Lage, gemalt wird es von der KI. nur=True: Maske der Brücke. schatten=True: nur ihr Schatten."""
    L = cv2.LINE_AA; r = np.random.default_rng(3); T = [(58, 100, 146), (70, 116, 164), (82, 130, 180), (64, 108, 152)]; hell, holz, dunkel = (120, 172, 214), (66, 110, 158), (30, 52, 82)
    o = lambda x: int(520 - (x - 756) * .13 - 30 * np.sin((x - 756) / 330 * np.pi)); u = lambda x: o(x) + 112      # leicht gewölbt, steigt nach rechts an
    if nur: i = np.zeros_like(i)
    else: i = kies(i.copy(), 742, 484, 852, 580, 96)
    if not nur:
        s = np.zeros(i.shape[:2], np.float32); cv2.fillPoly(s, [np.array([(x, u(x) + 6) for x in range(770, 1025, 8)] + [(x, u(x) + (24 if x < 880 else 58)) for x in range(1024, 769, -8)])], 1); s = cv2.GaussianBlur(s, (0, 0), 5)[..., None] * .5
        if schatten: return s[..., 0]
        i = (i * (1 - s) + np.array((74, 52, 30)) * s).astype(np.uint8)
    w = lambda c: (255, 255, 255) if nur else c
    if nur: cv2.fillPoly(i, [np.array([(x, u(x) - 4) for x in range(762, 1025, 8)] + [(x, u(x) + (30 if x < 880 else 64)) for x in range(1024, 761, -8)])], w(0))
    def gelaender(f, h):
        for x in (770, 852, 934, 1014): cv2.line(i, (x, f(x) + 8), (x, f(x) - h - 6), w(dunkel), 17, L); cv2.line(i, (x - 2, f(x) + 6), (x - 2, f(x) - h - 6), w(holz), 11, L); cv2.line(i, (x - 5, f(x) + 4), (x - 5, f(x) - h - 6), w(hell), 3, L)
        for d, c in ((h, 13), (h // 2, 8)): k = np.array([(x, f(x) - d) for x in range(760, 1033, 8)]); cv2.polylines(i, [k], False, w(dunkel), c + 4, L); cv2.polylines(i, [k - (0, 1)], False, w(holz), c, L); cv2.polylines(i, [k - (0, c // 3)], False, w(hell), 3, L)
    gelaender(o, 62); cv2.fillPoly(i, [np.array([(x, u(x) - 2) for x in range(754, 1025, 6)] + [(x, u(x) + 15) for x in range(1024, 753, -6)])], w((34, 60, 92)), L); x = 756
    while x < 1024:
        b = int(r.integers(19, 26)); q = np.array([(x, o(x)), (x + b, o(x + b)), (x + b - 7, u(x + b)), (x - 7, u(x))]); cv2.fillPoly(i, [q], w(T[int(r.integers(4))]), L); cv2.line(i, tuple(map(int, q[1])), tuple(map(int, q[2])), w(dunkel), 2, L); cv2.line(i, (x + 3, o(x) + 3), (x - 4, u(x) - 3), w(hell), 1, L); x += b
    gelaender(u, 72); return i

def vorlagen():
    for k, d in STUECK.items(): x, y, s = d["x"], d["y"], d["s"]; cv2.imwrite(f"garten/bau/vorgabe/imbild-{k}.webp", cv2.resize(globals()["skizze_" + k](ohne(k))[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 96])

BRETTER = [(700, 526), (766, 512), (766, 648), (700, 642)]                        # von der KI dazu gemalt: Zugang vom Weg

def einsetzen(k):
    """Holz an seiner Farbe erkennen (Kies ist grau, Wasser blau), Farben an den Garten angleichen, Schatten auf dem echten Wasser."""
    d = STUECK[k]; x, y, s = d["x"], d["y"], d["s"]; leer = ohne(k); q = cv2.imread(f"garten/bau/blatt/imbild/{k}.webp"); o = cv2.resize(leer[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC); a, z = lab(q), lab(o)
    sand = (z[..., 2] > 32) & (a[..., 2] > 22) & (np.arange(1024)[None] < 440); dl = float((z[..., 0][sand].mean() - a[..., 0][sand].mean()) * .7); g = float(1 + (z[..., 2][sand].mean() / a[..., 2][sand].mean() - 1) * .6); print("heller", round(dl, 1), "bunter", round(g, 2))
    form = cv2.resize(globals()["skizze_" + k](leer, True)[y:y + s, x:x + s, 0], (1024, 1024)); wo = cv2.dilate(form, np.ones((27, 27), np.uint8)); extra = np.zeros((1024, 1024), np.uint8); cv2.fillPoly(extra, [((np.array(BRETTER) - (x, y)) * 1024 / s).astype(np.int32)], 255)
    w = cv2.GaussianBlur(a[..., 2], (0, 0), 1.2); holz = ((w > 7) & (wo > 127) | (w > 13) & (extra > 0)).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(holz); holz = np.isin(l, [j for j in range(1, n) if st[j, 4] > 1500]).astype(np.uint8)
    n, l, st, _ = cv2.connectedComponentsWithStats(1 - holz); holz[np.isin(l, [j for j in range(1, n) if st[j, 4] < 400])] = 1
    r = np.hypot(a[..., 1], a[..., 2]); ruhig = cv2.GaussianBlur(r, (0, 0), 14); zuviel = np.clip((r - ruhig - 7) / 6, 0, 1)[..., None]; a = a * (1 - zuviel) + zuviel * np.dstack([a[..., 0], *[a[..., c] * ruhig / np.maximum(r, 1) for c in (1, 2)]]); a[..., 1] = np.minimum(a[..., 1], 17); a[..., 0] += dl; a[..., 1:] *= min(g, 1.12); q = bgr(a.astype(np.float32))      # einzelne grelle Tupfer dämpfen
    klein = lambda b, t=None: cv2.resize(b, (s, s), interpolation=cv2.INTER_AREA); m = np.zeros((Z.H, Z.B), np.float32); f = leer.astype(np.float32); m[y:y + s, x:x + s] = klein(cv2.GaussianBlur(cv2.erode(holz, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.2))
    boden = kies(leer.copy(), 742, 484, 852, 580, 96).astype(np.float32); strauch = np.zeros_like(m); cv2.rectangle(strauch, (700, 586), (744, 628), 1, -1); strauch = cv2.GaussianBlur(strauch, (0, 0), 4)[..., None]; boden = boden * (1 - strauch) + np.roll(boden, (34, 0), (0, 1)) * strauch
    sch = skizze_bruecke(leer, schatten=True); boden = boden * (1 - sch[..., None]) + np.array((74, 52, 30)) * sch[..., None]; bild = boden.copy(); bild[y:y + s, x:x + s] = boden[y:y + s, x:x + s] * (1 - m[y:y + s, x:x + s, None]) + klein(q) * m[y:y + s, x:x + s, None]
    al = np.clip((np.abs(bild - f).max(2) - 2) / 8, 0, 1); al = cv2.GaussianBlur(cv2.morphologyEx(al, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), (0, 0), .8); al = np.maximum(al, m); al[al < .02] = 0
    ys, xs = np.where(al > .02); y0, y1, x0, x1 = map(int, (ys.min(), ys.max() + 1, xs.min(), xs.max() + 1)); z_ = f"garten/bau/teile/{d['bereich']}/"; cv2.imwrite(z_ + k + ".webp", np.dstack([np.clip(bild, 0, 255), al * 255])[y0:y1, x0:x1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    p = json.load(open(z_ + "plan.json", encoding="utf-8")); e = next(e for e in p["ebenen"] if e["name"] in (k, d["ohne"])); e.update(name=k, x=x0, y=y0, b=x1 - x0, h=y1 - y0); json.dump(p, open(z_ + "plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1); print(e)

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])(*sys.argv[2:])
