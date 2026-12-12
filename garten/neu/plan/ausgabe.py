# Ausgabe für die App: das gemalte Bild in WebP-Kacheln, die Ebenen „frisch“ und „jung“ je Beet als WebP und eine
# garten.json mit Lage der Kacheln, Stationen, Ebenen und Bereiche (Vorschlag von Claude, 11.12.2026).
#   python ausgabe.py <plan> <ziel> [--daten]   etwa: python ausgabe.py garten1 ../web
#   --daten: nur garten.json neu schreiben, die Bilder bleiben (nach Änderungen an zonen.json oder plan.json)
# „voll“ ist ins Bild eingebacken. Die App legt je Beet „frisch“ oder „jung“ darüber (js/views/garten-neu.js).
# Kacheln überlappen um UEBER Pixel, damit beim Skalieren keine Haarlinie zwischen zwei Kacheln bleibt.
import json, os, sys
from PIL import Image

KACHEL, UEBER, QUALI = 1024, 2, 82

# Platz für das Schild eines Bereichs: am unteren Ende (man kommt von unten), links oder rechts, ohne ein Beet
# oder einen Stationsstein zu verdecken und ohne den Weg (sonst verdeckt es den Übergang). Maße fürs Handy (375 Punkte
# breit, 1 Punkt = 2,73 Bildpunkte): Das Schild ist höchstens 44 % breit (lange Namen brechen um, css/app.css
# .gn .gb-schild) und bis 58 Punkte hoch. Auf breiteren Schirmen ist es im Verhältnis kleiner. Ergebnis: Mitte des
# Schilds (y) und Seite.
def schildplatz(b, plan, zonen, stationen):
    k = 1024 / 375
    hoch, breit = 58 * k, 0.44 * 1024
    beete, steine, weg = [], [], []
    for f in plan["beete"]:
        for umriss in (f.get("umriss"), zonen.get(f["station"], {}).get("zone")):
            if not umriss: continue
            teile = umriss if isinstance(umriss[0][0], (list, tuple)) else [umriss]
            xs = [q[0] for t in teile for q in t]; ys = [q[1] for t in teile for q in t]
            beete.append((min(xs) - 8, min(ys) - 8, max(xs) + 8, max(ys) + 8))
    for s in stationen:
        steine.append((s["x"] - 70, s["y"] - 70, s["x"] + 70, s["y"] + 70))
    rand = plan["wegbreite"] / 2 + 12
    for x, y in plan["weg"][::3]:
        weg.append((x - rand, y - 14, x + rand, y + 14))
    y0, y1 = b["y"]
    # zuerst im eigenen Bereich direkt über der Grenze (am Eingang), dann auf der Grenze, dann weiter hinauf
    unten = int(min(y1, plan["hoehe"]) - hoch / 2 - 10)
    eingang = list(range(unten, int(y1 - 0.4 * (y1 - y0)), -10)) + list(range(int(y1 + 20), int(y1 + 70), 10))
    weiter_oben = list(range(int(y1 - 0.4 * (y1 - y0)), int(y0 + hoch), -10))
    def deckt(r, hs):
        return sum(max(0, min(r[2], h[2]) - max(r[0], h[0])) * max(0, min(r[3], h[3]) - max(r[1], h[1])) for h in hs)
    def suche(reihe, muss_frei, moeglichst_frei):
        bester = None
        for y in reihe:
            if y + hoch / 2 > plan["hoehe"]: continue
            for seite, x0 in (("links", 10 * k), ("rechts", 1024 - 10 * k - breit)):
                r = (x0, y - hoch / 2, x0 + breit, y + hoch / 2)
                if deckt(r, muss_frei): continue
                d = deckt(r, moeglichst_frei)
                if bester is None or d < bester[0]: bester = (d, {"y": y, "seite": seite})
                if d == 0: return bester[1]
        return bester and bester[1]
    # Erst ein ganz freier Platz (Eingang, dann weiter oben). Gibt es keinen (Kreuzgang: Beete und Steine dicht), am
    # Eingang der Platz, der am wenigsten Beet deckt, zur Not auch Weg, nie einen Stein (frische Prüfung, 12.12.2026:
    # „9 Zusammenklang“ lag über der Tippfläche eines Steins).
    for reihe, muss_frei, moeglichst_frei in ((eingang + weiter_oben, steine + weg + beete, []),
                                              (eingang, steine + weg, beete), (eingang, steine, weg + beete),
                                              (weiter_oben, steine, weg + beete)):
        platz = suche(reihe, muss_frei, moeglichst_frei)
        if platz: return platz
    return {"y": int(y1 - hoch), "seite": "links"}

def main(ordner, ziel, nur_daten=False):
    os.makedirs(ziel, exist_ok=True)
    for alt in ([] if nur_daten else os.listdir(ziel)):                      # alte Ausgabe weg, sonst bleiben verwaiste Ebenen liegen
        if alt.endswith(".webp") or alt == "garten.json": os.remove(os.path.join(ziel, alt))
    plan = json.load(open(f"{ordner}/plan.json", encoding="utf-8"))
    bild = Image.open(f"{ordner}/gemalt.png").convert("RGB")
    B, H = bild.size
    kacheln, groesse = [], 0
    for i, y in enumerate(range(0, H, KACHEL)):
        h = min(KACHEL + UEBER, H - y)
        name = f"kachel-{i:02d}.webp"
        if not nur_daten: bild.crop((0, y, B, y + h)).save(os.path.join(ziel, name), quality=QUALI, method=6)
        kacheln.append({"datei": name, "y": y, "h": h}); groesse += os.path.getsize(os.path.join(ziel, name))
    lagen = json.load(open(f"{ordner}/zustand/lagen.json"))
    ebenen = {}
    for st, je in sorted(lagen.items()):
        for zustand, lage in je.items():
            quelle = f"{ordner}/zustand/{st}-{zustand}.png"
            if not os.path.exists(quelle): continue
            name = f"{st}-{zustand}.webp"
            if not nur_daten: Image.open(quelle).save(os.path.join(ziel, name), quality=QUALI, method=6)
            ebenen.setdefault(st, {})[zustand] = {"datei": name, "lage": lage}
            groesse += os.path.getsize(os.path.join(ziel, name))
    zonen = json.load(open(f"{ordner}/zonen.json", encoding="utf-8"))
    stationen = []
    for s in plan["stationen"]:
        x, y = zonen.get(s["station"], {}).get("stelle", (s["x"], s["y"]))
        stationen.append({"id": s["station"], "x": round(x), "y": round(y)})
    daten = {
        "_hinweis": "Erzeugt von garten/neu/plan/ausgabe.py, nicht von Hand ändern.",
        "breite": B, "hoehe": H, "kacheln": kacheln,
        "stationen": stationen,
        "ebenen": ebenen,
        "bereiche": [dict(id=b["id"], ort=b["ort"], y=b["y"], schild=schildplatz(b, plan, zonen, stationen)) for b in plan["bereiche"]],
    }
    json.dump(daten, open(os.path.join(ziel, "garten.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    fehlt = [s["station"] for s in plan["stationen"] if "frisch" not in ebenen.get(s["station"], {})]
    print(len(kacheln), "Kacheln,", sum(len(v) for v in ebenen.values()), "Ebenen,", round(groesse / 1e6, 2), "MB")
    print("ohne frisch:", fehlt)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], "--daten" in sys.argv)
