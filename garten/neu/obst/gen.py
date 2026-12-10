# Baut json_params fuer ImageGen_run (Ideogram 4). Aufruf: python gen.py <variante> [batch] [breite] [hoehe] [seed]
import json, sys
STIL = {
 "aesthetics": "fresh, bright, calm, cheerful spring morning, storybook, uncluttered",
 "lighting": "soft morning sunlight from the upper left, gentle short shadows",
 "medium": "painting",
 "art_style": "opaque gouache children's book illustration, thick matte paint, visible brush strokes, simplified rounded shapes, no outlines; seen from high above at a steep angle, no sky, no horizon, no vanishing point, everything at the top is as large as at the bottom",
 "color_palette": ["#A8CF6A","#7FB04A","#E9DDB5","#FFFFFF","#F4C6D0","#F2D04B","#6FA8D6","#8B5E3C"]
}
BEETE = {
 "tulpen": ([680,560,850,960], "Right of the path: a rectangular bed of brown soil with exactly five straight parallel rows of tulips, red, yellow and white, like five lines of music."),
 "osterglocken": ([640,40,800,420], "Left of the path: a round bed of brown soil full of yellow daffodils."),
 "margeriten": ([440,580,600,960], "Right of the path: an oval bed of brown soil full of white daisies with yellow centres."),
 "glocken": ([400,40,560,420], "Left of the path: an oval bed of brown soil full of purple bellflowers."),
 "vierfarben": ([200,590,360,950], "Right of the path: a round bed divided into four equal quarters of flowers, white, yellow, blue and pink."),
 "apfel": ([90,30,370,440], "Left of the path: one big old apple tree in full white and pink blossom, seen from above, its round crown casting a soft shadow."),
}
def caption(variante):
    hl = "A hand-painted storybook picture of a spring orchard meadow at the foot of a monastery garden, seen from high above: a brook with a small wooden footbridge at the bottom, one sandy footpath winding in gentle S-curves up through the meadow past six flower beds that alternate right and left, and a blossoming white hawthorn hedge at the top with a gap where the path leaves."
    bg = "Bright fresh green meadow grass fills the picture edge to edge, sprinkled with tiny white and yellow wild flowers. There is only this one path: no side paths, no cross paths, no fences, no walls. No sky, no horizon, no text, no people, no animals, no birds, no benches."
    el = [
     {"type":"obj","bbox":[0,0,90,1000],"desc":"A low blossoming white hawthorn hedge running across the top edge, with a gap in its middle where the path leaves the picture."},
     {"type":"obj","bbox":[880,0,1000,1000],"desc":"A clear blue brook flowing across the bottom edge, with a small plain wooden footbridge in the middle carrying the path."},
     {"type":"obj","bbox":[60,330,940,690],"desc":"One single sandy footpath of even width, plain sand without stones, from the footbridge up to the gap in the hedge in gentle S-curves, never straight, the same width at the bottom and at the top."},
    ] + [{"type":"obj","bbox":b,"desc":d} for b,d in BEETE.values()]
    if variante in ("c","d"):
        hl = "A hand-painted storybook picture of a lively spring orchard meadow at the foot of a monastery garden, seen from high above: a brook with a small wooden footbridge at the bottom, one sandy footpath swinging in wide lazy S-curves far to the left and far to the right up through the meadow, six flower patches of different shapes and sizes nestled into the curves of the path, alternating right and left, a few blossoming fruit trees scattered in the grass, and a blossoming white hawthorn hedge at the top with a gap where the path leaves."
        bg = "Bright fresh green meadow grass fills the picture edge to edge, with tufts of longer grass, tiny white and yellow wild flowers, three small blossoming cherry and pear trees near the left and right edges and two straw beehives on a little stand near the right edge. The flower patches are informal and organic, of different shapes and sizes, not in a grid, not symmetrical, each is a patch of dark loosened soil in the grass without any border. There is only this one path: no side paths, no cross paths, no fences, no walls. No sky, no horizon, no text, no people, no animals, no birds, no benches."
        el[2]["desc"] = "One single sandy footpath of even width, plain sand without stones, from the footbridge up to the gap in the hedge, swinging in wide lazy S-curves, never straight, the same width at the bottom and at the top."
        el[2]["bbox"] = [60,200,940,800]
        neu = {
         "tulpen": "Right of the path, in the outer side of a curve: a gently curved bed of soil with exactly five long parallel curved rows of tulips, red, yellow and white, like five lines of music.",
         "osterglocken": "Left of the path: an irregular kidney-shaped patch of soil full of yellow daffodils.",
         "margeriten": "Right of the path: a loose rounded drift of white daisies with yellow centres on a patch of soil.",
         "glocken": "Left of the path: a long curved patch of soil full of purple bellflowers following the curve of the path.",
         "vierfarben": "Right of the path: a small round bed divided into four equal quarters of flowers, white, yellow, blue and pink.",
         "apfel": "Left of the path: one big old gnarled apple tree in full white and pink blossom, seen from above, its round crown casting a soft shadow on the grass.",
        }
        for e, k in zip(el[3:], BEETE): e["desc"] = neu[k]
    if variante == "b":
        bg = bg.replace("sprinkled with tiny", "with two small blossoming cherry trees at the left and right edges and scattered tiny")
    return {"high_level_description":hl,"style_description":STIL,"compositional_deconstruction":{"background":bg,"elements":el}}
v = sys.argv[1]; batch = int(sys.argv[2]) if len(sys.argv)>2 else 4
W = int(sys.argv[3]) if len(sys.argv)>3 else 1024; H = int(sys.argv[4]) if len(sys.argv)>4 else 1536
seed = int(sys.argv[5]) if len(sys.argv)>5 else 42
p = {"task_type":"txt2img","model":"ideogram-ai/ideogram-4","async_execution":True,
     "prompt":json.dumps(caption(v),separators=(",",":"),ensure_ascii=False),
     "width":W,"height":H,"seed":seed,"batch_size":batch,"zero_gpu_duration":60+35*batch}
print(json.dumps({"json_params": json.dumps(p, ensure_ascii=False)}, ensure_ascii=False))
