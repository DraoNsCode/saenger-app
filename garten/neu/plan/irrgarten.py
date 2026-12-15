# Die vier Kiesplätze im Irrgarten im Maßstab des übrigen Gartens neu setzen, per Rechnung (Vorschlag von Claude,
# 12.12.2026, nach der zweiten frischen Prüfung: Bank und Bäume waren dort etwa halb so groß wie im Laubengang).
#
#   python irrgarten.py <plan>
#
# Geht immer von den ungeänderten Bildern aus (Grundbild roh/vor-nachbessern/gemalt-vor-zc-ablauf.png, Ebenen
# roh/vor-nachbessern/<station>-<zustand>.png) und wendet auf frisch, jung und voll dieselbe Geometrie an, so
# bleiben die Dinge in allen Zuständen an derselben Stelle und gleich groß:
#   zc-strophen  Rosenbogen mit Bank um die eigene Mitte vergrößert
#   zc-zeichen   Bank im Blumenring vergrößert; frisch und jung bekommen dieselbe Bank auf Kies (vorher frisch eine
#                Sonnenuhr, die später zur Bank wurde)
#   zc-ablauf    drei Bäumchen einzeln vergrößert und im Dreieck gestellt (in einer Reihe passen sie nicht);
#                jung zeigt die Bäume von voll kleiner
#   zc-abschluss Brunnen um die Mitte vergrößert
# Ebenen, deren Dinge über den alten Kasten hinausragen, bekommen einen größeren Kasten (lagen.json).
import json, os, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1]
L = json.load(open(f"{plan}/zustand/lagen.json"))
# Kästen der ungeänderten Ebenen (beim ersten Lauf gemerkt; danach stehen in lagen.json die neuen)
ALT = "roh/vor-nachbessern/lagen-vor-irrgarten.json"
if not os.path.exists(ALT):
    json.dump({st: L[st] for st in ("zc-ablauf", "zc-strophen", "zc-zeichen", "zc-abschluss")}, open(ALT, "w"))
    Image.open(f"{plan}/gemalt.png").save("roh/vor-nachbessern/gemalt-vor-irrgarten.png")
K = json.load(open(ALT))
ORIG = np.asarray(Image.open("roh/vor-nachbessern/gemalt-vor-zc-ablauf.png").convert("RGB"))
G = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGBA")).copy()
# Irrgarten im Grundbild erst auf den ungeänderten Stand, damit ein zweiter Lauf nicht noch einmal vergrößert
# (in diesen Zeilen hat sich seit dem ungeänderten Stand sonst nichts geändert)
G[8230:9600, :, :3] = np.asarray(Image.open("roh/vor-nachbessern/gemalt-vor-zc-ablauf.png").convert("RGB"))[8230:9600]
RAND = 40   # so viel darf ein Kasten wachsen


def kies(v):
    v = v.astype(int)
    return (v.mean(-1) > 165) & ((v.max(-1) - v.min(-1)) < 95) & (v[..., 2] > 115)


def groesste(m):
    lab, n = ndimage.label(m)
    if n == 0: return m
    gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    return lab == np.argmax(gr) + 1


def weich(m, r=2.0):
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), r)[..., None]


def staende(st):
    """Ausschnitt mit Rand: voll (Grundbild), frisch und jung als fertiges Bild; Kasten (x, y, w, h)."""
    x, y, w, h = K[st]["frisch"]
    x0, y0 = max(0, x - RAND), y - RAND
    X1, Y1 = min(ORIG.shape[1], x + w + RAND), y + h + RAND
    voll = ORIG[y0:Y1, x0:X1].astype(np.float32)
    s = {"voll": (voll, None)}
    for zu in ("frisch", "jung"):
        if zu not in K[st]: continue
        lay = np.asarray(Image.open(f"roh/vor-nachbessern/{st}-{zu}.png").convert("RGBA")).astype(np.float32)
        a = np.zeros(voll.shape[:2], np.float32)
        a[y - y0:y - y0 + h, x - x0:x - x0 + w] = lay[..., 3] / 255
        rgb = voll.copy()
        rgb[y - y0:y - y0 + h, x - x0:x - x0 + w] = lay[..., :3]
        s[zu] = (voll * (1 - a[..., None]) + rgb * a[..., None], a)
    return s, (x0, y0, X1 - x0, Y1 - y0)


def zoom(bild, f, cx, cy):
    hh, ww = bild.shape[:2]
    M = np.float32([[f, 0, cx - f * cx], [0, f, cy - f * cy]])
    return cv2.warpAffine(bild, M, (ww, hh), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)


def speichern(st, neu, kasten, geaendert):
    """neu: {zustand: Bild}, geaendert: Maske, wo sich etwas geändert hat (im Ausschnitt)."""
    x0, y0, w, h = kasten
    G[y0:y0 + h, x0:x0 + w, :3] = np.clip(neu["voll"], 0, 255).astype(np.uint8)
    s, _ = staende(st)
    for zu in ("frisch", "jung"):
        if zu not in neu: continue
        _, a_alt = s[zu]
        a = np.maximum(a_alt, weich(geaendert, 3)[..., 0])
        ys, xs = np.where(a > 0.02)
        bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        e = np.dstack([np.clip(neu[zu], 0, 255), a * 255]).astype(np.uint8)[by0:by1, bx0:bx1]
        Image.fromarray(e, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
        L[st][zu] = [int(x0 + bx0), int(y0 + by0), int(bx1 - bx0), int(by1 - by0)]


def platz_von(voll):
    """Der Kiesplatz als Ganzes: Hülle der größten Kiesfläche (Dinge darauf reichen oft bis an den Rand)."""
    k = groesste(ndimage.binary_closing(kies(voll), iterations=3))
    ys, xs = np.where(k)
    huelle = cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32))
    m = np.zeros(k.shape, np.uint8); cv2.fillPoly(m, [huelle], 1)
    return m > 0


# --- Rosenbogen mit Bank: alles um 1,2 (mehr passt der Bogen nicht auf den Platz), die Bank allein größer ----------
def bank_sprite(b, m, f, fuss=None):
    """Ding unter Maske m (bool) um seinen Fußpunkt vergrößert auf b setzen; vorher die alte Stelle füllen."""
    weg = ndimage.binary_dilation(m, iterations=3)
    grund = cv2.inpaint(np.clip(b, 0, 255).astype(np.uint8), weg.astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA).astype(np.float32)
    yy, xx = np.where(m)
    ax, ay = fuss or ((xx.min() + xx.max()) / 2, yy.max())
    hh, ww = b.shape[:2]
    M = np.float32([[f, 0, ax - f * ax], [0, f, ay - f * ay]])
    spr = cv2.warpAffine(b, M, (ww, hh), flags=cv2.INTER_LANCZOS4)
    mm = cv2.GaussianBlur(cv2.warpAffine(ndimage.binary_dilation(m, iterations=1).astype(np.float32), M, (ww, hh)), (0, 0), 1.0)[..., None]
    return grund * (1 - mm) + spr * mm, weg | (mm[..., 0] > 0.05)


def bank_maske(b, fenster):
    """Holzbank: kräftiges Braun bis Orange in einem Fenster um die Mitte des Platzes."""
    v = b.astype(int)
    holz = (v[..., 0] > v[..., 1] + 25) & (v[..., 1] > v[..., 2] + 10) & (v[..., 0] > 90)
    x0, y0, x1, y1 = fenster
    w = np.zeros(holz.shape, bool); w[y0:y1, x0:x1] = True
    return groesste(ndimage.binary_closing(holz & w, iterations=2))


def strophen(f=1.2, fb=1.6):
    st = "zc-strophen"; s, k = staende(st)
    voll = s["voll"][0]; P = platz_von(voll)
    ys, xs = np.where(P); cx, cy = xs.mean(), ys.mean()
    M = ndimage.binary_erosion(P, iterations=5); Mw = weich(M, 2)
    gross = {zu: b * (1 - Mw) + zoom(b, f, cx, cy) * Mw for zu, (b, _) in s.items()}
    # Bank: im vollen Bild finden, Fußpunkt merken, in allen Zuständen gleich vergrößern
    fenster = (int(cx - 70), int(cy - 30), int(cx + 70), int(cy + 70))
    bm = bank_maske(gross["voll"], fenster); yy, xx = np.where(bm)
    fuss = ((xx.min() + xx.max()) / 2, yy.max())
    neu, geaendert = {}, M.copy()
    for zu, b in gross.items():
        m = bank_maske(b, fenster)
        neu[zu], g = bank_sprite(b, m, fb, fuss); geaendert |= g
    print(st, "Bank", xx.max() - xx.min(), "->", int((xx.max() - xx.min()) * fb), "Platz", int(P.sum()))
    speichern(st, neu, k, geaendert)


# --- Bank im Blumenring: Inneres vergrößern, frisch und jung bekommen das Innere von voll --------------------------
def zeichen(f=2.0):
    st = "zc-zeichen"; s, k = staende(st)
    voll = s["voll"][0]; v = voll.astype(int)
    ring = (v[..., 1] > v[..., 0] + 10) & (v.mean(-1) < 130)
    scheibe = ndimage.binary_fill_holes(ndimage.binary_closing(ring, iterations=5))
    innen = groesste(scheibe & ~ndimage.binary_dilation(ring, iterations=2))
    innen = ndimage.binary_fill_holes(ndimage.binary_closing(innen, iterations=4))
    # als glatte Ellipse, sonst wird der Rand zwischen Erde und Kies im frischen Zustand ausgefranst
    cs, _ = cv2.findContours(innen.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    el = cv2.fitEllipse(max(cs, key=len))
    m = np.zeros(innen.shape, np.uint8); cv2.ellipse(m, el, 1, -1); innen = m > 0
    ys, xs = np.where(innen); cx, cy = xs.mean(), ys.mean()
    bank = innen & ~kies(voll)
    by, bx = np.where(ndimage.binary_opening(bank, iterations=1))
    M = ndimage.binary_dilation(innen, iterations=2)
    Mw = weich(M, 1.5)
    vneu = voll * (1 - Mw) + zoom(voll, f, cx, cy) * Mw
    neu = {"voll": vneu}
    Mz = ndimage.binary_dilation(innen, iterations=6)   # etwas weiter, damit die Sonnenuhr ganz verschwindet
    for zu in ("frisch", "jung"):
        if zu not in s: continue
        b, _ = s[zu]
        neu[zu] = b * (1 - weich(Mz, 2)) + vneu * weich(Mz, 2)
    print(st, "Inneres", xs.max() - xs.min(), "x", ys.max() - ys.min(), "Bank", bx.max() - bx.min(), "->", int((bx.max() - bx.min()) * f))
    speichern(st, neu, k, Mz)


# --- Drei Bäumchen: einzeln vergrößern und im Dreieck stellen -----------------------------------------------------
def ablauf(f=1.75, fj=0.6):
    # jung: dieselben Bäume wie voll, kleiner (fj) am selben Fußpunkt (dritte frische Prüfung, 12.12.2026:
    # die gemalten jungen Büsche wirkten voller als voll)
    st = "zc-ablauf"; s, k = staende(st)
    vorlage = {}
    P = platz_von(s["voll"][0])
    ys, xs = np.where(P); pcx, pcy = xs.mean(), ys.mean()
    pw, ph = xs.max() - xs.min(), ys.max() - ys.min()
    ziele = [(pcx - 0.25 * pw, pcy + 0.30 * ph), (pcx, pcy - 0.02 * ph), (pcx + 0.25 * pw, pcy + 0.30 * ph)]
    neu, geaendert = {}, np.zeros(P.shape, bool)
    for zu, (b, _) in s.items():
        dinge = P & ~kies(b)
        dinge = ndimage.binary_closing(ndimage.binary_opening(dinge, iterations=2), iterations=4)
        lab, n = ndimage.label(dinge)
        gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        drei = sorted([i + 1 for i in np.argsort(gr)[::-1][:3]], key=lambda i: np.where(lab == i)[1].mean())
        weg = ndimage.binary_dilation(np.isin(lab, drei), iterations=4)
        grund = cv2.inpaint(np.clip(b, 0, 255).astype(np.uint8), (weg & P).astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA).astype(np.float32)
        aus = b * (1 - weich(P, 1)) + grund * weich(P, 1)
        geaendert |= weg & P
        if zu == "voll": leer = aus.copy()
        if zu == "jung": aus = leer.copy(); geaendert |= P   # jung auf dem Kies von voll (ohne die Schatten der alten Büsche)
        # hinten zuerst (das obere Bäumchen), dann die vorderen
        if zu == "voll": vorlage = {"b": b, "lab": lab, "drei": drei}
        qb, qlab, qdrei, qf = (vorlage["b"], vorlage["lab"], vorlage["drei"], f * fj) if zu == "jung" else (b, lab, drei, f)
        for i, (tx, ty) in sorted(zip(qdrei, ziele), key=lambda p: p[1][1]):
            m = ndimage.binary_dilation(qlab == i, iterations=1)
            yy, xx = np.where(m)
            ax, ay = (xx.min() + xx.max()) / 2, yy.max()          # Fußpunkt
            M = np.float32([[qf, 0, tx - qf * ax], [0, qf, ty - qf * ay]])
            hh, ww = b.shape[:2]
            spr = cv2.warpAffine(qb, M, (ww, hh), flags=cv2.INTER_LANCZOS4)
            mm = cv2.warpAffine(m.astype(np.float32), M, (ww, hh), flags=cv2.INTER_LINEAR)
            mm = cv2.GaussianBlur(mm, (0, 0), 1.0)[..., None]
            aus = aus * (1 - mm) + spr * mm
            geaendert |= mm[..., 0] > 0.05
        neu[zu] = aus
        print(st, zu, "Dinge", [int(g) for g in sorted(gr)[::-1][:4]])
    speichern(st, neu, k, geaendert)


# --- Brunnen: um die Mitte vergrößern (Rand des Platzes bleibt) -------------------------------------------------
def abschluss(f=1.6, einzug=25):
    st = "zc-abschluss"; s, k = staende(st)
    P = platz_von(s["voll"][0]); ys, xs = np.where(P); cx, cy = xs.mean(), ys.mean()
    M = ndimage.binary_erosion(P, iterations=einzug); Mw = weich(M, 4)
    neu = {zu: b * (1 - Mw) + zoom(b, f, cx, cy) * Mw for zu, (b, _) in s.items()}
    speichern(st, neu, k, M)


# --- Zwei Zierbäumchen oben links im Irrgarten (nur im Grundbild): ebenso groß wie die auf dem Platz -----------------
def deko(f=1.7):
    global G
    for kx0, ky0, kx1, ky1 in ((222, 8332, 277, 8394), (103, 8381, 158, 8440)):   # Kronen im ungeänderten Bild
        x0, y0, x1, y1 = kx0 - 70, ky0 - 90, kx1 + 70, ky1 + 70
        b = G[y0:y1, x0:x1, :3].astype(np.float32)
        gras = np.median(b.reshape(-1, 3), 0)
        m = np.zeros(b.shape[:2], bool)
        m[ky0 - y0 - 4:ky1 - y0 + 42, kx0 - x0 - 16:kx1 - x0 + 16] = True
        m &= np.abs(b - gras).sum(-1) > 45
        m = groesste(ndimage.binary_closing(m, iterations=3))
        yy, xx = np.where(m)
        aus, _ = bank_sprite(b, m, f, ((kx0 + kx1) / 2 - x0, yy.max()))
        G[y0:y1, x0:x1, :3] = np.clip(aus, 0, 255).astype(np.uint8)


strophen(); zeichen(); ablauf(); abschluss(); deko()
Image.fromarray(G, "RGBA").save(f"{plan}/gemalt.png")
json.dump(L, open(f"{plan}/zustand/lagen.json", "w"), indent=1)
