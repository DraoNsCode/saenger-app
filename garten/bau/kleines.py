# Schneidet die kleinen Bilder für die freiwilligen Übungen (Tiere und Gegenstände) aus einem Blatt: jedes
# zusammenhängende Ding ein Bild. Der Grund ist blau, für blaue Dinge orange.
# Reihenfolge der Namen: von oben nach unten, in einer Zeile von links nach rechts. „-“ lässt ein Ding weg.
#   python kleines.py <blatt.webp> <Größe in Punkten> <zeilen> name1 name2 …      ergibt teile/klein-<name>.webp
# Größe: Seite eines gleich großen Quadrats, damit hohe und breite Dinge gleich groß wirken.
import sys
import cv2
import numpy as np

# maske() aus schneiden.py holen, ohne dessen main() zu starten
quelle = open(__file__.replace('kleines.py', 'schneiden.py'), encoding='utf-8').read().rsplit('main()', 1)[0]
exec(compile(quelle, 'schneiden.py', 'exec'))


def dinge(datei):
    bild = cv2.imread(str(HIER / 'blatt' / datei))
    orange = np.median(bild[:24, :, 2]) > np.median(bild[:24, :, 0])
    if orange:
        bild = bild[..., ::-1].copy()      # Rot und Blau tauschen: Aus Orange wird das gewohnte Blau
    farbe, deck = maske(bild)
    if orange:
        farbe = farbe[..., ::-1]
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
    datei, groesse, ZEILEN, namen = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
    fund = list(dinge(datei))
    print(len(fund), 'Dinge', [f.shape[:2] for f in fund])
    assert len(fund) == len(namen), 'Zahl der Namen passt nicht'
    for f, name in zip(fund, namen):
        if name == '-':
            continue
        m = groesse / (f.shape[0] * f.shape[1]) ** 0.5
        cv2.imwrite(str(HIER / 'teile' / f'klein-{name}.webp'), cv2.resize(f, None, fx=m, fy=m, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 84])
