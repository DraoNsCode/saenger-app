# Plätze der Stationen auf dem Weg (23.12.2026, Vorschlag von Claude). app.mjs übernimmt sie in js/garten-daten.js, die Zeichen zeichnet die App (css/app.css).
#   python garten/bau/stationen.py ziel.jpg  zeichnet sie zur Kontrolle auf alle Bereiche, leer und voll
# Alle liegen in der Mitte des Weges (Daniel, 23.12.2026: „Die Symbole sollen überall in der Mitte des Weges sein“), gemessen am unbepflanzten Bild,
# an Toren in der Mitte der Öffnung, am Teich in der Mitte des Trittsteins.
# Die Abstände auf dem Weg sind gleichmäßig (Daniel, 23.12.2026: „Achte auf die Abstände der Punkte untereinander“): von Tor zu Tor gleich lange Stücke,
# „Alles gemischt“ liegt im Tor. Stämme, Stufen, Rondelle und Brunnen bleiben frei, dort weicht der Abstand etwas ab.
# PLATZ: Mitte in Bildpunkten des Bereichs (1024 x 1856), in der Reihenfolge des Weges, zuletzt „Alles gemischt“.
# Die gemalten Trittsteine vom Vormittag hat Daniel am 23.12.2026 abgelehnt („Das sieht nicht gut aus“), letzter Stand Commit cb3ff1d.
import sys
import cv2
import numpy as np
from gesamt import ORDNER
# TON: Farbe der Zeichen je Bereich, aus seinen Blüten, Früchten oder seinem Licht: Rahmen der aktuellen Übung, Füllung aller Kreise (fast weiß, 23.12.2026).
# Seit 25.12.2026 nur noch für das Kontrollbild hier: In der App sind alle Zeichen grün, orange und hell (css/app.css, .garten-zeichen)
TON = {
 "obst": ("#d9638c", "#fce7e8"),  # Blütenrosa
 "hof": ("#c9482f", "#fce3d8"),  # Ziegelrot
 "gemuese": ("#d8412f", "#fcded5"),  # Tomatenrot
 "kraeuter": ("#7d5cc4", "#eee6f2"),  # Lavendelblau
 "korn": ("#3f68c2", "#e2e8f1"),  # Kornblumenblau
 "lavendel": ("#7c5fbb", "#ede6f0"),  # Lavendel
 "terrassen": ("#b5303a", "#fdf1d1"),  # Dahlienrot
 "rosen": ("#d2546a", "#fbe6e3"),  # Rosenrot
 "hecken": ("#c55f86", "#fbeae9"),  # Altrosa
 "teich": ("#2f8fb3", "#e5f2f1"),  # Wasserblau
 "stein": ("#2f78c8", "#e9f1f3"),  # Enzianblau
 "kreuzgang": ("#7f62bd", "#f0e9f2"),  # Flieder
 "wein": ("#8a3f9c", "#eedfea"),  # Traubenviolett
 "abend": ("#ffc95c", "#fff3d7"),  # Laternengelb
}
PLATZ = {
 "obst": [(437, 1650), (493, 1318), (450, 986), (586, 670), (533, 339)],
 "hof": [(474, 1735), (538, 1376), (462, 1017), (570, 659), (513, 300)],
 "gemuese": [(499, 1640), (525, 1304), (522, 968), (506, 632), (517, 295)],
 "kraeuter": [(525, 1610), (530, 1230), (357, 875), (470, 500), (518, 240)],
 "korn": [(627, 1500), (345, 1075), (625, 655), (519, 300)],
 "lavendel": [(562, 1574), (486, 1162), (567, 754), (530, 290)],
 "terrassen": [(618, 1682), (376, 1256), (358, 786), (532, 300)],
 "rosen": [(356, 1560), (530, 1130), (427, 720), (486, 310)],
 "hecken": [(403, 1586), (562, 1170), (454, 755), (531, 320)],
 "teich": [(318, 1530), (475, 1112), (668, 728), (518, 225)],
 "stein": [(411, 1607), (568, 1288), (454, 960), (594, 632), (559, 290)],
 "kreuzgang": [(440, 1535), (752, 1060), (540, 665), (520, 290)],
 "wein": [(448, 1626), (568, 1260), (436, 896), (561, 549), (522, 335)],
 "abend": [(454, 1574), (526, 1150), (473, 738), (518, 300)]}

def plaetze(ziel):
    import zustand as Z
    sp = []
    for n in range(1, 15):
        for f in (lambda e: False, lambda e: True):
            i = Z.bauen(ORDNER[n], f).copy()
            for k, (x, y) in enumerate(PLATZ[ORDNER[n]]): cv2.circle(i, (x, y), 30, (255, 255, 255), -1); cv2.circle(i, (x, y), 30, (26, 31, 29), 10); cv2.putText(i, str(k + 1), (x - 12, y + 12), 0, 1.1, (26, 31, 29), 4)
            sp.append(cv2.resize(i, (276, 500), interpolation=cv2.INTER_AREA))
    for t in range(2): cv2.imwrite(ziel.replace(".jpg", f"{t}.jpg"), np.vstack([np.hstack(sp[t * 14:t * 14 + 7]), np.hstack(sp[t * 14 + 7:t * 14 + 14])]), [1, 90])

if __name__ == "__main__": plaetze(sys.argv[1])
