# Nachbessern der Zustandsebenen per Rechnung, ohne KI (12.12.2026, nach der frischen Prüfung).
#
#   python nachbessern.py <plan> innen <station> <px> [frisch|jung|beide]
#       Ebene nur im Inneren des Beets: Alpha um <px> einziehen. Der Rahmen (Holz, Korb, Stein) kommt dann in jedem
#       Zustand aus dem vollen Bild und wechselt nicht mehr mit dem Zustand.
#   python nachbessern.py <plan> klein <station> <faktor> [quelle]
#       Junge Pflanzen kleiner: jede grüne Pflanze der jungen Ebene (oder des vollen Bilds, quelle=voll) wird um ihre Mitte
#       auf <faktor> verkleinert und auf den Boden der frischen Ebene gesetzt. Für junge Beete, die schon erntereif wirken,
#       und für Seerosen (frisch: kleine Blätter auf Wasser, mit wasser=1 als Umgebungsvariable statt Erde).
#       Dichte Beete, deren Pflanzen sich berühren: teilen=<Abstand> trennt sie (Gemüse und Kräuter, 12.12.2026).
#
# Jede Änderung legt die vorige Ebene unter roh/vor-nachbessern/ ab und schreibt roh/nachbessern-<station>.png
# (frisch | jung | voll) zum Ansehen.
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan, cmd, st = sys.argv[1], sys.argv[2], sys.argv[3]
L = json.load(open(f"{plan}/zustand/lagen.json"))
os.makedirs("roh/vor-nachbessern", exist_ok=True)


def lade(zu):
    return Image.open(f"{plan}/zustand/{st}-{zu}.png").convert("RGBA")


def sichern(zu):
    ziel = f"roh/vor-nachbessern/{st}-{zu}.png"
    if not os.path.exists(ziel): lade(zu).save(ziel)   # nur die erste Fassung behalten


def voll_ausschnitt(zu):
    x, y, w, h = L[st][zu]
    return Image.open(f"{plan}/gemalt.png").convert("RGBA").crop((x, y, x + w, y + h))


def ansicht():
    z = L[st]; x, y, w, h = z.get("frisch") or z.get("jung")
    g = Image.open(f"{plan}/gemalt.png").convert("RGBA").crop((x, y, x + w, y + h))
    teile = []
    for zu in ("frisch", "jung", None):
        b = g.copy()
        if zu in z: b.alpha_composite(lade(zu))
        teile.append(b)
    o = Image.new("RGB", (w * 3 + 20, h), "white")
    for i, b in enumerate(teile): o.paste(b.convert("RGB"), (i * (w + 10), 0))
    o.save(f"roh/nachbessern-{st}.png")


if cmd == "innen":
    px = int(sys.argv[4]); welche = sys.argv[5] if len(sys.argv) > 5 else "beide"
    assert px > 0, "px muss größer als 0 sein (0 hieße bei scipy: bis nichts übrig ist)"
    for zu in (("frisch", "jung") if welche == "beide" else (welche,)):
        if zu not in L[st]: continue
        sichern(zu)
        e = Image.open(f"roh/vor-nachbessern/{st}-{zu}.png").convert("RGBA")
        a = np.asarray(e).copy()
        innen = ndimage.binary_erosion(a[..., 3] > 128, iterations=px)
        weich = np.asarray(Image.fromarray((innen * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)))
        a[..., 3] = np.minimum(a[..., 3], weich)
        Image.fromarray(a, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
        print(st, zu, "innen", px)

if cmd == "klein":
    f = float(sys.argv[4]); quelle = sys.argv[5] if len(sys.argv) > 5 else "jung"
    wasser = os.environ.get("wasser") == "1"
    zu_ziel = "frisch" if wasser else "jung"
    sichern(zu_ziel)
    x, y, w, h = L[st][zu_ziel]
    voll = voll_ausschnitt(zu_ziel)
    # Pflanzen holen: aus der (ersten) jungen Ebene über dem vollen Bild oder aus dem vollen Bild selbst
    if quelle == "voll": src = voll.copy()
    elif quelle == "aktuell": src = voll.copy(); src.alpha_composite(lade("jung"))
    else:
        src = voll.copy(); src.alpha_composite(Image.open(f"roh/vor-nachbessern/{st}-jung.png" if os.path.exists(f"roh/vor-nachbessern/{st}-jung.png") else f"{plan}/zustand/{st}-jung.png").convert("RGBA"))
    s = np.asarray(src.convert("RGB")).astype(int)
    r, g, b = s[..., 0], s[..., 1], s[..., 2]
    alt_alpha = np.asarray(Image.open(f"roh/vor-nachbessern/{st}-{zu_ziel}.png").convert("RGBA"))[..., 3] > 128
    zone = ndimage.binary_erosion(alt_alpha, iterations=int(os.environ.get("rand", "22"))) if int(os.environ.get("rand", "22")) > 0 else alt_alpha
    pflanze = (g > r + 12) & (g > b + 12 if not wasser else g > b + 15) & zone
    pflanze = ndimage.binary_opening(pflanze, iterations=1)
    pflanze = ndimage.binary_closing(pflanze, iterations=3)
    pflanze = ndimage.binary_fill_holes(pflanze)
    lab, n = ndimage.label(pflanze)
    if os.environ.get("teilen"):
        # Dichte Beete: Pflanzen berühren sich im vollen Bild. Je Pflanze eine Spitze des Abstands zum Rand,
        # Fläche geteilt: jeder Punkt gehört zur nächsten Spitze (teilen=<Mindestabstand der Pflanzen in Bildpunkten>).
        # Spitzen: hellste Stellen der geglätteten Pflanzenfläche (Köpfe und Büsche sind in der Mitte heller als am Rand)
        k = int(os.environ["teilen"])
        hell = ndimage.gaussian_filter(np.where(pflanze, s.mean(-1), 0).astype(float), k / 5)
        spitzen = (hell == ndimage.maximum_filter(hell, size=k)) & pflanze & (hell > 0.5 * hell[pflanze].mean())
        mk, n = ndimage.label(ndimage.binary_dilation(spitzen, iterations=1))
        _, (iy, ix) = ndimage.distance_transform_edt(mk == 0, return_indices=True)
        lab = np.where(pflanze, mk[iy, ix], 0)
    # Grund: frisch (Erde mit Keimlingen) oder Wasser (Pflanzen durch Wasser von daneben ersetzt)
    if wasser:
        import cv2
        weiss = (s.min(-1) > 165) | (np.asarray(voll.convert("RGB")).min(-1) > 165)
        offen = ndimage.binary_dilation(pflanze | weiss, iterations=7)
        grund = cv2.inpaint(s.astype(np.uint8)[..., ::-1].copy(), (offen * 255).astype(np.uint8), 9, cv2.INPAINT_TELEA)[..., ::-1]
        grund = Image.fromarray(grund.copy()).convert("RGBA")
        extra = ndimage.binary_dilation(weiss, iterations=9)
    else:
        grund = voll.copy(); grund.alpha_composite(lade("frisch"))
    src_rgba = src.copy()
    out = grund.copy()
    gross = 0
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 60 or m.sum() > (0.4 if wasser else 0.25 if os.environ.get("teilen") else 0.08) * zone.sum(): continue
        ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        cy, cx = (y0 + y1) / 2, (x0 + x1) / 2
        stueck = np.asarray(src_rgba).copy()[y0:y1, x0:x1]
        mm = np.asarray(Image.fromarray((m[y0:y1, x0:x1] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)))
        stueck[..., 3] = mm
        sw, sh = max(1, int((x1 - x0) * f)), max(1, int((y1 - y0) * f))
        klein = Image.fromarray(stueck, "RGBA").resize((sw, sh), Image.LANCZOS)
        out.alpha_composite(klein, (int(cx - sw / 2), int(cy - sh / 2)))
        gross += 1
    a = np.asarray(out).copy()
    a[..., 3] = np.asarray(lade("frisch" if (not wasser and "frisch" in L[st]) else zu_ziel))[..., 3]
    if wasser: a[..., 3] = np.maximum(a[..., 3], (extra * 255).astype(np.uint8))
    Image.fromarray(a, "RGBA").save(f"{plan}/zustand/{st}-{zu_ziel}.png")
    print(st, zu_ziel, "klein", f, "Pflanzen", gross)

if cmd == "rahmen":
    # Blätter des vollen Beets, die über den Rahmen hängen, im Rahmen frisch und jung durch Rahmen von daneben ersetzen.
    #   python nachbessern.py <plan> rahmen <station> <px wie bei innen>
    px = int(sys.argv[4])
    for zu in ("frisch", "jung"):
        if zu not in L[st]: continue
        sichern(zu)
        e = np.asarray(lade(zu)).copy()
        alt = np.asarray(Image.open(f"roh/vor-nachbessern/{st}-{zu}.png").convert("RGBA"))[..., 3] > 128
        band = alt & ~ndimage.binary_erosion(alt, iterations=px)
        v = np.asarray(voll_ausschnitt(zu).convert("RGB")).astype(int)
        r, g, b = v[..., 0], v[..., 1], v[..., 2]
        holz = band & (r > g + 8) & (g > b) & (r - b > 35)
        ring = ndimage.binary_closing(holz, iterations=7) & band
        blatt = ndimage.binary_dilation((g > r + 5) & (g > b + 5) & ring, iterations=2) & ring
        ok = holz & ~blatt
        neu = v.copy(); offen = blatt.copy(); H, W = offen.shape
        for d in (16, 26, 38, 52, 70, 90, 120):
            for dx in (d, -d):
                ys, xs = np.where(offen); sx = xs + dx
                k = (sx >= 0) & (sx < W); ys, xs, sx = ys[k], xs[k], sx[k]; k = ok[ys, sx]
                neu[ys[k], xs[k]] = v[ys[k], sx[k]]; offen[ys[k], xs[k]] = False
        fix = blatt & ~offen
        e[fix, :3] = neu[fix]; e[fix, 3] = 255
        Image.fromarray(e, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
        print(st, zu, "rahmen", int(fix.sum()))

if cmd == "trog":
    # Wie innen, aber das Innere ist die Erde der ersten frischen Ebene (braun, gut zu erkennen). Außerhalb davon zeigen
    # frisch und jung den Trog des vollen Bilds. Blätter und Blüten des vollen Beets auf dem Trogrand (schmales Band)
    # werden durch Trog von daneben ersetzt.
    #   python nachbessern.py <plan> trog <station> [bandbreite, Vorgabe 14]
    bandb = int(sys.argv[4]) if len(sys.argv) > 4 else 14
    f0 = np.asarray(Image.open(f"roh/vor-nachbessern/{st}-frisch.png" if os.path.exists(f"roh/vor-nachbessern/{st}-frisch.png") else f"{plan}/zustand/{st}-frisch.png").convert("RGBA")).astype(int)
    fr, fg, fb = f0[..., 0], f0[..., 1], f0[..., 2]
    erde = (f0[..., 3] > 128) & (fr > fg + 12) & (fg > fb) & (fr - fb > 30) & (f0[..., :3].mean(-1) < 115)
    erde = ndimage.binary_opening(erde, iterations=2)
    lab, n = ndimage.label(erde)
    groessen = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    teile = np.isin(lab, [i + 1 for i, g in enumerate(groessen) if g > 0.3 * max(groessen)])   # auch zwei Kästen
    innen = ndimage.binary_opening(ndimage.binary_fill_holes(ndimage.binary_closing(teile, iterations=6)), iterations=2)
    if int(os.environ.get("mehr", "0")) > 0: innen = ndimage.binary_dilation(innen, iterations=int(os.environ["mehr"]))
    for zu in ("frisch", "jung"):
        if zu not in L[st]: continue
        sichern(zu)
        orig = np.asarray(Image.open(f"roh/vor-nachbessern/{st}-{zu}.png").convert("RGBA")).copy()
        v = np.asarray(voll_ausschnitt(zu).convert("RGB")).astype(int)
        r_, g_, b_ = v[..., 0], v[..., 1], v[..., 2]
        band = (ndimage.binary_dilation(innen, iterations=bandb) & ~innen) if bandb > 0 else np.zeros_like(innen)
        pfl = band & (((g_ > r_ + 10) & (g_ > b_ + 5)) | (v.min(-1) > 185) | (r_ > g_ + 60))
        pfl = ndimage.binary_dilation(pfl, iterations=1) & band
        import cv2
        neu = cv2.inpaint(v.astype(np.uint8)[..., ::-1].copy(), (pfl * 255).astype(np.uint8), 5, cv2.INPAINT_TELEA)[..., ::-1].astype(int)
        offen = np.zeros_like(pfl)
        fix = pfl & ~offen
        a = orig.copy()
        weich = np.asarray(Image.fromarray((ndimage.binary_dilation(innen, iterations=2) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)))
        a[..., 3] = np.minimum(orig[..., 3], weich)
        a[fix, :3] = neu[fix]; a[fix, 3] = 255
        Image.fromarray(a.astype(np.uint8), "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
        print(st, zu, "trog: innen", int(innen.sum()), "Rand repariert", int(fix.sum()))

if cmd == "hof":
    # Heller Hof um kahle Bäume: das Gras in der Ebene an Farbe und Kontrast des Grases rundherum angleichen.
    # Nur grüne Pixel, Äste (braun) und der Weg (sandfarben, außerhalb) bleiben.
    #   python nachbessern.py <plan> hof <station> [frisch|jung]
    zu = sys.argv[4] if len(sys.argv) > 4 else "frisch"
    sichern(zu)
    e = np.asarray(lade(zu)).astype(float).copy()
    zone = e[..., 3] > 128
    x, y, w, h = L[st][zu]; R = 60
    gross = Image.open(f"{plan}/gemalt.png").convert("RGB").crop((x - R, y - R, x + w + R, y + h + R))
    v = np.asarray(gross).astype(float)
    zg = np.zeros(v.shape[:2], bool); zg[R:R + h, R:R + w] = zone
    ring = ndimage.binary_dilation(zg, iterations=40) & ~ndimage.binary_dilation(zg, iterations=6)
    vr, vg, vb = v[..., 0], v[..., 1], v[..., 2]
    ring &= (vg > vr + 10) & (vg > vb + 10)
    hell = v.mean(-1); ring &= hell > np.percentile(hell[ring], 15)        # Schatten nicht mitzählen
    er, eg, eb = e[..., 0], e[..., 1], e[..., 2]
    gras = zone & (eg > er + 10) & (eg > eb + 10)
    aus_m, aus_s = v[ring].mean(0), v[ring].std(0)
    in_m, in_s = e[..., :3][gras].mean(0), e[..., :3][gras].std(0)
    neu = (e[..., :3] - in_m) / (in_s + 1e-6) * aus_s + aus_m
    e[gras, :3] = np.clip(neu[gras], 0, 255)
    Image.fromarray(e.astype(np.uint8), "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
    print(st, zu, "hof: innen", in_m.round(), "->", aus_m.round())

if cmd == "groesser":
    # Inhalt eines Kiesplatzes (Bank, Bäumchen, Brunnen) um die Mitte vergrößern, in voll, frisch und jung gleich.
    # Der Rand des Platzes bleibt, damit Weg und Hecken nicht wandern. Ändert gemalt.png (Sicherung in roh/).
    #   python nachbessern.py <plan> groesser <station> <faktor> [einzug]
    f = float(sys.argv[4]); einzug = int(sys.argv[5]) if len(sys.argv) > 5 else 14
    z = L[st]; x, y, w, h = z.get("frisch") or z.get("jung")
    G = Image.open(f"{plan}/gemalt.png").convert("RGBA")
    if not os.path.exists(f"roh/vor-nachbessern/gemalt-vor-{st}.png"): G.save(f"roh/vor-nachbessern/gemalt-vor-{st}.png")
    voll = G.crop((x, y, x + w, y + h))
    v = np.asarray(voll.convert("RGB")).astype(int)
    kies = (v.mean(-1) > 165) & ((v.max(-1) - v.min(-1)) < 95) & (v[..., 2] > 115)
    lab, n = ndimage.label(ndimage.binary_closing(kies, iterations=3))
    gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); platz = ndimage.binary_fill_holes(lab == np.argmax(gr) + 1)
    ys, xs = np.where(platz); cy, cx = ys.mean(), xs.mean()
    M = ndimage.binary_erosion(platz, iterations=einzug)
    Mw = (np.asarray(Image.fromarray((M * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(float) / 255)[..., None]
    def gross(bild):
        W2, H2 = int(w * f), int(h * f)
        b = bild.resize((W2, H2), Image.LANCZOS)
        ox, oy = int(cx * f - cx), int(cy * f - cy)
        return np.asarray(b.crop((ox, oy, ox + w, oy + h))).astype(float)
    alt = np.asarray(voll).astype(float)
    neu_voll = alt * (1 - Mw) + gross(voll) * Mw
    for zu in ("frisch", "jung"):
        if zu not in z: continue
        sichern(zu)
        lay = Image.open(f"roh/vor-nachbessern/{st}-{zu}.png").convert("RGBA")
        komp = voll.copy(); komp.alpha_composite(lay)
        k = np.asarray(komp).astype(float)
        neu = k * (1 - Mw) + gross(komp) * Mw
        a = np.asarray(lay).copy(); a[..., :3] = np.clip(neu[..., :3], 0, 255).astype(np.uint8)
        Image.fromarray(a, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
    G.paste(Image.fromarray(np.clip(neu_voll, 0, 255).astype(np.uint8), "RGBA"), (x, y))
    G.save(f"{plan}/gemalt.png")
    print(st, "groesser", f, "Platz", int(platz.sum()), "Mitte", int(cx), int(cy))

if cmd == "rasen":
    # Rasen unter einem kahlen Baum (frisch) an die Wiese drumherum angleichen: grobe Farbe aus der Wiese
    # (Inpaint von außen), feine Pinselstriche aus der KI-Ebene mit halber Stärke. Stamm und Äste bleiben.
    #   python nachbessern.py <plan> rasen <station> [staerke]
    import cv2
    zu = "frisch"; staerke = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
    sichern(zu)
    e = np.asarray(lade(zu)).copy(); a = e[..., 3]
    v = e[..., :3].astype(int)
    holz = (v[..., 0] > v[..., 1] + 10) & (v[..., 0] > v[..., 2] + 25) & (a > 100)
    holz = cv2.dilate(holz.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    voll = np.asarray(voll_ausschnitt(zu))[..., :3]
    komp = (v * (a[..., None] / 255) + voll * (1 - a[..., None] / 255)).astype(np.uint8)
    innen = a > 20
    grob = cv2.inpaint(cv2.cvtColor(np.ascontiguousarray(komp), cv2.COLOR_RGB2BGR), (innen * 255).astype(np.uint8), 15, cv2.INPAINT_TELEA)
    grob = cv2.GaussianBlur(cv2.cvtColor(grob, cv2.COLOR_BGR2RGB).astype(float), (0, 0), 6)
    fein = komp.astype(float) - cv2.GaussianBlur(komp.astype(float), (0, 0), 6)
    rasen = np.clip(grob + fein * staerke, 0, 255)
    w = cv2.GaussianBlur(holz.astype(float), (0, 0), 1.5)[..., None]
    neu = komp * w + rasen * (1 - w)
    e[..., :3] = np.clip(neu, 0, 255).astype(np.uint8)
    Image.fromarray(e, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
    print(st, "rasen", staerke, "Holz", int(holz.sum()))

ansicht()
