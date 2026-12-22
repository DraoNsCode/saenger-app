# Der ganze Garten grob (22.12.2026, Vorschlag von Claude): python garten/bau/gesamt.py ziel.png
# Nur zum Planen, bevor gemalt wird: Weg, Beetgrößen, Farben und Aufbau aller Bereiche in einem langen Bild, die fertigen Bereiche sind echt.
# Maße in Bildpunkten bei 1024 x 1856 je Bereich, y von oben. Der Weg tritt unten bei 'weg'[-1] ein und oben bei 'weg'[0] aus.
import cv2, json, os, sys
import numpy as np
from grundlage import lab
H, B, UEBER = 1856, 1024, 130
bgr = lambda h: tuple(int(h[k:k + 2], 16) for k in (5, 3, 1))
# beete: (Mitte x, Mitte y, halbe Breite, halbe Tiefe, Höhe der Pflanzen, Farbe); dinge: (Mitte x, Fuß, Breite, Höhe, Farbe)
PLAN = {
 1: dict(boden="#b5cc74", weg=[(520, 0), (560, 420), (400, 900), (610, 1380), (510, 1856)], grenze="#8a6a45", beete=[(790, 620, 200, 90, 330, "#f6d8e0"), (190, 760, 190, 90, 320, "#f4b3c2"), (830, 1190, 190, 90, 320, "#fbf6ea"), (210, 1480, 200, 95, 330, "#ef9aa9")], dinge=[(790, 1640, 230, 150, "#a5743f")]),
 2: dict(boden="#cd7f62", weg=[(500, 0), (430, 480), (600, 980), (440, 1430), (520, 1856)], grenze="#e3d3b4", beete=[(210, 560, 180, 90, 210, "#d8352f"), (830, 800, 185, 95, 300, "#f5cf3a"), (200, 1190, 180, 90, 260, "#e58aa6"), (810, 1500, 195, 95, 200, "#5d8fd0")], dinge=[(780, 420, 240, 150, "#f2ede0")]),
 3: dict(boden="#6f4f36", weg=[(470, 0), (470, 470), (560, 620), (560, 1130), (450, 1290), (500, 1856)], grenze="#7b5c3a", beete=[(200, 600, 195, 130, 80, "#7a4b8f"), (800, 760, 200, 150, 240, "#d6402c"), (210, 1120, 205, 140, 90, "#e8c33b"), (770, 1450, 210, 140, 90, "#e8842a")], dinge=[(800, 440, 260, 260, "#9b7148")]),
 4: dict(boden="#bccabd", weg=[(520, 0), (520, 420), (150, 900), (520, 1420), (480, 1856)], ring=(512, 900, 370, 480), grenze="#93a58a", beete=[(330, 740, 170, 120, 60, "#fbf8e6"), (690, 740, 170, 120, 90, "#8a7fc0"), (690, 1060, 170, 120, 40, "#c58ac0"), (330, 1060, 170, 120, 70, "#f0962c"), (512, 900, 60, 40, 330, "#e9efd2")], dinge=[(810, 1640, 260, 230, "#cfe3e6")]),
 5: dict(boden="#e9cf72", weg=[(560, 0), (360, 420), (620, 820), (380, 1240), (512, 1856)], grenze="#96713f", beete=[(740, 470, 270, 130, 170, "#e2b23c"), (240, 930, 235, 130, 110, "#d9372b"), (740, 1330, 270, 130, 90, "#3f64c4")], dinge=[(210, 560, 260, 200, "#8b6236")]),
 6: dict(boden="#c3b3d9", weg=[(490, 0), (600, 440), (420, 860), (590, 1300), (500, 1856)], grenze="#8d7aa8", beete=[(240, 560, 215, 120, 110, "#fbfaf2"), (760, 920, 230, 135, 130, "#efc93c"), (240, 1340, 235, 140, 130, "#7656b8")], dinge=[(810, 480, 240, 120, "#fbfaf5")]),
 7: dict(boden="#a8552e", weg=[(470, 0), (440, 420), (330, 760), (640, 1240), (640, 1420), (500, 1856)], grenze="#b08a5c", stufen=[(430, 90), (860, 110), (1330, 120)], beete=[(190, 410, 200, 60, 290, "#f8cf2a"), (700, 840, 280, 70, 170, "#b3202c"), (250, 1310, 260, 60, 90, "#f07a2a")], dinge=[(820, 470, 210, 330, "#8a7a4a")]),
 11: dict(boden="#b7bcbb", weg=[(540, 0), (640, 430), (420, 860), (600, 1330), (512, 1856)], grenze="#8c9293", bach=[(840, 0), (820, 420), (930, 900), (860, 1400), (1000, 1856)], beete=[(230, 560, 200, 100, 120, "#e9629a"), (740, 830, 170, 90, 120, "#f3d43c"), (200, 1080, 190, 100, 110, "#e65f86"), (260, 1540, 210, 100, 100, "#2f55b8")], dinge=[(820, 620, 240, 260, "#8c6a48")]),
 12: dict(boden="#8b8aa8", weg=[(512, 0), (512, 470), (250, 860), (512, 1300), (512, 1856)], ring=(512, 880, 260, 330), grenze="#d8ccb4", saeulen=1, beete=[(512, 880, 165, 110, 170, "#fbfbf4"), (110, 1000, 110, 330, 140, "#5a4bb8"), (914, 1000, 110, 330, 140, "#e47aa0")], dinge=[(790, 1640, 210, 270, "#7c5b3d")]),
 13: dict(boden="#a9573a", weg=[(470, 0), (560, 460), (420, 900), (600, 1340), (512, 1856)], grenze="#9a7b56", beete=[(780, 500, 240, 45, 200, "#8e2f55"), (210, 760, 210, 45, 200, "#e7a52c"), (800, 1120, 225, 45, 200, "#6b2b63"), (240, 1430, 240, 45, 200, "#dd7a26")], dinge=[(790, 1650, 250, 160, "#a5743f")]),
 14: dict(boden="#4f6089", weg=[(520, 0), (400, 420), (610, 860), (420, 1310), (470, 1856)], grenze="#2f4260", beete=[(760, 640, 210, 110, 150, "#f4e27a"), (240, 960, 215, 115, 200, "#eef1f8"), (760, 1390, 220, 120, 130, "#4f8a86")], dinge=[(190, 560, 270, 290, "#c99a5c")]),
 15: dict(boden="#6f8a56", weg=[(500, 700), (560, 900), (420, 1250), (512, 1856)], grenze=None, kapelle=1, beete=[], dinge=[])}

def flaeche(i, mitte, a, b, f): cv2.ellipse(i, mitte, (a, b), 0, 0, 360, f, -1, cv2.LINE_AA)

def bereich(n):
    p = PLAN[n]; i = np.full((H, B, 3), bgr(p["boden"]), np.uint8); sand = (100, 156, 206)
    if p.get("kapelle"): cv2.rectangle(i, (0, 0), (B, 520), (176, 208, 250), -1); flaeche(i, (512, 1100), 1100, 560, bgr(p["boden"]))
    kurve = lambda q: [np.int32(np.stack([np.interp(np.linspace(0, 1, 200), np.linspace(0, 1, len(q)), [z[k] for z in q]) if len(q) < 3 else __import__("scipy.interpolate").interpolate.PchipInterpolator([z[1] for z in q], [z[0] for z in q])(np.linspace(q[0][1], q[-1][1], 200)) if k == 0 else np.linspace(q[0][1], q[-1][1], 200) for k in (0, 1)], 1))]
    if "bach" in p: cv2.polylines(i, kurve(p["bach"]), False, (190, 160, 90), 150, cv2.LINE_AA)
    if "ring" in p:
        x, y, a, b = p["ring"]; cv2.ellipse(i, (x, y), (a, b), 0, 0, 360, sand, 150, cv2.LINE_AA); w = p["weg"]; cv2.line(i, w[0], w[1], sand, 172, cv2.LINE_AA); cv2.line(i, w[-1], (x, y + b), sand, 172, cv2.LINE_AA)
    else: cv2.polylines(i, kurve(p["weg"]), False, sand, 172, cv2.LINE_AA)
    for y, h in p.get("stufen", []):
        x = int(np.interp(y, [z[1] for z in p["weg"]], [z[0] for z in p["weg"]]))
        for a, b in ((0, x - 100), (x + 100, B)): cv2.rectangle(i, (a, y), (b, y + h), (92, 128, 164), -1); cv2.rectangle(i, (a, y), (b, y + 22), (140, 180, 206), -1)
        for k in range(5): cv2.line(i, (x - 98, y + int(h * k / 4)), (x + 98, y + int(h * k / 4)), (110, 150, 184), 9)
    if p["grenze"]:
        x = p["weg"][0][0]
        for a, b in ((0, x - 92), (x + 92, B)):
            cv2.rectangle(i, (a, 110), (b, 270), bgr(p["grenze"]), -1); cv2.rectangle(i, (a, 110), (b, 140), tuple(min(255, c + 28) for c in bgr(p["grenze"])), -1)
            if p.get("saeulen"):
                for s in range(a + 40, b - 60, 120): cv2.rectangle(i, (s, 165), (s + 74, 270), (88, 80, 86), -1); cv2.ellipse(i, (s + 37, 165), (37, 26), 0, 180, 360, (88, 80, 86), -1)
    for q in sorted(p["beete"] + [(d[0], d[1], 0, 0, d[3], d[4], d[2]) for d in p["dinge"]], key=lambda q: q[1]):
        if len(q) == 7: cv2.rectangle(i, (q[0] - q[6] // 2, q[1] - q[4]), (q[0] + q[6] // 2, q[1]), bgr(q[5]), -1); continue
        x, y, a, b, h, f = q; flaeche(i, (x + 14, y + 16), a + 10, b + 8, tuple(int(c * .6) for c in bgr(p["boden"]))); cv2.rectangle(i, (x - a, y - h), (x + a, y), (60, 104, 72), -1); flaeche(i, (x, y), a, b, (60, 104, 72)); flaeche(i, (x, y - h), a, b, (60, 104, 72))
        r = np.random.default_rng(x)
        for _ in range(26): flaeche(i, (int(x + r.uniform(-.85, .85) * a), int(y - h + r.uniform(-.7, 1) * b + r.uniform(0, h) * .8)), 24, 21, bgr(f))
    if p.get("kapelle"): cv2.rectangle(i, (330, 420), (640, 700), (232, 240, 246), -1); cv2.fillPoly(i, [np.int32([(300, 430), (485, 270), (670, 430)])], (56, 74, 190)); cv2.rectangle(i, (455, 560), (545, 700), (70, 190, 250), -1)
    return i

def fertig(name):
    z = f"garten/bau/teile/{name}/"; i = cv2.imread(z + "grund.webp").astype(np.float32)
    for e in json.load(open(z + "plan.json", encoding="utf-8"))["ebenen"]:
        t = cv2.imread(z + e["name"] + ".webp", -1).astype(np.float32); a = t[..., 3:] / 255; k = np.s_[e["y"]:e["y"] + e["h"], e["x"]:e["x"] + e["b"]]; i[k] = i[k] * (1 - a) + t[..., :3] * a
    return np.clip(i, 0, 255).astype(np.uint8)

ORDNER = {1: "obst", 2: "hof", 3: "gemuese", 4: "kraeuter", 5: "korn", 6: "lavendel", 7: "terrassen", 8: "rosen", 9: "hecken", 10: "teich", 11: "stein", 12: "kreuzgang", 13: "wein", 14: "abend", 15: "kapelle"}
if __name__ == "__main__":
    bild = {}
    for n in range(1, 16): o = ORDNER.get(n); bild[n] = fertig(o) if o and os.path.exists(f"garten/bau/teile/{o}/plan.json") else bereich(n)
    liste = json.load(open("garten/bau/liste.json", encoding="utf-8"))["bereiche"]; f = [lab(np.full((4, 4, 3), bgr(PLAN[n]["boden"] if n in PLAN else liste[n - 1]["boden"]), np.uint8))[0, 0] for n in range(1, 16)]
    for n in range(1, 15): d = float(np.linalg.norm(f[n] - f[n - 1])); print(f"{n:2} zu {n + 1:2}: Farbabstand {d:3.0f}", "  ZU NAH" if d < 22 else "")
    for n, p in PLAN.items(): print(n, "Beetbreite in %:", [round(200 * q[2] / B) for q in p["beete"]], "Weg unten/oben:", p["weg"][-1][0], p["weg"][0][0])
    s = 4; h = (H - UEBER) // s; ganz = np.zeros((h * 15 + UEBER // s, B // s, 3), np.uint8)
    for n in range(15, 0, -1): k = cv2.resize(bild[n], (B // s, H // s), interpolation=cv2.INTER_AREA); y = h * (15 - n); ganz[y + UEBER // s * (n < 15):y + H // s] = k[UEBER // s * (n < 15):][:ganz.shape[0] - y - UEBER // s * (n < 15)]
    cv2.imwrite(sys.argv[1], ganz); t = [ganz[max(0, ganz.shape[0] - (k + 1) * h * 5 - UEBER // s):][:h * 5 + 20] for k in range(3)]; t = [np.vstack([x, np.zeros((h * 5 + 20 - x.shape[0], B // s, 3), np.uint8)]) for x in t]
    cv2.imwrite(sys.argv[1].replace(".png", "-bogen.png"), np.hstack([np.hstack([x, np.full((x.shape[0], 14, 3), 255, np.uint8)]) for x in t]))
