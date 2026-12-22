# Verschwommene Stellen ausbessern (22.12.2026, Vorschlag von Claude, nach Daniels Rückmeldung zu den Übergängen), gearbeitet wird an den fertigen Teilen in teile/.
#   python garten/bau/saubern.py vorlagen   -> vorgabe/flick-*.webp: echtes gemaltes Wegstück statt Farbverlauf, dann übermalt die KI den Ausschnitt
#   python garten/bau/saubern.py anwenden   -> Flicken aus blatt/details/flick-*.webp in grund.webp und Ebenen
import cv2, json, sys
import numpy as np
from grundlage import lab, bgr
import zustand as Z
H, B = Z.H, Z.B
FLICK = {"wein-tor": ("wein", 300, 60, 460), "kreuz-tor": ("kreuzgang", 300, 20, 460), "kreuz-weg": ("kreuzgang", 300, 560, 480), "terr-eins": ("terrassen", 0, 170, 460), "terr-zwei": ("terrassen", 560, 610, 464), "alpenrosen": ("stein", 0, 436, 500)}
TOR = {"wein-tor": [(424, 300), (430, 240), (470, 204), (540, 204), (584, 232), (600, 280), (602, 400), (640, 420), (646, 486), (500, 470), (424, 430)], "kreuz-tor": [(448, 200), (460, 150), (490, 122), (520, 114), (552, 122), (580, 150), (590, 200), (592, 330), (600, 420), (450, 420), (448, 330)]}
BODEN = {"kreuz-weg": [(448, 640), (610, 640), (640, 720), (690, 790), (440, 760), (400, 790), (430, 710)], "terr-eins": [(0, 278), (372, 300), (396, 330), (394, 420), (350, 470), (330, 452), (180, 436), (0, 452)], "terr-zwei": [(640, 730), (860, 716), (1024, 700), (1024, 880), (900, 872), (700, 850), (640, 800)]}

def poly(p): m = np.zeros((H, B), np.uint8); cv2.fillPoly(m, [np.int32(p)], 1); return m
def weich(i, m, neu, w): a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), w)[..., None]; return i * (1 - a) + neu * a
def kachel(v, y0, y1, x0, x1): q = v[y0:y1, x0:x1]; k = np.hstack([q, q[:, ::-1]]); k = np.vstack([k, k[::-1]]); return np.tile(k, (H // k.shape[0] + 1, B // k.shape[1] + 1, 1))[:H, :B].astype(np.float32)

def schattenband(oben, unten, seed):
    """Schatten des Tors auf dem Weg, oben und unten mit Pinselkante statt Verlauf."""
    r = np.random.default_rng(seed); x = np.arange(B); z = lambda k: np.interp(x, np.linspace(0, B, 90), cv2.GaussianBlur(r.normal(0, k * 2, (1, 90)), (0, 0), 1.3)[0]); yy = np.arange(H)[:, None]; return ((yy > oben(x) + z(5)) & (yy < unten(x) + z(4))).astype(np.float32)

def unterlage(k):
    n, x, y, s = FLICK[k]; i = cv2.imread(f"garten/bau/teile/{n}/grund.webp").astype(np.float32); v = i.copy()
    if k == "wein-tor":
        m = poly(TOR[k]); f = weich(kachel(v, 1560, 1700, 400, 500), (np.arange(B) > 480)[None].repeat(H, 0).astype(np.uint8), np.roll(v, (-1340, 64), (0, 1)), 14); f = f * (1 + .06 * np.clip((330 - np.arange(H)[:, None, None]) / 120, 0, 1)); b = schattenband(lambda q: 322 + 0 * q, lambda q: 418 + (q - 430) * .16, 3)[..., None]; i = weich(i, m, f * (1 - b * np.array((.14, .36, .31))), 2)
    if k == "kreuz-tor":
        m = poly(TOR[k]) & (np.arange(H)[:, None] < 400); f = kachel(v, 420, 560, 480, 590); b = schattenband(lambda q: 224 + 0 * q, lambda q: 352 - (q - 448) * .32, 5)[..., None]; i = weich(i, m.astype(np.uint8), f * (1 - b * np.array((.10, .34, .30))), 2)
    if k == "kreuz-weg": i = weich(i, poly(BODEN[k]), kachel(v, 1200, 1330, 470, 560) * .5 + v * .5, 8)
    if k == "alpenrosen": i = Z.bauen("stein", lambda e: e["art"] == "pflicht").astype(np.float32)
    return np.clip(i, 0, 255).astype(np.uint8)

def vorlagen():
    for k, (n, x, y, s) in FLICK.items(): cv2.imwrite(f"garten/bau/vorgabe/flick-{k}.webp", cv2.resize(unterlage(k)[y:y + s, x:x + s], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 94])

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])()
