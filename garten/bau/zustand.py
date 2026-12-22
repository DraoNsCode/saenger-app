# Zustände und Ebenen für jeden Bereich (22.12.2026, Vorschlag von Claude), aus hecken_zustand.py verallgemeinert.
# Ein Bereich hat ein fertiges Bild (voll). Der leere Zustand entsteht in vergrößerten Ausschnitten, Großes im ganzen Bild.
# Ergebnis in teile/<name>/: grund.webp, je Ebene ein Bild und plan.json.
import cv2, json, os
import numpy as np
from grundlage import lab, bgr, vieleck, weich, angleichen
H, B = 1856, 1024

def lies(name, datei): return cv2.imread(f"garten/bau/blatt/{name}/{datei}.webp")
def rand(m, r, w): return cv2.GaussianBlur(cv2.dilate(m.astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))), (0, 0), w)
def median(i, y0, y1, x0, x1): return np.median(i[y0:y1, x0:x1].reshape(-1, 3), 0)

def umriss(*teile):
    m = np.zeros((H, B), np.float32)
    for t in teile:
        if len(t) == 4 and np.isscalar(t[0]): cv2.ellipse(m, t[:2], t[2:], 0, 0, 360, 1, -1, cv2.LINE_AA)
        else: cv2.fillPoly(m, [np.array(t, np.int32)], 1, cv2.LINE_AA)
    return m

def ablegen(name, i, x, y, b, h=None):
    """Ausschnitt vergrößert als Vorlage ablegen, damit die KI Kleines groß malt."""
    h = h or b; s = 1024 / max(b, h); cv2.imwrite(f"garten/bau/vorgabe/{name}.webp", cv2.resize(i[y:y + h, x:x + b], (round(b * s / 16) * 16, round(h * s / 16) * 16), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 92])

def ausschnitt(neu, x, y, b, h, vorbild, frei):
    """Übermalten Ausschnitt an seine Stelle legen, grobe Farbe wie im Vorbild (gemessen, wo nichts Neues steht)."""
    b, h = min(b, vorbild.shape[1] - x), min(h, vorbild.shape[0] - y)                                  # wie beim Ablegen am Bildrand gekappt
    a = cv2.resize(neu, (b, h), interpolation=cv2.INTER_AREA).astype(np.float32); o = np.s_[y:y + h, x:x + b]; v = vorbild[o].astype(np.float32); g = frei[o].astype(np.float32); w = max(b, h) / 8
    i = vorbild.astype(np.float32).copy(); i[o] = np.clip(a + cv2.GaussianBlur((v - a) * g[..., None], (0, 0), w) / (cv2.GaussianBlur(g, (0, 0), w)[..., None] + 1e-3), 0, 255); return i

def mit_schatten(b_, m, s, kraft, weich_=3, f=(46, 52, 62)):
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .9); s = cv2.GaussianBlur(s.astype(np.float32), (0, 0), weich_) * kraft; al = a + (1 - a) * s
    return (b_ * a[..., None] + np.array(f) * ((1 - a) * s)[..., None]) / np.maximum(al, 1e-4)[..., None], al

def farbe_wie(i, vorbild, anteil=1.0, frei=None):
    """Farbkraft und Helligkeit nach dem Übermalen an die Unterlage zurückholen (Mittel und Streuung in Lab)."""
    a, z = lab(np.clip(i, 0, 255).astype(np.uint8)), lab(vorbild); g = np.ones(a.shape[:2], bool) if frei is None else frei
    ca, cz = np.hypot(a[..., 1], a[..., 2])[g].mean(), np.hypot(z[..., 1], z[..., 2])[g].mean(); a[..., 1:] *= 1 + (cz / ca - 1) * anteil; return bgr(a)

class Ebenen:
    def __init__(self, name, licht=lambda i: np.clip(i, 0, 255)): self.ziel, self.licht, self.plan = f"garten/bau/teile/{name}", licht, []; os.makedirs(self.ziel, exist_ok=True)
    def grund(self, i): cv2.imwrite(f"{self.ziel}/grund.webp", self.licht(i).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
    def dazu(self, name, b_, alpha, **mehr):
        ys, xs = np.where(alpha > .01); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        cv2.imwrite(f"{self.ziel}/{name}.webp", np.dstack([self.licht(b_), np.clip(alpha, 0, 1) * 255])[y0:y1, x0:x1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88]); self.plan.append(dict(name=name, x=int(x0), y=int(y0), b=int(x1 - x0), h=int(y1 - y0), **mehr))
    def fertig(self): json.dump({"ebenen": self.plan}, open(f"{self.ziel}/plan.json", "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)

def bauen(name, wahl=lambda e: True):
    """Einen Zustand zusammensetzen, so wie die App es täte."""
    z = f"garten/bau/teile/{name}/"; i = cv2.imread(z + "grund.webp").astype(np.float32)
    for e in json.load(open(z + "plan.json", encoding="utf-8"))["ebenen"]:
        if not wahl(e): continue
        t = cv2.imread(z + e["name"] + ".webp", cv2.IMREAD_UNCHANGED).astype(np.float32); a = t[..., 3:] / 255; s = np.s_[e["y"]:e["y"] + e["h"], e["x"]:e["x"] + e["b"]]; i[s] = i[s] * (1 - a) + t[..., :3] * a
    return np.clip(i, 0, 255).astype(np.uint8)
