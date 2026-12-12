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
#
# Bausteine je Bereich (bereiche.json): weg kurven | gerade | treppe | steine; wasser (Bach), teich,
# arkaden, hecken (Labyrinth), schatten, reihen (Reben), himmel und gebaeude (Kapelle), ende (Weg endet).
# Beetformen: oval, eckig, niere, spirale, hof, gruppe, doppel, band (Terrasse quer), bogen (über dem
# Weg), laube (über dem Weg); art baum. Grenzen: hecke, zaun, lattenzaun, mauer, schilf, arkade, baeume, keine.
import json, math, random, sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

B = 1024          # Bildbreite
WEG = 84          # Wegbreite, überall gleich (bei 390 Punkten Breite etwa 32 Punkte)
MITTE = B // 2
FREI = 26         # Abstand Beet zum Wegrand mindestens
STEIN = 40        # Halbmesser eines Trittsteins (Steine fast so breit wie der Weg, frische Prüfung 11.12.2026)
WEGFARBE = "#e3cfa0"   # derselbe Sandweg im ganzen Garten (garten2, 12.12.2026)

def grenze_y(g, x, xg=None):
    """Höhe einer Grenze an der Stelle x: leicht geschwungen und etwas schräg (Daniel, 11.12.2026: nicht starr
    geometrisch; frische Prüfung: gerade Nähte wirken wie gestapelte Einzelbilder). Am Tor (xg) genau g["y"].
    Gebäude (Arkade) bleiben gerade."""
    if g["art"] in ("arkade", "keine", "baeume"):
        return g["y"]
    rnd = random.Random(g["bereich"] + "gy")
    ph, per, tilt = rnd.uniform(0, 6.3), rnd.uniform(420, 620), rnd.uniform(-1, 1) * 34
    f = lambda xx: 28 * math.sin(2 * math.pi * xx / per + ph) + tilt * (xx - MITTE) / MITTE
    return g["y"] + f(x) - (f(xg) if xg is not None else 0)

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
        if f.get("form") in ("eckig", "doppel"):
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

def kreis(cx, cy, r, n=24, seed=1, rau=0.08):
    return form_punkte({"cx": cx, "cy": cy, "rx": r, "ry": r * 0.9, "seed": seed, "rau": rau}, 1.0, n)

def abstand_zum_weg(pts, wa):
    p = np.asarray(pts, float)
    return float(np.sqrt(((p[:, None, :] - wa[None, :, :]) ** 2).sum(2)).min())

def weg_x(wa, y):
    return float(wa[int(np.argmin(np.abs(wa[:, 1] - y)))][0])

def teile(f, wa):
    """Alle Flächen eines Beets als Polygone (für Zeichnen, Zonen und plan.json)."""
    form = f.get("form")
    if f["art"] == "baum":
        return [kreis(f["cx"], f["cy"], f["rx"], 48, f["seed"], 0.1)]
    if form == "band":                       # Terrasse quer über das Bild, Lücke für Weg oder Treppe
        x = weg_x(wa, f["cy"]); l, r = x - WEG / 2 - 14, x + WEG / 2 + 14
        rnd = random.Random(f["seed"])
        a, b = rnd.uniform(0, 6), rnd.uniform(0, 6)
        oben = lambda xx: f["cy"] - f["ry"] + 9 * math.sin(xx / 170 + a)
        unten = lambda xx: f["cy"] + f["ry"] + 9 * math.sin(xx / 190 + b)
        links = [(xx, oben(xx)) for xx in np.linspace(-10, l, 24)] + [(xx, unten(xx)) for xx in np.linspace(l, -10, 24)]
        rechts = [(xx, oben(xx)) for xx in np.linspace(r, B + 10, 24)] + [(xx, unten(xx)) for xx in np.linspace(B + 10, r, 24)]
        return [links, rechts]
    if form == "gruppe":                     # mehrere Büsche oder Seerosenblätter
        rnd = random.Random(f["seed"]); out = []
        n = f.get("anzahl", 4); r0 = min(f["rx"], f["ry"]) * 0.42
        for k in range(n):
            for _ in range(200):
                t = rnd.uniform(0, 2 * math.pi); q = rnd.uniform(0, 1) ** 0.5
                x = f["cx"] + (f["rx"] - r0) * q * math.cos(t); y = f["cy"] + (f["ry"] - r0 * 0.9) * q * math.sin(t)
                rr = r0 * rnd.uniform(0.8, 1.1)
                if all(math.dist((x, y), (cx, cy)) > rr + cr + 6 for cx, cy, cr in out): break
            out.append((x, y, rr))
        return [kreis(x, y, rr, 24, f["seed"] + k) for k, (x, y, rr) in enumerate(out)]
    if form == "doppel":                     # zwei Beete nebeneinander, eine Station
        w = (f["rx"] - 10) / 2; out = []
        for s in (-1, 1):
            out.append(form_punkte(dict(f, form="eckig", cx=f["cx"] + s * (w + 10), rx=w), 1.0, 48))
        return out
    if form == "bogen":                      # Rosenbogen über dem Weg: zwei Pfosten und das Dach quer
        x, y = weg_x(wa, f["cy"]), f["cy"]; h = f["ry"]
        return [[(x - WEG / 2 - 30, y - h), (x + WEG / 2 + 30, y - h), (x + WEG / 2 + 30, y + h), (x - WEG / 2 - 30, y + h)]]
    if form == "laube":                      # Laube über dem Weg
        x, y = weg_x(wa, f["cy"]), f["cy"]
        return [[(x - f["rx"], y - f["ry"]), (x + f["rx"], y - f["ry"]), (x + f["rx"], y + f["ry"]), (x - f["rx"], y + f["ry"])]]
    return [form_punkte(f)]

def huelle(pts):
    """Konvexe Hülle (monotone Kette) einer Punktmenge, für Gruppen in der Nahtkarte."""
    pts = sorted(set((round(x, 1), round(y, 1)) for x, y in pts))
    if len(pts) < 3: return pts
    def kreuz(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    unten, oben = [], []
    for p in pts:
        while len(unten) >= 2 and kreuz(unten[-2], unten[-1], p) <= 0: unten.pop()
        unten.append(p)
    for p in reversed(pts):
        while len(oben) >= 2 and kreuz(oben[-2], oben[-1], p) <= 0: oben.pop()
        oben.append(p)
    return unten[:-1] + oben[:-1]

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
            b["_abst"] = [ab * (1 + rnd.uniform(-un, un)) * (0 if bt.get("paar") else 1) for bt in b["beete"]]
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
            letzt = yy
            for i, (bt, ab) in enumerate(zip(b["beete"], b["_abst"])):
                if bt.get("paar"):
                    yy = letzt
                else:
                    yy -= ab / 2
                seite = bt.get("seite", 1 if i % 2 == 0 else -1)
                if art == "kurven":
                    wx = MITTE - seite * amp * (1 + rnd.uniform(-un, un) * 1.5)
                else:                       # gerade, treppe, steine: nur leichtes Schwanken
                    wx = MITTE + rnd.uniform(-1, 1) * amp
                wx += bt.get("dx", 0)
                if not bt.get("paar"):
                    wp.append((wx, yy))
                for zp in bt.get("umweg", []):      # Weg macht einen Bogen (z. B. um den Brunnen)
                    wp.append((MITTE + zp[0], yy + zp[1]))
                if bt.get("brunnen"):
                    br = bt["brunnen"]
                    self.dinge.append({"bereich": b["id"], "art": "brunnen", "x": MITTE + br["dx"], "y": round(yy + br["dy"]), "r": br["r"]})
                g = rnd.uniform(0.9, 1.12)
                bw, bh = bt.get("groesse", [300, 175])
                f = {"bereich": b["id"], "station": bt["station"], "art": bt.get("art", "beet"),
                     "form": bt.get("form", rnd.choice(["oval", "oval", "niere"])),
                     "rx": bw / 2 * g, "ry": bh / 2 * g, "dreh": bt.get("dreh", rnd.uniform(-9, 9) if bt.get("form") == "eckig" else rnd.uniform(-14, 14)),
                     "seed": rnd.randint(0, 9999), "reihen": bt.get("reihen", 0), "farbe": bt.get("farbe", "#7a5232"),
                     "text": bt["text"], "seite": seite, "zum_weg": -seite, "rau": bt.get("rau", 0.07)}
                for k in ("rand", "anzahl", "mitteding", "gleich"):
                    if k in bt: f[k] = bt[k]
                if f["art"] == "baum":
                    f["rx"] = f["ry"] = bw / 2 * g; f["form"] = "oval"; f["rau"] = 0.1
                if bt.get("gleich"):                 # gleich große Felder (Kreuzgang): ohne Schwankung
                    f["rx"], f["ry"], f["dreh"] = bw / 2, bh / 2, 0
                if bt.get("mitte"):
                    f["cx"] = MITTE + bt["mitte"][0]; f["cy"] = yy + bt["mitte"][1]
                else:
                    f["cx"] = wx + seite * (WEG / 2 + FREI + f["rx"]); f["cy"] = yy + rnd.uniform(-18, 18)
                if f["form"] in ("band", "bogen", "laube"):
                    f["cx"], f["cy"] = MITTE, yy
                # Nur das Beet verschieben, nicht den Weg: Wegpunkte, Trittsteine und Stufen weiter oben
                # hängen an der Weglänge und blieben sonst nicht, wo sie gemalt sind (Kreuzgang, 11.12.2026).
                f["cy"] += bt.get("beet_dy", 0)
                f["_rand"] = b.get("arkaden", 0) + 24
                self.flaechen.append(f)
                self.stationen.append({"bereich": b["id"], "station": bt["station"], "x": wx, "y": yy,
                                       "dy": bt.get("station_dy", 0)})
                if not bt.get("paar"):
                    letzt = yy
                    yy -= ab / 2
            for dx, u in b.get("wegpunkte", []):
                wp.append((MITTE + dx, y0 - u))
            if b.get("ende"):                # Der Weg endet hier (Kapelle)
                wp.append((MITTE + b.get("ende_dx", 0), y0 - b["ende"]))
                g = dict(b.get("grenze", {"art": "keine"})); g.update({"bereich": b["id"], "y": round(y1)})
                self.grenzen.append(g)
                y = y1
                break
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
            if f["form"] in ("band", "bogen", "laube") or f.get("gleich"):
                f["abstand_weg"] = 0 if f["form"] in ("bogen", "laube") else round(abstand_zum_weg(sum(teile(f, wa), []), wa) - WEG / 2, 1)
                continue
            rand = f["_rand"]
            for _ in range(120):
                pts = form_punkte(f, 1.0)
                if f["art"] == "baum":
                    pts = pts + [(f["cx"], f["cy"] + f["rx"] * 0.75)]
                d = abstand_zum_weg(pts, wa)
                if d >= WEG / 2 + FREI: break
                nx = f["cx"] + f["seite"] * 5
                if nx + f["rx"] > B - rand or nx - f["rx"] < rand:
                    f["rx"] *= 0.97; f["ry"] *= 0.98
                else:
                    f["cx"] = nx
            f["abstand_weg"] = round(d - WEG / 2, 1)
        # Station: auf der Mittellinie in Höhe der Beetmitte
        for f, s in zip(self.flaechen, self.stationen):
            yy = f["cy"] + (f["rx"] * 0.3 if f["art"] == "baum" else 0) + s.pop("dy")
            i = int(np.argmin(np.abs(wa[:, 1] - yy)))
            s["x"], s["y"] = round(wa[i][0]), round(wa[i][1])
        self.kulisse()

    def bereich_bei(self, y):
        for b in self.bereiche:
            if b["_y"][0] <= y <= b["_y"][1]: return b
        return self.bereiche[0] if y > self.H / 2 else self.bereiche[-1]

    def kulisse(self):
        """Bäume und Sträucher frei verteilen, wo Platz ist (fester Seed je Bereich)."""
        belegt = []   # (x, y, r)
        for f in self.flaechen:
            if f["form"] in ("band",):
                continue
            belegt.append((f["cx"], f["cy"], max(f["rx"], f["ry"]) * 0.95))
        for d in self.dinge:
            belegt.append((d["x"], d["y"], d.get("r", 30)))
        for b in self.bereiche:
            for d in b.get("dinge", []):     # feste Dinge (Bienenstöcke, Brunnen ...)
                d = dict(d); d["y"] = b["_y"][1] - d.pop("u"); d["bereich"] = b["id"]
                if d.get("am_weg"):          # neben dem Weg, z. B. Bank: x relativ zum Wegrand
                    d["x"] = weg_x(self.wa, d["y"]) + d["am_weg"]
                self.dinge.append(d); belegt.append((d["x"], d["y"], d.get("r", 30)))
        for g in self.grenzen:              # zwei Bäume an der Lücke (Schattengarten)
            if g["art"] == "baeume":
                x = weg_x(self.wa, g["y"])
                for s in (-1, 1):
                    r = g.get("r", 105)
                    d = {"bereich": g["bereich"], "art": "baum", "x": round(x + s * (WEG / 2 + r * 0.55 + 20)), "y": round(g["y"] - r * 0.55),
                         "r": r, "farbe": g.get("farbe", "#3f6b3a"), "seed": 7 + s}
                    self.dinge.append(d); belegt.append((d["x"], d["y"], r))
        for b in self.bereiche:
            k = b.get("kulisse")
            if not k: continue
            rnd = random.Random(b["id"] + "k")
            y1, y0 = b["_y"]
            rand = b.get("arkaden", 0)
            for art, anzahl, rmin, rmax in k.get("arten", []):
                gesetzt, versuche = 0, 0
                while gesetzt < anzahl and versuche < 4000:
                    versuche += 1
                    r = rnd.uniform(rmin, rmax)
                    x = rnd.uniform(rand - r * 0.3, B - rand + r * 0.3)
                    y = rnd.uniform(y1 + r + 90, y0 - r - (b.get("eingang", 0) + 60 if b.get("wasser") else 80))
                    if b.get("himmel") and y < y1 + b["himmel"] + r: continue
                    # Abstand zum Weg (Baumkrone sitzt über dem Stamm, der Fuß zählt mit)
                    fuss = y + (r * 0.75 if art == "baum" else 0)
                    i = np.argmin(np.abs(self.wa[:, 1] - y))
                    if abs(self.wa[i][0] - x) < WEG / 2 + r + 22: continue
                    if np.sqrt(((self.wa - [x, fuss]) ** 2).sum(1)).min() < WEG / 2 + 22: continue
                    if any(math.dist((x, y), (bx, by)) < r + br + 14 for bx, by, br in belegt): continue
                    if any(f["form"] == "band" and abs(f["cy"] - y) < f["ry"] + r + 16 for f in self.flaechen if f["bereich"] == b["id"]): continue
                    if self.im_teich(b, x, y, r): continue
                    belegt.append((x, y, r)); gesetzt += 1
                    farben = k.get("farben", {}).get(art, ["#5f9440"])
                    self.dinge.append({"bereich": b["id"], "art": art, "x": round(x), "y": round(y), "r": round(r),
                                       "farbe": rnd.choice(farben), "seed": rnd.randint(0, 9999)})
            if k.get("raster"):              # Raster kleiner Beete (Kräutergarten, links)
                rs = k["raster"]
                for zi in range(rs["zeilen"]):
                    for si in range(rs["spalten"]):
                        x = rs["x"] + si * rs["dx"] + rnd.uniform(-8, 8)
                        y = y0 - rs["u"] - zi * rs["dy"] + rnd.uniform(-6, 6)
                        w, h = rs["w"] * rnd.uniform(0.85, 1.1), rs["h"] * rnd.uniform(0.85, 1.1)
                        if abs(weg_x(self.wa, y) - x) < WEG / 2 + w / 2 + 20: continue
                        if any(math.dist((x, y), (bx, by)) < max(w, h) / 2 + br + 8 for bx, by, br in belegt): continue
                        belegt.append((x, y, max(w, h) / 2))
                        self.dinge.append({"bereich": b["id"], "art": "kistchen", "x": round(x), "y": round(y), "w": round(w), "h": round(h),
                                           "dreh": round(rnd.uniform(-4, 4), 1), "farbe": rnd.choice(rs["farben"]), "seed": rnd.randint(0, 9999)})

    def teich_poly(self, b):
        t = b.get("teich")
        if not t: return None
        y0 = b["_y"][1]
        ya, yb = y0 - t["oben"], y0 - t["unten"]
        rnd = random.Random(b["id"] + "t"); a, c = rnd.uniform(0, 6), rnd.uniform(0, 6)
        if t.get("rund"):                       # runder Teich, links und rechts Ufer (garten2)
            cy, ry, rx = (ya + yb) / 2, (yb - ya) / 2, t["rund"]
            pts = []
            for i in range(90):
                w = 2 * math.pi * i / 90
                r = 1 + 0.045 * math.sin(3 * w + a) + 0.03 * math.sin(5 * w + c)
                pts.append((MITTE + rx * r * math.cos(w), cy + ry * r * math.sin(w)))
            return pts
        return [(x, ya + 30 * math.sin(x / 140 + a) + 14 * math.sin(x / 61)) for x in range(-20, B + 21, 12)] + \
               [(x, yb + 26 * math.sin(x / 120 + c)) for x in range(B + 20, -21, -12)]

    def im_teich(self, b, x, y, r):
        t = b.get("teich")
        if not t: return False
        y0 = b["_y"][1]
        if t.get("rund"):
            ya, yb = y0 - t["oben"], y0 - t["unten"]
            return ((x - MITTE) / (t["rund"] + 50 + r)) ** 2 + ((y - (ya + yb) / 2) / ((yb - ya) / 2 + 50 + r)) ** 2 < 1
        return y0 - t["oben"] - 50 - r < y < y0 - t["unten"] + 40 + r

    def steine(self):
        """Trittsteine: über dem Teich und im Moos. Ungleiche Abstände; auf jeder Station liegt ein Stein."""
        out = []
        idx_bereiche = []
        for b in self.bereiche:
            if b.get("steine"):
                ya, yb = b["_y"][0] + 30, b["_y"][1] - b.get("unten", 180) + 60
            elif b.get("teich"):
                t = b["teich"]; ya, yb = b["_y"][1] - t["oben"] - 10, b["_y"][1] - t["unten"] + 10
            else:
                continue
            idx = [i for i, (x, y) in enumerate(self.weg) if ya <= y <= yb]
            if not idx: continue
            i0, i1 = min(idx), max(idx)
            anker = sorted({i0, i1} | {int(np.argmin(np.hypot(self.wa[:, 0] - s["x"], self.wa[:, 1] - s["y"])))
                                         for s in self.stationen if s["bereich"] == b["id"] and ya <= s["y"] <= yb})
            rnd = random.Random(b["id"] + "s")
            schritte = b.get("lücken", [14, 22, 34, 50, 70])
            for a, z in zip(anker, anker[1:]):
                # Strecke zwischen zwei Ankern in Steine mit wechselnden Lücken teilen
                laenge = (z - a) * 2.0
                pos = [0.0]
                while True:
                    l = rnd.choice(schritte)
                    nxt = pos[-1] + 2 * STEIN + l
                    if nxt > laenge - 2 * STEIN - 8: break
                    pos.append(nxt)
                pos.append(laenge)
                if len(pos) > 2:                 # Rest gleichmäßig auf die Lücken verteilen, Unterschiede bleiben
                    rest = laenge - pos[-2] - 2 * STEIN
                    pos = pos[:-1]
                    pos = [p + rest * k / (len(pos)) for k, p in enumerate(pos)] + [laenge]
                for p in pos:
                    i = min(len(self.weg) - 1, a + int(round(p / 2.0)))
                    x, y = self.weg[i]
                    if not out or math.dist(out[-1][:2], (x, y)) > STEIN:
                        out.append((x, y, STEIN * rnd.uniform(0.92, 1.05), rnd.randint(0, 999)))
            idx_bereiche.append((i0, i1))
        self.steinliste = out
        self.stein_idx = idx_bereiche
        return out

    # ------------------------------------------------------------------ Zeichnen
    def zeichnen(self):
        H = self.H
        farbe = Image.new("RGB", (B, H), "#8dbe5a")
        etik = Image.new("I", (B, H), 0)        # Flächen-Kennung, daraus werden die Kanten
        linien = Image.new("L", (B, H), 0)      # zusätzliche Linien (Reihen, Stämme, Pfosten)
        df, de, dl = ImageDraw.Draw(farbe), ImageDraw.Draw(etik), ImageDraw.Draw(linien)
        self.kenn = 10
        self.mauern = {}                        # Bereich -> Höhen der Mauern, die der Weg kreuzt (Stufen)
        def neu():
            self.kenn += 1; return self.kenn
        for b in self.bereiche:
            y1, y0 = b["_y"]
            df.rectangle([0, y1, B, y0], fill=b.get("grund", "#8dbe5a"))
            if b.get("schatten"):                # links Schatten, rechts Sonne
                rnd = random.Random(b["id"] + "sch")
                pts = [(0, y1)] + [(B * 0.5 + 60 * math.sin(yy / 160 + rnd.random()), yy) for yy in range(y1, y0 + 1, 20)] + [(0, y0)]
                df.polygon(pts, fill=b["schatten"])
            for w in b.get("wasser", []):        # Bach quer über den Bereich
                yb = y0 - w["unten"]
                pts = [(x, yb - 22 * math.sin(x / 150)) for x in range(-20, B + 21, 16)] + \
                      [(x, yb - w["hoehe"] - 22 * math.sin(x / 150 + 1.3)) for x in range(B + 20, -21, -16)]
                df.polygon(pts, fill="#6fa8d6"); de.polygon(pts, fill=neu())
            tp = self.teich_poly(b)
            if tp:
                df.polygon(tp, fill=b["teich"].get("farbe", "#5d9fd0")); de.polygon(tp, fill=neu())
            if b.get("himmel"):                  # Himmel über der Hügelkuppe (Kapelle)
                yh = y1 + b["himmel"]
                pts = [(-10, y1 - 10), (B + 10, y1 - 10)] + [(x, yh + 26 * math.sin(x / 260 + 0.6) - 0.00004 * (x - 560) ** 2 * 60)
                                                           for x in range(B + 10, -11, -16)]
                df.polygon(pts, fill=b.get("himmelfarbe", "#f2c27a")); de.polygon(pts, fill=neu())
            rw = b.get("reihen")                 # Rebzeilen quer, Lücke für die Treppe, ab und zu eine Trockenmauer
            if rw:
                baender = [f for f in self.flaechen if f["bereich"] == b["id"] and f["form"] == "band"]
                yy, n = y0 - rw.get("unten", 120), 0
                while yy > y1 + rw.get("oben", 100):
                    if not any(abs(yy - f["cy"]) < f["ry"] + 30 for f in baender):
                        x = weg_x(self.wa, yy)
                        for a, z in ((14, x - WEG / 2 - 18), (x + WEG / 2 + 18, B - 14)):
                            if n % rw.get("mauer_alle", 4) == rw.get("mauer_alle", 4) - 1:
                                if a == 14: self.mauern.setdefault(b["id"], []).append(yy)
                                df.rectangle([a - 14, yy - 7, z + 4, yy + 7], fill=rw.get("mauerfarbe", "#c2955c"))
                                de.rectangle([a - 14, yy - 7, z + 4, yy + 7], fill=neu())
                            else:
                                df.line([a, yy, z, yy], fill=rw.get("farbe", "#6f8f3a"), width=14)
                                dl.line([a, yy, z, yy], fill=170, width=3)
                    yy -= rw["abstand"]; n += 1
        # Dinge hinter dem Weg: Schatten der Bäume
        for d in self.dinge:
            if d["art"] == "baum":
                x, y, r = d["x"], d["y"], d["r"]
                df.ellipse([x - r * 0.8, y + r * 0.45, x + r * 0.8, y + r * 0.85], fill="#6f9a45")
        # Grenzen hinter dem Weg (der Weg läuft durch die Lücke)
        r = WEG / 2
        for g in self.grenzen:
            self._grenze(g, df, de, dl, neu)
        # Weg: Farbe je Bereich; im Teich und im Moos nur Trittsteine
        kw = self.kenn_weg = neu()
        steine = self.steine()
        stein_strecken = self.stein_idx
        for i, (x, y) in enumerate(self.weg):
            if any(a <= i <= z for a, z in stein_strecken): continue
            df.ellipse([x - r, y - r, x + r, y + r], fill=WEGFARBE)
            de.ellipse([x - r, y - r, x + r, y + r], fill=kw)
        for x, y, rr, s in steine:
            p = kreis(x, y, rr, 20, s, 0.06)
            df.polygon(p, fill="#a9a49a"); de.polygon(p, fill=kw)
        # Treppe: Stufen quer über den Weg
        for b in self.bereiche:
            if b.get("weg") != "treppe": continue
            y1, y0 = b["_y"]
            if b.get("stufen_nur_an_mauern"):    # drei Stufen, wo der Weg eine Mauer kreuzt, sonst Sandweg
                wy = self.mauern.get(b["id"], []) + [f["cy"] + f["ry"] + 18 for f in self.flaechen
                                                      if f["bereich"] == b["id"] and f["form"] == "band"]
                ys = [yw + d for yw in wy for d in (-18, 0, 18)]
            else:
                ys = range(int(y0 - b.get("treppe_ab", 60)), int(y1 + 30), -24)
            for yy in ys:
                x = weg_x(self.wa, yy)
                dl.line([x - r + 4, yy, x + r - 4, yy], fill=255, width=3)
                df.line([x - r + 4, yy, x + r - 4, yy], fill="#9b8463", width=3)
        # Steg über den Bach
        for b in self.bereiche:
            for w in b.get("wasser", []):
                y0 = b["_y"][1]
                yb = y0 - w["unten"] - w["hoehe"] / 2
                x = weg_x(self.wa, yb)
                box = [x - r - 12, yb - w["hoehe"] / 2 - 40, x + r + 12, yb + w["hoehe"] / 2 + 40]
                df.rectangle(box, fill="#a0784c"); de.rectangle(box, fill=neu())
                for k in range(int(box[1]) + 16, int(box[3]), 24):
                    dl.line([box[0] + 3, k, box[2] - 3, k], fill=200, width=2)
        # Arkaden an beiden Rändern (Kreuzgang)
        for b in self.bereiche:
            w = b.get("arkaden")
            if not w: continue
            y1, y0 = b["_y"]
            for s in (-1, 1):
                xa, xb = (0, w) if s < 0 else (B - w, B)
                df.rectangle([xa, y1, xb, y0 - 40], fill="#c9785a"); de.rectangle([xa, y1, xb, y0 - 40], fill=neu())
                innen = xb if s < 0 else xa
                gang = [innen - s * 34, y1, innen, y0 - 40]
                df.rectangle([min(gang[0], gang[2]), y1, max(gang[0], gang[2]), y0 - 40], fill="#e8dcc4")
                for yy in range(int(y1 + 40), int(y0 - 60), 92):     # Säulen und Bögen
                    df.ellipse([innen - 9, yy - 9, innen + 9, yy + 9], fill="#f4eee0")
                    dl.ellipse([innen - 9, yy - 9, innen + 9, yy + 9], outline=255, width=3)
                    dl.arc([innen - 46, yy, innen + 46, yy + 92], 90 if s < 0 else 270, 270 if s < 0 else 90, fill=200, width=3)
        # Hecken des Labyrinths: Bänder parallel zum Weg auf der Wiese, Höfe bleiben frei. Äußere Reihen beginnen
        # später und enden früher, so wächst der Irrgarten aus der Wiese heraus (garten2, 12.12.2026)
        for b in self.bereiche:
            if not b.get("hecken"): continue
            y1, y0 = b["_y"]
            hoefe = [f for f in self.flaechen if f["bereich"] == b["id"]]
            breit = b.get("heckenbreite", 40)
            for ki, abst in enumerate(b["hecken"]):
                rand = 70 + ki * 150
                seg = [(i, x, y) for i, (x, y) in enumerate(self.weg) if y1 + rand < y < y0 - rand]
                for s in (-1, 1):
                    zuege, zug = [], []
                    for i, x, y in seg[::3]:
                        j = min(i + 3, len(self.weg) - 1); k = max(i - 3, 0)
                        tx, ty = self.weg[j][0] - self.weg[k][0], self.weg[j][1] - self.weg[k][1]
                        n = math.hypot(tx, ty) or 1
                        px, py = x + s * abst * ty / n, y - s * abst * tx / n
                        frei = 0 - breit <= px <= B + breit and all(
                            math.hypot((px - f["cx"]) / (f["rx"] + 30 + breit), (py - f["cy"]) / (f["ry"] + 30 + breit)) > 1 for f in hoefe)
                        frei = frei and np.hypot(self.wa[:, 0] - px, self.wa[:, 1] - py).min() > abst - 8
                        if frei: zug.append((px, py))
                        else:
                            if len(zug) > 3: zuege.append(zug)
                            zug = []
                    if len(zug) > 3: zuege.append(zug)
                    for zug in zuege:                   # als Kette von Kreisen: glatte Ränder, runde Enden
                        kk = neu(); h = breit / 2
                        dicht = glatt(zug, 3.0)
                        for ex, ey in dicht:
                            df.ellipse([ex - h, ey - h, ex + h, ey + h], fill="#2f5a2e")
                            de.ellipse([ex - h, ey - h, ex + h, ey + h], fill=kk)
        # Beete und Bäume der Stationen
        for f in self.flaechen:
            self._beet(f, df, de, dl, neu)
        # Kulisse und feste Dinge
        for d in self.dinge:
            self._ding(d, df, de, dl, neu)
        # Gebäude (Kapelle, von der Seite)
        for b in self.bereiche:
            for gb in b.get("gebaeude", []):
                self._kapelle(gb, b, df, de, dl, neu)
        self.farbe, self.etik, self.linien = farbe, etik, linien

    def _grenze(self, g, df, de, dl, neu):
        """Grenze quer über das Bild, leicht geschwungen (grenze_y), mit Lücke für den Weg. An der Lücke stehen
        zwei Pfosten (frische Prüfung 11.12.2026: ein Zaun ohne Tor quer über dem Weg)."""
        y = g["y"]; r = WEG / 2
        art = g["art"]
        if art in ("keine", "baeume"): return
        x = weg_x(self.wa, y)
        luecke = (x - r - 30, x + r + 30)
        rnd = random.Random(g["bereich"] + "g")
        gy = lambda xx: grenze_y(g, xx, x)
        if art == "mauer": self.mauern.setdefault(g["bereich"], []).append(y)
        def band(a, bb, oben, unten, welle=0.0):
            xs = list(np.arange(a, bb, 6)) + [bb]
            return [(xx, gy(xx) - oben - welle * math.sin(xx / 33 + 1.7)) for xx in xs] + \
                   [(xx, gy(xx) + unten + welle * 0.6 * math.sin(xx / 27)) for xx in reversed(xs)]
        for a, bb in ((-10, luecke[0]), (luecke[1], B + 10)):
            if art in ("zaun", "lattenzaun"):   # Flechtzaun / Lattenzaun: Pfosten und Riegel
                p = band(a, bb, 7, 7)
                df.polygon(p, fill=g.get("farbe", "#9b7a52")); de.polygon(p, fill=neu())
                schritt = 18 if art == "lattenzaun" else 34
                for k in range(int(a) + 12, int(bb) - 4, schritt):
                    yk = gy(k)
                    dl.line([k, yk - 30, k, yk + 8], fill=255, width=4 if art == "zaun" else 3)
                    if art == "lattenzaun": df.line([k, yk - 30, k, yk + 8], fill=g.get("farbe", "#f4f1ea"), width=6)
            elif art == "mauer":
                p = band(a, bb, 16, 16)
                df.polygon(p, fill=g.get("farbe", "#cbb89a")); de.polygon(p, fill=neu())
            elif art == "arkade":               # Gebäudeband mit Bogen über dem Weg
                dk = g.get("dicke", 90)
                pts = [(a, y - dk / 2), (bb, y - dk / 2), (bb, y + dk / 2), (a, y + dk / 2)]
                df.polygon(pts, fill=g.get("farbe", "#c9785a")); de.polygon(pts, fill=neu())
            else:                       # Hecke, Schilf: wellige Bänder
                dk = g.get("dicke", 50)
                p = band(a, bb, dk / 2, dk / 2, 8)
                df.polygon(p, fill=g.get("farbe", "#5e8a3a")); de.polygon(p, fill=neu())
                if art == "schilf":
                    for xx in range(int(a) + 4, int(bb), 11):
                        dl.line([xx, gy(xx) - dk / 2 - 6, xx + rnd.uniform(-5, 5), gy(xx) + dk / 2], fill=150, width=2)
        if art in ("zaun", "lattenzaun", "mauer", "hecke"):   # Torpfosten links und rechts der Lücke
            for xx in luecke:
                pf = [xx - 9, y - 34, xx + 9, y + 12]
                df.rectangle(pf, fill="#d8cfbf" if art != "lattenzaun" else "#f4f1ea"); de.rectangle(pf, fill=neu())
        if art == "arkade":                     # Bogen: dunkler Durchgang
            dk = g.get("dicke", 90)
            dl.arc([luecke[0], y - dk / 2, luecke[1], y + dk / 2 + 30], 180, 360, fill=255, width=4)
        if g.get("bogen"):                      # Bogen in der hohen Hecke
            dl.arc([luecke[0] - 10, y - 50, luecke[1] + 10, y + 40], 180, 360, fill=255, width=5)

    def _beet(self, f, df, de, dl, neu):
        if f["art"] == "baum":
            self._baum(df, de, dl, f["cx"], f["cy"], f["rx"], f["farbe"], f["seed"], neu)
            return
        form = f["form"]
        tl = teile(f, self.wa)
        rand = f.get("rand", "#7a5232")
        if form == "band":
            for p in tl:
                df.polygon(p, fill=f["farbe"]); de.polygon(p, fill=neu())
            # Mauer unter der Terrasse
            x = weg_x(self.wa, f["cy"])
            for a, bb in ((-10, x - WEG / 2 - 14), (x + WEG / 2 + 14, B + 10)):
                ym = f["cy"] + f["ry"] + 10
                df.rectangle([a, ym, bb, ym + 16], fill=f.get("rand", "#c2955c")); de.rectangle([a, ym, bb, ym + 16], fill=neu())
            for k in range(f["reihen"]):        # Reihen (Reben, Blumen) längs der Terrasse
                v = f["cy"] - f["ry"] * 0.7 + (k + 0.5) * f["ry"] * 1.4 / f["reihen"]
                for a, bb in ((10, x - WEG / 2 - 30), (x + WEG / 2 + 30, B - 10)):
                    dl.line([a, v, bb, v], fill=200, width=3)
            return
        if form == "gruppe":
            for k, p in enumerate(tl):
                df.polygon(p, fill=f["farbe"]); de.polygon(p, fill=neu())
            return
        if form == "bogen":
            x, y, h = weg_x(self.wa, f["cy"]), f["cy"], f["ry"]
            q = WEG / 2 + 30
            dach = [(x - q, y - h * 0.45), (x + q, y - h * 0.45), (x + q, y + h * 0.45), (x - q, y + h * 0.45)]
            df.polygon(dach, fill=f["farbe"]); de.polygon(dach, fill=neu())
            for s in (-1, 1):
                px = x + s * (WEG / 2 + 22)
                df.rectangle([px - 9, y - 9, px + 9, y + h], fill="#8a6440"); de.rectangle([px - 9, y - 9, px + 9, y + h], fill=neu())
            return
        if form == "laube":
            p = tl[0]; x0, y0, x1, y1 = p[0][0], p[0][1], p[2][0], p[2][1]
            df.rectangle([x0, y0, x1, y1], fill=f["farbe"]); de.rectangle([x0, y0, x1, y1], fill=neu())
            for yy in np.linspace(y0 + 14, y1 - 14, 6):          # Balken quer
                dl.line([x0 + 6, yy, x1 - 6, yy], fill=220, width=3)
            for xx in (x0 + 10, x1 - 10):
                for yy in (y0 + 10, y1 - 10):
                    dl.rectangle([xx - 8, yy - 8, xx + 8, yy + 8], outline=255, width=3)
            return
        for p in tl:
            df.polygon(p, fill=rand); de.polygon(p, fill=neu())
        if form == "doppel":
            inner = [form_punkte(dict(f, cx=sum(x for x, _ in p) / len(p), rx=(f["rx"] - 10) / 2, form="eckig"), 0.82) for p in tl]
        else:
            inner = [form_punkte(f, 0.82)]
        for p in inner:
            df.polygon(p, fill=f["farbe"])
        n = f["reihen"]
        if n:
            w = math.radians(f["dreh"])
            for k in range(n):
                v = -f["ry"] * 0.72 + (k + 0.5) * f["ry"] * 1.44 / n
                p = [(-f["rx"] * 0.78, v), (f["rx"] * 0.78, v)]
                p = [(f["cx"] + x * math.cos(w) - yy * math.sin(w), f["cy"] + x * math.sin(w) + yy * math.cos(w)) for x, yy in p]
                dl.line(p, fill=255, width=3)
        if form == "spirale":                    # Kräuterspirale: Steinmauer als Spirale
            pts = [(f["cx"] + f["rx"] * 0.85 * t / 12 * math.cos(t), f["cy"] + f["ry"] * 0.85 * t / 12 * math.sin(t)) for t in np.linspace(0.6, 12, 90)]
            dl.line(pts, fill=255, width=5); df.line(pts, fill="#b9ad98", width=9)
        if f.get("mitteding"):                   # Sonnenuhr, Brunnen, Bank in der Mitte eines Hofs
            m = f["mitteding"]; rr = m.get("r", 26)
            if m["art"] == "kugeln":
                for k in (-1, 0, 1):
                    x = f["cx"] + k * f["rx"] * 0.5
                    df.ellipse([x - rr, f["cy"] - rr * 0.9, x + rr, f["cy"] + rr * 0.9], fill="#3f7a35")
                    dl.ellipse([x - rr, f["cy"] - rr * 0.9, x + rr, f["cy"] + rr * 0.9], outline=255, width=4)
            elif m["art"] == "brunnen":
                df.ellipse([f["cx"] - rr, f["cy"] - rr, f["cx"] + rr, f["cy"] + rr], fill="#cfc7b6")
                dl.ellipse([f["cx"] - rr, f["cy"] - rr, f["cx"] + rr, f["cy"] + rr], outline=255, width=4)
                df.ellipse([f["cx"] - rr * 0.65, f["cy"] - rr * 0.65, f["cx"] + rr * 0.65, f["cy"] + rr * 0.65], fill="#6fa8d6")
                dl.ellipse([f["cx"] - rr * 0.65, f["cy"] - rr * 0.65, f["cx"] + rr * 0.65, f["cy"] + rr * 0.65], outline=255, width=3)
            else:
                df.rectangle([f["cx"] - rr, f["cy"] - rr * 0.6, f["cx"] + rr, f["cy"] + rr * 0.6], fill=m.get("farbe", "#cfc7b6"))
                dl.rectangle([f["cx"] - rr, f["cy"] - rr * 0.6, f["cx"] + rr, f["cy"] + rr * 0.6], outline=255, width=3)

    def _ding(self, d, df, de, dl, neu):
        if d["art"] == "baum":
            self._baum(df, de, dl, d["x"], d["y"], d["r"], d["farbe"], d.get("seed", 1), neu)
        elif d["art"] in ("strauch", "busch", "farn"):
            pts = form_punkte({"cx": d["x"], "cy": d["y"], "rx": d["r"], "ry": d["r"] * 0.85, "seed": d.get("seed", 1), "rau": 0.12})
            df.polygon(pts, fill=d["farbe"]); de.polygon(pts, fill=neu())
        elif d["art"] in ("kasten", "topf"):       # Bienenstock, Schubkarre, Bank, Topf: kleiner Kasten
            x, y, rr = d["x"], d["y"], d.get("r", 24)
            box = [x - rr, y - rr * 0.8, x + rr, y + rr * 0.8]
            if d["art"] == "topf":
                df.ellipse(box, fill=d.get("farbe", "#c76b3e")); de.ellipse(box, fill=neu())
            else:
                df.rectangle(box, fill=d.get("farbe", "#c9a15a")); de.rectangle(box, fill=neu())
        elif d["art"] == "kistchen":               # kleines Hochbeet im Raster
            p = form_punkte({"cx": d["x"], "cy": d["y"], "rx": d["w"] / 2, "ry": d["h"] / 2, "form": "eckig", "dreh": d["dreh"], "seed": d["seed"]}, 1.0, 40)
            df.polygon(p, fill="#9a9488"); de.polygon(p, fill=neu())
            q = form_punkte({"cx": d["x"], "cy": d["y"], "rx": d["w"] / 2, "ry": d["h"] / 2, "form": "eckig", "dreh": d["dreh"], "seed": d["seed"]}, 0.78, 40)
            df.polygon(q, fill=d["farbe"])
        elif d["art"] == "brunnen":
            x, y, rr = d["x"], d["y"], d.get("r", 50)
            df.ellipse([x - rr, y - rr * 0.85, x + rr, y + rr * 0.85], fill="#d6cdb9"); de.ellipse([x - rr, y - rr * 0.85, x + rr, y + rr * 0.85], fill=neu())
            df.ellipse([x - rr * 0.7, y - rr * 0.6, x + rr * 0.7, y + rr * 0.6], fill="#6fa8d6"); de.ellipse([x - rr * 0.7, y - rr * 0.6, x + rr * 0.7, y + rr * 0.6], fill=neu())
            df.ellipse([x - 10, y - 16, x + 10, y + 4], fill="#d6cdb9"); dl.ellipse([x - 10, y - 16, x + 10, y + 4], outline=255, width=3)
        elif d["art"] == "rundbank":               # Rundbank um einen Baum
            x, y, rr = d["x"], d["y"], d.get("r", 60)
            dl.ellipse([x - rr, y - rr * 0.8, x + rr, y + rr * 0.8], outline=255, width=5)
            df.ellipse([x - rr, y - rr * 0.8, x + rr, y + rr * 0.8], outline="#8a6440", width=12)
        elif d["art"] == "platz":                  # gepflasterter Platz (Vorplatz der Kapelle)
            p = kreis(d["x"], d["y"], d.get("r", 120), 40, 3, 0.05)
            p = [(x, d["y"] + (y - d["y"]) * 0.6) for x, y in p]
            df.polygon(p, fill="#d8cdb8"); de.polygon(p, fill=self.kenn_weg)

    def _kapelle(self, gb, b, df, de, dl, neu):
        """Kapelle von der Seite: Schiff, Dach, Turm, Tür, Fenster."""
        x, w, h = gb["x"], gb["w"], gb["h"]
        yb = b["_y"][1] - gb["u"]               # Unterkante
        schiff = [x - w / 2, yb - h, x + w / 2, yb]
        df.rectangle(schiff, fill="#f3efe6"); de.rectangle(schiff, fill=neu())
        dach = [(x - w / 2 - 16, yb - h), (x + w / 2 + 16, yb - h), (x + w / 2 - 30, yb - h - h * 0.55), (x - w / 2 + 30, yb - h - h * 0.55)]
        df.polygon(dach, fill="#b9533c"); de.polygon(dach, fill=neu())
        tw = w * 0.26; tx = x - w / 2 + tw / 2 + 10
        turm = [tx - tw / 2, yb - h * 1.9, tx + tw / 2, yb - h * 0.6]
        df.rectangle(turm, fill="#efe9dc"); de.rectangle(turm, fill=neu())
        spitze = [(tx - tw / 2 - 6, yb - h * 1.9), (tx + tw / 2 + 6, yb - h * 1.9), (tx, yb - h * 2.5)]
        df.polygon(spitze, fill="#b9533c"); de.polygon(spitze, fill=neu())
        dl.arc([tx - tw * 0.25, yb - h * 1.75, tx + tw * 0.25, yb - h * 1.45], 180, 360, fill=255, width=3)
        tuer = [x + w * 0.05 - 26, yb - 78, x + w * 0.05 + 26, yb]
        df.rectangle(tuer, fill="#6b4a2e"); de.rectangle(tuer, fill=neu())
        for fx in (x - w * 0.12, x + w * 0.3):
            df.rectangle([fx - 12, yb - h * 0.75, fx + 12, yb - h * 0.4], fill="#8fb3c9")
            dl.rectangle([fx - 12, yb - h * 0.75, fx + 12, yb - h * 0.4], outline=255, width=3)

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
        # Beete aus mehreren Teilen (Gruppe, Doppelbeet) als ein Ding: die Naht geht um die ganze Gruppe herum,
        # sonst malen zwei Fenster die Teile einer Gruppe verschieden.
        bild = Image.fromarray(m); d = ImageDraw.Draw(bild)
        for f in self.flaechen:
            tl = teile(f, self.wa)
            if len(tl) > 1 and f["form"] not in ("band",):
                d.polygon(huelle([p for t in tl for p in t]), fill=255)
        return bild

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
            e = {k: rund(v) for k, v in f.items() if not k.startswith("_")}
            tl = teile(f, self.wa)
            e["umriss"] = [[round(x), round(y)] for x, y in (form_punkte(f, 1.0, 32) if len(tl) == 1 and f["form"] not in ("band", "bogen", "laube") else tl[0])]
            e["teile"] = [[[round(x), round(y)] for x, y in p] for p in tl]
            beete.append(e)
        return {"breite": B, "hoehe": self.H, "wegbreite": WEG,
                "weg": [[round(x, 1), round(y, 1)] for x, y in self.weg[::4]],
                "steine": [[round(x), round(y), round(r)] for x, y, r, _ in getattr(self, "steinliste", [])],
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
        print(f"  {f['station']:14s} Abstand zum Weg {f['abstand_weg']:6.1f}  Groesse {2*f['rx']:.0f}x{2*f['ry']:.0f}")
