"""Wo das Gewachsene in seiner Ebene wirklich liegt (25.12.2026): python garten/bau/mitte.py

Eine Ebene bringt meist ein Stück Wiese oder Weg mit. Für das Ergebnis einer Runde (js/garten-bild.js) soll aber das Ding
selbst mitten im Bild stehen. Hier wird je Ebene verglichen, was sich gegenüber dem leeren Grund ändert, und das Rechteck
darum in mitten.json geschrieben: [x, y, Breite, Höhe] im Bereich. app.mjs übernimmt es als „ding“ nach js/garten-daten.js."""
import glob, json, os
import cv2, numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
aus = {}
for plan in sorted(glob.glob(f"{HIER}/teile/*/plan.json")):
    ordner = os.path.basename(os.path.dirname(plan))
    grund = np.asarray(Image.open(f"{HIER}/teile/{ordner}/grund.webp").convert("RGB")).astype(np.float32)
    for e in json.load(open(plan, encoding="utf8"))["ebenen"]:
        x, y, b, h = e["x"], e["y"], e["b"], e["h"]
        eb = np.asarray(Image.open(f"{HIER}/teile/{ordner}/{e['name']}.webp").convert("RGBA")).astype(np.float32)
        a = eb[..., 3:] / 255
        g = grund[y:y + h, x:x + b]
        neu = eb[:g.shape[0], :g.shape[1], :3] * a[:g.shape[0], :g.shape[1]] + g * (1 - a[:g.shape[0], :g.shape[1]])
        d = cv2.GaussianBlur(np.abs(neu - g).max(2), (0, 0), max(1.2, min(b, h) / 90))
        m = (d > 34).astype(np.uint8)
        n, l, s, _ = cv2.connectedComponentsWithStats(m)
        gut = [i for i in range(1, n) if s[i, 4] > 0.06 * m.sum()]
        ys, xs = np.nonzero(np.isin(l, gut))
        if len(xs) < 40:
            aus[f"{ordner}/{e['name']}"] = [x, y, b, h]
            continue
        x0, x1 = np.percentile(xs, [1.5, 98.5]); y0, y1 = np.percentile(ys, [1.5, 98.5])
        aus[f"{ordner}/{e['name']}"] = [int(x + x0), int(y + y0), int(x1 - x0) + 1, int(y1 - y0) + 1]
json.dump(aus, open(f"{HIER}/mitten.json", "w", encoding="utf8"), indent=0)
print(len(aus), "Ebenen")
