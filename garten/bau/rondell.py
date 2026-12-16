# Schneidet die Beete des Rosenrondells aus den drei KI-Bildern (leer, blüht, voll). Die Umrisse stehen im Netz
# (netz-rondell.json), das der Code gezeichnet und die KI ausgemalt hat. Deshalb passt jede Stelle in allen Bildern.
#   python rondell.py
import json
from pathlib import Path
import cv2
import numpy as np

HIER = Path(__file__).parent
netz = json.load(open(HIER / 'netz-rondell.json'))
ziel = HIER / 'teile'
masse = json.load(open(ziel / 'masse.json', encoding='utf-8'))
H, W = 1664, 1024


def umriss(p):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array(p, np.int32)], 255)
    return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))


formen = {k: umriss(p) for k, p in netz.items()}
brunnen = np.zeros((H, W), np.uint8)
cv2.ellipse(brunnen, (512, 842), (121, 119), 0, 0, 360, 255, -1)
formen['brunnen'] = brunnen
alle = np.max(list(formen.values()), axis=0)
bilder = {z: cv2.imread(str(HIER / 'blatt' / f'rondell-{z}.webp')) for z in ('leer', 'blueht', 'voll')}

for name, form in formen.items():
    zust = ['leer', 'voll'] if name == 'brunnen' else ['leer', 'blueht', 'voll']
    nah = cv2.dilate(form, np.ones((75, 75), np.uint8))
    ys, xs = np.where(nah > 0)
    x0, x1, y0, y1 = max(0, xs.min()), min(W, xs.max()), max(0, ys.min()), min(H, ys.max())
    for z in zust:
        f = bilder[z].astype(np.float32)
        if z != 'voll':   # Die KI malt die Erde hier violettbraun: an das warme Braun der übrigen Beete angleichen
            erde = np.clip(1 - np.abs((f[..., 2] - f[..., 1]) - 42) / 34, 0, 1) * np.clip((125 - f[..., 2]) / 20, 0, 1)
            erde = cv2.GaussianBlur(np.clip(erde * 2, 0, 1), (0, 0), 1.0)[..., None]
            f = f * (1 - erde) + f * np.float32([1.12, 1.55, 1.28]) * erde
        # Schatten: dunkler als der Grund ringsum (Grund = Helligkeit außerhalb aller Dinge, weit geglättet)
        hell = cv2.GaussianBlur(f.mean(2), (0, 0), 2)
        frei = (cv2.dilate(alle, np.ones((61, 61), np.uint8)) == 0).astype(np.float32)
        grund = cv2.GaussianBlur(hell * frei, (0, 0), 60) / (cv2.GaussianBlur(frei, (0, 0), 60) + 1e-4)
        dunkel = np.clip((0.93 - hell / np.maximum(grund, 1)) / 0.28, 0, 1) * 0.42
        rand = np.clip(1 - (cv2.distanceTransform((form == 0).astype(np.uint8), cv2.DIST_L2, 5) - 24) / 12, 0, 1)
        dunkel = dunkel * rand
        ding = cv2.GaussianBlur(form.astype(np.float32) / 255, (0, 0), 1.2)
        # den schmalen Rest Grund am Rand der Form nicht mitnehmen: rosa Punkte zählen als Grund
        rosa = np.clip(((f[..., 2] - f[..., 1]) - 38) / 14, 0, 1) * np.clip((f[..., 0] - f[..., 1] + 6) / 8, 0, 1)
        kante = cv2.distanceTransform((form > 0).astype(np.uint8), cv2.DIST_L2, 5) < 13
        ding = np.where(kante, ding * (1 - cv2.GaussianBlur(rosa, (0, 0), 0.8)), ding)
        deck = ding + (1 - ding) * dunkel
        anteil = (ding / np.maximum(deck, 1e-3))[..., None]
        farbe = f * anteil + np.float32([52, 30, 44]) * (1 - anteil)
        bgra = np.dstack([np.clip(farbe, 0, 255), deck * 255]).astype(np.uint8)[y0:y1, x0:x1]
        cv2.imwrite(str(ziel / f'rondell-{name}-{z}.webp'), bgra, [cv2.IMWRITE_WEBP_QUALITY, 82])
    masse[f'rondell-{name}'] = {'breite': int(x1 - x0), 'hoehe': int(y1 - y0), 'x': int(x0), 'y': int(y0), 'zustaende': zust}
json.dump(masse, open(ziel / 'masse.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
