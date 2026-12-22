# Ebenen aus plan.json in die Probeseiten schreiben (22.12.2026): python garten/bau/seite.py teich | rosen | drei
# drei = Rosengarten, Heckengarten und Seerosenteich übereinander (vorher verbinden.py)
import json, re, sys
def ebenen(n): return json.load(open(f"garten/bau/teile/{n}/plan.json", encoding="utf-8"))["ebenen"]
def zeile(n, e, ein="  "): return f'{ein}<img class="lage" data-art="{e["art"]}" src="../garten/bau/teile/{n}/{e["name"]}.webp" alt="" style="--x:{e["x"]};--y:{e["y"]};--b:{e["b"]}">\n'
for n in sys.argv[1:]:
    p = f"geruest/garten-{n}.html"; t = open(p, encoding="utf-8", newline="").read(); nl = "\r\n" if "\r\n" in t else "\n"; t = t.replace("\r\n", "\n")
    if n == "drei":
        sys.path.insert(0, "garten/bau"); from verbinden import VERBUND
        z = ""; ueber = 0; namen = {"teich": "Seerosenteich", "hecken": "Heckengarten", "rosen": "Rosengarten"}
        for b, name in namen.items():
            z += f'  <section class="bereich" data-name="{name}" aria-label="{name}" style="--ueber:{ueber}">\n    <img class="grund{" vorn" if b in VERBUND else ""}" src="../garten/bau/teile/{b}/grund.webp" alt="">\n'
            if b in VERBUND: z += f'    <img class="oben" src="../garten/bau/teile/{b}/oben.webp" alt="">\n'
            z += "".join(zeile(b, e, "    ") for e in ebenen(b)) + "  </section>\n"; naechster = {"teich": "hecken", "hecken": "rosen"}.get(b); ueber = VERBUND[naechster]["ueber"] if naechster else 0
        t, k = re.subn(r'(?s)(<div class="garten"[^>]*>\n).*?(</div>)', lambda m: m[1] + z + m[2], t)
    else: t, k = re.subn(r'(?:  <img class="lage".*\n)+', lambda _: "".join(zeile(n, e) for e in ebenen(n)), t)
    assert k == 1; open(p, "w", encoding="utf-8", newline="").write(t.replace("\n", nl)); print(p)
