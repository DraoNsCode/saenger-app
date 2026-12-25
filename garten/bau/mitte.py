"""Wo das Gewachsene in seiner Ebene wirklich liegt (25.12.2026): python garten/bau/mitte.py

Eine Ebene bringt meist ein Stück Wiese oder Weg und den Schatten mit. Für das Ergebnis einer Runde (js/garten-bild.js) soll
aber das Ding selbst mitten im Bild stehen (Daniel, 25.12.2026: „immer noch viele Items nicht in der Mitte“). Deshalb je Ebene:
was ändert sich gegenüber dem leeren Grund, ohne Schatten (dunkler, aber gleiche Farbe), davon das größte zusammenhängende
Stück. Das Rechteck um dessen Mitte steht in mitten.json: [x, y, Breite, Höhe] im Bereich. app.mjs übernimmt es als „ding“.
Was die Rechnung nicht trifft, steht in VON_HAND. Prüfen: geruest/garten-mitten.html zeigt alle Dinge mit Fadenkreuz."""
import glob, json, os
import cv2, numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
VON_HAND = {
    # Am Gartenrand angeschnitten: Die fünfte Zahl ist eine Achse. Jenseits davon zeigt das Bild die andere Hälfte gespiegelt,
    # dann steht das Ding ganz da. Die sechste: so viel ist zu sehen. Die siebte: davor wird das Ding nicht gespiegelt (Deichsel).
    "hecken/pavillon": [-188, 165, 480, 500, 52],
    "abend/laube": [-160, 170, 480, 480, 80],
    "gemuese/schuppen": [664, 385, 720, 490, 1024, 900],
    "korn/heuwagen": [760, 1450, 304, 300, 912, 520, 757],
    # Mehrere Dinge zusammen, oder nur eines davon
    "abend/laternen": [645, 830, 95, 230],
    "kapelle/tauben": [320, 375, 245, 130],
    "kapelle/licht": [80, 500, 560, 440],
    "lavendel/klein3": [302, 376, 98, 92],
    "teich/bruecke": [400, 250, 260, 310],
    "teich/klein5": [17, 1318, 120, 50],
    # Teile, die fast die Farbe des Bodens haben
    "kraeuter/gewaechshaus": [660, 1350, 364, 420],
    "hecken/tor": [400, 20, 265, 300],
    "rosen/drei": [595, 645, 290, 290],
    "terrassen/zwei": [485, 835, 535, 245],
    "wein/klein3": [842, 1250, 115, 80],
    "wein/klein5": [92, 735, 100, 65],
}

# Bei Bäumen gehören Stamm und Baumscheibe dazu (Daniel, 25.12.2026: „Bäume und Heuwagen etwas kleiner“, „Bei den Bäumen geht es
# mir um den Stamm. Etwas mehr davon wäre gut“): um so viel reicht das Ding tiefer als die Krone, und so viel ist zu sehen.
BAEUME = {"obst/eins": (150, 660), "obst/zwei": (150, 680), "obst/drei": (150, 660), "obst/vier": (150, 690), "hof/zwei": (120, 560)}

def lab(b):
    return cv2.cvtColor((np.clip(b, 0, 255) / 255).astype(np.float32), cv2.COLOR_RGB2LAB)

aus = {}
for plan in sorted(glob.glob(f"{HIER}/teile/*/plan.json")):
    ordner = os.path.basename(os.path.dirname(plan))
    grund = np.asarray(Image.open(f"{HIER}/teile/{ordner}/grund.webp").convert("RGB")).astype(np.float32)
    for e in json.load(open(plan, encoding="utf8"))["ebenen"]:
        name = f"{ordner}/{e['name']}"
        x, y, b, h = e["x"], e["y"], e["b"], e["h"]
        eb = np.asarray(Image.open(f"{HIER}/teile/{name}.webp").convert("RGBA")).astype(np.float32)
        g = grund[y:y + h, x:x + b]
        eb = eb[:g.shape[0], :g.shape[1]]
        a = eb[..., 3:] / 255
        weich = max(1.0, min(b, h) / 130)
        L0, L1 = lab(cv2.GaussianBlur(g, (0, 0), weich)), lab(cv2.GaussianBlur(eb[..., :3] * a + g * (1 - a), (0, 0), weich))
        d = L1 - L0
        farbe = np.hypot(d[..., 1], d[..., 2])
        # Schatten macht dunkler und ändert die Farbe nur im Verhältnis zur Helligkeit
        k = np.clip(L1[..., 0] / np.maximum(L0[..., 0], 1), 0, 1)
        rest = np.hypot(L1[..., 1] - L0[..., 1] * k, L1[..., 2] - L0[..., 2] * k)
        schatten = (d[..., 0] < 0) & (np.minimum(rest, farbe) < 11) & (d[..., 0] > -42) & (L1[..., 0] > 17)
        m = ((np.abs(d[..., 0]) + farbe > 20) & ~schatten).astype(np.uint8)
        r = max(1, round(min(b, h) / 90))
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
        w = max(2, round(max(b, h) / 28))
        n, l = cv2.connectedComponents(cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * w + 1, 2 * w + 1))))
        if n < 2 or m.sum() < 40:
            kasten = [x, y, b, h]
        else:
            teil = max(range(1, n), key=lambda i: m[l == i].sum())
            ys, xs = np.nonzero(m & (l == teil))
            x0, x1 = np.percentile(xs, [2, 98]); y0, y1 = np.percentile(ys, [2, 98])
            # Mitte: halb Rechteck, halb Schwerpunkt, sonst zieht ein einzelner Zweig das Ganze zur Seite
            mx, my = ((x0 + x1) / 2 + xs.mean()) / 2, ((y0 + y1) / 2 + ys.mean()) / 2
            bb, hh = x1 - x0 + 1, y1 - y0 + 1
            kasten = [round(x + mx - bb / 2), round(y + my - hh / 2), round(bb), round(hh)]
        aus[name] = VON_HAND.get(name, kasten)
        if name in BAEUME:
            tiefer, sicht = BAEUME[name]
            aus[name] = [*kasten[:3], kasten[3] + tiefer, 0, sicht]
json.dump(aus, open(f"{HIER}/mitten.json", "w", encoding="utf8"), indent=0)
print(len(aus), "Ebenen,", len(VON_HAND), "von Hand")
