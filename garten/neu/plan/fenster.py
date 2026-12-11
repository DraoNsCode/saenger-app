# Malt den Lageplan in überlappenden Fenstern von unten nach oben aus (Vorschlag von Claude, 11.12.2026).
#
# Ein Fenster ist 1024 x 1536 groß. Fenster 0 ist unten und wird frei gemalt (txt2img), jedes weitere
# setzt das schon gemalte Bild fort: Der untere Teil (Überlappung) ist das fertige Bild, nur der Rest
# wird neu gemalt (inpaint). In beiden Fällen hält ControlNet die Kanten des Lageplans fest. So bestimmt
# der Plan Maßstab, Weg und Lage, und die KI malt nur aus. Die Naht liegt mitten in schon gemaltem Bild.
#
#   python fenster.py liste     <plan> <bereiche.json>
#   python fenster.py vorbereiten <plan> <bereiche.json> <k> <name>    -> steuer/<name>-f<k>-*.png, roh/<name>-f<k>.json
#   python fenster.py einsetzen <plan> <k> <bild.png>                   -> <plan>/gemalt.png
import json, sys, os, math
from PIL import Image, ImageFilter
import numpy as np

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

def text_fuer(plan, bereiche, y0, y1):
    """Beschreibung des Fensters: Bereiche von unten nach oben, je Bereich seine Beete in Wegrichtung."""
    teile = []
    for b in reversed(plan["bereiche"]):
        by0, by1 = b["y"]
        if by1 <= y0 or by0 >= y1: continue
        q = next(x for x in bereiche if x["id"] == b["id"])
        anteil = (min(by1, y1) - max(by0, y0)) / (y1 - y0)
        lage = "the lower part of the picture shows" if by1 >= y1 - 5 and by0 > y0 + 5 else \
               "the upper part of the picture shows" if by0 <= y0 + 5 and by1 < y1 - 5 else "the picture shows"
        beete = [f for f in plan["beete"] if f["bereich"] == b["id"] and y0 + 40 < f["cy"] < y1 - 40]
        bt = "; ".join(f"{'right' if f['seite'] > 0 else 'left'} of the path {f['text']}" for f in beete)
        teile.append(f"{lage.capitalize()} {q['beschreibung']}. {q['wegtext'].capitalize()} of even width winds through it" +
                     (f", beside it from bottom to top: {bt}." if bt else "."))
    return " ".join(teile) + " Calm and uncluttered, no people, no animals, no text."

def bereiche_fuer(plan, y0, y1):
    """Regionale Beschreibung je Beet (Rechteck im Fenster)."""
    out = []
    for f in plan["beete"]:
        if not (y0 < f["cy"] < y1): continue
        xs = [p[0] for p in f["umriss"]]; ys = [p[1] for p in f["umriss"]]
        x = max(0, min(xs) - 8); yy = max(0, min(ys) - y0 - 8)
        w = min(1024, max(xs) + 8) - x; h = min(y1 - y0, max(ys) - y0 + 8) - yy
        if f["art"] == "baum": h += f["rx"] * 0.8
        out.append({"text": f["text"] + ", gouache storybook painting", "x": int(x) // 8 * 8, "y": int(yy) // 8 * 8,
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
                   "bereiche": bereiche_fuer(plan, y0, y1)}
        if k > 0:
            g = Image.open(f"{ordner}/gemalt.png").convert("RGBA").crop((0, y0, 1024, y1))
            a = np.asarray(g)[:, :, 3].copy()
            # nur die Überlappung bleibt stehen, darüber wird neu gemalt
            neu_bis = y1 - y0 - UEB
            a[:neu_bis, :] = 0
            g.putalpha(Image.fromarray(a))
            g.save(f"steuer/{name}-f{k}-bild.png")
            auftrag.update({"aufgabe": "inpaint", "bild_datei": f"steuer/{name}-f{k}-bild.png"})
        json.dump(auftrag, open(f"roh/{name}-f{k}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"Fenster {k}: y {y0}..{y1}", "inpaint" if k else "txt2img")
    elif cmd == "einsetzen":
        k, bild = int(sys.argv[3]), sys.argv[4]
        y0, y1 = F[k]
        pfad = f"{ordner}/gemalt.png"
        g = Image.open(pfad).convert("RGBA") if os.path.exists(pfad) else Image.new("RGBA", (1024, H), (0, 0, 0, 0))
        neu = Image.open(bild).convert("RGBA").resize((1024, FH))
        # Übergang: in der Überlappung von alt (unten) nach neu (oben) blenden, 160 Bildpunkte breit,
        # ganz im schon gemalten Teil, damit eine Kante an der Maske nicht sichtbar wird
        m = np.full((FH, 1024), 255, np.uint8)
        if k > 0:
            ue = FH - UEB                     # Oberkante der Überlappung im Fenster
            for yy in range(FH):
                if yy >= ue + 220: m[yy] = 0
                elif yy >= ue + 60: m[yy] = int(255 * (1 - (yy - ue - 60) / 160))
        teil = g.crop((0, y0, 1024, y1))
        teil = Image.composite(neu, teil, Image.fromarray(m))
        g.paste(teil, (0, y0))
        g.save(pfad)
        print("eingesetzt", k, y0, y1)
