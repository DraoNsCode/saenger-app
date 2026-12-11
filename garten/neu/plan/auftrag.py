# Baut json_params für RioShiina/ImageGen (ImageGen_run): Z-Image-Turbo malt ein Steuerbild aus.
#   python auftrag.py <auftrag.json> [commit]   -> gibt {"json_params": "..."} aus
# auftrag.json: {"aufgabe": "txt2img"|"img2img"|"inpaint", "breite", "hoehe", "text", "kanten": url,
#                "staerke": 0.75, "art": "HED", "bild": url, "denoise": 0.9, "seed": 42, "anzahl": 2,
#                "bereiche": [{"text", "x", "y", "w", "h", "staerke"}]}
import json, sys
STIL = ("Opaque gouache storybook illustration, thick matte paint, visible broad brush strokes, rich warm colors, "
        "simplified rounded shapes, calm large areas of smooth matte color, no outlines, soft natural light. Seen from high above at a steep angle like a bird, "
        "looking down onto one long hillside monastery garden; no sky, no horizon, no vanishing point. ")
# Oberstes Fenster (Kapelle): Der Hügel endet, darüber Abendhimmel (Daniel, 01.12.2026: Kapelle von der Seite vor dem Abendhimmel)
STIL_HIMMEL = ("Opaque gouache storybook illustration, thick matte paint, visible broad brush strokes, rich warm colors, "
        "simplified rounded shapes, calm large areas of smooth matte color, no outlines, soft natural light. Seen from high above at a steep angle like a bird, "
        "looking down onto the top of a long hillside monastery garden; at the very top of the picture the hill ends against a warm golden evening sky. ")
NEIN = "text, letters, people, animals, birds, sky, horizon, photo, 3d render, outlines, ink lines, blurry"
a = json.load(open(sys.argv[1], encoding="utf-8"))
# Dateien im Repository: Adresse über raw.githubusercontent.com mit voller Commit-Kennung (Argument 2)
ROH = "https://raw.githubusercontent.com/DraoNsCode/saenger-app/{}/garten/neu/plan/{}"
if len(sys.argv) > 2:
    for k in a.get("steuer", []):
        if "datei" in k: k["url"] = ROH.format(sys.argv[2], k["datei"])
    if "bild_datei" in a: a["bild"] = ROH.format(sys.argv[2], a["bild_datei"])
p = {"task_type": a.get("aufgabe", "txt2img"), "model": "Tongyi-MAI/Z Image Turbo",
     "prompt": (STIL_HIMMEL if a.get("himmel") else STIL) + a["text"], "negative_prompt": NEIN + (", " + a["nein_extra"] if a.get("nein_extra") else ""), "seed": a.get("seed", 42),
     "batch_size": a.get("anzahl", 1), "async_execution": True,
     "zero_gpu_duration": a.get("gpu", 40 + 10 * a.get("anzahl", 1))}
if p["task_type"] == "txt2img":
    p["width"], p["height"] = a["breite"], a["hoehe"]
if "bild" in a:
    p["image"] = a["bild"]
if "denoise" in a:
    p["denoise"] = a["denoise"]
if "steps" in a:
    p["steps"] = a["steps"]
kette = []
for k in a.get("steuer", []):
    kette.append({"injector_type": "controlnet", "type": k.get("art", "HED"),
                  "series": "alibaba-pai Controlnet Union 2.1 8steps", "image": k["url"], "strength": k.get("staerke", 0.75)})
for r in a.get("bereiche", []):
    kette.append({"injector_type": "conditioning", "prompt": r["text"], "x": r["x"], "y": r["y"],
                  "width": r["w"], "height": r["h"], "strength": r.get("staerke", 1.0)})
if kette:
    p["chain"] = kette
print(json.dumps({"json_params": json.dumps(p, ensure_ascii=False)}, ensure_ascii=False))
