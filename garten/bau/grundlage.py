# Grundlage für den freien Malgang (17.12.2026, Vorschlag von Claude).
# Schritt 1 (vorgabe.py + KI mit strenger Vorgabe) hält Lage und Maßstab, malt aber fleckig (Daniel: „immer fleckenhafter und abstrakter“).
# Hier werden die Flecken zu ruhigen Flächen zusammengezogen, Farben an das Maßstabsbild angeglichen und Dinge grob versetzt.
# Danach malt die KI das Bild ohne Vorgabe frei darüber (img2img, denoise 0,6 bis 0,7, erstes Bild bei Seed 42).
import cv2
import numpy as np

def ruhig(i, stark=26, koernig=9):
    return cv2.medianBlur(cv2.pyrMeanShiftFiltering(i, 14, stark), koernig)

def farben(i, vorbild, anteil=.85):
    a = cv2.cvtColor(i.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); z = cv2.cvtColor(vorbild.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    for k in range(3):
        m, s = a[..., k].mean(), a[..., k].std()
        a[..., k] = (a[..., k] - m) * (1 - anteil + anteil * z[..., k].std() / s) + m * (1 - anteil) + z[..., k].mean() * anteil
    return (np.clip(cv2.cvtColor(a, cv2.COLOR_LAB2BGR), 0, 1) * 255).astype(np.uint8)

def fenster(maske, rand):
    """Ausschnitt um die Maske samt weichem Rand, damit kleine Dinge nicht das ganze Bild rechnen."""
    k = maske != 0; ys, xs = np.flatnonzero(k.any(1)), np.flatnonzero(k.any(0)); d = int(4 * rand + 3)
    return np.s_[0:0, 0:0] if not len(ys) else np.s_[max(0, ys[0] - d):ys[-1] + d + 1, max(0, xs[0] - d):xs[-1] + d + 1]

def weich(i, maske, neu, rand=9):
    o = fenster(maske, rand); r = i.copy()
    if not r[o].size: return r
    m = cv2.GaussianBlur(maske[o].astype(np.float32), (0, 0), rand)[..., None]; r[o] = (i[o] * (1 - m) + neu[o] * m).astype(np.uint8); return r

def vieleck(form, pkt):
    m = np.zeros(form[:2], np.uint8); cv2.fillPoly(m, [np.array(pkt, np.int32)], 1); return m

def wasser(i, maske, rand=10):
    """Fläche mit dem Wasser von ringsum füllen, große ruhige Verläufe."""
    h, b = i.shape[:2]; k = cv2.resize(i, (b // 8, h // 8), interpolation=cv2.INTER_AREA)
    fremd = cv2.dilate(pflanzen(i), np.ones((25, 25), np.uint8)); fremd[:int(h * .24)] = 0           # nur Wasser als Quelle, keine Pflanzen
    m = cv2.dilate(cv2.resize(np.maximum(maske, fremd), (b // 8, h // 8), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8))
    f = cv2.GaussianBlur(cv2.inpaint(k, m, 12, cv2.INPAINT_TELEA), (0, 0), 3)
    return weich(i, maske, cv2.resize(f, (b, h), interpolation=cv2.INTER_CUBIC), rand)

def lab(i): return cv2.cvtColor(i.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
def bgr(a): return (np.clip(cv2.cvtColor(a, cv2.COLOR_LAB2BGR), 0, 1) * 255).astype(np.uint8)

def pflanzen(i):
    """Maske für alles, was nicht Wasser ist: Blätter und Blüten sind gelblicher oder rötlicher als Wasser."""
    a = lab(i); m = ((a[..., 2] > 4) | (a[..., 1] > 8)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    return m

def einfuegen(i, quelle, von, nach, groesse=1.0, mindest=250):
    """Seerosen aus einem Bild (x0,y0,x1,y1) freistellen und an anderer Stelle einfügen. Gibt auch die Maske zurück."""
    x0, y0, x1, y1 = von; a = quelle[y0:y1, x0:x1]; m = pflanzen(a)
    n, z, st, _ = cv2.connectedComponentsWithStats(m)
    for k in range(1, n):
        if st[k, 4] < mindest: m[z == k] = 0
    n = (round((x1 - x0) * groesse), round((y1 - y0) * groesse))
    a = cv2.resize(a, n, interpolation=cv2.INTER_AREA if groesse < 1 else cv2.INTER_CUBIC); q = cv2.GaussianBlur(cv2.resize(m.astype(np.float32), n), (0, 0), 1.2)
    x, y = nach; h, b = i.shape[:2]; sx, sy = max(0, -x), max(0, -y); ex, ey = min(n[0], b - x), min(n[1], h - y)
    ganz = np.zeros((h, b), np.float32); ganz[y + sy:y + ey, x + sx:x + ex] = q[sy:ey, sx:ex]
    bild = np.zeros_like(i); bild[y + sy:y + ey, x + sx:x + ex] = a[sy:ey, sx:ex]
    sch = cv2.GaussianBlur(np.roll(ganz, (10, 8), (0, 1)), (0, 0), 6)[..., None] * .35       # weicher Schatten im Wasser
    i = i * (1 - sch) + np.array([52, 38, 20]) * sch
    return (i * (1 - ganz[..., None]) + bild * ganz[..., None]).astype(np.uint8), ganz

def legen(i, datei, x, fuss, breite, spiegeln=0, schatten=(58, 44, 26)):
    H, B = i.shape[:2]
    t = cv2.imread(datei, cv2.IMREAD_UNCHANGED); t = t[:, ::-1] if spiegeln else t
    h = round(t.shape[0] * breite / t.shape[1]); t = cv2.resize(t, (breite, h), interpolation=cv2.INTER_AREA).astype(np.float32)
    y = fuss - h; x0, x1 = max(0, x), min(B, x + breite); t = t[:, x0 - x:x1 - x]; a = t[..., 3:] / 255
    z = np.zeros((H, B), np.float32); z[y:fuss, x0:x1] = t[..., 3]                                         # weicher Schatten auf dem Grund
    z = cv2.GaussianBlur(np.roll(z, (6, 5), (0, 1)), (0, 0), 5)[..., None] / 255 * .4
    i[:] = (i * (1 - z) + np.array(schatten) * z).astype(np.uint8)
    t[..., :3] = t[..., :3] * .84 + cv2.GaussianBlur(i, (0, 0), 40)[y:fuss, x0:x1] * .16      # etwas Licht der Umgebung
    i[y:fuss, x0:x1] = i[y:fuss, x0:x1] * (1 - a) + t[..., :3] * a
    m = np.zeros((H, B), np.float32); m[y:fuss, x0:x1] = a[..., 0]
    return m

def licht(i):
    """Etwas heller und kräftiger, wie im Maßstabsbild. Für Grund und alle Ebenen gleich, damit nichts aufgesetzt wirkt."""
    a = lab(np.clip(i, 0, 255)); a[..., 0] = a[..., 0] * 1.05 + .5; a[..., 1:] *= 1.16; return bgr(a).astype(np.float32)

def angleichen(neu, voll, gueltig):
    """Grobe Farbe des übermalten Bilds an das fertige angleichen, gemessen nur dort, wo beide dasselbe zeigen."""
    g = gueltig.astype(np.float32); s = 70
    n = cv2.GaussianBlur(g, (0, 0), s)[..., None] + 1e-4
    d = cv2.GaussianBlur((voll.astype(np.float32) - neu.astype(np.float32)) * g[..., None], (0, 0), s) / n
    return np.clip(neu.astype(np.float32) + d, 0, 255)
