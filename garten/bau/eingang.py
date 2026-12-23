"""Bild für Anmelden, Stimmwahl und die Seitenleiste am PC: die Obstwiese in voller Blüte mit dem Tor (23.12.2026).
Setzt die fertigen Teile zusammen wie js/views/garten.js, malt nichts neu. Aus dem Ordner des Repositorys:
    node -e "import('./js/garten-daten.js').then(m=>console.log(JSON.stringify(m.BEREICHE.slice(0,2))))" | python garten/bau/eingang.py
Ergebnis: garten/streifen/eingang.webp (hoch, für breite Bildschirme) und eingang-klein.webp (das Tor, quer).
Hat sich das Bild geändert, den Dateien einen neuen Namen geben (css/app.css, js/vorrat.js), sie tragen keine Prüfsumme."""
import json
import sys

from PIL import Image

TEILE = "garten/bau/teile/"
OBEN_DECKT = 196  # wie in js/views/garten.js: darüber zeigt oben.webp die Grenze


def lade(bild):
    return Image.open(TEILE + bild.split("?")[0]).convert("RGBA")


obst, hof = json.loads(sys.stdin.buffer.read().decode("utf-8"))
bild = Image.new("RGB", (1024, 1856))
for b in (hof, obst):  # der untere Bereich liegt vorn
    y0 = b["y"] - obst["y"]
    grund = lade(b["grund"]).crop((0, OBEN_DECKT, 1024, 1856))
    bild.paste(grund, (0, y0 + OBEN_DECKT), grund)
    ebenen = [(lade(b["oben"]), (0, 0))] + [(lade(e["bild"]).resize(e["lage"][2:]), e["lage"][:2]) for e in b["ebenen"]]
    for teil, (x, y) in ebenen:
        bild.paste(teil, (x, y0 + y), teil)
bild.crop((0, 0, 1024, 1640)).save("garten/streifen/eingang.webp", quality=80, method=6)
bild.crop((0, 0, 1024, 640)).save("garten/streifen/eingang-klein.webp", quality=80, method=6)
