# Zustände der Beete (frisch, jung, voll) auf dem fertig gemalten Garten (Vorschlag von Claude, 11.12.2026).
#
# Der Garten wird einmal ganz gemalt (fenster.py). Danach wird je Zustand nur die Fläche der Beete neu
# gemalt (Inpaint), alles drumherum bleibt Bild für Bild gleich: Weg, Wiese, Nachbarbeete. ControlNet hält
# auch hier die Kanten des Lageplans fest, so bleibt jedes Beet an Ort und Größe. Ergebnis je Beet und
# Zustand: eine Ebene mit weichem Rand, die die App über das Grundbild legt.
#
#   python zustand.py vorbereiten <plan> <bereiche.json> <zustand> <name> [station ...]
#        -> steuer/<name>-z<k>-bild.png, -kanten.png, roh/<name>-z<k>.json (Auftrag) und .meta.json
#        Optionen: --flaeche x0 y0 x1 y1 (zusätzlich neu malen, ohne den Weg), --dazu "Text" (an den Auftrag)
#   python zustand.py einsetzen <plan> <name> <k> <bild.png>   -> <plan>/zustand/<station>-<zustand>.png
#   python zustand.py einbacken <plan> <name> <k> <bild.png>   -> neu Gemaltes direkt ins Grundbild (Zustand
#        voll: falsch gemalte Beete und Planänderungen ausbessern)
#   python zustand.py vorschau <plan> <zustand> [<zustand> je Station als station=zustand ...]
import json, sys, os, math, random
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from lageplan import form_punkte
import fenster

FH = 1536

def umriss(f):
    """Fläche eines Beets oder Baums (Krone und Stamm) in Bildpunkten des ganzen Gartens."""
    if f["art"] == "baum":
        r = f["rx"]
        krone = form_punkte({"cx": f["cx"], "cy": f["cy"], "rx": r, "ry": r * 0.88, "seed": f["seed"], "rau": 0.1})
        sx, sb = f.get("stamm_x", f["cx"]), f.get("stamm_bis", f["cy"] + r * 0.8)
        stamm = [(sx - r * 0.14, f["cy"] + r * 0.2), (sx + r * 0.14, f["cy"] + r * 0.2),
                 (sx + r * 0.14, sb), (sx - r * 0.14, sb)]
        return [krone, stamm], 26
    if f.get("zone"):              # aus zonen.json: Fläche so, wie die KI das Beet wirklich gemalt hat
        return [[tuple(p) for p in t] for t in f["zone"]], 14
    if f.get("teile") and (len(f["teile"]) > 1 or f.get("form") in ("band", "bogen", "laube")):
        return [[tuple(p) for p in t] for t in f["teile"]], 14
    return [form_punkte(f)], 14

def zonenmaske(f, y0, h, rand=None, extra=0):
    teile, r = umriss(f)
    r = (rand if rand is not None else r) + extra
    m = Image.new("L", (1024, h), 0); d = ImageDraw.Draw(m)
    for p in teile:
        p = [(x, y - y0) for x, y in p]
        d.polygon(p, fill=255)
        if r > 0:            # Rand nach außen: Linie mittig auf dem Umriss (polygon(width=) zeichnet nur nach innen)
            d.line(p + [p[0]], fill=255, width=2 * r, joint="curve")
    return m

def ton_angleich(neu, alt, zone, grenze=25):
    """Neu gemaltes Fenster im Ton an das Grundbild angleichen: Median des Unterschieds in einem Ring um die
    Zone (dort hat die KI nur die Umgebung nachgemalt). Ein Wert je Farbkanal."""
    z = np.asarray(zone) > 0
    aussen = np.asarray(zone.filter(ImageFilter.MaxFilter(61))) > 0
    innen = np.asarray(zone.filter(ImageFilter.MaxFilter(17))) > 0
    ring = aussen & ~innen
    if ring.sum() < 500: return neu
    d = np.asarray(alt.convert("RGB")).astype(float) - np.asarray(neu).astype(float)
    off = np.clip(np.median(d[ring], 0), -grenze, grenze)
    return Image.fromarray(np.clip(np.asarray(neu).astype(float) + off, 0, 255).astype(np.uint8))

def kasten(f):
    teile, r = umriss(f)
    xs = [x for p in teile for x, _ in p]; ys = [y for p in teile for _, y in p]
    return min(xs) - r, min(ys) - r, max(xs) + r, max(ys) + r

def aeste(d, x, y, laenge, winkel, tiefe, rnd, breite):
    """Kahles Astgerüst für das Steuerbild: jeder Ast teilt sich in zwei kürzere, weit gespreizt."""
    x2 = x + laenge * math.sin(math.radians(winkel)); y2 = y - laenge * math.cos(math.radians(winkel))
    d.line([(x, y), (x2, y2)], fill=255, width=max(2, int(breite)))
    if tiefe == 0: return
    for seite in (-1, 1):
        aeste(d, x2, y2, laenge * rnd.uniform(0.62, 0.75), winkel + seite * rnd.uniform(22, 38), tiefe - 1, rnd, breite * 0.65)

def kahler_baum(d, cx, cy, r, seed, fuss=None):
    """Stamm von unten bis zur Kronenmitte, dort drei Hauptäste, die sich zweimal teilen."""
    rnd = random.Random(seed)
    fuss, gabel = (fuss if fuss is not None else cy + r * 0.72), cy + r * 0.05
    d.line([(cx, fuss), (cx, gabel)], fill=255, width=max(3, int(r * 0.16)))
    for w in (-55 + rnd.uniform(-8, 8), rnd.uniform(-10, 10), 55 + rnd.uniform(-8, 8)):
        aeste(d, cx, gabel, r * 0.42, w, 2, rnd, r * 0.09)

def rebstoecke(kt, maske, seed):
    """Kahle Rebzeilen für das Steuerbild: an jedem Draht (lange waagrechte Linie im Plan) Pfähle und kurze
    knorrige Stöcke mit zwei Armen am Draht. Ohne das malte die KI leere Bretter oder einzelne tote Bäumchen."""
    rnd = random.Random(seed)
    a = np.asarray(kt).copy(); m = np.asarray(maske) > 0
    d_bild = Image.fromarray(a); d = ImageDraw.Draw(d_bild)
    ys = [y for y in range(16, a.shape[0] - 16) if m[y].sum() > 150 and ((a[y] > 120) & m[y]).sum() > 0.5 * m[y].sum()
          and min(m[y - 16].sum(), m[y + 16].sum()) > 0.8 * m[y].sum()]      # Ränder der Terrasse sind keine Drähte
    draehte = [y for i, y in enumerate(ys) if i == 0 or y - ys[i - 1] > 3]
    for y in draehte:
        xs = np.where(m[y])[0]
        if len(xs) == 0: continue
        for x0, x1 in [(xs[0], xs[-1])] if np.all(np.diff(xs) == 1) else [(xs[0], xs[np.argmax(np.diff(xs) > 1)]), (xs[np.argmax(np.diff(xs) > 1) + 1], xs[-1])]:
            x = x0 + rnd.uniform(8, 20)
            while x < x1 - 8:
                d.line([(x, y + 14), (x, y - 10)], fill=255, width=4)               # Pfahl
                x += rnd.uniform(30, 36)
                for _ in range(3):                                                    # drei Stöcke je Feld
                    if x > x1 - 8: break
                    fuss = y + rnd.uniform(16, 22); mitte = x + rnd.uniform(-3, 3)
                    d.line([(x, fuss), (mitte, (fuss + y) / 2), (x + rnd.uniform(-2, 2), y)], fill=255, width=3)
                    for seite in (-1, 1):                                             # Arme am Draht, kurze Zapfen
                        ende = x + seite * rnd.uniform(11, 15)
                        d.line([(x, y), (ende, y - 2)], fill=255, width=2)
                        d.line([(ende, y - 2), (ende + seite * 2, y - rnd.uniform(5, 8))], fill=255, width=2)
                    x += rnd.uniform(26, 32)
    return d_bild

def kahle_straeucher(d, m, anzahl, seed, baum=False):
    """Kahle Sträucher (oder ein kleiner kahler Baum) in der Zone m fürs Steuerbild. Ohne Gerüst malte die KI
    in „frisch“ eine flache olivgrüne Fläche oder ließ das Laub stehen (Heidelbeeren, Johannisbeere)."""
    rnd = random.Random(seed)
    ys, xs = np.where(m)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    if baum:
        kahler_baum(d, (x0 + x1) / 2, (y0 + y1) / 2, min(x1 - x0, y1 - y0) / 2 * 0.85, seed); return
    r = math.sqrt(m.sum() / anzahl / math.pi) * 0.75
    def drin(x, y): return 0 <= y < m.shape[0] and 0 <= x < m.shape[1] and m[int(y), int(x)]
    mitten = []
    for _ in range(4000):
        if len(mitten) == anzahl: break
        i = rnd.randrange(len(xs)); x, y = xs[i], ys[i]
        if not all(drin(x + dx * r * 0.6, y + dy * r * 0.6) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): continue
        if all((x - a) ** 2 + (y - b) ** 2 > (1.4 * r) ** 2 for a, b in mitten): mitten.append((x, y))
    for cx, cy in mitten:
        fuss = cy + r * 0.45
        for w in np.linspace(-65, 65, 7):
            aeste(d, cx + rnd.uniform(-4, 4), fuss, r * rnd.uniform(0.7, 0.9), w + rnd.uniform(-8, 8), 1, rnd, 3)

def junges_gerust(d, m, art, seed):
    """Gerüst für „jung“, wo die KI sonst einen flachen grünen Klecks malt: Schwertblätter (Iris), runde Büsche
    (Rosen) oder ein Ring kleiner Büsche um die Mitte (Sonnenuhrhof, die Mitte bleibt frei)."""
    rnd = random.Random(seed)
    ys, xs = np.where(m)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    def drin(x, y): return 0 <= y < m.shape[0] and 0 <= x < m.shape[1] and m[int(y), int(x)]
    if art == "schwerter":
        for i, y in enumerate(np.arange(y0 + 26, y1 + 1, 26)):
            for x in np.arange(x0 + 18 + (i % 2) * 18, x1 - 10, 36):
                if not (drin(x, y - 2) and drin(x, y - 14)): continue
                for w in rnd.sample([-28, -14, 0, 14, 28], 4):
                    lx = x + 30 * math.sin(math.radians(w)); ly = y - 30 * math.cos(math.radians(w))
                    d.line([(x, y), ((x + lx) / 2 + rnd.uniform(-2, 2), (y + ly) / 2), (lx, ly)], fill=255, width=3)
        return
    if art == "ring":
        R = min(x1 - x0, y1 - y0) / 2
        for i in range(9):
            a = 2 * math.pi * i / 9 + rnd.uniform(-0.1, 0.1)
            bx, by = cx + 0.66 * R * math.cos(a), cy + 0.66 * R * math.sin(a); r = R * 0.17
            d.ellipse([bx - r, by - r, bx + r, by + r], outline=255, width=3)
            for _ in range(3):
                w = rnd.uniform(0, 2 * math.pi); d.arc([bx - r * 0.6, by - r * 0.6, bx + r * 0.6, by + r * 0.6],
                                                     math.degrees(w), math.degrees(w) + 70, fill=255, width=2)
        return
    r = min(x1 - x0, y1 - y0) * 0.2                                      # buesche
    mitten = []
    for _ in range(3000):
        i = rnd.randrange(len(xs)); x, y = xs[i], ys[i]
        if not all(drin(x + dx * r, y + dy * r) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): continue
        if all((x - a) ** 2 + (y - b) ** 2 > (1.7 * r) ** 2 for a, b in mitten): mitten.append((x, y))
    for bx, by in mitten:
        rr = r * rnd.uniform(0.85, 1.0)
        d.ellipse([bx - rr, by - rr, bx + rr, by + rr], outline=255, width=3)
        for _ in range(4):
            w = rnd.uniform(0, 360); d.arc([bx - rr * 0.6, by - rr * 0.6, bx + rr * 0.6, by + rr * 0.6], w, w + 60, fill=255, width=2)

# Haupttext je Zustand. Er beschreibt nur, was neu gemalt wird; die Umgebung bleibt ja stehen. (Erster
# Versuch mit der Beschreibung des ganzen Fensters: „blühende Obstbäume“ färbte auf den kahlen Baum und
# auf junge Beete ab. Ein Negativtext wirkt bei Z-Image-Turbo nicht, es rechnet mit CFG 1.)
KOPF = {"frisch": "Early spring, nothing is growing or blooming yet, the trees have no leaves: ",
        "jung": "Late spring, these garden beds show only fresh green leaves, not a single flower has opened yet: ",
        "voll": "Summer, these garden beds are lush and in full bloom: "}

# Reihenfolge im Haupttext: von oben nach unten, in einer Zeile von links nach rechts, mit Seitenangabe.
# Die KI verteilt die aufgezählten Beete in Leserichtung, auch gegen die Bereichstexte (Kreuzgang,
# 11.12.2026: Lilien, Rosen, Mischung, Rittersporn landeten oben links, oben rechts, unten links, unten rechts).
def haupttext(zustand, regionen, dazu=""):
    rs = sorted(regionen, key=lambda r: r["y"] + r["h"] / 2)
    zeilen = []
    for r in rs:
        if zeilen and abs(r["y"] + r["h"] / 2 - (zeilen[-1][0]["y"] + zeilen[-1][0]["h"] / 2)) < 110:
            zeilen[-1].append(r)
        else:
            zeilen.append([r])
    teile = []
    for i, z in enumerate(zeilen):
        z.sort(key=lambda r: r["x"])
        hoehe = "at the top" if i == 0 and len(zeilen) > 1 else ("at the bottom" if i == len(zeilen) - 1 and len(zeilen) > 1 else "")
        for r in z:
            mx = r["x"] + r["w"] / 2
            seite = "left" if mx < 440 else ("right" if mx > 584 else "middle")
            wo = (hoehe + " " + seite).strip() if hoehe else ("on the " + seite)
            teile.append(wo + ", " + r["text"].replace(", gouache storybook painting", ""))
    return (KOPF[zustand] + "from top to bottom: " + "; ".join(teile) + (("; " + dazu) if dazu else "") +
            ". Around them the garden stays exactly as it is. No people, no animals, no text.")

def fenster_waehlen(beete, H, gemalt_ab=0):
    """Fenster so legen, dass jedes Beet ganz in einem liegt (von unten nach oben), nur im schon gemalten Teil."""
    rest = sorted(beete, key=lambda f: -kasten(f)[3])
    out = []
    while rest:
        unten = min(H, kasten(rest[0])[3] + 60)
        y0 = min(max(gemalt_ab, unten - FH), H - FH)
        drin = [f for f in rest if kasten(f)[1] >= y0 + 30 and kasten(f)[3] <= y0 + FH - 30]
        out.append((int(y0), drin))
        rest = [f for f in rest if f not in drin]
    return out

if __name__ == "__main__":
    cmd, ordner = sys.argv[1], sys.argv[2]
    plan = json.load(open(f"{ordner}/plan.json", encoding="utf-8"))
    H = plan["hoehe"]
    if os.path.exists(f"{ordner}/zonen.json"):           # Zonen nach dem Bild statt nach dem Plan
        zonen = json.load(open(f"{ordner}/zonen.json", encoding="utf-8"))
        for f in plan["beete"]:
            f.update(zonen.get(f["station"], {}))
    if cmd == "vorbereiten":
        bereiche = json.load(open(sys.argv[3], encoding="utf-8"))["bereiche"]
        zustand, name, rest = sys.argv[4], sys.argv[5], sys.argv[6:]
        flaechen, dazu, nur = [], "", []
        while rest:
            a = rest.pop(0)
            if a == "--flaeche": flaechen.append([int(rest.pop(0)) for _ in range(4)])
            elif a == "--dazu": dazu = rest.pop(0)
            else: nur.append(a)
        weg = np.asarray(Image.open(f"{ordner}/objekte.png")) == 100
        texte = {bt["station"]: bt for b in bereiche for bt in b["beete"]}
        def text(st): return texte[st]["text"] if zustand == "voll" else texte[st].get(zustand)
        beete = [f for f in plan["beete"] if text(f["station"]) and (not nur or f["station"] in nur)]
        gemalt = Image.open(f"{ordner}/gemalt.png").convert("RGB")
        kanten = Image.open(f"{ordner}/kanten.png").convert("L")
        os.makedirs("steuer", exist_ok=True); os.makedirs("roh", exist_ok=True)
        alpha = np.asarray(Image.open(f"{ordner}/gemalt.png").convert("RGBA"))[:, :, 3]
        gemalt_ab = int(np.argmax(alpha.max(1) > 0))
        for k, (y0, drin) in enumerate(fenster_waehlen(beete, H, gemalt_ab)):
            maske = Image.new("L", (1024, FH), 0)
            kt = kanten.crop((0, y0, 1024, y0 + FH))
            for f in drin:
                maske = Image.fromarray(np.maximum(np.asarray(maske), np.asarray(zonenmaske(f, y0, FH))))
                if f["art"] == "baum" and zustand != "voll":
                    # kahler Baum: Kronenumriss weg, nur Stamm und Äste ohne Laub
                    krone = zonenmaske(f, y0, FH, rand=4)
                    stamm = Image.new("L", (1024, FH), 0)
                    r = f["rx"]; sx = f.get("stamm_x", f["cx"])
                    ImageDraw.Draw(stamm).rectangle(
                        [sx - r * 0.2, f["cy"] + r * 0.15 - y0, sx + r * 0.2, f.get("stamm_bis", f["cy"] + r * 0.85) - y0], fill=255)
                    leer = np.asarray(krone) > 0   # nicht „weg“: das ist der Weg (Fehler bis 12.12.2026)
                    leer &= ~(np.asarray(stamm) > 0)
                    a = np.asarray(kt).copy(); a[leer] = 0; kt = Image.fromarray(a)
                    gerust = Image.new("L", (1024, FH), 0)
                    kahler_baum(ImageDraw.Draw(gerust), f.get("stamm_x", f["cx"]), f["cy"] - y0, r, f["seed"],
                                fuss=f["stamm_bis"] - y0 - 10 if "stamm_bis" in f else None)
                    kt = Image.fromarray(np.maximum(np.asarray(kt), np.asarray(gerust.filter(ImageFilter.GaussianBlur(1.2)))))
                t = text(f["station"]) or ""
                if zustand == "frisch" and f["art"] != "baum" and "leafless" in t and ("shrub" in t or "tree" in t):
                    wegrand = np.asarray(Image.fromarray((weg[y0:y0 + FH] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))) > 0
                    a = np.asarray(kt).copy(); a[(np.asarray(zonenmaske(f, y0, FH, rand=4)) > 0) & ~wegrand] = 0; kt = Image.fromarray(a)
                    gerust = Image.new("L", (1024, FH), 0)
                    kahle_straeucher(ImageDraw.Draw(gerust), (np.asarray(zonenmaske(f, y0, FH)) > 0) & ~wegrand,
                                     f.get("anzahl", 3) + 1, f["seed"], baum="tree" in t)
                    kt = Image.fromarray(np.maximum(np.asarray(kt), np.asarray(gerust.filter(ImageFilter.GaussianBlur(1.2)))))
                if zustand == "jung" and f.get("gerust_jung"):
                    wegrand = np.asarray(Image.fromarray((weg[y0:y0 + FH] * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))) > 0
                    innen = np.asarray(zonenmaske(f, y0, FH, rand=0)) > 0
                    a = np.asarray(kt).copy()
                    rand_weg = innen & ~np.asarray(Image.fromarray((innen * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))) > 0
                    a[innen & ~rand_weg & ~wegrand] = 0; kt = Image.fromarray(a)     # Inneres leeren, Beetrand bleibt
                    gerust = Image.new("L", (1024, FH), 0)
                    junges_gerust(ImageDraw.Draw(gerust), np.asarray(Image.fromarray((innen & ~wegrand).astype(np.uint8) * 255)
                                  .filter(ImageFilter.MinFilter(9))) > 0, f["gerust_jung"], f["seed"])
                    kt = Image.fromarray(np.maximum(np.asarray(kt), np.asarray(gerust.filter(ImageFilter.GaussianBlur(1.0)))))
                if f.get("bereich") == "weinberg" and f.get("form") == "band" and zustand == "frisch":
                    kt = rebstoecke(kt, zonenmaske(f, y0, FH), f["seed"])
            for x0f, y0f, x1f, y1f in flaechen:
                if y0f >= y0 and y1f <= y0 + FH:
                    m = np.asarray(maske).copy()
                    feld = np.zeros_like(m, dtype=bool); feld[y0f - y0:y1f - y0, x0f:x1f] = True
                    feld &= ~weg[y0:y0 + FH]                     # den Weg nie neu malen
                    m[feld] = 255; maske = Image.fromarray(m)
            Image.fromarray(np.asarray(maske)).save(f"roh/{name}-z{k}-maske.png")
            bild = gemalt.crop((0, y0, 1024, y0 + FH)).convert("RGBA")
            bild.putalpha(Image.fromarray(255 - np.asarray(maske)))
            # 256 Farben: ein Sechstel der Dateigröße (die Bilder liegen im Repository, der Space lädt sie
            # von dort). Es ist nur Umgebung, die Abweichung (etwa 5 Stufen) gleicht ton_angleich aus.
            bild.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(
                f"steuer/{name}-z{k}-bild.png", optimize=True)
            kt.save(f"steuer/{name}-z{k}-kanten.png")
            regionen = []
            for f in drin:
                x0, ya, x1, yb = kasten(f)
                regionen.append({"text": text(f["station"]) + ", gouache storybook painting", "x": max(0, int(x0)) // 8 * 8,
                                 "y": max(0, int(ya - y0)) // 8 * 8, "w": int(min(1024, x1) - max(0, x0)) // 8 * 8,
                                 "h": int(min(FH, yb - y0) - max(0, ya - y0)) // 8 * 8, "staerke": 1.0})
            auftrag = {"aufgabe": "inpaint", "bild_datei": f"steuer/{name}-z{k}-bild.png", "seed": 11 + k, "anzahl": 2,
                       "text": haupttext(zustand, regionen, dazu),
                       "steuer": [{"art": "HED", "datei": f"steuer/{name}-z{k}-kanten.png", "staerke": 0.7}],
                       "bereiche": regionen[:10]}
            json.dump(auftrag, open(f"roh/{name}-z{k}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            json.dump({"y0": y0, "zustand": zustand, "stationen": [f["station"] for f in drin]},
                      open(f"roh/{name}-z{k}.meta.json", "w"))
            print(k, y0, zustand, [f["station"] for f in drin])
    elif cmd == "neutext":
        # python zustand.py neutext <plan> <name> <k> <seed> <ziel>: gleicher Auftrag, Haupttext in Leserichtung
        # [bereiche.json]: Beettexte neu von dort holen (Reihenfolge der Bereiche = Stationen im Auftrag)
        name, k, seed, ziel = sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
        a = json.load(open(f"roh/{name}-z{k}.json", encoding="utf-8"))
        meta = json.load(open(f"roh/{name}-z{k}.meta.json"))
        dazu = a["text"].split(". Around them")[0].split(": ", 1)[1].split("; ")
        texte = [r["text"].replace(", gouache storybook painting", "") for r in a["bereiche"]]
        dazu = "; ".join(t for t in dazu if t not in texte and not t.startswith("from top to bottom"))
        if len(sys.argv) > 7:
            tx = {bt["station"]: bt for b in json.load(open(sys.argv[7], encoding="utf-8"))["bereiche"] for bt in b["beete"]}
            for r, st in zip(a["bereiche"], meta["stationen"]):
                t = tx[st]["text"] if meta["zustand"] == "voll" else tx[st].get(meta["zustand"])
                r["text"] = t + ", gouache storybook painting"
        a["text"] = haupttext(meta["zustand"], a["bereiche"], dazu); a["seed"] = seed
        json.dump(a, open(ziel, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(a["text"])
    elif cmd == "einsetzen":
        # [--nur st1,st2]: nur diese Beete aus dem Bild nehmen (je Beet die bessere Variante wählen)
        name, k, bild = sys.argv[3], int(sys.argv[4]), sys.argv[5]
        nur = sys.argv[sys.argv.index("--nur") + 1].split(",") if "--nur" in sys.argv else None
        meta = json.load(open(f"roh/{name}-z{k}.meta.json"))
        y0, zustand = meta["y0"], meta["zustand"]
        neu = Image.open(bild).convert("RGB").resize((1024, FH), Image.LANCZOS)
        alle = Image.new("L", (1024, FH), 0)
        for f in plan["beete"]:
            if f["station"] in meta["stationen"]:
                alle = Image.fromarray(np.maximum(np.asarray(alle), np.asarray(zonenmaske(f, y0, FH))))
        neu = ton_angleich(neu, Image.open(f"{ordner}/gemalt.png").crop((0, y0, 1024, y0 + FH)), alle)
        os.makedirs(f"{ordner}/zustand", exist_ok=True)
        lagen_pfad = f"{ordner}/zustand/lagen.json"
        lagen = json.load(open(lagen_pfad)) if os.path.exists(lagen_pfad) else {}
        for f in plan["beete"]:
            if f["station"] not in meta["stationen"] or (nur and f["station"] not in nur): continue
            m = zonenmaske(f, y0, FH).filter(ImageFilter.GaussianBlur(5))
            m = Image.fromarray(np.minimum(np.asarray(m), np.asarray(zonenmaske(f, y0, FH)))).filter(ImageFilter.GaussianBlur(2))
            x0, ya, x1, yb = [int(v) for v in kasten(f)]
            x0, x1 = max(0, x0), min(1024, x1); ya, yb = max(y0, ya), min(y0 + FH, yb)
            ebene = neu.crop((x0, ya - y0, x1, yb - y0)).convert("RGBA")
            ebene.putalpha(m.crop((x0, ya - y0, x1, yb - y0)))
            ebene.save(f"{ordner}/zustand/{f['station']}-{zustand}.png")
            lagen.setdefault(f["station"], {})[zustand] = [x0, ya, x1 - x0, yb - ya]
            print(f["station"], zustand, [x0, ya, x1 - x0, yb - ya])
        json.dump(lagen, open(lagen_pfad, "w"), indent=1)
    elif cmd == "einbacken":
        name, k, bild = sys.argv[3], int(sys.argv[4]), sys.argv[5]
        nur = sys.argv[sys.argv.index("--nur") + 1].split(",") if "--nur" in sys.argv else None
        meta = json.load(open(f"roh/{name}-z{k}.meta.json"))
        y0 = meta["y0"]
        neu = Image.open(bild).convert("RGB").resize((1024, FH), Image.LANCZOS)
        maske = Image.open(f"roh/{name}-z{k}-maske.png").convert("L")
        neu = ton_angleich(neu, Image.open(f"{ordner}/gemalt.png").crop((0, y0, 1024, y0 + FH)), maske)
        if nur:                                    # nur die Zonen dieser Beete (mit etwas Rand) übernehmen
            z = Image.new("L", (1024, FH), 0)
            for f in plan["beete"]:
                if f["station"] in nur:
                    z = Image.fromarray(np.maximum(np.asarray(z), np.asarray(zonenmaske(f, y0, FH, extra=10))))
            maske = Image.fromarray(np.minimum(np.asarray(maske), np.asarray(z)))
        # weicher Rand nach innen: außen bleibt das alte Bild genau stehen
        m = Image.fromarray(np.minimum(np.asarray(maske.filter(ImageFilter.GaussianBlur(5))), np.asarray(maske)))
        m = m.filter(ImageFilter.GaussianBlur(2))
        pfad = f"{ordner}/gemalt.png"
        g = Image.open(pfad).convert("RGBA")
        alt = g.crop((0, y0, 1024, y0 + FH))
        teil = Image.composite(neu.convert("RGBA"), alt, m)
        g.paste(teil, (0, y0)); g.save(pfad)
        print("eingebacken", name, k, y0, meta["stationen"])
    elif cmd == "vorschau":
        standard, einzeln = sys.argv[3], dict(a.split("=") for a in sys.argv[4:])
        g = Image.open(f"{ordner}/gemalt.png").convert("RGBA")
        lagen = json.load(open(f"{ordner}/zustand/lagen.json"))
        for st, z in lagen.items():
            want = einzeln.get(st, standard)
            if want not in z: want = "frisch" if want == "jung" and "frisch" in z else want
            if want in z:
                x, y, w, h = z[want]
                g.alpha_composite(Image.open(f"{ordner}/zustand/{st}-{want}.png"), (x, y))
        g.convert("RGB").save(f"{ordner}/vorschau-{standard}.png"); print("vorschau", standard)
