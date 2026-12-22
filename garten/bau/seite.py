# Ebenen aus plan.json in die Probeseite schreiben (22.12.2026): python garten/bau/seite.py teich | rosen
import json, re, sys
for n in sys.argv[1:]:
    p = f"geruest/garten-{n}.html"; t = open(p, encoding="utf-8", newline="").read(); nl = "\r\n" if "\r\n" in t else "\n"; t = t.replace("\r\n", "\n")
    plan = json.load(open(f"garten/bau/teile/{n}/plan.json", encoding="utf-8"))["ebenen"]
    z = "".join(f'  <img class="lage" data-art="{e["art"]}" src="../garten/bau/teile/{n}/{e["name"]}.webp" alt="" style="--x:{e["x"]};--y:{e["y"]};--b:{e["b"]}">\n' for e in plan)
    t, k = re.subn(r'(?:  <img class="lage".*\n)+', lambda _: z, t); assert k == 1
    open(p, "w", encoding="utf-8", newline="").write(t.replace("\n", nl)); print(p, len(plan), "Ebenen")
