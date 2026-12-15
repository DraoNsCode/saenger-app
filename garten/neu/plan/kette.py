# Alle Rechenschritte am fertig gemalten Garten in der richtigen Reihenfolge (Vorschlag von Claude, 15.12.2026).
# Jeder Schritt rechnet von seinen Sicherungen in roh/vor-nachbessern/ aus; ein zweiter Lauf ändert nichts.
# Reihenfolge ist wichtig: kulisse.py schreibt Ebenen über geänderten Stellen frei (nach weinberg.py), gehoelz.py und
# nachbessern.py setzen auf dem Stand nach kulisse.py und einzelstellen.py auf.
#
#   python kette.py <plan>              danach: python ausgabe.py <plan> ../web
import os, subprocess, sys

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1] if len(sys.argv) > 1 else "garten2"
SCHRITTE = [
    ({}, ["irrgarten.py", plan]),
    ({}, ["zierde.py", plan]),
    ({}, ["weinberg.py", plan, "rf-synkope", "rf-gruppen"]),
    ({}, ["kulisse.py", plan]),
    ({}, ["einzelstellen.py", plan]),
    # Gehölze wachsen sichtbar (vierte Prüfung 15.12.2026)
    ({}, ["gehoelz.py", plan, "ac-klopfen", "blau", "0.35", "0.65", "0.4"]),
    ({}, ["gehoelz.py", plan, "ac-zaehlen", "rot", "0.3", "0.6", "0.25", "60", "50"]),
    ({"grund": "frisch", "pfahl": "1", "baum": "585,11560,102,86,585,11690"}, ["gehoelz.py", plan, "ac-abschluss", "rot", "0.4", "0"]),
    ({"grund": "frisch", "pfahl": "1", "baum": "410,17062,122,88,423,17197"}, ["gehoelz.py", plan, "nb-abschluss", "weiss", "0.4", "0"]),
    ({"grund": "frisch", "pfahl": "1", "baum": "805,7205,245,205,893,7480"}, ["gehoelz.py", plan, "iv-abschluss", "keine", "0.4", "0"]),
    ({"glatt": "1", "baum": "328,3350,134,96,330,3446"}, ["gehoelz.py", plan, "tn-abschluss", "hortensie", "0.42", "0"]),
    # Gemüse dichter, Kräuter blühen, Erdbeeren blühen jung, Teich-Iris ohne Ring
    ({}, ["nachbessern.py", plan, "dichter", "st-klopfen", "24"]),
    ({}, ["nachbessern.py", plan, "dichter", "st-ergaenzen", "24"]),
    ({"teilen": "30"}, ["nachbessern.py", plan, "klein", "st-klopfen", "0.55", "voll"]),
    ({"teilen": "30"}, ["nachbessern.py", plan, "klein", "st-ergaenzen", "0.55", "voll"]),
    ({}, ["nachbessern.py", plan, "bluete", "nn-name", "250,250,244", "24"]),
    ({}, ["nachbessern.py", plan, "bluete", "nn-zaehlen", "236,150,196", "24"]),
    ({}, ["nachbessern.py", plan, "bluete", "nn-finden", "150,110,210", "24", "250,240,250"]),
    ({"ziel": "jung"}, ["nachbessern.py", plan, "bluete", "ac-hoeren", "252,250,240", "26"]),
    ({}, ["nachbessern.py", plan, "staude", "iv-hoeren", "0.4"]),
]
for env, befehl in SCHRITTE:
    print(">", " ".join(f"{k}={v}" for k, v in env.items()), " ".join(befehl), flush=True)
    subprocess.run([sys.executable] + befehl, env={**os.environ, **env}, check=True)
