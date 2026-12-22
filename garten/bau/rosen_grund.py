# Grundlage des Rosengartens (22.12.2026, Vorschlag von Claude): python garten/bau/rosen_grund.py
# Ausgang ist blatt/rosen/anlage.webp (KI-Bild mit strenger Vorgabe, einmal frei übermalt). Oben kommt dieselbe Mauer hin wie am Seerosenteich,
# der Weg wird glatt und überall gleich breit, und jede Blüte gehört zu einer der drei Rosengruppen.
# Ergebnis: vorgabe/rosen-grund-voll.webp, danach img2img mit 0,55 bis 0,65
import os, tempfile
from grundlage import *
from scipy.interpolate import splprep, splev
H, B = 1856, 1024
WEG = [(502, -20), (502, 120), (502, 250), (480, 350), (452, 470), (440, 620), (408, 760), (428, 870), (492, 960), (548, 1060), (545, 1170), (470, 1280), (375, 1390), (335, 1490), (348, 1600), (420, 1700), (492, 1780), (512, 1880)]
BREIT = 158

def weg_maske(breit=BREIT, platz=True):
    t, _ = splprep(np.array(WEG, float).T, s=0); x, y = splev(np.linspace(0, 1, 900), t)
    r = np.random.default_rng(2); w = np.interp(np.arange(900), np.linspace(0, 899, 40), r.normal(0, 5, 40))
    m = np.zeros((H, B), np.uint8)
    for a, b, d in zip(x, y, w): cv2.circle(m, (int(a), int(b)), int(breit / 2 + d), 1, -1)
    if platz: cv2.ellipse(m, (455, 568), (232 + (breit - BREIT) // 2, 146 + (breit - BREIT) // 2), 0, 0, 360, 1, -1)
    return m

def tupfen(i, maske, farben_, zahl, gross, seed):
    """Lockere Flecken aus wenigen Farben, damit die KI dort Pflanzen oder Steine malt statt einer leeren Fläche."""
    r = np.random.default_rng(seed); ys, xs = np.where(maske > 0)
    if not len(ys): return i
    k = r.integers(0, len(ys), zahl)
    o = np.sort(k)
    for n in o:
        c = farben_[r.integers(len(farben_))]; q = r.uniform(*gross)
        cv2.ellipse(i, (int(xs[n]), int(ys[n])), (int(q), int(q * r.uniform(.45, .8))), r.uniform(0, 180), 0, 360, [int(np.clip(v + r.normal() * 7, 0, 255)) for v in c], -1, cv2.LINE_AA)
    return i

def rechteck(x0, y0, x1, y1): m = np.zeros((H, B), bool); m[max(0, y0):y1, max(0, x0):x1] = True; return m

if __name__ == "__main__":
    roh = cv2.imread("garten/bau/blatt/rosen/anlage.webp"); teich = cv2.imread("garten/bau/teile/teich/grund.webp")
    zw = os.path.join(tempfile.gettempdir(), "rosen-ruhig.png")                                             # Glätten dauert, deshalb zwischenspeichern
    if not os.path.exists(zw) or os.path.getmtime(zw) < os.path.getmtime("garten/bau/blatt/rosen/anlage.webp"): cv2.imwrite(zw, ruhig(roh, 24, 5))
    i = cv2.imread(zw); a = lab(i); L, A, Q = a[..., 0].copy(), a[..., 1].copy(), a[..., 2].copy()
    # Blütenfarben ordnen: links gelb, rechts Mitte rosa, unten rechts rot
    rot = (A > 28) & rechteck(745, 820, 1024, 1200); s = cv2.GaussianBlur(rot.astype(np.float32), (0, 0), 1.5)
    for k, v in ((0, L * .75 + 42), (1, A * .5 + 12), (2, Q * .25 + 4)): a[..., k] = a[..., k] * (1 - s) + v * s
    rosa = ((A > 26) | ((A > 12) & (L > 70))) & (L > 54) & (Q < 28) & rechteck(530, 1360, 1024, 1760)      # nicht das Pflaster; s = cv2.GaussianBlur(rosa.astype(np.float32), (0, 0), 1.5)
    for k, v in ((0, L * .62), (1, A * .7 + 30), (2, Q * .5 + 18)): a[..., k] = a[..., k] * (1 - s) + v * s
    orange = (A > 14) & (Q > 26) & (L > 45) & (rechteck(0, 640, 290, 900) | rechteck(0, 1290, 215, 1500)); s = cv2.GaussianBlur(orange.astype(np.float32), (0, 0), 1.5)
    for k, v in ((0, L * .5 + 41), (1, A * .3 + 2), (2, Q * .5 + 34)): a[..., k] = a[..., k] * (1 - s) + v * s
    i = bgr(a)
    # Weg: altes Sandstück suchen, glätten, neu und gleich breit ziehen
    sand = ((L > 56) & (Q > 24) & (A < 17) & (A > -4)).astype(np.uint8) & cv2.dilate(weg_maske(300), np.ones((3, 3), np.uint8)); sand[:350] = 0
    w = cv2.GaussianBlur(sand.astype(np.float32), (0, 0), 20)[..., None] + 1e-3; glatt = cv2.GaussianBlur(i.astype(np.float32) * sand[..., None], (0, 0), 20) / w
    mitte = np.median(i[sand > 0], 0); glatt = np.where(w > .06, glatt, mitte) * .6 + mitte * .4
    korridor = weg_maske(330) & (np.arange(H)[:, None] > 700)
    alt = cv2.morphologyEx(sand, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)) & korridor
    schatten = ((A > 1) & (L > 28) & (L < 50) & (Q < 22)).astype(np.uint8) & weg_maske(290) & (np.arange(H)[:, None] > 1180) & (np.arange(B)[None] < 480)
    alt = cv2.dilate(np.maximum(alt, schatten), np.ones((9, 9), np.uint8))
    rand = alt & (1 - weg_maske()); i = weich(i, rand, np.full_like(i, (92, 104, 150)), 3)
    i = tupfen(i, rand, [(98, 112, 168), (84, 100, 150), (62, 118, 104), (70, 132, 112), (112, 132, 172)], 420, (10, 24), 5)
    # oben: Mauer und Wiese vom Seerosenteich, davor ein schmaler Grünstreifen
    streif = np.zeros((H, B), np.uint8); streif[200:372] = 1; streif[330:372, 640:1000] = 0; streif[300:372, 690:1000] = 0
    i = weich(i, streif, np.full_like(i, (48, 92, 84)), 5); i = tupfen(i, streif, [(46, 98, 86), (40, 78, 70), (62, 128, 112), (74, 140, 128)], 300, (12, 30), 6)
    m = np.zeros((H, B), np.uint8); m[:222] = 1; i = weich(i, m, np.vstack([teich[:240], np.zeros((H - 240, B, 3), np.uint8)]), 3)
    links = vieleck((H, B), [(0, 470), (215, 470), (235, 560), (200, 620), (0, 610)]) & (1 - weg_maske()); i = weich(i, links, np.full_like(i, (48, 96, 86)), 6)
    i = tupfen(i, links, [(46, 98, 86), (62, 128, 112), (98, 112, 168)], 90, (12, 28), 7)
    lila = (Q < -8) & (A > 4) & rechteck(0, 340, 240, 520); i[cv2.dilate(lila.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0] = (52, 104, 92)
    # unten: Wiesenstreifen, durch den der Weg in der Mitte hereinkommt
    r = np.random.default_rng(3); kante = [(x, 1775 + r.normal() * 16) for x in range(-20, 1060, 45)]
    unten = vieleck((H, B), kante + [(1060, 1900), (-20, 1900)]); i = weich(i, unten, np.full_like(i, (58, 128, 116)), 5)
    i = tupfen(i, unten, [(58, 136, 124), (48, 112, 100), (74, 150, 138)], 160, (12, 32), 8)
    # Weg und Brunnen zuletzt
    neu = weg_maske(); neu[:225] = 0; i = weich(i, neu, glatt.astype(np.uint8), 2.5)
    schein = cv2.GaussianBlur((L < 47).astype(np.float32) * (np.arange(H)[:, None] > 340) * (np.arange(H)[:, None] < 520), (0, 0), 8) * neu
    i = (i * (1 - .38 * schein[..., None]) + np.array([62, 52, 60]) * .38 * schein[..., None]).astype(np.uint8)
    br = np.zeros((H, B), np.uint8); cv2.ellipse(br, (453, 562), (130, 106), 0, 0, 360, 1, -1); i = weich(i, br, cv2.medianBlur(roh, 5), 2)
    cv2.imwrite("garten/bau/vorgabe/rosen-grund-voll.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 93])
