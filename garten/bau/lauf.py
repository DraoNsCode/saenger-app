# Ansichtsseite aus allen fertigen Bereichen bauen (22.12.2026, Vorschlag von Claude): python garten/bau/lauf.py -> geruest/garten-bisher.html
# Reihenfolge und Namen aus liste.json, Ebenen aus teile/<name>/plan.json, Überlappung aus verbinden.py. Fehlt ein Bereich dazwischen, steht dort eine Lücke.
import json, os, re, zlib
from datetime import datetime
from verbinden import VERBUND
from gesamt import ORDNER
liste = json.load(open("garten/bau/liste.json", encoding="utf-8"))["bereiche"]; namen = {n + 1: b["name"] for n, b in enumerate(liste)}; namen[15] = "Kapelle"
da = [n for n in sorted(ORDNER, reverse=True) if os.path.exists(f"garten/bau/teile/{ORDNER[n]}/plan.json")]
z = []
for k, n in enumerate(da):
    o = ORDNER[n]; q = f"../garten/bau/teile/{o}"; hinten = k > 0 and da[k - 1] == n + 1
    if k and not hinten: z.append('  <p class="luecke">' + ", ".join(namen[m] for m in range(da[k - 1] - 1, n, -1)) + ": noch nicht gemalt</p>")
    z.append(f'  <section class="bereich" data-name="{namen[n]}" aria-label="{namen[n]}" style="--ueber:{VERBUND[o]["ueber"] if hinten else 0}">'); z.append(f'    <img class="grund{" vorn" if hinten else ""}" src="{q}/grund.webp" alt="" loading="lazy">')
    if hinten: z.append(f'    <img class="oben" src="{q}/oben.webp" alt="" loading="lazy">')
    z += [f'    <img class="lage" data-art="{e["art"]}" src="{q}/{e["name"]}.webp" alt="" loading="lazy" style="--x:{e["x"]};--y:{e["y"]};--b:{e["b"]};--h:{e["h"]}">' for e in json.load(open(f"garten/bau/teile/{o}/plan.json", encoding="utf-8"))["ebenen"]]; z.append("  </section>")
v = open("geruest/garten-drei.html", encoding="utf-8").read().replace("\r\n", "\n"); t = v[:v.index('<div class="garten">')] + '<div class="garten">\n' + "\n".join(z) + "\n</div>\n" + v[v.index('<div class="text">'):]
t = t.replace("<title>Garten: drei Bereiche am Stück</title>", "<title>Garten: alles bisher Gemalte</title>").replace("/* Probe von Claude, 22.12.2026 (GARTEN-PLAN.md, Abschnitt 3). Nicht Teil der App. */", "/* Erzeugt von garten/bau/lauf.py, nicht von Hand ändern. Probe von Claude (GARTEN-PLAN.md, Abschnitt 3), nicht Teil der App. */\n.luecke { margin: 0; padding: 36px 16px; text-align: center; color: var(--tinte-2); }")
t = t.replace("width: calc(var(--b) * 100cqw / 1024); opacity: 0;", "width: calc(var(--b) * 100cqw / 1024); aspect-ratio: var(--b) / var(--h); opacity: 0;")
t = re.sub(r"<h1>.*?</p>", f'<h1>Alles bisher Gemalte</h1>\n  <p>Von unten nach oben: {", ".join(namen[n] for n in reversed(da))}. Tippe oben auf die Knöpfe und lass den Garten wachsen. Die Seite rollt jedes Mal zu der Stelle, die sich verändert.</p>', t, flags=re.S)
alt = """const fertig = [...b.querySelectorAll('[data-art="freiwillig"]')].every(e => e.classList.contains('da'));"""; assert alt in t      # Die Kapelle hat keine eigenen freiwilligen Übungen: Rosen und Tauben kommen, wenn im ganzen Garten alles geschafft ist
t = t.replace(alt, """const eigene = [...b.querySelectorAll('[data-art="freiwillig"]')], fertig = (eigene.length ? eigene : frei).every(e => e.classList.contains('da'));""")
# Neue Bilder heißen wie die alten. Die Prüfsumme in der Adresse sorgt dafür, dass der Browser sie wirklich neu lädt; der Stand steht oben auf der Seite.
t = re.sub(r'src="\.\./(garten/bau/teile/[^"?]+)"', lambda m: f'src="../{m[1]}?v={zlib.crc32(open(m[1], "rb").read()):08x}"', t)
wo = "Der Weg beginnt unten. Scrolle nach oben."; assert t.count(wo) == 2; t = t.replace(wo, f"Stand {datetime.now():%d.%m., %H:%M} Uhr. Der Weg beginnt unten.")
alt = "zeige(); unten(); addEventListener("; assert alt in t; t = t.replace(alt, "if (location.hash === '#voll') { p = pflicht.length; f = frei.length; }     // Link, der gleich den fertigen Garten zeigt\n" + alt)
open("geruest/garten-bisher.html", "w", encoding="utf-8", newline="\n").write(t); print(len(da), "Bereiche:", ", ".join(namen[n] for n in da))
