# Gemalte Bilder messen (22.12.2026, Vorschlag von Claude): python garten/bau/messen.py bild.webp [unterlage.webp]
# Grenzen aus dem Vergleich aller Anläufe (GARTEN-PLAN.md, Abschnitt 2): Bilder, die Daniel gefielen, gegen abgelehnte.
#   fein:  mittlerer Unterschied benachbarter Stellen. Gelobt 1,0 bis 2,4, Einzelbilder vom Dezember bis 3,1, fleckig 3,7 und 4,1.
#   ruhig: Anteil der Fläche ohne jede Zeichnung in Prozent. Gelobt 9 bis 42, leerer Baukasten-Boden 82 und 97.
#   bunt:  mittlere Farbkraft. Jedes Übermalen nimmt etwas weg, deshalb danach an die Unterlage angleichen.
# Die Zahlen ersetzen das Ansehen nicht: Blickwinkel, Maßstab und Sinnfehler misst das Skript nicht.
import sys
import cv2
import numpy as np
from grundlage import lab

def messen(pfad):
    i = cv2.imread(pfad); i = cv2.resize(i, (1024, round(i.shape[0] * 1024 / i.shape[1])), interpolation=cv2.INTER_AREA)
    a = lab(i).astype(np.float32); L = a[..., 0]; weich = lambda s: cv2.GaussianBlur(L, (0, 0), s)
    c = np.hypot(a[..., 1], a[..., 2]); h = np.degrees(np.arctan2(a[..., 2], a[..., 1])) % 360
    return dict(fein=float(np.abs(L - weich(2.5)).mean()), ruhig=100 * float((cv2.GaussianBlur(np.abs(weich(2.5) - weich(12)), (0, 0), 25) < 1.2).mean()),
                bunt=float(c.mean()), hell=float(L.mean()), gruen=100 * float(((h > 95) & (h < 175) & (c > 12)).mean()))

if __name__ == "__main__":
    m = messen(sys.argv[1]); print(", ".join(f"{k} {v:.1f}" for k, v in m.items()))
    if m["fein"] > 3.3: print("  FLECKIG: glätten und frei darüber malen, nicht streng nach Vorgabe")
    if m["ruhig"] > 60: print("  LEER: Boden in der Unterlage beleben")
    if len(sys.argv) > 2:
        v = messen(sys.argv[2])["bunt"]; print(f"  Farbkraft {100 * m['bunt'] / v - 100:+.0f} % gegen die Unterlage" + (", Farben angleichen" if m["bunt"] < .9 * v else ""))
