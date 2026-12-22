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
           "kreuzgang": dict(ueber=120, weg=None), "wein": dict(ueber=140, weg=(420, 604), sanft=(24, 134)),
           "obst": dict(ueber=130, weg=(418, 608), sanft=(97, 129)), "hof": dict(ueber=128, weg=(423, 602), sanft=(82, 127)), "gemuese": dict(ueber=132, weg=(418, 634), sanft=(46, 130)),
           "kraeuter": dict(ueber=134, weg=(440, 606), sanft=(56, 132)), "korn": dict(ueber=130, weg=(432, 613), sanft=(88, 128))}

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
        for p in ([(0, 200), (0, 118), (30, 84), (96, 64), (150, 62), (200, 80), (236, 80), (300, 70), (352, 84), (366, 84), (396, 74), (432, 90), (448, 130), (462, 200)], [(612, 200), (614, 130), (650, 90), (700, 64), (766, 66), (800, 106), (880, 104), (908, 100), (944, 76), (1024, 96), (1024, 200)]): cv2.fillPoly(vor, [np.int32(p)], 1)
        a = greifen(grund, vor, 11, 17)[:STREIF].copy(); a[:, 466:608] = 0; g = lab(cv2.GaussianBlur(grund[:STREIF], (0, 0), 1)); a[:150][(g[:150, :, 0] < 40) & (g[:150, :, 1] < 0)] = 0; a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); return cv2.GaussianBlur(a, (0, 0), .8)
    if name == "kreuzgang":                                                                               # Dach und Torbogen; das Blau darüber wird durchsichtig
        a = lab(cv2.GaussianBlur(grund[:STREIF], (0, 0), 1.2)); h = ((a[..., 2] < -7) & (a[..., 0] > 46)).astype(np.uint8); h[118:] = 0; n, l = cv2.connectedComponents(h); return cv2.GaussianBlur((~np.isin(l, np.unique(l[0][h[0] > 0]))).astype(np.float32) * (np.arange(STREIF)[:, None] > 40), (0, 0), .8)
    if name == "wein":                                                                                    # Mauer, dazu die kahlen Bögen der Laube
        import wein_grund as W
        from terrassen_zustand import greifen
        W.LAUBE = dict(x=(388, 656), y=(330, 392, 462), hoch=282); leer = np.full((1856, B, 3), 255, np.uint8); holz = (np.abs(W.laube(leer.copy()).astype(int) - leer).sum(2) > 330).astype(np.uint8); holz[STREIF:] = 0
        return cv2.GaussianBlur(np.maximum(mauerkante(grund, 90, 126, (420, 606)), greifen(grund, holz, 7, 11)[:STREIF]), (0, 0), .8)
    if name in ("obst", "hof", "gemuese", "kraeuter", "korn"): return krone_unten(name, grund)
    r = np.random.default_rng(4); m = np.zeros((STREIF, B), np.uint8); m[112:] = 1                       # Heckenkante aus einzelnen Blättern
    for x in range(-5, B + 10, 6): cv2.ellipse(m, (x, int(112 + r.normal() * 3)), (int(r.uniform(6, 11)), int(r.uniform(4, 8))), r.uniform(0, 180), 0, 360, 1, -1, cv2.LINE_AA)
    m[:, 436:608] = 0
    a = lab(grund[:STREIF]); aus = np.zeros((STREIF, B), np.uint8); aus[8:, 372:692] = 1                  # kahler Bogen: braune Zweige vor Sand oder Wiese
    z = ((a[..., 0] < 53) & (a[..., 1] > 5) & (aus > 0)).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(z); z = np.isin(l, [k for k in range(1, n) if st[k, 4] > 60]).astype(np.uint8)
    return cv2.GaussianBlur(np.maximum(m, cv2.morphologyEx(z, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))).astype(np.float32), (0, 0), .8)

def krone_unten(name, grund):
    """Die ersten fünf Bereiche: Hecke mit Gatter, Hofmauer mit Bogen, Flechtzaun mit Stangenbogen, Bruchsteinmauer, Bretterzaun mit Feldtor."""
    from terrassen_zustand import greifen
    a = lab(cv2.GaussianBlur(grund[:STREIF], (0, 0), 1)); y = np.arange(STREIF)[:, None]; v = np.zeros((1856, B), np.uint8); r = np.random.default_rng(11); glatt = lambda m: cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)
    if name == "kraeuter": return glatt(vieleck((STREIF, B), [(0, 112), (10, 109), (50, 108), (58, 113), (64, 104), (100, 103), (113, 108), (140, 106), (152, 117), (160, 110), (175, 104), (230, 101), (246, 106), (252, 111), (262, 104), (300, 102), (345, 103), (358, 109), (368, 101), (385, 98), (415, 98), (430, 108), (434, 120), (434, 200),
                                                               (606, 200), (606, 122), (612, 112), (628, 105), (650, 107), (662, 117), (668, 112), (690, 107), (720, 108), (745, 113), (752, 104), (770, 102), (800, 100), (830, 102), (845, 100), (870, 104), (895, 113), (900, 108), (915, 106), (940, 108), (960, 102), (985, 98), (1010, 100), (1024, 108), (1024, 200), (0, 200)]))      # Moos ist so hell wie das Laub dahinter: am Bild abgelesen
    if name == "obst":                                                                                   # Heckenkante aus einzelnen Blättern, davor das Gatter
        m = np.zeros((STREIF, B), np.uint8); m[92:] = 1
        for x in range(-5, B + 10, 6): cv2.ellipse(m, (x, int(90 + r.normal() * 4)), (int(r.uniform(6, 12)), int(r.uniform(4, 9))), r.uniform(0, 180), 0, 360, 1, -1, cv2.LINE_AA)
        m[:, 418:608] = 0
        for p in ((336, 62, 691, 95), (393, 92, 419, 199), (607, 92, 637, 199)): cv2.rectangle(v, p[:2], p[2:], 1, -1)
        return glatt(np.maximum(m, greifen(grund, v, 5, 7)[:STREIF]))
    if name == "hof":                                                                                    # Ziegel sind rot, das Laub dahinter grün
        rot = cv2.morphologyEx((a[..., 1] > 12).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); rot[:82] = 0; k = np.where(rot.any(0), rot.argmax(0), 90); k = np.array([np.median(k[max(0, x - 4):x + 5]) for x in range(B)]); m = (y > np.clip(k, 84, 100)).astype(np.uint8)
        cv2.ellipse(v, (517, 152), (150, 146), 0, 0, 360, 1, -1); cv2.rectangle(v, (367, 152), (667, 199), 1, -1); bogen = greifen(grund, v, 7, 9)[:STREIF].copy(); bogen[:4] = 0; m = np.maximum(m.astype(np.float32), bogen); innen = np.zeros((STREIF, B), np.uint8); cv2.ellipse(innen, (512, 150), (89, 82), 0, 0, 360, 1, -1); innen[150:, 423:602] = 1; return glatt(np.where(innen > 0, 0, m))
    if name == "gemuese":
        v[119:STREIF] = 1
        for x, o in ((20, 108), (62, 94), (111, 108), (155, 95), (203, 108), (247, 97), (295, 108), (342, 98), (390, 108), (661, 116), (708, 104), (753, 114), (800, 99), (848, 115), (892, 98), (940, 113), (985, 98)): cv2.rectangle(v, (x - 6, o), (x + 6, 125), 1, -1)
        v[:, 402:648] = 0; bogen = np.zeros_like(v); cv2.ellipse(bogen, (524, 104), (122, 104), 0, 0, 360, 1, -1); cv2.rectangle(bogen, (402, 104), (646, 199), 1, -1); innen = np.zeros_like(v); cv2.ellipse(innen, (526, 112), (106, 71), 0, 0, 360, 1, -1); cv2.rectangle(innen, (420, 112), (632, 199), 1, -1)
        return glatt(np.maximum(greifen(grund, v, 5, 7)[:STREIF], np.where(innen > 0, 0, bogen)[:STREIF]))
    zaun = cv2.morphologyEx(((a[..., 1] > 3) & (y > 97) | (y > 121)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, l, st, _ = cv2.connectedComponentsWithStats(zaun); zaun = np.isin(l, [j for j in range(1, n) if st[j, 4] > 3000]).astype(np.uint8); zaun[:, 401:645] = 0      # korn
    for p in ((341, 55, 694, 88), (401, 86, 433, 199), (612, 86, 645, 199)): cv2.rectangle(v, p[:2], p[2:], 1, -1)
    return glatt(np.maximum(zaun, greifen(grund, v, 5, 7)[:STREIF]))

def streifen(name):
    g = cv2.imread(f"garten/bau/teile/{name}/grund.webp"); v = VERBUND[name]; a = krone(name, g).copy(); y = np.arange(STREIF)[:, None]; r = np.random.default_rng(7)
    if not v["weg"]: a[v["ueber"]:] = 1; cv2.imwrite(f"garten/bau/teile/{name}/oben.webp", np.dstack([g[:STREIF], np.clip(a, 0, 1) * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); return a
    welle = cv2.GaussianBlur(r.normal(0, 1, (STREIF, B)).astype(np.float32), (0, 0), 9) * 260; t = np.clip((y + welle - v["sanft"][0]) / (v["sanft"][1] - v["sanft"][0]), 0, 1); t = t * t * (3 - 2 * t)   # unregelmäßig, keine gerade Linie
    w = np.zeros((STREIF, B), np.float32); w[:, v["weg"][0]:v["weg"][1]] = 1; a = np.maximum(a, cv2.GaussianBlur(w, (0, 0), 2) * t); a[v["ueber"]:] = 1
    cv2.imwrite(f"garten/bau/teile/{name}/oben.webp", np.dstack([g[:STREIF], np.clip(a, 0, 1) * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); return a

if __name__ == "__main__":
    for n in sys.argv[1:] or VERBUND: streifen(n)
