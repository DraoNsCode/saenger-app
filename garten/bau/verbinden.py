# Bereiche nahtlos übereinandersetzen (22.12.2026, Vorschlag von Claude): python garten/bau/verbinden.py
# Der untere Bereich liegt vorn: Seine Mauer oder hohe Hecke verdeckt das untere Ende des nächsten Bereichs, nur auf dem Weg laufen beide weich ineinander.
# Dafür bekommt jeder untere Bereich einen Streifen oben.webp mit durchsichtigem Hintergrund (Zeilen 0 bis STREIF). Darunter liegt sein Grundbild wie bisher.
import cv2, json, sys
import numpy as np
from grundlage import lab, vieleck
B, STREIF = 1024, 200
# Mauerkrone des Rosengartens, am Bild abgelesen; die Lücke für den Weg liegt zwischen x 402 und 577
MAUER = [(0, 101), (58, 100), (71, 105), (76, 119), (79, 132), (87, 122), (89, 111), (111, 103), (169, 101), (178, 113), (184, 121), (188, 109), (200, 101), (215, 98), (246, 98), (257, 109), (265, 101), (285, 98), (308, 98), (319, 107), (324, 119), (329, 105), (338, 95), (392, 94), (400, 103), (403, 117), (403, 200),
         (577, 200), (577, 111), (583, 100), (604, 96), (631, 93), (646, 103), (656, 115), (660, 107), (665, 100), (712, 97), (722, 107), (727, 111), (735, 101), (746, 97), (777, 99), (787, 109), (793, 118), (798, 105), (808, 98), (854, 97), (867, 107), (873, 113), (883, 102), (896, 97), (927, 98), (938, 111), (942, 107), (950, 95), (965, 93), (1024, 95)]
# je unterem Bereich: wie viele Zeilen der nächste hinter ihm verschwindet, Lücke des Wegs, Zeilen des weichen Übergangs auf dem Weg
VERBUND = {"rosen": dict(ueber=130, weg=(396, 590), sanft=(112, 131)), "hecken": dict(ueber=160, weg=(430, 616), sanft=(84, 158)),
           "terrassen": dict(ueber=130, weg=(440, 612), sanft=(56, 128)), "abend": dict(ueber=130, weg=(430, 604), sanft=(30, 126)),
           "lavendel": dict(ueber=140, weg=(440, 612), sanft=(56, 134)), "teich": dict(ueber=130, weg=(434, 600), sanft=(50, 126)), "stein": dict(ueber=160, weg=(466, 606), sanft=(60, 150)),
           "kreuzgang": dict(ueber=120, weg=None), "wein": dict(ueber=140, weg=(420, 604), sanft=(24, 134))}

def mauerkante(grund, von, bis, luecke):
    """Oberkante der Decksteine je Spalte: dort wird das Bild von oben nach unten am deutlichsten heller."""
    l = cv2.GaussianBlur(lab(grund[:STREIF])[..., 0], (0, 0), 1.5); d = np.diff(l, axis=0)[von:bis]; k = von + np.array([np.argmax(d[:, max(0, x - 4):x + 5].mean(1)) for x in range(B)]); k = np.array([np.median(k[max(0, x - 7):x + 8]) for x in range(B)])
    m = (np.arange(STREIF)[:, None] > k).astype(np.float32); m[:, luecke[0]:luecke[1]] = 0; return m

def krone(name, grund):
    if name == "rosen": m = vieleck((STREIF, B), MAUER + [(1024, STREIF), (0, STREIF)]).astype(np.float32); return cv2.GaussianBlur(m, (0, 0), .8)
    if name == "terrassen":                                                                               # Oberkante der Decksteine je Spalte suchen, dazu die kahlen Balken der Pergola
        from terrassen_zustand import pergola_kahl, greifen
        l = cv2.GaussianBlur(lab(grund[:STREIF])[..., 0], (0, 0), 1.5); d = np.diff(l, axis=0)[80:112]; k = 80 + np.array([np.argmax(d[:, max(0, x - 4):x + 5].mean(1)) for x in range(B)]); k = np.array([np.median(k[max(0, x - 7):x + 8]) for x in range(B)])
        m = (np.arange(STREIF)[:, None] > k).astype(np.float32); m[:, 440:612] = 0; leer = np.full((1856, B, 3), 255, np.uint8); holz = (np.abs(pergola_kahl(leer.copy()).astype(int) - leer).sum(2) > 330).astype(np.uint8); holz[STREIF:] = 0
        return cv2.GaussianBlur(np.maximum(m, greifen(grund, holz, 7, 9)[:STREIF]), (0, 0), .8)
    if name == "abend":                                                                                   # Mauerkrone, davor Zypressen, Torkugeln und Efeu; das Blau dahinter wird durchsichtig
        from terrassen_zustand import greifen
        vor = np.zeros((1856, B), np.uint8); vor[98:STREIF] = 1; vor[:, 432:602] = 0
        for p in ([(66, 200), (52, 110), (70, 50), (96, 0), (130, 0), (160, 60), (188, 130), (196, 200)], [(850, 200), (858, 110), (878, 40), (900, 0), (950, 0), (976, 60), (994, 130), (1000, 200)]): cv2.fillPoly(vor, [np.int32(p)], 1)
        for x in (391, 641): cv2.circle(vor, (x, 68), 32, 1, -1); cv2.rectangle(vor, (x - 40, 92), (x + 42, 130), 1, -1)
        for x0, x1, y in ((306, 356, 68), (690, 734, 70), (752, 822, 80)): cv2.rectangle(vor, (x0, y), (x1, 130), 1, -1)
        a = greifen(grund, vor, 9, 19)[:STREIF].copy(); r = np.random.default_rng(6)                      # Zypressen laufen im Bild oben hinaus: Spitzen geben, Rand aus kleinen Zweigen
        for x, u, v in ((120, 40, 204), (924, 838, 1006)):
            s = np.zeros((STREIF, B), np.uint8); h = np.linspace(4, 104, 34); w = 60 * ((h - 4) / 100) ** .72; s[104:] = 1; cv2.fillPoly(s, [np.int32(np.concatenate([np.stack([x - w, h], 1), np.stack([x + w, h], 1)[::-1]]))], 1)
            for y, b in zip(h, w):
                for z in (-1, 1): cv2.ellipse(s, (int(x + z * b), int(y)), (int(r.uniform(3, 6)), int(r.uniform(6, 11))), z * 16, 0, 360, 1, -1, cv2.LINE_AA)
            a[:104, u:v] = np.minimum(a, s)[:104, u:v]
        return cv2.GaussianBlur(np.maximum(a, (np.arange(STREIF)[:, None] > 96) * vor[:STREIF].astype(np.float32)), (0, 0), .8)
    if name == "lavendel": return cv2.GaussianBlur(mauerkante(grund, 88, 124, (446, 602)), (0, 0), .8)
    if name == "teich":                                                                                   # ohne die Halme und Blätter, die über die Decksteine ragen
        m = mauerkante(grund, 84, 118, (434, 600)); a = lab(cv2.GaussianBlur(grund[:STREIF], (0, 0), 1)); y = np.arange(STREIF)[:, None]; m[(a[..., 1] < -3) & (a[..., 2] > 14) & (y < 122)] = 0
        o = cv2.morphologyEx(cv2.copyMakeBorder(m, 0, 0, 30, 30, cv2.BORDER_REPLICATE), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 17)))[:, 30:-30]; m = np.where(y < 124, o, m); return cv2.GaussianBlur(m, (0, 0), .8)
    if name == "stein":                                                                                   # große Findlinge mit unregelmäßiger Oberkante, die Kiefern dahinter fallen weg
        from terrassen_zustand import greifen
        vor = np.zeros((1856, B), np.uint8)
        for p in ([(0, 200), (0, 118), (30, 84), (130, 60), (200, 74), (236, 104), (352, 104), (366, 84), (404, 74), (440, 100), (458, 160), (462, 200)], [(612, 200), (614, 130), (650, 90), (700, 64), (766, 66), (800, 106), (880, 104), (908, 100), (944, 76), (1024, 96), (1024, 200)]): cv2.fillPoly(vor, [np.int32(p)], 1)
        a = greifen(grund, vor, 11, 17)[:STREIF].copy(); a[:, 466:608] = 0; g = lab(cv2.GaussianBlur(grund[:STREIF], (0, 0), 1)); a[:150][(g[:150, :, 0] < 40) & (g[:150, :, 1] < 0)] = 0; a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); return cv2.GaussianBlur(a, (0, 0), .8)
    if name == "kreuzgang":                                                                               # Dach und Torbogen; das Blau darüber wird durchsichtig
        a = lab(cv2.GaussianBlur(grund[:STREIF], (0, 0), 1.2)); h = ((a[..., 2] < -7) & (a[..., 0] > 46)).astype(np.uint8); h[118:] = 0; n, l = cv2.connectedComponents(h); return cv2.GaussianBlur((~np.isin(l, np.unique(l[0][h[0] > 0]))).astype(np.float32) * (np.arange(STREIF)[:, None] > 40), (0, 0), .8)
    if name == "wein":                                                                                    # Mauer, dazu die kahlen Bögen der Laube
        import wein_grund as W
        from terrassen_zustand import greifen
        W.LAUBE = dict(x=(388, 656), y=(330, 392, 462), hoch=282); leer = np.full((1856, B, 3), 255, np.uint8); holz = (np.abs(W.laube(leer.copy()).astype(int) - leer).sum(2) > 330).astype(np.uint8); holz[STREIF:] = 0
        return cv2.GaussianBlur(np.maximum(mauerkante(grund, 90, 126, (420, 606)), greifen(grund, holz, 7, 11)[:STREIF]), (0, 0), .8)
    r = np.random.default_rng(4); m = np.zeros((STREIF, B), np.uint8); m[112:] = 1                       # Heckenkante aus einzelnen Blättern
    for x in range(-5, B + 10, 6): cv2.ellipse(m, (x, int(112 + r.normal() * 3)), (int(r.uniform(6, 11)), int(r.uniform(4, 8))), r.uniform(0, 180), 0, 360, 1, -1, cv2.LINE_AA)
    m[:, 436:608] = 0
    a = lab(grund[:STREIF]); aus = np.zeros((STREIF, B), np.uint8); aus[8:, 372:692] = 1                  # kahler Bogen: braune Zweige vor Sand oder Wiese
    z = ((a[..., 0] < 53) & (a[..., 1] > 5) & (aus > 0)).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(z); z = np.isin(l, [k for k in range(1, n) if st[k, 4] > 60]).astype(np.uint8)
    return cv2.GaussianBlur(np.maximum(m, cv2.morphologyEx(z, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))).astype(np.float32), (0, 0), .8)

def streifen(name):
    g = cv2.imread(f"garten/bau/teile/{name}/grund.webp"); v = VERBUND[name]; a = krone(name, g).copy(); y = np.arange(STREIF)[:, None]; r = np.random.default_rng(7)
    if not v["weg"]: a[v["ueber"]:] = 1; cv2.imwrite(f"garten/bau/teile/{name}/oben.webp", np.dstack([g[:STREIF], np.clip(a, 0, 1) * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); return a
    welle = cv2.GaussianBlur(r.normal(0, 1, (STREIF, B)).astype(np.float32), (0, 0), 9) * 260; t = np.clip((y + welle - v["sanft"][0]) / (v["sanft"][1] - v["sanft"][0]), 0, 1); t = t * t * (3 - 2 * t)   # unregelmäßig, keine gerade Linie
    w = np.zeros((STREIF, B), np.float32); w[:, v["weg"][0]:v["weg"][1]] = 1; a = np.maximum(a, cv2.GaussianBlur(w, (0, 0), 2) * t); a[v["ueber"]:] = 1
    cv2.imwrite(f"garten/bau/teile/{name}/oben.webp", np.dstack([g[:STREIF], np.clip(a, 0, 1) * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); return a

if __name__ == "__main__":
    for n in VERBUND: streifen(n)
