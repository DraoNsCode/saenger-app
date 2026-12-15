# Einzelne Stellen im Grundbild und in einer Ebene per Rechnung ausgebessert (Vorschlag von Claude, 12.12.2026, nach der
# zweiten frischen Prüfung). Jede Stelle rechnet von ihrer Sicherung in roh/vor-nachbessern/ aus und schreibt nur ihren
# Ausschnitt zurück, also beliebig oft wiederholbar.
#
#   python einzelstellen.py <plan> [beeren] [keil] [ausgang] [bogen] [keimlinge]     (ohne Namen: alle)
#
#   beeren     Heidelbeeren: neun blaugraue Kugeln mit schwarzen Punkten („Bowlingkugeln“) werden grüne Büsche mit
#              blauen Beeren. Die Büsche berühren sich über ihre Schatten, deshalb als Kreise gefunden (Hough).
#   keil       Teichausgang: Der Weg lief vom letzten Trittstein unter einem Heckenkeil zum Heckenbogen. Der Keil wird
#              Wiese (grobe Farbe aus der Umgebung, Feinstruktur aus einem Graspatch), dazu ein Sandweg zum Bogen.
#   ausgang    Teichausgang (vierte Prüfung 15.12.2026: der Weg war im Heckenbogen etwa 30 % schmaler): Der Bogen
#              samt Pfeilern wird waagerecht geweitet, die Öffnung von etwa 64 auf etwa 84 Bildpunkte (Wegbreite);
#              zur Seite und nach oben und unten läuft die Dehnung weich aus. Nach keil.
#   bogen      Kreuzgang: Im Torbogen, durch den der Weg führt, lag eine grüne Fläche über dunklem Boden. Jetzt läuft der
#              Sandweg hindurch, dahinter im Licht, im Durchgang im Schatten.
#   keimlinge  Schattengarten frisch (tn-vorzeichen): Keimlinge wie grüne Raupen werden die Zweiblatt-Keimlinge aus dem
#              frischen Nachbarbeet (tn-tonart).
import os, sys, shutil
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1]
wahl = set(sys.argv[2:]) or {"beeren", "keil", "ausgang", "bogen", "keimlinge"}
R = "roh/vor-nachbessern/"
JETZT = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGBA")).copy()


def sicherung(name, quelle):
    if not os.path.exists(R + name): shutil.copy(quelle, R + name)
    return np.asarray(Image.open(R + name).convert("RGBA")).copy()


def spiegel(i, n):
    i = i % (2 * n); return np.where(i < n, i, 2 * n - 1 - i)


def sandmuster(G, Y, X):
    """Sand vom besonnten Weg (Bildpunkte 600..670, 8380..8440), gespiegelt gekachelt; grüne Halme entfernt."""
    sp = G[8380:8440, 600:670, :3].astype(np.float32)
    gruen = sp[..., 1] > sp[..., 0] - 5
    sp[gruen] = sp[~gruen].mean(0)
    return (sp - sp.mean((0, 1)))[spiegel(Y, 60), spiegel(X, 70)]


def beeren():
    G = sicherung("gemalt-vor-beeren.png", f"{plan}/gemalt.png")
    x0, y0, x1, y1 = 150, 11720, 540, 12070
    a = np.ascontiguousarray(G[y0:y1, x0:x1, :3]); v = a.astype(float)
    grau = cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_RGB2GRAY), (0, 0), 2)
    kr = cv2.HoughCircles(grau, cv2.HOUGH_GRADIENT, dp=1.2, minDist=45, param1=60, param2=22, minRadius=26, maxRadius=42)
    hsv = cv2.cvtColor(a, cv2.COLOR_RGB2HSV).astype(int)
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    kreise = []
    for cx, cy, r in ([] if kr is None else kr[0]):
        m = (X - cx) ** 2 + (Y - cy) ** 2 <= (r * 0.85) ** 2
        if np.median(hsv[..., 0][m]) > 50 and np.median(hsv[..., 2][m]) < 125 and cx > 50: kreise.append((cx, cy, min(r, 35)))
    L_ = v.mean(-1); rgb = v.copy(); alle = np.zeros(L_.shape, bool)
    gruen = np.array([60, 106, 46], float); beere = np.array([74, 98, 188], float)
    for cx, cy, r in kreise:
        d2 = (X - cx) ** 2 + (Y - cy) ** 2
        m = (d2 <= (r * 0.97) ** 2) & (L_ < 150)
        innen = d2 <= (r * 0.8) ** 2
        med = np.median(L_[innen])
        punkt = ndimage.binary_opening(innen & (L_ < med - 20), iterations=1)
        lab, n = ndimage.label(punkt)
        for i in range(1, n + 1):
            p = lab == i; ys, xs = np.where(p)
            if p.sum() > 110 or max(np.ptp(xs), np.ptp(ys)) > 15: punkt[p] = False
        f = np.clip(L_ / med, 0.55, 1.45)[..., None]
        k = m & ~punkt
        rgb[k] = (gruen * f)[k]
        rgb[punkt] = (beere * np.clip(0.85 + (f - 0.6) * 0.4, 0.75, 1.1))[punkt]
        alle |= m
    w = cv2.GaussianBlur(alle.astype(np.float32), (0, 0), 1.0)[..., None]
    JETZT[y0:y1, x0:x1, :3] = np.clip(v * (1 - w) + rgb * w, 0, 255).astype(np.uint8)
    print("beeren", len(kreise), "Büsche")


def keil():
    G = sicherung("gemalt-vor-keil.png", f"{plan}/gemalt.png")
    X0, Y0, W, H = 360, 8020, 260, 220
    a = G[Y0:Y0 + H, X0:X0 + W, :3].astype(np.float32)
    hsv = cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(int)
    Y, X = np.mgrid[0:H, 0:W]
    trapez = np.zeros((H, W), np.uint8)
    cv2.fillPoly(trapez, [np.array([[50, 50], [186, 50], [208, 152], [22, 152]], np.int32)], 1)
    bogen = ((X - 142) / 60.0) ** 2 + ((Y - 192) / 62.0) ** 2 <= 1
    bogen |= (Y >= 192) & (X >= 82) & (X <= 202)
    links = (X < 80) & (Y >= 147); rechts = (X >= 198) & (Y >= 99)
    # nur die Hecke selbst ist fest, das Gras darüber wird mit überblendet (vierte Prüfung: gerade Kanten im Rasen)
    dunkelgruen = ndimage.binary_dilation(hsv[..., 2] < 115, iterations=2)
    links &= dunkelgruen; rechts &= dunkelgruen
    grau = (hsv[..., 1] < 45) & (hsv[..., 2] > 110)
    stein = ndimage.binary_dilation(ndimage.binary_fill_holes(ndimage.binary_opening(grau & (Y < 90), iterations=2)), iterations=1)
    fest = bogen | links | rechts | stein
    ersetzen = (trapez > 0) & ~fest
    alle = (ersetzen | bogen | links | rechts | stein | (Y >= 146)).astype(np.uint8) * 255
    grob = cv2.GaussianBlur(cv2.inpaint(a.astype(np.uint8), alle, 15, cv2.INPAINT_TELEA).astype(np.float32), (0, 0), 12)
    patch = G[8040:8110, 60:320, :3].astype(np.float32)
    hp = patch - cv2.GaussianBlur(patch, (0, 0), 6)
    gras = grob + hp[spiegel(Y, 70), spiegel(X, 260)]
    schatten = cv2.GaussianBlur((bogen | links | rechts).astype(np.float32), (0, 0), 7)
    gras *= (1 - 0.25 * schatten[..., None])
    # nach außen weich auslaufen (16 Bildpunkte), innen voll: sonst bleibt am Rand des Trapezes eine gerade Kante
    t_ = np.clip(ndimage.distance_transform_edt(~ersetzen) / 16.0, 0, 1)
    wk = np.where(ersetzen, 1.0, 1 - t_ * t_ * (3 - 2 * t_)).astype(np.float32); wk[fest] = 0
    wk = cv2.GaussianBlur(wk, (0, 0), 1.0); wk[fest] = 0
    b = a * (1 - wk[..., None]) + gras * wk[..., None]
    sb = np.where(stein.any(0), H - 1 - np.argmax(stein[::-1], axis=0), 0)
    weg = np.zeros((H, W), bool)
    for yy in range(40, 140):
        t = (yy - 60) / 79.0
        # etwa 78 breit wie der Stein darüber und die Öffnung des Bogens darunter (dritte Prüfung: 60 gegen 90 nach
        # dem Bogen, mehr als ein Fünftel Unterschied)
        l = 76 + 29 * t + 2.5 * np.sin(yy / 7.0); r = 154 + 27 * t + 2.5 * np.sin(yy / 9.0 + 1)
        xs = np.arange(int(l), int(r)); xs = xs[yy >= sb[xs] - 2]
        weg[yy, xs] = True
    sand = a[160:190, 115:160].reshape(-1, 3).mean(0) + sandmuster(G, Y, X)
    ws = cv2.GaussianBlur(weg.astype(np.float32), (0, 0), 1.2); ws[bogen | stein] = 0
    b = b * (1 - ws[..., None]) + sand * ws[..., None]
    ss = cv2.GaussianBlur(np.roll(stein, 5, axis=0).astype(np.float32), (0, 0), 4); ss[stein] = 0
    b *= (1 - 0.2 * ss[..., None])
    JETZT[Y0:Y0 + H, X0:X0 + W, :3] = np.clip(b, 0, 255).astype(np.uint8)
    print("keil", int(ersetzen.sum()), "Bildpunkte")


def ausgang():
    sicherung("gemalt-vor-ausgang.png", f"{plan}/gemalt.png")
    G = np.asarray(Image.open(R + "gemalt-vor-ausgang.png").convert("RGBA")).copy()
    if os.path.getmtime(R + "gemalt-vor-ausgang.png") < os.path.getmtime(R + "gemalt-vor-keil.png"): raise SystemExit("ausgang: Sicherung älter als keil")
    G[8020:8240, 360:620] = JETZT[8020:8240, 360:620]          # Stand nach keil
    X0, Y0, X1, Y1 = 300, 8080, 700, 8320
    a = G[Y0:Y1, X0:X1, :3].astype(np.float32); H, W = a.shape[:2]
    cx = 495 - X0; s = 84 / 64.0
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    def rampe(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
    y_ = yy + Y0
    wy = rampe((y_ - 8095) / 60) * (1 - rampe((y_ - 8262) / 34))            # voll von 8155 bis 8262 (Pfeilerfuß)
    dx = np.abs(xx - cx)
    wx = 1 - rampe((dx - 70) / 110)                                         # voll bis 70 neben der Mitte, aus bei 180
    k = (s - 1) * wy * wx
    mx = (cx + (xx - cx) / (1 + k)).astype(np.float32)
    b = cv2.remap(a, mx, yy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    JETZT[Y0:Y1, X0:X1, :3] = np.clip(b, 0, 255).astype(np.uint8)
    print("ausgang: Bogen geweitet um", round(s, 2))


def bogen():
    G = sicherung("gemalt-vor-bogen.png", f"{plan}/gemalt.png")
    X0, Y0, W, H = 400, 5320, 220, 225
    a = G[Y0:Y0 + H, X0:X0 + W, :3].astype(np.float32)
    hsv = cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(int)
    Y, X = np.mgrid[0:H, 0:W]
    fenster = (X >= 47) & (X <= 165) & (Y >= 45)
    gruen = (a[..., 1] > a[..., 0] + 20) & fenster & (Y < 115)
    gruen = ndimage.binary_fill_holes(ndimage.binary_closing(gruen, iterations=2))
    lab, n = ndimage.label(gruen); gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    gruen = lab == (np.argmax(gr) + 1)
    ys, xs = np.where(gruen); mitte = 0.5 * (xs.min() + xs.max()); unten = ys.max()
    gang = fenster & (Y > unten - 3) & (hsv[..., 2] < 135) & (hsv[..., 1] < 110) & ~gruen
    gang = ndimage.binary_opening(gang, iterations=2)
    weg = np.zeros((H, W), bool)
    for yy in range(ys.min(), H):
        hb = 20 + 16 * min(1, (yy - ys.min()) / 120)
        weg[yy, int(mitte - hb):int(mitte + hb)] = True
    patch = G[8380:8440, 600:670, :3].astype(np.float32)
    sand = np.array([219, 202, 137], np.float32) + (patch - patch.mean((0, 1)))[spiegel(Y, 60), spiegel(X, 70)]
    licht = gruen & weg; schatten = gang & weg
    neu = a.copy()
    neu[licht] = sand[licht]
    f = np.clip((Y - unten) / 100.0, 0, 1)[..., None]
    neu[schatten] = (0.35 * a + 0.65 * sand * (0.5 + 0.25 * f))[schatten]
    w = cv2.GaussianBlur((licht | schatten).astype(np.float32), (0, 0), 1.5)
    w[~ndimage.binary_dilation(gruen | gang, iterations=1)] = 0
    JETZT[Y0:Y0 + H, X0:X0 + W, :3] = np.clip(a * (1 - w[..., None]) + neu * w[..., None], 0, 255).astype(np.uint8)
    print("bogen", int((licht | schatten).sum()), "Bildpunkte")


def keimlinge():
    ziel = f"{plan}/zustand/tn-vorzeichen-frisch.png"
    V = sicherung("tn-vorzeichen-frisch.png", ziel)
    T = np.asarray(Image.open(f"{plan}/zustand/tn-tonart-frisch.png").convert("RGBA"))
    def gruen(a): r, g, b = (a[..., i].astype(int) for i in range(3)); return (g > r + 20) & (g > b + 20) & (a[..., 3] > 128)
    gv = ndimage.binary_opening(gruen(V), iterations=1)
    lab, n = ndimage.label(gv); gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    ids = [i + 1 for i in range(n) if gr[i] >= 40]
    zentren = ndimage.center_of_mass(gv, lab, ids)
    maske = ndimage.binary_dilation(np.isin(lab, ids), iterations=3)
    out = cv2.inpaint(np.ascontiguousarray(V[..., :3]), maske.astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA).astype(np.float32)
    gt = gruen(T); lt, m = ndimage.label(gt); H, W = gt.shape
    sprites = []
    for i, sl in enumerate(ndimage.find_objects(lt)):
        cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
        hh, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if ((cy - H / 2) / (H / 2)) ** 2 + ((cx - W / 2) / (W / 2)) ** 2 > 0.45 or not (20 <= hh <= 50 and 15 <= ww <= 50): continue
        sl = (slice(max(sl[0].start - 2, 0), sl[0].stop + 2), slice(max(sl[1].start - 2, 0), sl[1].stop + 2))
        mk = cv2.GaussianBlur(ndimage.binary_dilation(lt[sl] == i + 1, iterations=1).astype(np.float32), (0, 0), 0.7)
        sprites.append((T[sl][..., :3].astype(np.float32), mk))
    for k, (cy, cx) in enumerate(zentren):
        sp, mk = sprites[k % len(sprites)]
        if k % 2: sp, mk = sp[:, ::-1], mk[:, ::-1]
        h, w = mk.shape
        y0 = int(cy + 10 - h); x0 = int(cx - w / 2)
        ys, xs = slice(max(y0, 0), min(y0 + h, out.shape[0])), slice(max(x0, 0), min(x0 + w, out.shape[1]))
        sy, sx = slice(ys.start - y0, ys.stop - y0), slice(xs.start - x0, xs.stop - x0)
        out[ys, xs] = out[ys, xs] * (1 - mk[sy, sx][..., None]) + sp[sy, sx] * mk[sy, sx][..., None]
        loch = np.zeros(out.shape[:2], np.float32)
        cv2.ellipse(loch, (int(cx + (8 if k % 2 == 0 else -8)), int(cy + 8)), (7, 4), 0, 0, 360, 1, -1)
        out *= (1 - 0.55 * cv2.GaussianBlur(loch, (0, 0), 1.2)[..., None])   # Saatloch wie im Nachbarbeet
    V[..., :3] = np.clip(out, 0, 255).astype(np.uint8)
    Image.fromarray(V, "RGBA").save(ziel)
    print("keimlinge", len(zentren), "ersetzt")


for name in ("beeren", "keil", "ausgang", "bogen", "keimlinge"):
    if name in wahl: globals()[name]()
Image.fromarray(JETZT, "RGBA").save(f"{plan}/gemalt.png")
