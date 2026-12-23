# Plätze der Stationen auf dem Weg (23.12.2026, Vorschlag von Claude). app.mjs übernimmt sie in js/garten-daten.js, die Zeichen malt die App (css/app.css).
#   python garten/bau/stationen.py ziel.jpg  zeichnet sie zur Kontrolle auf alle Bereiche, leer und voll
# PLATZ: Mitte in Bildpunkten des Bereichs (1024 x 1856), in der Reihenfolge des Weges, zuletzt „Alles gemischt“.
# Die gemalten Trittsteine vom Vormittag hat Daniel am 23.12.2026 abgelehnt („Das sieht nicht gut aus“), letzter Stand Commit cb3ff1d.
import sys
import cv2
import numpy as np
from gesamt import ORDNER
PLATZ = {
 "obst": [(478, 1560), (505, 1250), (505, 890), (585, 625), (516, 335)],
 "hof": [(520, 1480), (478, 1180), (505, 905), (570, 640), (520, 385)],
 "gemuese": [(480, 1590), (520, 1330), (490, 1090), (540, 800), (515, 400)],
 "kraeuter": [(500, 1340), (490, 1110), (345, 862), (668, 862), (505, 440)],
 "korn": [(640, 1580), (333, 990), (630, 520), (537, 320)],
 "lavendel": [(589, 1434), (430, 1050), (540, 717), (525, 335)],
 "terrassen": [(640, 1690), (330, 895), (465, 500), (526, 300)],
 "rosen": [(345, 1540), (540, 1180), (430, 900), (450, 700)],
 "hecken": [(397, 1540), (590, 1110), (450, 740), (525, 365)],
 "teich": [(269, 1446), (345, 1216), (690, 842), (515, 225)],
 "stein": [(422, 1590), (580, 1290), (425, 950), (578, 640), (535, 335)],
 "kreuzgang": [(490, 1340), (716, 985), (510, 690), (525, 370)],
 "wein": [(415, 1560), (612, 1250), (424, 900), (590, 560), (522, 345)],
 "abend": [(408, 1475), (590, 1025), (445, 685), (512, 325)]}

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
