# Macht aus einem Blatt mit drei Terrassen (volle Breite, hellbrauner Grund) die Zustände eines Beetbands
# und aus dem Blatt der Treppe ein Stück mit gleichmäßiger Breite.
#   python baender.py
import json
from pathlib import Path
import cv2
import numpy as np

HIER = Path(__file__).parent
B = 1024
# je Zustand: [Oberkante der Blüten, Anfang der Erde, Anfang der Mauer, Ende der Mauer]
BLAETTER = {
    'band-rot': {'leer': [155, 157, 367, 436], 'blueht': [590, 682, 832, 903], 'voll': [1035, 1150, 1364, 1438]},
    'band-gelb': {'leer': [150, 152, 367, 460], 'blueht': [588, 684, 832, 928], 'voll': [1055, 1158, 1374, 1470]},
    'band-rosa': {'leer': [155, 157, 370, 452], 'blueht': [610, 694, 824, 907], 'voll': [1008, 1100, 1223, 1308]},
}
ERDE, MAUER, UEBER = 212, 78, 112   # Maße des fertigen Bands; UEBER = Platz für Blüten über der hinteren Kante

TREPPE = (398, 626)   # Platz der Treppe in der Mitte


def pflanze(b):
    """Wie sehr ein Punkt Pflanze oder Blüte ist und nicht Stein oder Sand."""
    lab = cv2.cvtColor(b.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    a, gelb, hell = lab[..., 1], lab[..., 2], lab[..., 0]
    m = np.clip((a - 22) / 8, 0, 1) + np.clip((-a - 4) / 5, 0, 1) + np.clip((gelb - 46) / 8, 0, 1) + np.clip((42 - hell) / 8, 0, 1) * (a < 8)
    m = np.clip(m, 0, 1).astype(np.float32)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    return cv2.GaussianBlur(m, (0, 0), 0.8)


def band(name, mass):
    blatt = cv2.imread(str(HIER / 'blatt' / f'{name}.webp'))
    hoch = UEBER + ERDE + MAUER
    _, e0, m0, u0 = mass['leer']
    erde = cv2.resize(blatt[e0 + 4:m0], (B, ERDE), interpolation=cv2.INTER_AREA).astype(np.float32)
    erde *= np.clip(0.62 + np.arange(ERDE) / 26 * 0.38, 0, 1)[:, None, None]   # hintere Kante liegt im Schatten
    mauer = cv2.resize(blatt[m0:u0], (B, MAUER), interpolation=cv2.INTER_AREA)
    aus = {}
    for z, (o, e, m, u) in mass.items():
        bild = np.zeros((hoch, B, 3), np.float32)
        deck = np.zeros((hoch, B), np.float32)
        bild[UEBER:UEBER + ERDE], deck[UEBER:] = erde, 1
        if z != 'leer':
            # alles mit der Mauerkante unten bündig; gleicher Maßstab für Erde und Blüten
            st = blatt[o:m].astype(np.float32)
            pf = pflanze(blatt[o:m])
            grenze = e - o + 6
            # in der Erde gilt das ganze Stück (samt gemalten Schatten), darüber nur die Pflanzen
            uebergang = np.clip((np.arange(st.shape[0]) - grenze) / 14, 0, 1)[:, None]
            al = np.maximum(pf, uebergang)
            lagen = [(st, al, UEBER + ERDE - st.shape[0])]
            if z == 'voll' and m - e < 180:   # kurze Reihe: dieselbe gespiegelt noch einmal dahinter
                lagen.insert(0, (st[:, ::-1], pf[:, ::-1], UEBER + ERDE - st.shape[0] - (ERDE - (m - e)) + 6))
            for st, al, y0 in lagen:
                s0 = max(0, -y0)
                y0 = max(0, y0)
                st, al = st[s0:], al[s0:]
                a = al[..., None]
                unter = deck[y0:y0 + st.shape[0]][..., None]
                neu = a + unter * (1 - a)
                bild[y0:y0 + st.shape[0]] = (st * a + bild[y0:y0 + st.shape[0]] * unter * (1 - a)) / np.maximum(neu, 1e-3)
                deck[y0:y0 + st.shape[0]] = neu[..., 0]
        bild[UEBER + ERDE:] = mauer
        if z != 'leer':   # Blätter, die vorn über die Mauer hängen
            vorn = blatt[m:u].astype(np.float32)
            vorn = vorn[:MAUER] if vorn.shape[0] >= MAUER else np.vstack([vorn, mauer[vorn.shape[0]:]])
            pf = pflanze(vorn.astype(np.uint8)) * np.clip((46 - np.arange(MAUER)) / 10, 0, 1)[:, None]
            pf[:, :] *= cv2.blur((pf > 0.5).astype(np.float32), (15, 15)) > 0.25
            bild[UEBER + ERDE:] = mauer * (1 - pf[..., None]) + vorn * pf[..., None]
        deck[:UEBER, TREPPE[0]:TREPPE[1]] = 0   # vor der Treppe bleibt der Weg frei
        aus[z] = np.dstack([np.clip(bild, 0, 255), deck * 255]).astype(np.uint8)
    return aus


def treppe(breite=236, stufen=(470, 965), hoehe=300):
    q = cv2.imread(str(HIER / 'blatt' / 'treppe.webp')).astype(np.float32)
    zeilen = []
    for y in range(*stufen):
        z = q[y]
        ding = np.where((z[:, 0] - z[:, 2]) < 40)[0]
        ding = ding[(ding > 60) & (ding < 960)]
        if y > 905:
            ding = ding[(ding >= 120) & (ding <= 900)]
        l, r = np.percentile(ding, 0.3), np.percentile(ding, 99.7)
        xs = np.linspace(l + 2, r - 2, 780).astype(np.float32)
        zeilen.append(cv2.remap(q, xs[None], np.full((1, 780), y, np.float32), cv2.INTER_LINEAR)[0])
    return cv2.resize(np.array(zeilen), (breite, hoehe), interpolation=cv2.INTER_AREA).astype(np.uint8)


def mauer(links=440, rechts=584):
    """Niedrige Mauer mit Durchgang: die Grenze zwischen zwei Bereichen."""
    m = cv2.resize(cv2.imread(str(HIER / 'blatt' / 'band-rot.webp'))[365:438], (B, MAUER), interpolation=cv2.INTER_AREA).astype(np.float32)
    deck = np.full((MAUER + 16, B), 255, np.float32)
    deck[MAUER:] = (0.34 * (1 - np.arange(16) / 16) * 255)[:, None]
    deck[:, links:rechts] = 0
    for i in range(14):
        m[:, links - 1 - i] *= 0.62 + 0.38 * i / 14
    return np.dstack([np.vstack([m, np.full((16, B, 3), (52, 30, 44), np.float32)]), deck]).astype(np.uint8)


if __name__ == '__main__':
    ziel = HIER / 'teile'
    masse = json.load(open(ziel / 'masse.json', encoding='utf-8'))
    for name, mass in BLAETTER.items():
        for z, b in band(name, mass).items():
            cv2.imwrite(str(ziel / f'{name}-{z}.webp'), b, [cv2.IMWRITE_WEBP_QUALITY, 82])
        masse[name] = {'breite': B, 'hoehe': UEBER + ERDE + MAUER, 'zustaende': list(mass)}
    t = treppe()
    cv2.imwrite(str(ziel / 'treppe.webp'), t, [cv2.IMWRITE_WEBP_QUALITY, 85])
    masse['treppe'] = {'breite': t.shape[1], 'hoehe': t.shape[0], 'zustaende': []}
    cv2.imwrite(str(ziel / 'mauer.webp'), mauer(), [cv2.IMWRITE_WEBP_QUALITY, 84])
    json.dump(masse, open(ziel / 'masse.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
