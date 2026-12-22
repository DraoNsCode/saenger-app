# Große Stücke direkt im Bild malen lassen und danach ausschneiden (22.12.2026, Daniels Hinweis: „die Elemente nicht einzeln, sondern im Bild“).
#   python garten/bau/imbild.py vorlagen            -> vorgabe/imbild-<stück>-<frei|skizze>.webp: Ausschnitt des Bereichs, die durchsichtige Stelle malt die KI neu (inpaint)
#   python garten/bau/imbild.py einsetzen <stück>   -> blatt/imbild/<stück>.webp gegen das leere Bild vergleichen und nur das Neue als Ebene ablegen
import json
import sys
import cv2
import numpy as np
import zustand as Z
from PIL import Image
O = dict(bereich="stein", ohne="muehle", x=424, y=230, s=600)
STUECK = {"bruecke": dict(O, stelle=[(738, 424), (766, 398), (880, 368), (1024, 350), (1024, 690), (912, 690), (860, 672), (738, 662)]),
          "reh": dict(O, stelle=[(738, 400), (850, 396), (985, 440), (985, 640), (905, 690), (742, 662)]),
          "trog": dict(O, stelle=[(738, 396), (838, 392), (900, 470), (905, 680), (742, 662)])}

def ohne(k): return Z.bauen(STUECK[k]["bereich"], lambda e: e["name"] != STUECK[k]["ohne"])

def maske(k, weich=0):
    m = np.zeros((1856, 1024), np.uint8); cv2.fillPoly(m, [np.array(STUECK[k]["stelle"])], 255); return cv2.GaussianBlur(m, (0, 0), weich) if weich else m

def skizze_bruecke(i):
    """Bohlensteg vom Kiesufer über den Bach, rechts vom Bildrand angeschnitten. Nur Farbe und Lage, gemalt wird es von der KI."""
    i = i.copy(); holz, hell, dunkel, L = (70, 118, 168), (104, 156, 204), (36, 62, 96), cv2.LINE_AA
    o = lambda x: int(512 - (x - 770) * .16 - 26 * np.sin((x - 770) / 330 * np.pi)); u = lambda x: o(x) + 104      # leicht gewölbt, steigt nach rechts an
    cv2.fillPoly(i, [np.array([(x, u(x) + 34) for x in range(860, 1025, 8)] + [(1024, u(1024)), (860, u(860))])], (110, 82, 40), L)
    for x in range(770, 1024, 21): cv2.fillPoly(i, [np.array([(x, o(x)), (x + 20, o(x + 20)), (x + 14, u(x + 20)), (x - 6, u(x))])], holz if x // 21 % 2 else hell, L); cv2.line(i, (x + 20, o(x + 20)), (x + 14, u(x + 20)), dunkel, 2, L)
    for f, h in ((o, 62), (u, 72)):
        for x in (782, 868, 954, 1022): cv2.line(i, (x, f(x) + 6), (x, f(x) - h), dunkel, 13, L); cv2.line(i, (x - 2, f(x) + 4), (x - 2, f(x) - h), hell, 7, L)
        k = [(x, f(x) - h + 4) for x in range(774, 1025, 10)]; cv2.polylines(i, [np.array(k)], False, dunkel, 13, L); cv2.polylines(i, [np.array(k) - (0, 2)], False, hell, 7, L)
    return i

def vorlagen():
    for k, d in STUECK.items():
        x, y, s = d["x"], d["y"], d["s"]; leer = ohne(k); m = cv2.resize(maske(k)[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_LINEAR)
        for art, i in [("frei", leer)] + ([("skizze", globals()["skizze_" + k](leer))] if "skizze_" + k in globals() else []): Image.fromarray(np.dstack([cv2.resize(i[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC)[..., ::-1], 255 - m])).save(f"garten/bau/vorgabe/imbild-{k}-{art}.webp", lossless=True, exact=True)      # exact: Farbe unter der durchsichtigen Stelle bleibt erhalten

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])(*sys.argv[2:])
