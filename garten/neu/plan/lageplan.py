# Lageplan des ganzen Gartens, berechnet statt gemalt (Vorschlag von Claude, 11.12.2026).
#
# Daniel, 11.12.2026: Das Gerüst soll über Berechnungen entstehen, der Bildgenerator malt es nur aus.
# Und: Der Lageplan darf nicht zu starr und langweilig geometrisch werden.
#
# Der Code legt fest, was zusammenpassen muss: Wegverlauf und Wegbreite (überall gleich), Lage jeder
# Station, Lage und Größe jedes Beets, Grenzen zwischen den Bereichen mit Lücke für den Weg. Damit es
# lebendig bleibt, schwankt alles in Grenzen (Abstände, Schwung, Größe, Drehung, Form der Beete), und
# Bäume und Sträucher werden frei verteilt, wo Platz ist. Jede Zufallszahl hat einen festen Seed: Der
# Plan ist bei jedem Lauf gleich.
#
# Ausgabe: farbplan.png (zum Ansehen), kanten.png (Steuerbild für ControlNet), plan.json (alle Lagen),
# objekte.png (wo Dinge stehen; die Nähte zwischen den Malfenstern weichen ihnen aus).
#   python lageplan.py <bereiche.json> <ausgabeordner>
#
# Koordinaten: Bildpunkte bei 1024 Breite, y von oben. Der Garten beginnt unten (Bereich 1).
import json, math, random, sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

B = 1024          # Bildbreite
WEG = 84          # Wegbreite, überall gleich (bei 390 Punkten Breite etwa 32 Punkte)
MITTE = B // 2
FREI = 26         # Abstand Beet zum Wegrand mindestens

def glatt(punkte, schritt=2.0):
    """Catmull-Rom durch die Stützpunkte, gleichmäßig nach Bogenlänge abgetastet."""
    p = [punkte[0]] + punkte + [punkte[-1]]
    roh = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for k in range(60):
            t = k / 60; t2, t3 = t * t, t * t * t
            roh.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    roh.append(tuple(punkte[-1]))
    aus = [roh[0]]; rest = 0.0
    for a, b in zip(roh, roh[1:]):
        d = math.dist(a, b)
        while d > 0 and rest + d >= schritt:
            f = (schritt - rest) / d
            a = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
            d = math.dist(a, b); rest = 0.0
            aus.append(a)
        rest += d
    return aus

def form_punkte(f, skala=1.0, n=64):
    """Umriss einer Fläche: oval (welliger Rand), eckig (abgerundetes, leicht gedrehtes Rechteck), niere."""
    cx, cy, rx, ry = f["cx"], f["cy"], f["rx"] * skala, f["ry"] * skala
    rnd = random.Random(f.get("seed", 1))
    ph = [rnd.uniform(0, 6.3) for _ in range(4)]
    w = math.radians(f.get("dreh", 0))
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        if f.get("form") == "eckig":
            c, s = math.cos(t), math.sin(t)
            e = 2 / 5     # Superellipse n=5: Rechteck mit runden Ecken
            x = rx * math.copysign(abs(c) ** e, c); y = ry * math.copysign(abs(s) ** e, s)
            x *= 1 + 0.015 * math.sin(3 * t + ph[0]); y *= 1 + 0.015 * math.sin(4 * t + ph[1])
        else:
            rau = f.get("rau", 0.07)
            r = 1 + rau * (math.sin(2 * t + ph[0]) * 0.6 + math.sin(3 * t + ph[1]) * 0.4 + math.sin(5 * t + ph[2]) * 0.25)
            if f.get("form") == "niere":
                r -= 0.22 * max(0, math.cos(t - (0 if f.get("zum_weg", 1) > 0 else math.pi))) ** 3
            x, y = rx * r * math.cos(t), ry * r * math.sin(t)
        pts.append((cx + x * math.cos(w) - y * math.sin(w), cy + x * math.sin(w) + y * math.cos(w)))
    return pts

def abstand_zum_weg(pts, wa):
    p = np.asarray(pts, float)
    return float(np.sqrt(((p[:, None, :] - wa[None, :, :]) ** 2).sum(2)).min())

class Plan:
    def __init__(self, bereiche):
        self.bereiche = bereiche

    # ------------------------------------------------------------------ Rechnen
    def rechnen(self):
        self.stationen, self.flaechen, self.grenzen, self.dinge = [], [], [], []
        # Höhen: je Station ein Abstand, mit Unruhe
        for b in self.bereiche:
            rnd = random.Random(b["id"])
            ab, un = b.get("abstand", 270), b.get("unruhe", 0.15)
            b["_abst"] = [ab * (1 + rnd.uniform(-un, un)) for _ in b["beete"]]
            b["_h"] = b.get("unten", 180) + sum(b["_abst"]) + b.get("oben", 190)
        self.H = round(sum(b["_h"] for b in self.bereiche))
        y = self.H
        wp = [(MITTE, self.H + 60)]
        for bi, b in enumerate(self.bereiche):
            rnd = random.Random(b["id"] + "w")
            y0, y1 = y, y - b["_h"]
            b["_y"] = [round(y1), round(y0)]
            amp, un = b.get("schwung", 150), b.get("unruhe", 0.15)
            art = b.get("weg", "kurven")
            yy = y0 - b.get("unten", 180)
            if b.get("eingang"):            # z. B. Steg über den Bach: Weg kommt gerade herein
                wp.append((MITTE, y0 - b["eingang"]))
            for i, (bt, ab) in enumerate(zip(b["beete"], b["_abst"])):
                yy -= ab / 2
                seite = bt.get("seite", 1 if i % 2 == 0 else -1)
                if art == "kurven":
                    wx = MITTE - seite * amp * (1 + rnd.uniform(-un, un) * 1.5)
                else:                       # gerade: nur leichtes Schwanken
                    wx = MITTE + rnd.uniform(-1, 1) * amp
                wx += bt.get("dx", 0)
                wp.append((wx, yy))
                g = rnd.uniform(0.9, 1.12)
                bw, bh = bt.get("groesse", [300, 175])
                f = {"bereich": b["id"], "station": bt["station"], "art": bt.get("art", "beet"),
                     "form": bt.get("form", rnd.choice(["oval", "oval", "niere"])),
                     "rx": bw / 2 * g, "ry": bh / 2 * g, "dreh": bt.get("dreh", rnd.uniform(-9, 9) if bt.get("form") == "eckig" else rnd.uniform(-14, 14)),
                     "seed": rnd.randint(0, 9999), "reihen": bt.get("reihen", 0), "farbe": bt.get("farbe", "#7a5232"),
                     "text": bt["text"], "seite": seite, "zum_weg": -seite, "rau": bt.get("rau", 0.07)}
                if f["art"] == "baum":
                    f["rx"] = f["ry"] = bw / 2 * g; f["form"] = "oval"; f["rau"] = 0.1
                if bt.get("mitte"):
                    f["cx"] = MITTE + bt["mitte"][0]; f["cy"] = yy + bt["mitte"][1]
                else:
                    f["cx"] = wx + seite * (WEG / 2 + FREI + f["rx"]); f["cy"] = yy + rnd.uniform(-18, 18)
                self.flaechen.append(f)
                self.stationen.append({"bereich": b["id"], "station": bt["station"], "x": wx, "y": yy})
                yy -= ab / 2
            # Grenze oben, der Weg tritt in der Mitte durch die Lücke
            wp.append((MITTE + b.get("ausgang_dx", 0), y1 + 40))
            wp.append((MITTE + b.get("ausgang_dx", 0), y1 - 40))
            g = dict(b.get("grenze", {"art": "hecke"})); g.update({"bereich": b["id"], "y": round(y1)})
            self.grenzen.append(g)
            y = y1
        self.weg = glatt(wp)
        wa = np.array(self.weg)
        self.wa = wa
        # Beete vom Weg wegschieben, bis der Abstand reicht; am Rand stattdessen etwas kleiner
        for f in self.flaechen:
            for _ in range(120):
                pts = form_punkte(f, 1.0)
                if f["art"] == "baum":
                    pts = pts + [(f["cx"], f["cy"] + f["rx"] * 0.75)]
                d = abstand_zum_weg(pts, wa)
                if d >= WEG / 2 + FREI: break
                nx = f["cx"] + f["seite"] * 5
                if nx + f["rx"] > B - 24 or nx - f["rx"] < 24:
                    f["rx"] *= 0.97; f["ry"] *= 0.98
                else:
                    f["cx"] = nx
            f["abstand_weg"] = round(d - WEG / 2, 1)
        # Station: auf der Mittellinie in Höhe der Beetmitte
        for f, s in zip(self.flaechen, self.stationen):
            yy = f["cy"] + (f["rx"] * 0.3 if f["art"] == "baum" else 0)
            i = int(np.argmin(np.abs(wa[:, 1] - yy)))
            s["x"], s["y"] = round(wa[i][0]), round(wa[i][1])
        self.kulisse()

    def kulisse(self):
        """Bäume und Sträucher frei verteilen, wo Platz ist (fester Seed je Bereich)."""
        belegt = []   # (x, y, r)
        for f in self.flaechen:
            belegt.append((f["cx"], f["cy"], max(f["rx"], f["ry"]) * 0.95))
        for b in self.bereiche:
            for d in b.get("dinge", []):     # feste Dinge (Bienenstöcke, Brunnen ...)
                d = dict(d); d["y"] = b["_y"][1] - d.pop("u"); d["bereich"] = b["id"]
                self.dinge.append(d); belegt.append((d["x"], d["y"], d.get("r", 30)))
        for b in self.bereiche:
            k = b.get("kulisse")
            if not k: continue
            rnd = random.Random(b["id"] + "k")
            y1, y0 = b["_y"]
            for art, anzahl, rmin, rmax in k.get("arten", []):
                gesetzt, versuche = 0, 0
                while gesetzt < anzahl and versuche < 4000:
                    versuche += 1
                    r = rnd.uniform(rmin, rmax)
                    x = rnd.uniform(-r * 0.3, B + r * 0.3)
                    y = rnd.uniform(y1 + r + 40, y0 - r - (b.get("eingang", 0) + 60 if b.get("wasser") else 30))
                    # Abstand zum Weg (Baumkrone sitzt über dem Stamm, der Fuß zählt mit)
                    fuss = y + (r * 0.75 if art == "baum" else 0)
                    i = np.argmin(np.abs(self.wa[:, 1] - y))
                    if abs(self.wa[i][0] - x) < WEG / 2 + r + 22: continue
                    if np.sqrt(((self.wa - [x, fuss]) ** 2).sum(1)).min() < WEG / 2 + 22: continue
                    if any(math.dist((x, y), (bx, by)) < r + br + 14 for bx, by, br in belegt): continue
                    belegt.append((x, y, r)); gesetzt += 1
                    farben = k.get("farben", {}).get(art, ["#5f9440"])
                    self.dinge.append({"bereich": b["id"], "art": art, "x": round(x), "y": round(y), "r": round(r),
                                       "farbe": rnd.choice(farben), "seed": rnd.randint(0, 9999)})

    # ------------------------------------------------------------------ Zeichnen
    def zeichnen(self):
        H = self.H
        farbe = Image.new("RGB", (B, H), "#8dbe5a")
        etik = Image.new("I", (B, H), 0)        # Flächen-Kennung, daraus werden die Kanten
        linien = Image.new("L", (B, H), 0)      # zusätzliche Linien (Reihen, Stämme, Pfosten)
        df, de, dl = ImageDraw.Draw(farbe), ImageDraw.Draw(etik), ImageDraw.Draw(linien)
        self.kenn = 10
        def neu():
            self.kenn += 1; return self.kenn
        for b in self.bereiche:
            y1, y0 = b["_y"]
            df.rectangle([0, y1, B, y0], fill=b.get("grund", "#8dbe5a"))
            for w in b.get("wasser", []):        # Bach quer über den Bereich
                yb = y0 - w["unten"]
                pts = [(x, yb - 22 * math.sin(x / 150)) for x in range(-20, B + 21, 16)] + \
                      [(x, yb - w["hoehe"] - 22 * math.sin(x / 150 + 1.3)) for x in range(B + 20, -21, -16)]
                df.polygon(pts, fill="#6fa8d6"); de.polygon(pts, fill=neu())
        # Dinge hinter dem Weg: Schatten der Bäume
        for d in self.dinge:
            if d["art"] == "baum":
                x, y, r = d["x"], d["y"], d["r"]
                df.ellipse([x - r * 0.8, y + r * 0.45, x + r * 0.8, y + r * 0.85], fill="#6f9a45")
        # Weg
        r = WEG / 2
        kw = self.kenn_weg = neu()
        for (x, y) in self.weg:
            df.ellipse([x - r, y - r, x + r, y + r], fill="#e3cfa0")
            de.ellipse([x - r, y - r, x + r, y + r], fill=kw)
        # Steg über den Bach
        for b in self.bereiche:
            for w in b.get("wasser", []):
                y0 = b["_y"][1]
                yb = y0 - w["unten"] - w["hoehe"] / 2
                x = self.wa[np.argmin(np.abs(self.wa[:, 1] - yb))][0]
                box = [x - r - 12, yb - w["hoehe"] / 2 - 40, x + r + 12, yb + w["hoehe"] / 2 + 40]
                df.rectangle(box, fill="#a0784c"); de.rectangle(box, fill=neu())
                for k in range(int(box[1]) + 16, int(box[3]), 24):
                    dl.line([box[0] + 3, k, box[2] - 3, k], fill=200, width=2)
        # Grenzen
        for g in self.grenzen:
            y = g["y"]
            x = self.wa[np.argmin(np.abs(self.wa[:, 1] - y))][0]
            luecke = (x - r - 30, x + r + 30)
            rnd = random.Random(g["bereich"] + "g")
            for a, bb in ((-10, luecke[0]), (luecke[1], B + 10)):
                if g["art"] == "zaun":       # Flechtzaun / Lattenzaun: Pfosten und Riegel
                    df.rectangle([a, y - 7, bb, y + 7], fill=g.get("farbe", "#9b7a52")); de.rectangle([a, y - 7, bb, y + 7], fill=neu())
                    for k in range(int(a) + 12, int(bb) - 4, 34):
                        dl.line([k, y - 30, k, y + 8], fill=255, width=4)
                elif g["art"] == "mauer":
                    pts = [(a, y - 16), (bb, y - 16), (bb, y + 16), (a, y + 16)]
                    df.polygon(pts, fill=g.get("farbe", "#cbb89a")); de.polygon(pts, fill=neu())
                else:                       # Hecke: wellige Bänder
                    dk = g.get("dicke", 50)
                    pts = [(xx, y - dk / 2 - 8 * math.sin(xx / 33 + rnd.random())) for xx in range(int(a), int(bb) + 1, 6)] + \
                          [(xx, y + dk / 2 + 5 * math.sin(xx / 27)) for xx in range(int(bb), int(a) - 1, -6)]
                    df.polygon(pts, fill=g.get("farbe", "#5e8a3a")); de.polygon(pts, fill=neu())
        # Beete und Bäume der Stationen
        for f in self.flaechen:
            if f["art"] == "baum":
                self._baum(df, de, dl, f["cx"], f["cy"], f["rx"], f["farbe"], f["seed"], neu)
                continue
            pts = form_punkte(f)
            df.polygon(pts, fill="#7a5232"); de.polygon(pts, fill=neu())
            df.polygon(form_punkte(f, 0.82), fill=f["farbe"])
            n = f["reihen"]
            if n:
                w = math.radians(f["dreh"])
                for k in range(n):
                    v = -f["ry"] * 0.72 + (k + 0.5) * f["ry"] * 1.44 / n
                    p = [(-f["rx"] * 0.78, v), (f["rx"] * 0.78, v)]
                    p = [(f["cx"] + x * math.cos(w) - yy * math.sin(w), f["cy"] + x * math.sin(w) + yy * math.cos(w)) for x, yy in p]
                    dl.line(p, fill=255, width=3)
        # Kulisse
        for d in self.dinge:
            if d["art"] == "baum":
                self._baum(df, de, dl, d["x"], d["y"], d["r"], d["farbe"], d.get("seed", 1), neu)
            elif d["art"] in ("strauch", "busch"):
                pts = form_punkte({"cx": d["x"], "cy": d["y"], "rx": d["r"], "ry": d["r"] * 0.85, "seed": d.get("seed", 1), "rau": 0.12})
                df.polygon(pts, fill=d["farbe"]); de.polygon(pts, fill=neu())
            elif d["art"] == "kasten":       # Bienenstock, Schubkarre, Bank: kleiner Kasten
                x, y, rr = d["x"], d["y"], d.get("r", 24)
                df.rectangle([x - rr, y - rr * 0.8, x + rr, y + rr * 0.8], fill=d.get("farbe", "#c9a15a"))
                de.rectangle([x - rr, y - rr * 0.8, x + rr, y + rr * 0.8], fill=neu())
        self.farbe, self.etik, self.linien = farbe, etik, linien

    def _baum(self, df, de, dl, x, y, r, farbe, seed, neu):
        """Schräg von oben: Stamm unten, Krone darüber."""
        df.rectangle([x - r * 0.12, y + r * 0.2, x + r * 0.12, y + r * 0.78], fill="#6b4a2e")
        dl.line([x - r * 0.12, y + r * 0.6, x - r * 0.12, y + r * 0.78], fill=255, width=3)
        dl.line([x + r * 0.12, y + r * 0.6, x + r * 0.12, y + r * 0.78], fill=255, width=3)
        pts = form_punkte({"cx": x, "cy": y, "rx": r, "ry": r * 0.88, "seed": seed, "rau": 0.1})
        df.polygon(pts, fill=farbe); de.polygon(pts, fill=neu())

    def objekte(self):
        """Karte für die Nähte: 0 Boden, 100 Weg, 255 Ding (Beet, Baum, Strauch, Grenze, Wasser, Steg).
        fenster.py führt jede Naht nur durch Boden und Weg, nie durch ein Ding."""
        e = np.asarray(self.etik).astype(np.int32)
        m = np.where(e == 0, 0, np.where(e == self.kenn_weg, 100, 255)).astype(np.uint8)
        m = np.maximum(m, np.where(np.asarray(self.linien) > 0, 255, 0).astype(np.uint8))   # Stämme, Pfosten
        return Image.fromarray(m)

    def kanten(self):
        e = np.asarray(self.etik).astype(np.int32)
        k = np.zeros(e.shape, bool)
        k[:, 1:] |= e[:, 1:] != e[:, :-1]
        k[1:, :] |= e[1:, :] != e[:-1, :]
        img = Image.fromarray((k * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
        img = Image.fromarray(np.maximum(np.asarray(img), np.asarray(self.linien)))
        return img.filter(ImageFilter.GaussianBlur(1.2))

    def json(self):
        rund = lambda v: round(v, 1) if isinstance(v, float) else v
        beete = []
        for f in self.flaechen:
            e = {k: rund(v) for k, v in f.items()}
            e["umriss"] = [[round(x), round(y)] for x, y in form_punkte(f, 1.0, 32)]
            beete.append(e)
        return {"breite": B, "hoehe": self.H, "wegbreite": WEG,
                "weg": [[round(x, 1), round(y, 1)] for x, y in self.weg[::4]],
                "stationen": self.stationen, "beete": beete, "grenzen": self.grenzen,
                "dinge": self.dinge,
                "bereiche": [{"id": b["id"], "ort": b["ort"], "y": b["_y"]} for b in self.bereiche]}

if __name__ == "__main__":
    quelle, aus = sys.argv[1], sys.argv[2]
    os.makedirs(aus, exist_ok=True)
    bereiche = json.load(open(quelle, encoding="utf-8"))["bereiche"]
    p = Plan(bereiche); p.rechnen(); p.zeichnen()
    p.farbe.save(f"{aus}/farbplan.png"); p.kanten().save(f"{aus}/kanten.png")
    json.dump(p.json(), open(f"{aus}/plan.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    p.objekte().save(f"{aus}/objekte.png")
    print("Hoehe", p.H, "Stationen", len(p.stationen), "Kulisse", len(p.dinge))
    for f in p.flaechen:
        print(f"  {f['station']:14s} Abstand zum Weg {f['abstand_weg']:5.1f}  Groesse {2*f['rx']:.0f}x{2*f['ry']:.0f}")
