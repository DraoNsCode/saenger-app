# Große Stücke im Bild malen lassen und danach ausschneiden (22.12.2026, Daniels Hinweis: „die Elemente nicht einzeln, sondern im Bild“).
#   python garten/bau/imbild.py vorlagen            -> vorgabe/imbild-<stück>.webp: Ausschnitt des Bereichs mit der Skizze darin; die KI malt den ganzen Ausschnitt neu (img2img)
#   python garten/bau/imbild.py einsetzen <stück>   -> blatt/imbild/<stück>.webp am leeren Bild ausrichten und nur das Stück mit seinem Schatten als Ebene ablegen
# Nicht bewährt: nur eine Lücke im Bild ausfüllen lassen (inpaint). Farbe des Wassers und Ränder passen nicht, ohne Skizze stimmt die Größe nicht (Rehkopf über den ganzen Kiesstreifen).
import json
import sys
import cv2
import numpy as np
import zustand as Z
O = dict(bereich="stein", ohne="muehle", x=424, y=230, s=600)
STUECK = {"bruecke": O}

def ohne(k): return Z.bauen(STUECK[k]["bereich"], lambda e: e["name"] != STUECK[k]["ohne"])

def kies(i, x0, y0, x1, y1, dy):
    """Fläche mit Kies von weiter oben oder unten überdecken (Findling unter der Brücke)."""
    m = np.zeros(i.shape[:2], np.float32); cv2.rectangle(m, (x0, y0), (x1, y1), 1, -1); m = cv2.GaussianBlur(m, (0, 0), 7)[..., None]; return (i * (1 - m) + np.roll(i, -dy, 0) * m).astype(np.uint8)

def skizze_bruecke(i, nur=False):
    """Bohlenbrücke vom Kiesufer über den Bach, rechts vom Bildrand angeschnitten. Nur Farbe und Lage, gemalt wird es von der KI. nur=True: Maske der Brücke mit Schatten."""
    L = cv2.LINE_AA; r = np.random.default_rng(3); T = [(58, 100, 146), (70, 116, 164), (82, 130, 180), (64, 108, 152)]; hell, holz, dunkel = (120, 172, 214), (66, 110, 158), (30, 52, 82)
    o = lambda x: int(520 - (x - 756) * .13 - 30 * np.sin((x - 756) / 330 * np.pi)); u = lambda x: o(x) + 112      # leicht gewölbt, steigt nach rechts an
    if nur: i = np.zeros_like(i)
    else: i = kies(i.copy(), 742, 484, 852, 580, 96)
    if not nur:
        s = np.zeros(i.shape[:2], np.float32); cv2.fillPoly(s, [np.array([(x, u(x) + 6) for x in range(770, 1025, 8)] + [(x, u(x) + (24 if x < 880 else 58)) for x in range(1024, 769, -8)])], 1); s = cv2.GaussianBlur(s, (0, 0), 5)[..., None] * .5; i = (i * (1 - s) + np.array((74, 52, 30)) * s).astype(np.uint8)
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

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])(*sys.argv[2:])
