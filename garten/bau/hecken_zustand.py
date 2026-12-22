# Zustände des Heckengartens aus dem fertigen Bild (22.12.2026, Vorschlag von Claude), gleicher Weg wie rosen_zustand.py
#   python garten/bau/hecken_zustand.py vorlagen   -> vorgabe/hecken-z-*.webp: kahle Hecken und Eichhörnchen in vergrößerten Ausschnitten,
#                                                     hecken-z-gross.webp: Pavillon, Sonnenuhr, Steinkugeln grob im ganzen Bild (0,5 bis 0,55)
#   python garten/bau/hecken_zustand.py ebenen     -> teile/hecken/: Grundbild, Ebenen und plan.json aus den Übermalungen in blatt/hecken/
import json, os, sys
from hecken_grund import *
ROH = "garten/bau/blatt/hecken/voll-roh.webp"
ZONEN = {"kugel": [(606, 1322), (960, 1322), (1024, 1440), (1024, 1700), (900, 1732), (640, 1722), (596, 1640), (606, 1480)],
         "kegel": [(200, 796), (282, 796), (335, 940), (405, 1090), (548, 1165), (545, 1262), (440, 1302), (250, 1318), (60, 1290), (40, 1180), (84, 1060), (150, 930)],
         "spirale": [(735, 415), (850, 415), (905, 560), (945, 700), (962, 790), (1000, 860), (962, 935), (700, 932), (648, 890), (652, 770), (695, 640), (725, 520)],
         "tor": [(368, 0), (694, 0), (694, 372), (368, 372)]}
AUS = {"kugel": (512, 1270, 512), "kegel": (30, 800, 520), "spirale": (504, 410, 520), "tor": (320, 0, 420)}              # Ausschnitt: x, y, Seite
# Eichhörnchen: Mitte x, Fuß, Breite, spiegeln; Steinkugeln: Mitte x, Fuß des Sockels, Halbmesser
HOERNCHEN = {"klein2": (694, 1338, 104, 0), "klein4": (425, 1078, 100, 1), "klein6": (958, 712, 96, 0)}
KUGELN = {"klein1": (120, 1580, 36), "klein3": (812, 1140, 34), "klein5": (368, 478, 30)}
UHR = (650, 486)

def bild():
    """Fertiges Bild, unten der Weg etwas nach links gezogen, damit er in die Lücke der Rosengartenmauer führt."""
    i = cv2.imread(ROH); yy, xx = np.mgrid[:H, :B].astype(np.float32); t = np.clip((yy - 1690) / 130, 0, 1); t = t * t * (3 - 2 * t)
    i = flaeche(i, vieleck((H, B), [(622, 432), (700, 432), (704, 494), (622, 494)]), (560, 620, 570, 680), 4)          # Gänseblümchen weichen der Sonnenuhr
    return cv2.remap(i, xx + t * np.interp(xx, [0, 400, 595, 1023], [0, 6, 85, 0]).astype(np.float32), yy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

def halb(cx, cy, a, b): yy, xx = np.mgrid[:H, :B]; return (xx - cx) / a, (yy - cy) / b

def formen():
    yy, xx = np.mgrid[:H, :B]; f = {}
    nx, ny = halb(783, 1492, 158, 148); d = nx ** 2 + ny ** 2; f["kugel"] = ((d < 1).astype(np.uint8), np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1))
    t = (1215 - yy) / 390; r_ = 136 * np.clip(1 - t, 0, 1) ** .9 + 7; nx = (xx - 240) / r_
    f["kegel"] = (((np.abs(nx) < 1) & (t < 1) & (yy < 1205 + np.sqrt(np.clip(1 - ((xx - 240) / 136) ** 2, 0, 1)) * 40)).astype(np.uint8), np.clip(.55 - np.clip(nx, -1, 1) * .45, 0, 1))
    t = (880 - yy) / 450; r0 = 126 * np.clip(1 - t, 0, 1) ** .8 + 14; nx = (xx - 803) / r0; ph = (np.sign(t) * np.abs(t) ** .92 * 4.4 - nx * .36) % 1
    w = np.sqrt(np.clip(1 - (2 * ph / .78 - 1) ** 2, 0, 1)) * (ph < .78); f["spirale"] = (((np.abs(xx - 803) < r0 * (.3 + .74 * w ** .7)) & (t < 1.01) & (yy < 880 + np.sqrt(np.clip(1 - nx ** 2, 0, 1)) * 26)).astype(np.uint8), np.clip(.6 - np.clip(nx, -1, 1) * .4, 0, 1))
    def bogen(a, oben): return ((halb(530, oben + a * .86, a, a * .86)[0] ** 2 + halb(530, oben + a * .86, a, a * .86)[1] ** 2 < 1) & (yy <= oben + a * .86)) | ((np.abs(xx - 530) < a) & (yy > oben + a * .86) & (yy < 352))
    f["tor"] = ((bogen(138, 30) & ~bogen(72, 122)).astype(np.uint8), np.clip(.62 - (xx - 530) / 420, 0, 1)); return f

def ring(i, cx, cy, a, b, von, bis, seed):
    """Einfassung aus Feldsteinen in der Art des Bildes, nur ein Stück des Kreises."""
    r = np.random.default_rng(seed); w = von
    while w < bis:
        p = (int(cx + a * np.cos(np.radians(w))), int(cy + b * np.sin(np.radians(w)))); f = np.array([(116, 134, 150), (106, 122, 140), (130, 150, 166), (120, 126, 138)][r.integers(4)]); g = np.degrees(np.arctan2(b * np.cos(np.radians(w)), -a * np.sin(np.radians(w))))
        cv2.ellipse(i, (p[0] + 3, p[1] + 5), (23, 12), g % 180, 0, 360, (54, 82, 82), -1, cv2.LINE_AA); cv2.ellipse(i, p, (22, 12), g % 180, 0, 360, f.tolist(), -1, cv2.LINE_AA); cv2.ellipse(i, (p[0] - 3, p[1] - 4), (14, 5), g % 180, 0, 360, (f * 1.2).clip(0, 255).tolist(), -1, cv2.LINE_AA); w += 13.5
    return i

def flaeche(i, m, vorbild, rand=4):
    """Fläche mit der Farbe eines Stücks aus dem Bild füllen, samt dessen Pinselstruktur (gespiegelt gekachelt, weich)."""
    y0, y1, x0, x1 = vorbild; q = i[y0:y1, x0:x1]; k = np.hstack([q, q[:, ::-1]]); k = np.vstack([k, k[::-1]]); k = np.tile(k, (H // k.shape[0] + 1, B // k.shape[1] + 1, 1))[:H, :B]
    return weich(i, m, cv2.GaussianBlur(k, (0, 0), 1.2), rand)

def windung(i):
    """Kahle Spirale: ein Band aus dünnen Zweigen, das sich um einen geraden Stamm windet. Erst die hintere Hälfte, dann der Stamm, dann die vordere."""
    r = np.random.default_rng(53); t = np.linspace(0, 1, 420); w = t * 4.6 * 2 * np.pi + 2.4; g = 128 * (1 - t) ** .8 + 12; mitte = np.stack([803 + g * np.cos(w), 872 - 432 * t ** .95 + g * .34 * np.sin(w)], 1); vorn = np.sin(w) > 0
    def zweige(teil):
        for _ in range(7):
            v = np.convolve(r.normal(0, 7, 440), np.ones(21) / 21, "valid")[:420] * 5; h = np.convolve(r.normal(0, 7, 440), np.ones(21) / 21, "valid")[:420] * 5; q = mitte + np.stack([v * .5, h], 1); f = np.array((52, 76, 104)) + (np.array((96, 128, 160)) - (52, 76, 104)) * r.uniform(0, 1)
            for k in np.flatnonzero(teil[:-1]):
                u = f * (1.08 - .3 * (np.cos(w[k]) > .2)); cv2.line(i, tuple(int(z) for z in q[k]), tuple(int(z) for z in q[k + 1]), np.clip(u, 0, 255).tolist(), int(r.integers(3, 6)), cv2.LINE_AA)
        for k in np.flatnonzero(teil)[::7]:                                                       # kurze Triebe nach außen, manche mit Knospe
            e = mitte[k] + [np.cos(w[k]) * r.uniform(8, 22) + r.normal() * 6, -r.uniform(6, 20)]; cv2.line(i, tuple(int(z) for z in mitte[k]), tuple(int(z) for z in e), (70, 98, 128), 3, cv2.LINE_AA)
            if r.random() < .3: cv2.ellipse(i, tuple(int(z) for z in e), (5, 4), 0, 0, 360, (84, 160, 142), -1, cv2.LINE_AA)
    zweige(~vorn); cv2.line(i, (803, 905), (803, 436), (54, 78, 106), 13, cv2.LINE_AA); cv2.line(i, (800, 900), (800, 440), (84, 114, 146), 4, cv2.LINE_AA); zweige(vorn); return i

def leer_malen():
    """Dieselben Plätze mit kahlen Ästen statt der blühenden Hecken."""
    i = bild(); f = formen(); yy, xx = np.mgrid[:H, :B]; rasen_ = (1238, 1306, 650, 840)
    # Kugel
    z = vieleck((H, B), ZONEN["kugel"]); i = flaeche(i, z & (yy < 1470), rasen_); kies = rund(778, 1596, 212, 128, 3); i = weich(i, kies, np.full_like(i, np.median(i[1640:1700, 610:680].reshape(-1, 3), 0)), 3)
    i = tupfen(i, rund(778, 1596, 196, 114, 3), [(118, 166, 192), (132, 180, 206), (104, 146, 172), (124, 158, 178)], 420, (4, 9), 5); i = ring(i, 778, 1596, 222, 138, 200, 372, 1); i = ring(i, 778, 1596, 222, 138, 12, 80, 2)
    # Kegel
    z = vieleck((H, B), ZONEN["kegel"]); i = flaeche(i, z & (yy < 1130), rasen_); alt = i.copy(); weg = z & (xx > 432); i = flaeche(i, weg, (1330, 1440, 380, 480), 3)
    kies = rund(235, 1200, 190, 98, 3); i = weich(i, kies, np.full_like(i, np.median(i[1230:1270, 100:180].reshape(-1, 3), 0)), 3); i = tupfen(i, rund(235, 1200, 176, 86, 3), [(118, 160, 188), (132, 176, 204), (108, 146, 172), (128, 156, 176)], 380, (4, 9), 6); i = ring(i, 235, 1202, 202, 106, 184, 400, 3)
    # Spirale
    z = vieleck((H, B), ZONEN["spirale"]); i = flaeche(i, z & (yy < 840), rasen_); kies = rund(806, 872, 150, 66, 3) & (yy < 925); i = weich(i, kies, np.full_like(i, (122, 164, 192)), 3); i = tupfen(i, rund(806, 870, 138, 56, 3) & (yy < 915), [(118, 160, 188), (132, 176, 204), (108, 146, 172)], 260, (4, 9), 7)
    i = ring(i, 806, 874, 160, 76, 178, 362, 4); v = bild(); vorn = vieleck((H, B), [(640, 900), (690, 895), (770, 935), (820, 915), (900, 935), (1010, 900), (1010, 1000), (640, 1000)]); i = weich(i, vorn, v, 3)
    # Tor: die hohe Hecke reicht bis an den Weg
    z = np.zeros((H, B), np.uint8); z[0:372, 368:694] = 1; i = weich(i, z & (yy < 108), np.median(v[20:80, 640:740].reshape(-1, 3), 0) * np.ones_like(i), 3)
    li, re = v[100:350, 250:372], v[100:350, 700:790]; n = i.copy(); n[100:350, 366:366 + 122] = li[:, ::-1]; n[100:350, 610:700] = re[:, ::-1]; i = weich(i, z & (yy > 104) & (yy < 346), n, 2)
    i = weich(i, z & (yy >= 340), np.median(v[395:410, 330:380].reshape(-1, 3), 0) * np.ones_like(i), 3)
    w = vieleck((H, B), [(436, -5), (606, -5), (612, 200), (606, 380), (440, 380), (452, 330), (446, 200)]); i = flaeche(i, w, (175, 240, 505, 570), 3); i = weich(i, vieleck((H, B), [(446, 300), (500, 306), (560, 298), (604, 306), (604, 338), (520, 342), (446, 336)]), (i * .84).astype(np.uint8), 7)
    pfl = vieleck((H, B), [(612, 330), (690, 285), (694, 372), (620, 372)]) | vieleck((H, B), [(368, 330), (400, 320), (425, 372), (368, 372)]); i = weich(i, pfl, v, 2)
    # Äste
    for (x, y), a, b in (((850, 1640), 120, 34), ((300, 1240), 104, 28), ((860, 895), 90, 24)): i = schatten(i, rund(x, y, a, b, 5), .82, 9)
    i = aeste(i, f["kugel"], lambda q, r: (783 + r.normal() * 12, 1652), 90, 51, 8)
    cv2.line(i, (240, 1246), (243, 850), (56, 80, 108), 12, cv2.LINE_AA); i = aeste(i, f["kegel"], lambda q, r: (240 + r.normal() * 4, min(1246, q[1] + 40 + abs(q[0] - 240) * .8)), 100, 52, 6)
    i = windung(i)
    return aeste(i, f["tor"], lambda q, r: ((432 if q[0] < 530 else 628) + r.normal() * 13, min(354, max(q[1] + 70, 170))), 90, 54, 6)

def steinkugel(i, x, y, q, m):
    """Steinkugel auf rundem Sockel, von schräg oben: Tiefe 0,62 der Breite, Licht von links oben."""
    s = np.zeros((H, B), np.uint8); cv2.ellipse(s, (x + int(q * .9), y - 6), (int(q * 1.3), int(q * .6)), 0, 0, 360, 1, -1); i[:] = schatten(i, s, .62, 5); yy, xx = np.mgrid[:H, :B]
    a, b = int(q * 1.12), int(q * .68)
    for d, f in ((0, (92, 106, 118)), (-14, (150, 172, 186))):
        cv2.ellipse(i, (x, y - b + d), (a, b), 0, 0, 360, f, -1, cv2.LINE_AA); cv2.ellipse(m, (x, y - b + d), (a, b), 0, 0, 360, 1, -1)
        if d == 0: cv2.rectangle(i, (x - a, y - b - 14), (x + a, y - b), f, -1); cv2.rectangle(m, (x - a, y - b - 14), (x + a, y - b), 1, -1)
    cv2.ellipse(i, (x + 6, y - b - 12), (int(q * .85), int(q * .5)), 0, 0, 360, (104, 120, 132), -1, cv2.LINE_AA); cy = y - b - 14 - int(q * .72)
    nx, ny = (xx - x) / q, (yy - cy) / q; d = nx ** 2 + ny ** 2; k = d < 1; h = np.clip(nx * LICHT[0] + ny * LICHT[1] + np.sqrt(np.clip(1 - d, 0, 1)) * LICHT[2], 0, 1)[..., None]
    f = np.array((82, 96, 108)) * (1 - h) + np.array((190, 214, 226)) * h; i[k] = f[k]; m[k] = 1
    for dx, dy, g in ((-.3, .45, 5), (.35, .1, 6), (.1, .62, 5), (-.55, -.05, 4)): cv2.ellipse(i, (int(x + dx * q), int(cy + dy * q)), (g, g - 2), 20, 0, 360, (96, 140, 136), -1, cv2.LINE_AA)   # Moos

def pavillon(i, m):
    """Runder Pavillon auf dem Kiesplatz: Stufe, sechs Säulen, Schindeldach mit kleiner goldener Kugel."""
    x, y = 164, 652; s = np.zeros((H, B), np.uint8); cv2.ellipse(s, (x + 92, y + 34), (146, 66), 0, 0, 360, 1, -1); i[:] = schatten(i, s, .62, 9)
    def ell(cy, a, b, f): cv2.ellipse(i, (x, cy), (a, b), 0, 0, 360, f, -1, cv2.LINE_AA); cv2.ellipse(m, (x, cy), (a, b), 0, 0, 360, 1, -1)
    ell(y + 14, 142, 86, (104, 120, 130)); ell(y, 142, 86, (164, 188, 200)); ell(y - 2, 122, 72, (140, 166, 182))
    def saeule(w):
        px, py = int(x + 122 * np.cos(np.radians(w))), int(y + 72 * np.sin(np.radians(w)) - 2); o = py - 168
        cv2.rectangle(i, (px - 8, o), (px + 8, py), (206, 220, 228), -1); cv2.rectangle(i, (px + 2, o), (px + 8, py), (150, 166, 180), -1); cv2.ellipse(i, (px, py), (12, 7), 0, 0, 360, (190, 206, 214), -1, cv2.LINE_AA); cv2.rectangle(m, (px - 12, o), (px + 12, py + 7), 1, -1)
    for w in (200, 270, 340): saeule(w)                                                                              # hinten
    cv2.ellipse(i, (x, y + 4), (46, 27), 0, 0, 360, (92, 118, 146), -1, cv2.LINE_AA); cv2.ellipse(i, (x, y - 4), (46, 27), 0, 0, 360, (126, 156, 184), -1, cv2.LINE_AA)       # runde Bank in der Mitte
    for w in (20, 160, 90): saeule(w)
    ty, a, b = y - 168, 152, 94; cv2.ellipse(i, (x, ty + 8), (a, b), 0, 0, 360, (70, 92, 116), -1, cv2.LINE_AA); cv2.ellipse(m, (x, ty + 8), (a, b), 0, 0, 360, 1, -1)       # Traufe
    sp = np.array([x, ty - 138.]); w = np.radians(np.arange(0, 361, 45) + 12); r = np.random.default_rng(3)
    for k in sorted(range(8), key=lambda k: np.sin((w[k] + w[k + 1]) / 2)):
        p, q = (np.array([x + a * np.cos(v), ty + b * np.sin(v)]) for v in (w[k], w[k + 1])); mi = (w[k] + w[k + 1]) / 2; h = np.clip(.5 - .5 * np.cos(mi) * .9 - .12 * np.sin(mi), 0, 1)
        n = 9
        for z in range(n):
            t0, t1 = z / n, (z + 1) / n; schwung = lambda t: 1 - (1 - t) ** 1.25
            g = lambda e, t: e + (sp - e) * t + [0, 16 * np.sin(np.pi * t)]
            f = (np.array((58, 74, 122)) * (1 - h) + np.array((106, 142, 206)) * h) * (1.05 - .14 * (z % 2)) + r.normal(0, 4, 3); v = np.int32([g(p, t0), g((p + q) / 2 + [0, 5], t0), g(q, t0), g(q, t1), g(p, t1)]); cv2.fillPoly(i, [v], np.clip(f, 0, 255).tolist(), cv2.LINE_AA); cv2.fillPoly(m, [v], 1)
    cv2.circle(i, (x, int(sp[1]) - 6), 11, (60, 150, 214), -1, cv2.LINE_AA); cv2.circle(i, (x - 3, int(sp[1]) - 10), 5, (150, 214, 244), -1, cv2.LINE_AA); cv2.circle(m, (x, int(sp[1]) - 6), 11, 1, -1)

def sonnenuhr(i, m):
    x, y = UHR; s = np.zeros((H, B), np.uint8); cv2.ellipse(s, (x + 44, y - 8), (50, 18), 0, 0, 360, 1, -1); i[:] = schatten(i, s, .62, 5)
    def ell(cx, cy, a, b, f): cv2.ellipse(i, (cx, cy), (a, b), 0, 0, 360, f, -1, cv2.LINE_AA); cv2.ellipse(m, (cx, cy), (a, b), 0, 0, 360, 1, -1)
    ell(x, y - 14, 34, 20, (100, 116, 126)); ell(x, y - 24, 34, 20, (156, 178, 190)); p = np.int32([(x - 17, y - 28), (x + 17, y - 28), (x + 13, y - 84), (x - 13, y - 84)]); cv2.fillPoly(i, [p], (170, 192, 204), cv2.LINE_AA); cv2.fillPoly(m, [p], 1); cv2.fillPoly(i, [np.int32([(x + 4, y - 26), (x + 17, y - 28), (x + 13, y - 84), (x + 4, y - 84)])], (122, 140, 154), cv2.LINE_AA)
    ell(x, y - 84, 40, 25, (96, 112, 124)); ell(x, y - 92, 40, 25, (168, 190, 202)); ell(x, y - 94, 33, 20, (44, 132, 196)); ell(x - 3, y - 96, 26, 15, (92, 190, 238))
    p = np.int32([(x - 12, y - 90), (x + 14, y - 98), (x + 8, y - 128)]); cv2.fillPoly(i, [p], (52, 140, 200), cv2.LINE_AA); cv2.fillPoly(m, [p], 1); cv2.line(i, (x - 12, y - 90), (x + 8, y - 128), (140, 216, 246), 3, cv2.LINE_AA)
    for w in range(200, 345, 24): cv2.line(i, (int(x - 3 + 19 * np.cos(np.radians(w))), int(y - 96 + 11 * np.sin(np.radians(w)))), (int(x - 3 + 25 * np.cos(np.radians(w))), int(y - 96 + 14 * np.sin(np.radians(w)))), (40, 96, 150), 2, cv2.LINE_AA)

def gross_malen():
    i = bild(); masken = {}
    stein = vieleck((H, B), [(622, 432), (704, 432), (708, 552), (622, 552)]); i = flaeche(i, stein, (560, 620, 570, 680), 4)          # Feldstein und Blümchen weichen der Sonnenuhr
    for k, f in (("alles", pavillon), ("uhr", sonnenuhr)): m = np.zeros((H, B), np.uint8); f(i, m); masken[k] = m > 0
    for k, (x, y, q) in KUGELN.items(): m = np.zeros((H, B), np.uint8); steinkugel(i, x, y, q, m); masken[k] = m > 0
    return i, masken

def hoernchen_malen(name):
    x, fuss, br, sp = HOERNCHEN[name]; t = cv2.imread("garten/bau/teile/klein-eichhoernchen.webp", -1); a = cv2.erode(t[..., 3], np.ones((5, 5), np.uint8)); t[..., 3] = cv2.GaussianBlur(a, (0, 0), .8)      # blauer Saum weg
    p = os.path.join(os.environ.get("TEMP", "."), "hoernchen.png"); cv2.imwrite(p, t); i = bild(); return i, legen(i, p, x - br // 2, fuss, br, sp, (40, 62, 60))

if __name__ == "__main__" and sys.argv[1] == "vorlagen":
    def ab(name, i, x, y, s): cv2.imwrite(f"garten/bau/vorgabe/hecken-z-{name}.webp", cv2.resize(i[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 92])
    leer = leer_malen(); cv2.imwrite("garten/bau/vorgabe/hecken-z-leer.webp", leer, [cv2.IMWRITE_WEBP_QUALITY, 94])
    for k, a in AUS.items(): ab(k, leer, *a)
    i, masken = gross_malen(); cv2.imwrite("garten/bau/vorgabe/hecken-z-gross.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 94])
    for k, (x, y, b, _) in HOERNCHEN.items(): i, m = hoernchen_malen(k); masken[k] = m > .3; ab(k, i, min(max(0, x - 160), B - 320), y - 220, 320)
    np.savez_compressed("garten/bau/vorgabe/hecken-z-masken.npz", **masken)

ZIEL = "garten/bau/teile/hecken"

def licht(i):
    """Wärmer und kräftiger, damit der Sand zu dem des Rosengartens passt und das Grün nicht staubig wirkt. Für Grund und Ebenen gleich."""
    a = lab(np.clip(i, 0, 255)); l = a[..., 0] / 100; a[..., 0] = 100 * (l + .2 * l * (1 - l) * (l - .32) + .004); sand = np.clip((a[..., 1] - 1) / 7, 0, 1) * np.clip((a[..., 2] - 14) / 8, 0, 1) * np.clip((a[..., 0] - 48) / 12, 0, 1)
    a[..., 1] = a[..., 1] * 1.14 + sand * 1.2; a[..., 2] = a[..., 2] * 1.14 + sand * 7; a[..., 0] += sand * 1.5; return bgr(a).astype(np.float32)

def rand(m, r, w): return cv2.GaussianBlur(cv2.dilate(m.astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))), (0, 0), w)

def ausschnitt(name, x, y, s, vorbild, frei):
    """Übermalten Ausschnitt an seine Stelle legen, grobe Farbe wie im Vorbild (gemessen, wo nichts Neues steht)."""
    a = cv2.resize(cv2.imread(f"garten/bau/blatt/hecken/{name}.webp"), (s, s), interpolation=cv2.INTER_AREA).astype(np.float32); o = np.s_[y:y + s, x:x + s]; v = vorbild[o].astype(np.float32); g = frei[o].astype(np.float32); w = s / 8
    i = vorbild.astype(np.float32).copy(); i[o] = np.clip(a + cv2.GaussianBlur((v - a) * g[..., None], (0, 0), w) / (cv2.GaussianBlur(g, (0, 0), w)[..., None] + 1e-3), 0, 255); return i

# Was die KI im ganzen Bild gemalt hat, nachgemessen: Umrisse zum Ausschneiden. Der Schatten kommt als eigene weiche Fläche dazu.
def umriss(*teile):
    m = np.zeros((H, B), np.float32)
    for t in teile:
        if len(t) == 4 and np.isscalar(t[0]): cv2.ellipse(m, t[:2], t[2:], 0, 0, 360, 1, -1, cv2.LINE_AA)
        else: cv2.fillPoly(m, [np.array(t, np.int32)], 1, cv2.LINE_AA)
    return m
PAVILLON = ((164, 360, 18, 19), [(146, 384), (182, 384), (230, 409), (285, 444), (309, 479), (311, 500), (298, 538), (260, 565), (200, 580), (150, 581), (90, 570), (40, 546), (15, 516), (10, 490), (19, 465), (60, 430), (110, 404)],
            [(38, 540), (292, 540), (292, 618), (311, 648), (308, 690), (282, 724), (232, 750), (165, 757), (96, 746), (46, 717), (24, 682), (25, 640), (38, 612)])
UHRFORM = ((650, 387, 42, 25), (650, 397, 40, 27), [(632, 408), (671, 408), (674, 454), (690, 468), (689, 480), (668, 490), (633, 490), (612, 480), (611, 467), (630, 454)], [(623, 320), (631, 321), (684, 351), (680, 357), (665, 351), (657, 392), (650, 390), (660, 349), (625, 330)])
STEINE = {"klein5": ((368, 423, 29, 29), (369, 451, 33, 19)), "klein1": ((120, 1521, 39, 39), (121, 1556, 42, 22))}

KRONE = 105                                                      # Oberkante der hohen Hecke
def bogenrand(voll):
    """Umriss des blühenden Bogens über der Hecke (GrabCut)."""
    o = np.s_[0:190, 340:720]; m = np.full((190, 380), cv2.GC_PR_BGD, np.uint8); mi = (530 - 340, 158); cv2.ellipse(m, mi, (160, 146), 0, 0, 360, cv2.GC_PR_FGD, -1); cv2.ellipse(m, mi, (124, 112), 0, 0, 360, cv2.GC_FGD, -1); aus = np.ones_like(m); cv2.ellipse(aus, mi, (172, 158), 0, 0, 360, 0, -1); m[(aus > 0)] = cv2.GC_BGD
    cv2.setRNGSeed(1); cv2.grabCut(voll[o].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); f = np.isin(m, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8); n, l, st, _ = cv2.connectedComponentsWithStats(f)
    f = np.isin(l, [k for k in range(1, n) if st[k, 4] > 25]).astype(np.float32); a = np.zeros((H, B), np.float32); a[o] = cv2.GaussianBlur(f, (0, 0), .9); return a

def ebenen():
    voll = bild(); z = np.load("garten/bau/vorgabe/hecken-z-masken.npz"); zonen = {k: vieleck(voll.shape, f).astype(np.float32) for k, f in ZONEN.items()}; grund = voll.astype(np.float32); os.makedirs(ZIEL, exist_ok=True); plan = {"ebenen": []}
    for k, a in AUS.items():
        q = ausschnitt(k, *a, voll, cv2.dilate(zonen[k], np.ones((25, 25), np.uint8)) < .5)
        if k == "tor":                                                                                                 # Sand unter dem Bogen so golden wie der Weg davor
            f = lab(np.clip(q, 0, 255).astype(np.uint8)); s = ((f[..., 0] > 56) & (f[..., 1] > 1) & (f[..., 2] > 12)).astype(np.float32) * vieleck(voll.shape, [(430, 0), (612, 0), (612, 384), (430, 384)]); q = q + (np.median(voll[392:430, 460:560].reshape(-1, 3), 0) - np.median(q[60:240, 490:570].reshape(-1, 3), 0)) * cv2.GaussianBlur(s, (0, 0), 1.5)[..., None]
        m = rand(zonen[k], 17, 4)[..., None]; grund = grund * (1 - m) + q * m
    def sichern(name, b_, alpha, **mehr):
        ys, xs = np.where(alpha > .01); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        cv2.imwrite(f"{ZIEL}/{name}.webp", np.dstack([licht(b_), np.clip(alpha, 0, 1) * 255])[y0:y1, x0:x1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88]); plan["ebenen"].append(dict(name=name, x=int(x0), y=int(y0), b=int(x1 - x0), h=int(y1 - y0), **mehr))
    def mit_schatten(b_, m, s, kraft, weich_=3, f=(46, 52, 62)):
        a = cv2.GaussianBlur(m, (0, 0), .9); s = cv2.GaussianBlur(s, (0, 0), weich_) * kraft; al = a + (1 - a) * s
        return (b_ * a[..., None] + np.array(f) * ((1 - a) * s)[..., None]) / np.maximum(al, 1e-4)[..., None], al
    cv2.imwrite(f"{ZIEL}/grund.webp", licht(grund).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    gross = cv2.imread("garten/bau/blatt/hecken/gross.webp"); neu = np.maximum.reduce([umriss(*PAVILLON), umriss(*UHRFORM), *[umriss(*s) for s in STEINE.values()]]); gross = angleichen(gross, voll, cv2.dilate(neu, np.ones((91, 91), np.uint8)) < .5)
    for k in ZONEN:
        b_, a = voll.astype(np.float32), rand(zonen[k], 33, 5)
        if k == "tor":
            a[:KRONE + 8] = np.minimum(a, bogenrand(voll))[:KRONE + 8]                                                  # über der Hecke knapp, dahinter liegt der nächste Bereich                                                                                                 # zum Heckentor gehört die goldene Sonnenuhr
            c, u = mit_schatten(gross, umriss(*UHRFORM), umriss((696, 478, 42, 17), (664, 484, 34, 11)), .42); u = u[..., None]; w = a[..., None]; al = u + (1 - u) * w; b_ = (c * u + b_ * (1 - u) * w) / np.maximum(al, 1e-4); a = al[..., 0]
        sichern(k, b_, a, art="pflicht")
    for n in range(1, 7):
        k = f"klein{n}"
        if k in HOERNCHEN:
            x, y, br, sp = HOERNCHEN[k]; m = z[k].astype(np.float32); q = ausschnitt(k, min(max(0, x - 160), B - 320), y - 220, 320, voll, cv2.dilate(m, np.ones((41, 41), np.uint8)) < .5)
            f = lab(q.astype(np.uint8)); f[..., 1:] *= .84; f[..., 0] = f[..., 0] * .92 + 5; q = bgr(f).astype(np.float32)                    # so gedeckt wie die Malerei ringsum
            sichern(k, *mit_schatten(q, cv2.erode(m, np.ones((3, 3), np.uint8)), umriss((x + 22, y - 5, 44, 11)), .4), art="freiwillig", ab=n); continue
        if k == "klein3":                                                                                              # dieselbe Kugel wie unten links, etwas kleiner
            g = .84; M = np.float32([[g, 0, 820 - 121 * g], [0, g, 1150 - 1578 * g]]); q, m = cv2.warpAffine(gross, M, (B, H), flags=cv2.INTER_AREA), cv2.warpAffine(umriss(*STEINE["klein1"]), M, (B, H)); (x, y), r = (820, 1150), 33
        else: q, m = gross, umriss(*STEINE[k]); x, y, r = STEINE[k][1][0], STEINE[k][1][1] + STEINE[k][1][3], STEINE[k][0][2]
        sichern(k, *mit_schatten(q, m, umriss((x + int(r * 1.25), y - int(r * .5), int(r * 1.0), int(r * .55)), (x + int(r * .5), y - int(r * .3), int(r * .9), int(r * .42))), .42), art="freiwillig", ab=n)
    sichern("pavillon", *mit_schatten(gross, umriss(*PAVILLON), umriss((372, 700, 84, 90), [(290, 625), (372, 611), (380, 785), (240, 752)]), .3, 7), art="alles")
    json.dump(plan, open(f"{ZIEL}/plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)

def bauen(namen):
    """Einen Zustand zusammensetzen, so wie die App es täte."""
    i = cv2.imread(f"{ZIEL}/grund.webp").astype(np.float32)
    for e in json.load(open(f"{ZIEL}/plan.json", encoding="utf-8"))["ebenen"]:
        if e["name"] not in namen: continue
        t = cv2.imread(f"{ZIEL}/{e['name']}.webp", cv2.IMREAD_UNCHANGED).astype(np.float32); a = t[..., 3:] / 255; s = np.s_[e["y"]:e["y"] + e["h"], e["x"]:e["x"] + e["b"]]; i[s] = i[s] * (1 - a) + t[..., :3] * a
    return np.clip(i, 0, 255).astype(np.uint8)

if __name__ == "__main__" and sys.argv[1] == "ebenen": ebenen()
