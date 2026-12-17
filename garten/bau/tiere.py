# Schneidet einzelne Dinge (Tiere, Bank …) aus einem Blatt auf blauem Grund: jedes zusammenhängende Ding ein Bild.
# Reihenfolge der Namen: von oben nach unten, in einer Zeile von links nach rechts.
#   python tiere.py <blatt.webp> <Breite in Punkten> <zeilen> name1 name2 …      ergibt teile/tier-<name>.webp
import sys
import cv2
import numpy as np

# maske() aus schneiden.py holen, ohne dessen main() zu starten
quelle = open(__file__.replace('tiere.py', 'schneiden.py'), encoding='utf-8').read().rsplit('main()', 1)[0]
exec(compile(quelle, 'schneiden.py', 'exec'))


def dinge(datei):
    bild = cv2.imread(str(HIER / 'blatt' / datei))
    farbe, deck = maske(bild)
    fest = cv2.dilate((deck > 0.5).astype(np.uint8), np.ones((9, 9), np.uint8))
    n, teile, zahlen, _ = cv2.connectedComponentsWithStats(fest)
    grosse = [i for i in range(1, n) if zahlen[i, cv2.CC_STAT_AREA] > 12000]
    # Zeilen bilden: gleiche Zeile, wenn die Mitten nah beieinander liegen
    grosse.sort(key=lambda i: (round((zahlen[i, 1] + zahlen[i, 3] / 2) / (bild.shape[0] / ZEILEN) - 0.5), zahlen[i, 0]))
    for i in grosse:
        x, y, b, h = zahlen[i, :4]
        eigen = cv2.GaussianBlur(cv2.dilate((teile == i).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1)
        m = deck * np.clip(eigen * 1.5, 0, 1)
        yield np.dstack([farbe, np.round(m * 255).astype(np.uint8)])[y:y + h, x:x + b]


if __name__ == '__main__':
    datei, breite, ZEILEN, namen = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
    fund = list(dinge(datei))
    print(len(fund), 'Dinge', [f.shape[:2] for f in fund])
    assert len(fund) == len(namen), 'Zahl der Namen passt nicht'
    for f, name in zip(fund, namen):
        g = cv2.resize(f, None, fx=breite / f.shape[1], fy=breite / f.shape[1], interpolation=cv2.INTER_AREA)
        cv2.imwrite(str(HIER / 'teile' / f'tier-{name}.webp'), g, [cv2.IMWRITE_WEBP_QUALITY, 84])
