# Lageplan des ganzen Gartens, berechnet statt gemalt (Vorschlag von Claude, 11.12.2026).
#
# Idee (Daniel, 11.12.2026): Das Gerüst entsteht durch Rechnung, der Bildgenerator malt es nur aus.
# Der Code legt fest: Wegverlauf und Wegbreite (überall gleich), Lage jeder Station, Lage und Form
# jedes Beets, Grenzen zwischen den Bereichen mit Lücke für den Weg, Bäume, Wasser, Mauern.
# Daraus entstehen Steuerbilder für ControlNet (Kanten), ein Farbplan und plan.json mit allen Lagen.
#
#   python lageplan.py <bereiche.json> <ausgabeordner> [--von N --bis M]
#
# Koordinaten: Bildpunkte bei 1024 Breite, y von oben (wie im Bild). Der Garten beginnt unten.
import json, math, random, sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

B = 1024          # Bildbreite
WEG = 84          # Wegbreite, überall gleich
MITTE = B // 2

def glatt(punkte, schritt=2.0):
    """Catmull-Rom durch die Stützpunkte, gleichmäßig nach Bogenlänge abgetastet."""
    p = [punkte[0]] + punkte + [punkte[-1]]
    roh = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for k in range(40):
            t = k / 40
            t2, t3 = t * t, t * t * t
            x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            roh.append((x, y))
    roh.append(punkte[-1])
    # gleichmäßig abtasten
    aus = [roh[0]]; rest = 0.0
    for a, b in zip(roh, roh[1:]):
        d = math.dist(a, b)
        while rest + d >= schritt:
            f = (schritt - rest) / d
            a = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
            d = math.dist(a, b); rest = 0.0
            aus.append(a)
        rest += d
    return aus

def klecks(cx, cy, rx, ry, rnd, n=48, rau=0.07, form="oval"):
    """Organische Fläche: Ellipse mit leicht welligem Rand."""
    if form == "rechteck":
        return [(cx - rx, cy - ry), (cx + rx, cy - ry), (cx + rx, cy + ry), (cx - rx, cy + ry)]
    ph = [rnd.uniform(0, 6.3) for _ in range(4)]
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        r = 1 + rau * (math.sin(2 * t + ph[0]) * 0.6 + math.sin(3 * t + ph[1]) * 0.4 + math.sin(5 * t + ph[2]) * 0.25)
        pts.append((cx + rx * r * math.cos(t), cy + ry * r * math.sin(t)))
    return pts

class Plan:
    def __init__(self, bereiche):
        self.bereiche = bereiche
        self.rnd = random.Random(7)

    def rechnen(self):
        """Höhen der Bereiche, Wegpunkte, Stationen, Beete, Grenzen."""
        hoehen = []
        for b in self.bereiche:
            n = len(b["beete"])
            hoehen.append(b.get("unten", 170) + n * b.get("abstand", 250) + b.get("oben", 190))
        self.H = sum(hoehen)
        y = self.H
        self.wegpunkte = [(MITTE, self.H + 40)]
        self.stationen, self.flaechen, self.grenzen = [], [], []
        for b, h in zip(self.bereiche, hoehen):
            y0 = y                      # Unterkante des Bereichs
            y1 = y - h                  # Oberkante (Grenze zum nächsten)
            b["_y"] = [y1, y0]
            ab = b.get("abstand", 250)
            amp = b.get("schwung", 150)
            art = b.get("weg", "kurven")
            yy = y0 - b.get("unten", 170) - ab / 2
            for i, bt in enumerate(b["beete"]):
                seite = bt.get("seite", 1 if i % 2 == 0 else -1)
                if art == "kurven":
                    wx = MITTE - seite * amp
                elif art == "gerade":
                    wx = MITTE
                else:
                    wx = MITTE - seite * amp * 0.5
                wx += bt.get("dx", 0)
                self.wegpunkte.append((wx, yy))
                bw, bh = bt.get("groesse", [330, 190])
                if bt.get("mitte"):
                    bx = MITTE + bt["mitte"][0]; by = yy + bt["mitte"][1]
                else:
                    bx = wx + seite * (WEG / 2 + 34 + bw / 2)
                    bx = min(max(bx, 40 + bw / 2), B - 40 - bw / 2)
                    by = yy
                self.stationen.append({"bereich": b["id"], "station": bt["station"], "x": round(wx), "y": round(yy)})
                self.flaechen.append({"bereich": b["id"], "station": bt["station"], "art": bt["art"],
                                      "form": bt.get("form", "oval"), "cx": bx, "cy": by, "rx": bw / 2, "ry": bh / 2,
                                      "text": bt["text"], "farbe": bt.get("farbe", "#7a5232"), "reihen": bt.get("reihen", 0)})
                yy -= ab
            # Grenze oben: Weg trifft sie in der Mitte
            self.wegpunkte.append((MITTE, y1 + 25))
            self.wegpunkte.append((MITTE, y1 - 25))
            self.grenzen.append({"bereich": b["id"], "y": y1, "art": b.get("grenze", "hecke"), "farbe": b.get("grenzfarbe", "#5e8a3a")})
            y = y1
        self.weg = glatt(self.wegpunkte)
        wa = np.array(self.weg)
        # Beete vom Weg wegschieben, bis überall mindestens FREI Abstand zum Wegrand ist
        FREI = 26
        for f, s in zip(self.flaechen, self.stationen):
            seite = 1 if f["cx"] > s["x"] else -1
            for _ in range(80):
                pts = np.array(klecks(f["cx"], f["cy"], f["rx"] * 1.04, f["ry"] * 1.04, random.Random(1), form=f["form"]) +
                               ([(f["cx"], f["cy"] + f["rx"] * 0.6)] if f["art"] == "baum" else []))
                d = np.sqrt(((pts[:, None, :] - wa[None, :, :]) ** 2).sum(2)).min()
                if d >= WEG / 2 + FREI: break
                nx = f["cx"] + seite * 6
                if nx + f["rx"] > B - 30 or nx - f["rx"] < 30:
                    f["rx"] *= 0.97; f["ry"] *= 0.985     # am Rand: Beet etwas kleiner
                else:
                    f["cx"] = nx
            f["abstand"] = round(float(d - WEG / 2), 1)
        # Station: auf der Mittellinie in Höhe der Beetmitte (der Weg steigt stetig, die Stelle ist eindeutig)
        for f, s in zip(self.flaechen, self.stationen):
            yy = f["cy"] + (f["rx"] * 0.25 if f["art"] == "baum" else 0)
            i = int(np.argmin(np.abs(wa[:, 1] - yy)))
            s["x"], s["y"] = round(wa[i][0]), round(wa[i][1])

    def zeichnen(self, von=0, bis=None):
        """Farbplan, Etiketten und Kantenbild für den ganzen Garten."""
        H = self.H
        farbe = Image.new("RGB", (B, H), "#8dbe5a")
        etik = Image.new("L", (B, H), 0)        # Flächen-Kennung für Kanten
        linien = Image.new("L", (B, H), 0)      # zusätzliche Linien (Reihen, Stämme)
        df, de, dl = ImageDraw.Draw(farbe), ImageDraw.Draw(etik), ImageDraw.Draw(linien)
        kenn = 10
        # Grund je Bereich
        for b in self.bereiche:
            y1, y0 = b["_y"]
            df.rectangle([0, y1, B, y0], fill=b.get("grund", "#8dbe5a"))
        # Wasser, Bach unten
        for b in self.bereiche:
            for w in b.get("wasser", []):
                y1, y0 = b["_y"]
                pts = [(x, y0 - w["unten"] - 30 * math.sin(x / 140)) for x in range(0, B + 1, 16)] + \
                      [(x, y0 - w["unten"] - w["hoehe"] - 30 * math.sin(x / 140 + 1)) for x in range(B, -1, -16)]
                df.polygon(pts, fill="#6fa8d6"); de.polygon(pts, fill=kenn); kenn += 1
        # Weg
        r = WEG / 2
        for (x, y) in self.weg:
            df.ellipse([x - r, y - r, x + r, y + r], fill="#e3cfa0")
            de.ellipse([x - r, y - r, x + r, y + r], fill=5)
        # Steg über das Wasser
        for b in self.bereiche:
            for w in b.get("wasser", []):
                y1, y0 = b["_y"]
                yb = y0 - w["unten"] - w["hoehe"] / 2
                x = min(self.weg, key=lambda p: abs(p[1] - yb))[0]
                box = [x - r - 14, yb - w["hoehe"] / 2 - 46, x + r + 14, yb + w["hoehe"] / 2 + 46]
                df.rectangle(box, fill="#a0784c"); de.rectangle(box, fill=kenn); kenn += 1
                for k in range(int(box[1]) + 14, int(box[3]), 22):
                    dl.line([box[0], k, box[2], k], fill=255, width=2)
        # Grenzen
        for g in self.grenzen:
            y = g["y"]
            x = min(self.weg, key=lambda p: abs(p[1] - y))[0]
            luecke = (x - r - 26, x + r + 26)
            dicke = 46 if g["art"] in ("hecke",) else 22
            for a, bb in ((0, luecke[0]), (luecke[1], B)):
                if bb - a < 5: continue
                if g["art"] == "zaun":
                    df.rectangle([a, y - 8, bb, y + 8], fill=g["farbe"]); de.rectangle([a, y - 8, bb, y + 8], fill=kenn)
                    for k in range(int(a) + 10, int(bb), 30):
                        dl.line([k, y - 26, k, y + 8], fill=255, width=3)
                else:
                    pts = [(xx, y - dicke / 2 - 6 * math.sin(xx / 37)) for xx in range(int(a), int(bb) + 1, 8)] + \
                          [(xx, y + dicke / 2 + 4 * math.sin(xx / 29)) for xx in range(int(bb), int(a) - 1, -8)]
                    df.polygon(pts, fill=g["farbe"]); de.polygon(pts, fill=kenn)
                kenn += 1
        # Flächen (Beete, Bäume)
        for f in self.flaechen:
            rnd = random.Random(hash(f["station"]) & 0xffff)
            if f["art"] == "baum":
                cx, cy, rx = f["cx"], f["cy"], f["rx"]
                # Schatten, Stamm, Krone (Krone über dem Stammfuß, schräg von oben)
                df.ellipse([cx - rx * 0.8, cy + rx * 0.35, cx + rx * 0.8, cy + rx * 0.75], fill="#6f9a45")
                df.rectangle([cx - 10, cy - 10, cx + 10, cy + rx * 0.55], fill="#6b4a2e")
                de.rectangle([cx - 10, cy - 10, cx + 10, cy + rx * 0.55], fill=kenn); kenn += 1
                kr = klecks(cx, cy - rx * 0.35, rx, rx * 0.85, rnd, rau=0.09)
                df.polygon(kr, fill=f["farbe"]); de.polygon(kr, fill=kenn); kenn += 1
                continue
            pts = klecks(f["cx"], f["cy"], f["rx"], f["ry"], rnd, form=f["form"])
            df.polygon(pts, fill="#7a5232"); de.polygon(pts, fill=kenn); kenn += 1
            inner = klecks(f["cx"], f["cy"], f["rx"] * 0.86, f["ry"] * 0.8, random.Random(1), form=f["form"])
            df.polygon(inner, fill=f["farbe"])
            n = f["reihen"]
            if n:
                for k in range(n):
                    yy = f["cy"] - f["ry"] * 0.7 + (k + 0.5) * f["ry"] * 1.4 / n
                    dl.line([f["cx"] - f["rx"] * 0.8, yy, f["cx"] + f["rx"] * 0.8, yy], fill=255, width=3)
        # Kulisse: Bäume am Rand
        for b in self.bereiche:
            for t in b.get("kulisse", []):
                rnd = random.Random(t[0] * 7 + t[1])
                y1, y0 = b["_y"]
                cx, cy, rx = t[0], y0 - t[1], t[2]
                df.rectangle([cx - 8, cy - 6, cx + 8, cy + rx * 0.5], fill="#6b4a2e")
                kr = klecks(cx, cy - rx * 0.35, rx, rx * 0.85, rnd, rau=0.09)
                df.polygon(kr, fill=t[3] if len(t) > 3 else "#5f9440"); de.polygon(kr, fill=kenn); kenn += 1
        self.farbe, self.etik, self.linien = farbe, etik, linien

    def kanten(self):
        e = np.asarray(self.etik).astype(np.int16)
        k = np.zeros(e.shape, bool)
        k[:, 1:] |= e[:, 1:] != e[:, :-1]
        k[1:, :] |= e[1:, :] != e[:-1, :]
        img = Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
        img = Image.fromarray(np.maximum(np.asarray(img), np.asarray(self.linien)))
        return img.filter(ImageFilter.GaussianBlur(1.2))

    def json(self):
        return {"breite": B, "hoehe": self.H, "wegbreite": WEG,
                "weg": [[round(x, 1), round(y, 1)] for x, y in self.weg[::4]],
                "stationen": self.stationen,
                "beete": [{k: (round(v, 1) if isinstance(v, float) else v) for k, v in f.items()} for f in self.flaechen],
                "grenzen": self.grenzen,
                "bereiche": [{"id": b["id"], "ort": b["ort"], "y": b["_y"]} for b in self.bereiche]}

if __name__ == "__main__":
    quelle, aus = sys.argv[1], sys.argv[2]
    os.makedirs(aus, exist_ok=True)
    bereiche = json.load(open(quelle, encoding="utf-8"))["bereiche"]
    p = Plan(bereiche); p.rechnen(); p.zeichnen()
    p.farbe.save(f"{aus}/farbplan.png"); p.kanten().save(f"{aus}/kanten.png")
    json.dump(p.json(), open(f"{aus}/plan.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Höhe", p.H, "Stationen", len(p.stationen))
