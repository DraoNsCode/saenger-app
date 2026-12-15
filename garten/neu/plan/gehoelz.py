# Gehölze wachsen sichtbar (Vorschlag von Claude, 15.12.2026, nach der vierten frischen Prüfung: Heidelbeeren „jung“
# als verschwommene Kugeln, „frisch“ als tote Zweige; der Baum „Zählen“ bei jung schon so voll wie bei voll).
# Wie im Labyrinth (irrgarten.py), aber auf Rasen: frisch und jung zeigen dieselben Sträucher oder Bäume wie voll,
# ohne Früchte, um ihren Fußpunkt verkleinert (frisch klein, jung mittel). Wo das volle Gehölz stand, wird Rasen
# (Poisson-Klonen eines sauberen Rasenstücks, wie in kulisse.py).
#
#   python gehoelz.py <plan> <station> <frucht: rot|blau|hortensie|weiss|keine> <frisch-Faktor> <jung-Faktor> [stamm] [nah] [unten]
#
#   Abschluss-Bäume (vierte Prüfung: frisch wirkte wie ein toter Baum): baum="cx,cy,rx,ry,fx,fy;..." (Krone und
#   Fußpunkt im Grundbild, gemessen) statt Früchte suchen, jung-Faktor 0 (keine Ebene jung), pfahl=1 setzt einen
#   Stützpfahl neben das Bäumchen. weiss: Blüten werden junges Laub (sonst blieben kahle Äste). grund=frisch: der
#   Rasen des alten frisch (KI-gemalt), nur Äste entfernt; glatt=1: Rasen per eigenem Poisson-Löser statt Klonen.
#   grund=bild: Rasen aus grund.py (die KI hat den Grund ohne das Gehölz gemalt), zone="x,y,w,h": Zone der Ebenen,
#   wenn der Grund über die bisherige Zone hinaus ersetzt wird (Krone oben, Schatten unten).
#
# Je Häufchen Früchte ein Gehölz: Krone = Ellipse um die Früchte (etwas größer), darunter der Stamm (stamm: Länge als
# Anteil der Kronenhöhe; nah: Früchte bis zu diesem Abstand gehören zu einem Gehölz, für Bäume groß; unten: Zone
# frisch und jung so viele Bildpunkte nach unten verlängern, wenn der Stamm unter ihr endet, in lagen.json). Rechnet immer von den Sicherungen roh/vor-nachbessern/gehoelz-<station>-<zustand>.png und
# vom vollen Bild; schreibt die Ebenen frisch und jung und roh/gehoelz-<station>.png (frisch | jung | voll).
import json, os, sys, shutil
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan, st, frucht, ff, fj = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
stamm = float(sys.argv[6]) if len(sys.argv) > 6 else 0.35
nah = int(sys.argv[7]) if len(sys.argv) > 7 else 10
L = json.load(open(f"{plan}/zustand/lagen.json"))
unten = int(sys.argv[8]) if len(sys.argv) > 8 else 0
B = json.load(open(f"roh/vor-nachbessern/gehoelz-lagen-{st}.json")) if os.path.exists(f"roh/vor-nachbessern/gehoelz-lagen-{st}.json") else L[st]
if not os.path.exists(f"roh/vor-nachbessern/gehoelz-lagen-{st}.json"): json.dump(L[st], open(f"roh/vor-nachbessern/gehoelz-lagen-{st}.json", "w"))
x, y, w, h = B["frisch"]; h += unten
if os.environ.get("zone"):
    x, y, w, h = (int(q) for q in os.environ["zone"].split(","))     # größere Zone, wenn der Grund mehr ersetzt
ZU = ("frisch", "jung") if fj > 0 else ("frisch",)
for zu in ZU: L[st][zu] = [x, y, w, h]
json.dump(L, open(f"{plan}/zustand/lagen.json", "w"), ensure_ascii=False, indent=1)
G = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGB"))
RASEN_GROSS = (700, 6160, 244)
for zu in ZU:
    s = f"roh/vor-nachbessern/gehoelz-{st}-{zu}.png"
    if not os.path.exists(s): shutil.copy(f"{plan}/zustand/{st}-{zu}.png", s)

# Rand um die Zone, damit Kronen am Rand ganz erfasst werden; geschrieben wird nur in die Zone
R0 = 30
X0, Y0, X1, Y1 = max(0, x - R0), max(0, y - R0), min(1024, x + w + R0), min(G.shape[0], y + h + R0)
voll = G[Y0:Y1, X0:X1].astype(np.float32); H, W = voll.shape[:2]
v = voll.astype(int); r, g, b = v[..., 0], v[..., 1], v[..., 2]
if frucht == "blau": fr = (b > r + 40) & (b > g + 15) & (b > 90)
elif frucht == "hortensie": fr = ((b > r + 20) & (b > g) & (b > 110)) | (v.min(-1) > 170)   # auch hellblaue und weiße Blütenblätter
elif frucht == "rot": fr = (r > g + 60) & (r > b + 45) & (r > 110)
elif frucht == "weiss": fr = (v.min(-1) > 165) & (v.max(-1) - v.min(-1) < 60)
else: fr = np.zeros(r.shape, bool)
fr = ndimage.binary_opening(fr, iterations=1)
lab, n = ndimage.label(ndimage.binary_dilation(fr, iterations=nah))
geh = []
for i in range(1, n + 1):
    ys, xs = np.where(fr & (lab == i))
    if len(ys) < 25: continue
    pts = np.stack([xs, ys], 1).astype(np.float32)
    (ex, ey), (ea, eb), ew = cv2.fitEllipse(cv2.convexHull(pts)) if len(ys) >= 5 else ((xs.mean(), ys.mean()), (20, 20), 0)
    rx, ry = max(ea, eb) * 0.5 + 15, max(ea, eb) * 0.5 * 0.92 + 15       # rund, größer als die Früchte (Kronenrand)
    fuss = (ex, ey + ry * (1 + stamm))
    geh.append(dict(cx=ex, cy=ey, rx=rx, ry=ry, fuss=fuss))
if os.environ.get("baum"):
    geh = []
    for t in os.environ["baum"].split(";"):
        cx_, cy_, rx_, ry_, fx_, fy_ = (float(q) for q in t.split(","))
        geh.append(dict(cx=cx_ - X0, cy=cy_ - Y0, rx=rx_, ry=ry_, fuss=(fx_ - X0, fy_ - Y0)))
print(st, "Gehölze", len(geh))

Y, X = np.mgrid[0:H, 0:W]
krone = np.zeros((H, W), bool); ganz = np.zeros((H, W), bool)
for k in geh:
    kr = ((X - k["cx"]) / k["rx"]) ** 2 + ((Y - k["cy"]) / k["ry"]) ** 2 <= 1
    st_m = (np.abs(X - k["cx"]) <= max(3, 0.12 * k["rx"])) & (Y >= k["cy"]) & (Y <= k["fuss"][1])
    k["maske"] = kr | st_m; krone |= kr; ganz |= kr | st_m
    if os.environ.get("baum"):
        # Stamm: dem gemalten Stamm folgen (braun, unter der Krone), nicht einem geraden Streifen
        braun = (r > g + 8) & (g > b) & (v.mean(-1) < 150)
        unter = (Y >= k["cy"] + 0.3 * k["ry"]) & (Y <= k["fuss"][1] + 4) & (np.abs(X - k["fuss"][0]) < 0.35 * k["rx"])
        stamm_m = ndimage.binary_dilation(ndimage.binary_opening(braun & unter, iterations=1), iterations=2) & unter
        # Krone: nur was sich vom Rasen rundherum abhebt (sonst trägt das Bäumchen einen runden Rasenrand)
        labv = cv2.cvtColor(np.clip(voll, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(float)
        d2 = ((X - k["cx"]) / k["rx"]) ** 2 + ((Y - k["cy"]) / k["ry"]) ** 2
        ring_ = (d2 > 1.1) & (d2 < 1.6)
        ref = np.median(labv[ring_], axis=0)
        baum_m = kr & (np.linalg.norm(labv - ref, axis=-1) > 16)
        baum_m = ndimage.binary_opening(ndimage.binary_fill_holes(ndimage.binary_closing(baum_m, iterations=3)), iterations=2)
        if os.environ.get("grund") == "bild":
            # mit dem Grund ohne Gehölz: Krone ist nur, was sich vom Grund unterscheidet (sonst trug die junge Weide ein
            # helles Rasenrechteck mit gerader Unterkante)
            gb = np.asarray(Image.open(f"{plan}/grund.png").convert("RGB"))[Y0:Y1, X0:X1]
            labg = cv2.cvtColor(cv2.GaussianBlur(gb, (0, 0), 2), cv2.COLOR_RGB2LAB).astype(float)
            dg = np.linalg.norm(cv2.GaussianBlur(labv, (0, 0), 2) - labg, axis=-1)
            baum_m &= ndimage.binary_dilation(dg > 20, iterations=2)
            baum_m = ndimage.binary_opening(ndimage.binary_fill_holes(ndimage.binary_closing(baum_m, iterations=4)), iterations=2)
        lb_, nb_ = ndimage.label(baum_m)
        if nb_: baum_m = lb_ == (np.argmax(ndimage.sum(baum_m, lb_, range(1, nb_ + 1))) + 1)
        k["maske"] = baum_m | stamm_m; ganz |= stamm_m
# Schatten der vollen Gehölze (dunkler Rasen rechts unten) mit wegnehmen
lab_c = cv2.cvtColor(np.clip(voll, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(float)
nah = ndimage.binary_dilation(ganz, iterations=28) & ~ndimage.binary_dilation(ganz, iterations=3)
hell = np.median(lab_c[..., 0][nah])
schatten = nah & (lab_c[..., 0] < hell - 12) & ndimage.binary_dilation(np.roll(np.roll(ganz, 10, 0), 8, 1), iterations=10)
weg = ndimage.binary_dilation(ganz | schatten, iterations=7)
# Was kulisse.py gesetzt hat (Buchs, Rasenflicken), bleibt: dort nichts überschreiben
if os.path.exists("roh/vor-nachbessern/gemalt-vor-kulisse.png"):
    vk = np.asarray(Image.open("roh/vor-nachbessern/gemalt-vor-kulisse.png").convert("RGB"))[Y0:Y1, X0:X1].astype(int)
    weg &= ~ndimage.binary_dilation(np.abs(vk - voll).max(-1) > 12, iterations=3)


def rasen_klon(a, maske):
    p = 6
    out = cv2.copyMakeBorder(np.clip(a, 0, 255).astype(np.uint8), p, p, p, p, cv2.BORDER_REFLECT)
    m = np.pad(maske, p)
    lb, nn = ndimage.label(m)
    for i, sl in enumerate(ndimage.find_objects(lb)):
        hh, ww = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        rx, ry, k = RASEN_GROSS
        t = G[ry:ry + k, rx:rx + k].astype(np.uint8)
        t = np.concatenate([t, t[::-1]] * (hh // (2 * k) + 1))[:hh] if hh > k else t[:hh]
        t = np.concatenate([t, t[:, ::-1]] * (ww // (2 * k) + 1), axis=1)[:, :ww] if ww > k else t[:, :ww]
        src = out.copy(); src[sl] = t
        out = cv2.seamlessClone(src, out, ((lb == i + 1) * 255).astype(np.uint8), (sl[1].start + ww // 2, sl[0].start + hh // 2), cv2.NORMAL_CLONE)
    return out[p:-p, p:-p].astype(np.float32)


def glatt_klon(a, maske):
    """Füllt die Maske per Poisson-Gleichung (eigener Löser, scipy): Farbe vom Rand, Struktur ist nur die feine
    Pinselstruktur eines Rasenstücks ohne grobe Bänder (Kapellenwiese), gespiegelt gekachelt. cv2.seamlessClone ließ
    den alten Inhalt (Äste, Krone) halb durchscheinen."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.linalg import spsolve
    out = np.clip(a, 0, 255).astype(np.float64).copy(); Hh, Ww = maske.shape
    m = maske.copy(); m[0, :] = m[-1, :] = m[:, 0] = m[:, -1] = False
    t0 = G[1080:1260, 620:800].astype(np.float64); t0 = t0 - cv2.GaussianBlur(t0, (0, 0), 5)
    t = np.concatenate([t0, t0[::-1]] * (Hh // 360 + 1))[:Hh]; t = np.concatenate([t, t[:, ::-1]] * (Ww // 360 + 1), axis=1)[:, :Ww]
    ys, xs = np.nonzero(m); n = len(ys)
    if n == 0: return out.astype(np.float32)
    # Randwerte aus dem median-geglätteten Bild: helle Einzelheiten am Rand (Farnblätter) färben die Füllung nicht
    rand_bild = cv2.medianBlur(np.clip(out, 0, 255).astype(np.uint8), 15).astype(np.float64)
    idx = -np.ones((Hh, Ww), np.int64); idx[ys, xs] = np.arange(n)
    rows, cols, vals = [np.arange(n)], [np.arange(n)], [np.full(n, 4.0)]
    rhs = np.zeros((n, 3))
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        qy, qx = ys + dy, xs + dx
        qi = idx[qy, qx]; innen = qi >= 0
        rows.append(np.arange(n)[innen]); cols.append(qi[innen]); vals.append(np.full(innen.sum(), -1.0))
        rhs[~innen] += rand_bild[qy[~innen], qx[~innen]]
        rhs += t[ys, xs] - t[qy, qx]                      # Führungsfeld: Gradienten der feinen Struktur
    A = coo_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), shape=(n, n)).tocsr()
    for c in range(3): out[ys, xs, c] = spsolve(A, rhs[:, c])
    return np.clip(out, 0, 255).astype(np.float32)


if os.environ.get("grund") == "frisch":
    # Abschluss-Bäume: hinter dem kahlen Baum hat die KI im alten frisch schon Rasen gemalt. Den nehmen, nur Äste und
    # Stamm (braun, dünn) per Inpainting entfernen; kein geklonter Rasen (zeigte gespiegelte Kacheln)
    of = np.asarray(Image.open(f"roh/vor-nachbessern/gehoelz-{st}-frisch.png").convert("RGBA")).astype(np.float32)
    bx, by = B["frisch"][0] - X0, B["frisch"][1] - Y0; bh, bw = of.shape[:2]
    grund = voll.copy(); oa = of[..., 3:4] / 255.0
    grund[by:by + bh, bx:bx + bw] = grund[by:by + bh, bx:bx + bw] * (1 - oa) + of[..., :3] * oa
    gi = grund.astype(int); rr, gg, bb_ = gi[..., 0], gi[..., 1], gi[..., 2]
    bereich = np.zeros((H, W), bool)
    for k in geh:
        bereich |= ((X - k["cx"]) / (k["rx"] * 1.15)) ** 2 + ((Y - k["cy"]) / (k["ry"] * 1.15)) ** 2 <= 1
        bereich |= (np.abs(X - k["fuss"][0]) < 0.3 * k["rx"]) & (Y >= k["cy"]) & (Y <= k["fuss"][1] + 6)
    ast = bereich & (gg < rr + 8) & (rr > bb_ + 12) & (gi.mean(-1) < 175)
    ast = ndimage.binary_dilation(ast, iterations=3)
    # Reste der vollen Krone, die im alten frisch stehen geblieben sind (Weide: helle Krone oben rechts)
    hg = cv2.cvtColor(np.clip(grund, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(int)
    rest = bereich & (hg[..., 0] >= 28) & (hg[..., 0] <= 45) & (hg[..., 1] > 80) & (hg[..., 2] > 175)
    rest = ndimage.binary_opening(rest, iterations=2)
    lr, nr = ndimage.label(ndimage.binary_closing(rest, iterations=6))
    for i in range(1, nr + 1):
        if (lr == i).sum() < 1500: rest[lr == i] = False
    rest = ndimage.binary_dilation(ndimage.binary_fill_holes(ndimage.binary_closing(rest, iterations=25)), iterations=12)
    rest = cv2.GaussianBlur(rest.astype(np.float32), (0, 0), 8) > 0.5          # runde Ränder, keine Ecken in der Füllung
    # dünne Äste per Inpainting (Poisson-Klonen lässt bei schmalen Masken die Äste halb stehen), große Reste per Klonen
    grund = cv2.inpaint(np.clip(grund, 0, 255).astype(np.uint8), (ast * 255).astype(np.uint8), 6, cv2.INPAINT_TELEA).astype(np.float32)
    if rest.any(): grund = glatt_klon(grund, rest | ndimage.binary_dilation(ast & ndimage.binary_dilation(rest, iterations=4), iterations=2))
    weg = np.zeros((H, W), bool); weg[by:by + bh, bx:bx + bw] = of[..., 3] > 8
elif os.environ.get("grund") == "bild":
    # Rasen von der KI ohne das Gehölz gemalt (grund.py, Daniels Idee 15.12.2026: Grund getrennt von den Modulen).
    # Die Ebene deckt alles, worin sich Grund und volles Bild unterscheiden, sonst scheinen Krone oder Schatten durch
    grund = np.asarray(Image.open(f"{plan}/grund.png").convert("RGB"))[Y0:Y1, X0:X1].astype(np.float32)
    weg = weg | ndimage.binary_dilation(np.abs(grund - voll).max(-1) > 8, iterations=2)
elif os.environ.get("glatt") == "1":
    # Strauch im Schatten (Hortensie): Farbe vom Rand. Helle Farne am Rand gelten beim Lösen als unbekannt (sonst
    # färben sie die Füllung hell), im Bild bleiben sie
    hv = cv2.cvtColor(np.clip(voll, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(int)
    farn = (hv[..., 0] >= 30) & (hv[..., 0] <= 55) & (hv[..., 2] > 150) & ndimage.binary_dilation(weg, iterations=40) & ~weg
    farn = ndimage.binary_dilation(ndimage.binary_opening(farn, iterations=1), iterations=3)
    grund = glatt_klon(voll, weg | farn)
    grund[farn & ~weg] = voll[farn & ~weg]
else:
    grund = rasen_klon(voll, weg)
# Früchte aus den Gehölzen nehmen (Laub aus der Umgebung)
ohne = voll.copy() if frucht in ("weiss", "keine") else cv2.inpaint(np.clip(voll, 0, 255).astype(np.uint8), (ndimage.binary_dilation(fr, iterations=4) * 255).astype(np.uint8), 4, cv2.INPAINT_TELEA).astype(np.float32)
if frucht == "weiss":
    # Blüten werden junges Laub: Helligkeit bleibt (Pinselstruktur), Farbe frisches Grün
    bl = ndimage.binary_dilation(fr, iterations=1) & krone
    hell_ = voll.mean(-1, keepdims=True) / 235.0
    laub = np.array([92, 150, 64], np.float32) * (0.55 + 0.6 * hell_)
    ohne[bl] = laub[bl]


def setze(f):
    out = grund.copy()
    for k in sorted(geh, key=lambda k: k["fuss"][1]):                  # hinten zuerst
        ys, xs = np.where(k["maske"])
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        sp = ohne[y0:y1, x0:x1]; m = k["maske"][y0:y1, x0:x1].astype(np.float32)
        m = cv2.GaussianBlur(m, (0, 0), 1.0)
        sw, sh = max(2, int((x1 - x0) * f)), max(2, int((y1 - y0) * f))
        sp = cv2.resize(sp, (sw, sh), interpolation=cv2.INTER_AREA); m = cv2.resize(m, (sw, sh), interpolation=cv2.INTER_AREA)
        fx, fy = k["fuss"]
        ox = int(round(fx - (fx - x0) * f)); oy = int(round(fy - (fy - y0) * f))
        # weicher Schatten rechts unten
        sch = np.zeros((H, W), np.float32)
        cv2.ellipse(sch, (int(fx + 0.35 * k["rx"] * f), int(fy - 0.15 * k["ry"] * f)), (int(0.8 * k["rx"] * f) + 2, int(0.45 * k["ry"] * f) + 2), 0, 0, 360, 1, -1)
        sch = cv2.GaussianBlur(sch, (0, 0), 3)
        out *= (1 - 0.3 * sch[..., None])
        yy0, xx0 = max(0, oy), max(0, ox); yy1, xx1 = min(H, oy + sh), min(W, ox + sw)
        mm = m[yy0 - oy:yy1 - oy, xx0 - ox:xx1 - ox][..., None]
        out[yy0:yy1, xx0:xx1] = out[yy0:yy1, xx0:xx1] * (1 - mm) + sp[yy0 - oy:yy1 - oy, xx0 - ox:xx1 - ox] * mm
        if os.environ.get("pfahl") == "1" and f < 0.5:
            # Stützpfahl rechts neben dem Stämmchen, mit Bindeband (ein frisch gepflanzter Baum, kein toter)
            px_ = int(round(fx + max(5, 0.09 * k["rx"]))); top = int(round(fy - (fy - k["cy"] - 0.55 * k["ry"]) * f))   # bis unter die Krone
            cv2.line(out, (px_ + 1, int(fy) + 1), (px_ + 1, top + 1), (70, 52, 30), 3, cv2.LINE_AA)
            cv2.line(out, (px_, int(fy)), (px_, top), (196, 156, 104), 3, cv2.LINE_AA)
            bt = int(round(fy - (fy - top) * 0.55))
            cv2.line(out, (int(fx) - 3, bt), (px_ + 2, bt - 2), (230, 214, 170), 2, cv2.LINE_AA)
    return out


alpha = cv2.GaussianBlur(ndimage.binary_dilation(weg, iterations=3).astype(np.float32), (0, 0), 2.5)
if os.environ.get("grund") == "frisch":
    alpha = np.zeros((H, W), np.float32); alpha[by:by + bh, bx:bx + bw] = of[..., 3] / 255.0
    # wo die volle Krone stand, deckt die Ebene ganz (das alte frisch war dort halb durchsichtig: Geisterkrone)
    alpha = np.maximum(alpha, cv2.GaussianBlur(ndimage.binary_dilation(rest | krone, iterations=4).astype(np.float32), (0, 0), 2.5))
zx, zy = x - X0, y - Y0
ansicht = []
for zu, f in ((("frisch", ff), ("jung", fj)) if fj > 0 else (("frisch", ff),)):
    bild = setze(f)
    e = np.zeros((h, w, 4), np.uint8)
    e[..., :3] = np.clip(bild[zy:zy + h, zx:zx + w], 0, 255).astype(np.uint8)
    e[..., 3] = np.clip(alpha[zy:zy + h, zx:zx + w] * 255, 0, 255).astype(np.uint8)
    Image.fromarray(e, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
    k = voll[zy:zy + h, zx:zx + w].copy(); aa = e[..., 3:4] / 255.0
    ansicht.append(k * (1 - aa) + e[..., :3] * aa)
ansicht.append(voll[zy:zy + h, zx:zx + w])
Image.fromarray(np.clip(np.hstack([np.pad(t, ((0, 0), (0, 8), (0, 0)), constant_values=255) for t in ansicht]), 0, 255).astype(np.uint8)).save(f"roh/gehoelz-{st}.png")
