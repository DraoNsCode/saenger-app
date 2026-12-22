# Runder Platz im Heckengarten: größer und vom linken Rand angeschnitten, damit der große Pavillon mittig darauf steht (22.12.2026, nach Daniels Hinweis, Vorschlag von Claude).
#   python garten/bau/platz.py vorlage    -> vorgabe/flick-hecken-platz.webp (Ausschnitt 480 auf 1024), danach übermalen lassen
#   python garten/bau/platz.py einsetzen  -> blatt/details/flick-hecken-platz.webp ins Grundbild übernehmen
#   python garten/bau/platz.py kante      -> gerade abgeschnittene Hecke darunter ausbessern (nur einmal)
import sys
import cv2
import numpy as np
P, ALT, NEU = "garten/bau/teile/hecken/grund.webp", (168, 638, 160, 104), (50, 625, 280, 140); X, Y, S = 0, 400, 480

def innen(e, zu=0):
    yy, xx = np.mgrid[:1856, :1024]; return (((xx - e[0]) / (e[2] + zu)) ** 2 + ((yy - e[1]) / (e[3] + zu)) ** 2 < 1).astype(np.float32)

def vorlage():
    i = cv2.imread(P).astype(np.float32); yy, xx = np.mgrid[:1856, :1024].astype(np.float32); u, v = (xx - NEU[0]) / NEU[2], (yy - NEU[1]) / NEU[3]
    q = cv2.remap(i, ALT[0] + u * ALT[2] * .86, ALT[1] + v * ALT[3] * .86, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT); m = cv2.GaussianBlur(innen(NEU, -2), (0, 0), 2)[..., None]; i = i * (1 - m) + q * m; r = np.random.default_rng(5); w = -158
    while w < 158:
        b = r.uniform(17, 25); a = np.radians(180 + w); x, y = NEU[0] - NEU[2] * np.cos(a), NEU[1] - NEU[3] * np.sin(a); d = np.degrees(b * 2.05 / np.hypot(NEU[2] * np.sin(a), NEU[3] * np.cos(a))); w += d
        if abs(((w - d) + 180) % 360 - 180) < 28 or x < -30: continue
        g = np.degrees(np.arctan2(-NEU[3] * np.cos(a), NEU[2] * np.sin(a))); f = np.array((108, 124, 138)) * r.uniform(.92, 1.12); p = (int(x), int(y)); cv2.ellipse(i, (p[0] + 2, p[1] + 5), (int(b), 11), g, 0, 360, (52, 74, 84), -1, cv2.LINE_AA); cv2.ellipse(i, p, (int(b), 11), g, 0, 360, tuple(f), -1, cv2.LINE_AA); cv2.ellipse(i, (p[0] - 2, p[1] - 4), (int(b * .7), 5), g, 0, 360, tuple(f * 1.28), -1, cv2.LINE_AA)
    cv2.imwrite("garten/bau/vorgabe/flick-hecken-platz.webp", cv2.resize(np.clip(i, 0, 255).astype(np.uint8)[Y:Y + S, X:X + S], (1024, 1024), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 94])

def einsetzen():
    i = cv2.imread(P).astype(np.float32); q = cv2.resize(cv2.imread("garten/bau/blatt/details/flick-hecken-platz.webp"), (S, S), interpolation=cv2.INTER_AREA).astype(np.float32); g = i.copy(); g[Y:Y + S, X:X + S] = q
    m = innen(NEU, 22); fern = np.zeros_like(m); fern[Y:Y + S, X:X + S] = 1; fern *= 1 - m; d = cv2.GaussianBlur((i - g) * fern[..., None], (0, 0), 24) / (cv2.GaussianBlur(fern, (0, 0), 24)[..., None] + 1e-2); g += d * .8
    m = cv2.GaussianBlur(m, (0, 0), 4); xx = np.arange(1024)[None]; m = (m * np.clip((332 - xx) / 26, 0, 1))[..., None]; cv2.imwrite(P, np.clip(i * (1 - m) + g * m, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])

def kante():
    """Die niedrige Hecke unter dem Platz war im leeren Zustand gerade abgeschnitten: ihren unteren Rand von links daneben fortsetzen."""
    i = cv2.imread(P).astype(np.float32); y0, y1, x0, x1, dx = 776, 846, 158, 292, -112; v = i[y0:y1, x0 + dx:x1 + dx].copy(); m = np.zeros((y1 - y0, x1 - x0), np.float32); m[10:-14, 14:-14] = 1; m = cv2.GaussianBlur(m, (0, 0), 6)[..., None]
    z = i[y0:y1, x0:x1]; i[y0:y1, x0:x1] = z * (1 - m) + v * m; cv2.imwrite(P, np.clip(i, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])

if __name__ == "__main__": getattr(sys.modules[__name__], sys.argv[1])()
