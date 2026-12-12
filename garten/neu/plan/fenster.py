# Malt den Lageplan in überlappenden Fenstern von unten nach oben aus (Vorschlag von Claude, 11.12.2026).
#
# Ein Fenster ist 1024 x 1536 groß, zwei Fenster überlappen sich um 576 Zeilen. Jedes Fenster wird für
# sich gemalt (txt2img), ControlNet hält die Kanten des Lageplans fest. So bestimmt der Plan Maßstab, Weg
# und Lage, und die KI malt nur aus. In der Überlappung malen beide Fenster dasselbe Stück Plan; naht.py
# gleicht dort den Farbton an und legt die Naht durch Boden und Weg, nie durch ein Beet oder einen Baum.
# (Erster Versuch: Fortsetzen per Inpaint. Der Weg lief nahtlos weiter, aber an der Maskenkante blieb
# ein harter, gerader Tonsprung, und angeschnittene Dinge wurden zu etwas anderem.)
#
#   python fenster.py liste     <plan> <bereiche.json>
#   python fenster.py vorbereiten <plan> <bereiche.json> <k> <name>    -> steuer/<name>-f<k>-*.png, roh/<name>-f<k>.json
#   python fenster.py einsetzen <plan> <k> <bild.png>                   -> <plan>/gemalt.png
import json, sys, os, math
from PIL import Image, ImageFilter
import numpy as np
import naht

FH, UEB = 1536, 576           # Fensterhöhe, Überlappung

def fenster(H):
    """Fenster von unten nach oben: (oben, unten). Das letzte stößt an den oberen Rand."""
    out, unten = [], H
    while True:
        oben = unten - FH
        if oben < 400: oben = 0          # kein winziges letztes Fenster
        out.append((oben, oben + FH))
        if oben == 0: break
        unten = oben + UEB
    return out

def merkmale_im_fenster(b, q, y0, y1):
    """Merkmale eines Bereichs (Grenze, Bach, feste Dinge), die in diesem Fenster liegen, mit Lagewort."""
    by0, by1 = b["y"]
    out = []
    for m in q.get("merkmale", []):
        if m.get("wo") == "grenze": a, z = by0 - 30, by0 + 30
        elif m.get("wo") == "ganz": a, z = max(by0, y0) + 40, min(by1, y1) - 40
        elif m.get("wo") == "teich": a, z = by1 - q["teich"]["oben"], by1 - q["teich"]["unten"]
        elif m.get("wo") == "himmel": a, z = by0, by0 + q["himmel"]
        elif m.get("wo") == "wasser":
            w = q["wasser"][0]; a, z = by1 - w["unten"] - w["hoehe"], by1 - w["unten"]
        else: a, z = by1 - m["u"][1], by1 - m["u"][0]
        if z < y0 + 30 or a > y1 - 30: continue
        # Flächen (Teich, Bach, Himmel) nur nennen, wenn genug davon im Bild ist, sonst bläht die KI sie auf
        # (ganz im Fenster, etwa der schmale Bach ganz unten, wird immer genannt)
        if m.get("wo") in ("teich", "wasser", "himmel", "ganz") and min(z, y1) - max(a, y0) < 150 and (a < y0 or z > y1): continue
        mitte = ((a + z) / 2 - y0) / (y1 - y0)
        lage = "near the top of the picture" if mitte < 0.3 else "near the bottom of the picture" if mitte > 0.7 else "in the middle of the picture"
        out.append(f"{lage.capitalize()} {m['text']}.")
    return out

def lagewort(by0, by1, y0, y1):
    """Wo ein Bereich im Fenster liegt, so genau, dass die KI einen schmalen Streifen nicht aufbläht."""
    anteil = (min(by1, y1) - max(by0, y0)) / (y1 - y0)
    oben, unten = by0 <= y0 + 5, by1 >= y1 - 5
    if oben and unten: return "the picture shows"
    if oben:
        return ("only a narrow strip along the very top edge of the picture shows" if anteil < 0.2 else
                "the top third of the picture shows" if anteil < 0.4 else "the upper part of the picture shows" if anteil < 0.6 else
                "most of the picture, all but its bottom edge, shows")
    if unten:
        return ("only a narrow strip along the very bottom edge of the picture shows" if anteil < 0.2 else
                "the bottom third of the picture shows" if anteil < 0.4 else "the lower part of the picture shows" if anteil < 0.6 else
                "most of the picture, all but its top edge, shows")
    return "the middle of the picture shows"

def text_fuer(plan, bereiche, y0, y1):
    """Beschreibung des Fensters: zuerst der größte Bereich, je Bereich Boden, Merkmale im Fenster und
    seine Beete in Wegrichtung (von unten nach oben)."""
    teile = []
    drin = [b for b in plan["bereiche"] if b["y"][1] > y0 and b["y"][0] < y1]
    drin.sort(key=lambda b: -(min(b["y"][1], y1) - max(b["y"][0], y0)))
    for b in drin:
        by0, by1 = b["y"]
        q = next(x for x in bereiche if x["id"] == b["id"])
        beete = [f for f in plan["beete"] if f["bereich"] == b["id"] and y0 + 40 < f["cy"] < y1 - 40]
        def wo(f):
            if f.get("form") == "band": return "on both sides of the path "
            if f.get("form") in ("bogen", "laube"): return "over the path "
            return f"{'right' if f['seite'] > 0 else 'left'} of the path "
        bt = "; ".join(wo(f) + f["text"] for f in beete)
        teile.append(f"{lagewort(by0, by1, y0, y1).capitalize()} {q['beschreibung']}" +
                     (f"; beside the path from bottom to top: {bt}." if bt else "."))
        teile += merkmale_im_fenster(b, q, y0, y1)
    # garten2 (12.12.2026): ein Boden und ein Weg für alle Bereiche, zuerst genannt
    return (GANZ + " ".join(teile) + " Calm and uncluttered, no people, no animals, no text.")

GANZ = ("One long monastery garden on a green meadow hillside: the same soft green meadow grass covers the ground "
        "everywhere, and the same sandy footpath of the same width winds up through all of it. ")

# Blickwinkel und Maßstab in jeder Region (frische Prüfung 11.12.2026: ohne das malte die KI je Bereich einen eigenen
# Winkel, Wiese und Rosen schräg von vorn, Terrassen und Irrgarten senkrecht von oben, Früchte und Gemüse riesig)
ANSICHT = (", seen from high above like a bird at the same steep angle as the whole garden: the tops of all things and a "
           "little of their front side, trees as round crowns with a short trunk, everything small and far away, "
           "gouache storybook painting")
# Regionen der Bereiche reichen um UEBERGANG Zeilen in den Nachbarbereich, damit Boden und Farben ineinander laufen
UEBERGANG = 160

def bereiche_fuer(plan, bereiche, y0, y1):
    """Regionale Beschreibung: je Gartenbereich sein Boden, je Beet sein Inhalt (Rechtecke im Fenster)."""
    out = []
    for b in plan["bereiche"]:
        by0, by1 = b["y"]
        a, z = max(by0 - UEBERGANG, y0), min(by1 + UEBERGANG, y1)
        if z - a < 120 + 2 * UEBERGANG and (min(by1, y1) - max(by0, y0)) < 120: continue
        q = next(x for x in bereiche if x["id"] == b["id"])
        out.append({"text": q["beschreibung"] + ANSICHT, "x": 0, "y": (a - y0) // 8 * 8,
                    "w": 1024, "h": (z - a) // 8 * 8, "staerke": 0.9})
    for f in plan["beete"]:
        if not (y0 < f["cy"] < y1): continue
        pts = [q for t in f.get("teile", [f["umriss"]]) for q in t]     # alle Teilstücke (Doppelbeet, Gruppe, Band)
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        x = max(0, min(xs) - 8); yy = max(0, min(ys) - y0 - 8)
        w = min(1024, max(xs) + 8) - x; h = min(y1 - y0, max(ys) - y0 + 8) - yy
        if f["art"] == "baum": h += f["rx"] * 0.8
        out.append({"text": f["text"] + ANSICHT, "x": int(x) // 8 * 8, "y": int(yy) // 8 * 8,
                    "w": int(w) // 8 * 8, "h": int(h) // 8 * 8, "staerke": 0.8})
    return out[:10]

if __name__ == "__main__":
    cmd, ordner = sys.argv[1], sys.argv[2]
    plan = json.load(open(f"{ordner}/plan.json", encoding="utf-8"))
    H = plan["hoehe"]; F = fenster(H)
    if cmd == "liste":
        for k, (a, b) in enumerate(F): print(k, a, b)
    elif cmd == "vorbereiten":
        bereiche = json.load(open(sys.argv[3], encoding="utf-8"))["bereiche"]
        k, name = int(sys.argv[4]), sys.argv[5]
        y0, y1 = F[k]
        os.makedirs("steuer", exist_ok=True)
        Image.open(f"{ordner}/kanten.png").crop((0, y0, 1024, y1)).save(f"steuer/{name}-f{k}-kanten.png")
        auftrag = {"aufgabe": "txt2img", "breite": 1024, "hoehe": FH, "anzahl": 2, "seed": 42 + k,
                   "text": text_fuer(plan, bereiche, y0, y1),
                   "steuer": [{"art": "HED", "datei": f"steuer/{name}-f{k}-kanten.png", "staerke": 0.75}],
                   "bereiche": bereiche_fuer(plan, bereiche, y0, y1)}
        if any(next(x for x in bereiche if x["id"] == b["id"]).get("himmel") and b["y"][0] < y1 and b["y"][0] + 400 > y0
               for b in plan["bereiche"]):
            auftrag["himmel"] = True
        json.dump(auftrag, open(f"roh/{name}-f{k}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"Fenster {k}: y {y0}..{y1}, {len(auftrag['bereiche'])} Regionen")
    elif cmd == "einsetzen":
        k, bild = int(sys.argv[3]), sys.argv[4]
        y0, y1 = F[k]
        pfad = f"{ordner}/gemalt.png"
        g = Image.open(pfad).convert("RGBA") if os.path.exists(pfad) else Image.new("RGBA", (1024, H), (0, 0, 0, 0))
        neu = np.asarray(Image.open(bild).convert("RGB").resize((1024, FH), Image.LANCZOS))
        if k > 0:
            ue = y1 - F[k - 1][0]          # Überlappung, beim obersten Fenster kleiner als UEB
            alt = np.asarray(g)[y1 - ue:y1, :, :3]
            obj = np.asarray(Image.open(f"{ordner}/objekte.png"))[y1 - ue:y1]
            neu, linie, werte = naht.zusammensetzen(alt, neu, obj)
            json.dump([int(v) + y0 for v in linie], open(f"{ordner}/naht-{k}.json", "w"))
            print("Naht", werte)
        teil = Image.fromarray(neu).convert("RGBA")
        g.paste(teil, (0, y0))
        g.save(pfad)
        print("eingesetzt", k, y0, y1)
