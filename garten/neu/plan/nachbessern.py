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
#   python nachbessern.py <plan> dichter <station> <abstand>
#       Volles Beet dichter: Pflanzen des Beets werden in die größten freien Erdstellen kopiert, bis keine Lücke
#       größer als <abstand> bleibt (vierte Prüfung, 15.12.2026: volle Gemüsebeete waren meist kahle Erde). Ändert
#       gemalt.png in der Zone (Sicherung roh/vor-nachbessern/gemalt-vor-dichter-<station>.png, gerechnet wird von dort).
#
#   python nachbessern.py <plan> bluete <station> <farbe r,g,b> <abstand> [mitte r,g,b]
#       Volle Kräuter blühen: kleine gemalte Blüten (fünf Blätter, Mitte, Schatten) auf den Pflanzen des vollen
#       Bilds, höchstens alle <abstand> Bildpunkte (vierte Prüfung: voll zeigte nur Blätter, wirkte wie jung).
#       Nur wo frisch und jung das Beet decken. Ändert gemalt.png (Sicherung gemalt-vor-bluete-<station>.png).
#       Mit ziel=jung (Umgebungsvariable) blüht stattdessen die junge Ebene (Erdbeeren: jung blüht, voll trägt).
#
#   python nachbessern.py <plan> staude <station> <frisch-Faktor>
#       Blühende Staude im Rasen (Teich-Iris): jung = voll ohne Blüten, frisch = dieselben Blätter verkleinert um
#       ihren Fuß, im Rasen (Poisson-Klonen). Kein Holzring mehr, der bei voll fehlte (vierte Prüfung: Geister-Iris
#       in jung, Rand verschwand).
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

if cmd == "dichter":
    ab = int(sys.argv[4])
    z = L[st]; x, y, w, h = z.get("frisch") or z.get("jung")
    G = Image.open(f"{plan}/gemalt.png").convert("RGBA")
    sich = f"roh/vor-nachbessern/gemalt-vor-dichter-{st}.png"
    if not os.path.exists(sich): G.crop((x, y, x + w, y + h)).save(sich)
    voll = np.asarray(Image.open(sich).convert("RGBA")).copy()
    v = voll[..., :3].astype(int); r, g, b = v[..., 0], v[..., 1], v[..., 2]
    erde = (r > g + 8) & (g > b) & (r > b + 20) & (v.max(-1) < 150)
    lab, n = ndimage.label(ndimage.binary_closing(erde, iterations=4))
    gr = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    innen = ndimage.binary_fill_holes(lab == np.argmax(gr) + 1)
    pflanze = ndimage.binary_opening(innen & ~erde, iterations=1)
    pflanze = ndimage.binary_fill_holes(ndimage.binary_closing(pflanze, iterations=2)) & innen
    plab, pn = ndimage.label(pflanze)
    stuecke = []
    for i, sl in enumerate(ndimage.find_objects(plab)):
        m = plab[sl] == i + 1
        gruen = ((g[sl] > r[sl] + 5) & (g[sl] > b[sl] + 5))[m].mean()     # helle Erdkrümel sind keine Pflanzen
        if 150 <= m.sum() <= 0.08 * innen.sum() and gruen >= 0.3: stuecke.append((sl, m))
    deckt = ndimage.binary_erosion(np.asarray(lade("frisch"))[..., 3] > 200, iterations=3)
    platz = ndimage.binary_erosion(innen & deckt, iterations=max(8, ab // 3))
    belegt = ndimage.binary_dilation(pflanze, iterations=3)
    rng = np.random.default_rng(sum(map(ord, st)))
    out = voll.copy(); neu = 0
    for _ in range(80):
        d = ndimage.distance_transform_edt(~belegt) * platz
        if d.max() < ab / 2: break                            # keine Lücke mehr breiter als ab
        py, px = np.unravel_index(np.argmax(d), d.shape)
        sl, m = stuecke[rng.integers(len(stuecke))]
        sh, sw = m.shape; oy, ox = int(py - sh / 2), int(px - sw / 2)
        ys, xs = np.where(m); ty, tx = ys + oy, xs + ox
        ok = (ty >= 0) & (ty < h) & (tx >= 0) & (tx < w)
        ys, xs, ty, tx = ys[ok], xs[ok], ty[ok], tx[ok]
        ok = erde[ty, tx] & innen[ty, tx] & deckt[ty, tx]       # nur auf Erde: vorhandene Pflanzen bleiben vorn;
                                                                # nur unter der frischen Ebene (sonst schaut es bei frisch hervor)
        # Schatten nach rechts unten auf die Erde
        sy, sx = np.clip(ty + 4, 0, h - 1), np.clip(tx + 3, 0, w - 1)
        sch = erde[sy, sx] & innen[sy, sx] & deckt[sy, sx]
        out[sy[sch], sx[sch], :3] = (out[sy[sch], sx[sch], :3] * 0.72).astype(np.uint8)
        out[ty[ok], tx[ok], :3] = voll[sl[0].start + ys[ok], sl[1].start + xs[ok], :3]
        mb = np.zeros((h, w), bool); mb[ty, tx] = True
        belegt |= ndimage.binary_dilation(mb, iterations=3)
        neu += 1
    G.paste(Image.fromarray(out, "RGBA"), (x, y)); G.save(f"{plan}/gemalt.png")
    print(st, "dichter", ab, "vorher", len(stuecke), "Pflanzen, dazu", neu)
    ansicht()

if cmd == "bluete":
    import cv2
    farbe = np.array([int(t) for t in sys.argv[4].split(",")], float); ab = int(sys.argv[5])
    mitte_f = np.array([int(t) for t in sys.argv[6].split(",")], float) if len(sys.argv) > 6 else np.array([236, 196, 70.])
    z = L[st]; x, y, w, h = z.get("frisch") or z.get("jung")
    G = Image.open(f"{plan}/gemalt.png").convert("RGBA")
    ziel_jung = os.environ.get("ziel") == "jung"
    if ziel_jung:
        sich = f"roh/vor-nachbessern/bluete-{st}-jung.png"
        if not os.path.exists(sich): lade("jung").save(sich)
        jl = np.asarray(Image.open(sich).convert("RGBA")).copy()
        k_ = G.crop((x, y, x + w, y + h)); k_.alpha_composite(Image.fromarray(jl, "RGBA")); voll = np.asarray(k_).copy()
        deckt = ndimage.binary_erosion(jl[..., 3] > 200, iterations=3)
    else:
        sich = f"roh/vor-nachbessern/gemalt-vor-bluete-{st}.png"
        if not os.path.exists(sich): G.crop((x, y, x + w, y + h)).save(sich)
        voll = np.asarray(Image.open(sich).convert("RGBA")).copy()
        deckt = np.ones((h, w), bool)
        for zu in ("frisch", "jung"):
            if zu in z: deckt &= np.asarray(lade(zu))[..., 3] > 200
        deckt = ndimage.binary_erosion(deckt, iterations=6)
    v = voll[..., :3].astype(int); r, g, b = v[..., 0], v[..., 1], v[..., 2]
    pflanze = (g > r + 10) & (g > b + 10) & deckt
    pflanze = ndimage.binary_opening(pflanze, iterations=2)
    # Blüten oben auf den Pflanzen: hellere Stellen bevorzugt, Abstand mindestens ab
    hell = ndimage.gaussian_filter(np.where(pflanze, v.mean(-1), 0).astype(float), 3)
    rng = np.random.default_rng(sum(map(ord, st)) + 1)
    ys, xs = np.where(pflanze)
    reihen = np.argsort(-(hell[ys, xs] + rng.uniform(0, 40, len(ys))))
    orte = []
    for k in reihen:
        py, px = ys[k], xs[k]
        if all((py - qy) ** 2 + (px - qx) ** 2 >= ab * ab for qy, qx in orte): orte.append((py, px))
    bild = voll[..., :3].astype(np.float32).copy()
    for py, px in sorted(orte):
        rr = rng.uniform(3.2, 4.4)
        cv2.circle(bild, (int(px) + 2, int(py) + 3), int(rr * 2), (bild[py, px] * 0.6).tolist(), -1, cv2.LINE_AA)   # Schatten
        dreh = rng.uniform(0, 2 * np.pi)
        for i in range(5):
            wi = dreh + i * 2 * np.pi / 5
            c = np.clip(farbe * rng.uniform(0.9, 1.06) + rng.normal(0, 5, 3), 0, 255)
            cv2.ellipse(bild, (int(px + 1.25 * rr * np.cos(wi)), int(py + 1.25 * rr * np.sin(wi))),
                        (int(rr), max(2, int(rr * 0.75))), float(np.degrees(wi)), 0, 360, c.tolist(), -1, cv2.LINE_AA)
        cv2.circle(bild, (int(px), int(py)), max(2, int(rr * 0.6)), mitte_f.tolist(), -1, cv2.LINE_AA)
    if ziel_jung:
        out = jl.copy(); geaendert = np.abs(bild - voll[..., :3]).max(-1) > 3
        out[geaendert, :3] = np.clip(bild[geaendert], 0, 255).astype(np.uint8)
        Image.fromarray(out, "RGBA").save(f"{plan}/zustand/{st}-jung.png")
    else:
        out = voll.copy(); out[..., :3] = np.clip(bild, 0, 255).astype(np.uint8)
        G.paste(Image.fromarray(out, "RGBA"), (x, y)); G.save(f"{plan}/gemalt.png")
    print(st, "bluete", "jung" if ziel_jung else "voll", len(orte), "Blüten")
    ansicht()

if cmd == "staude":
    import cv2
    ff = float(sys.argv[4])
    z = L[st]; x, y, w, h = z["frisch"]
    for zu in ("frisch", "jung"): sichern(zu)
    G = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGB"))
    V = G[y:y + h, x:x + w].astype(np.float32)
    hsv = cv2.cvtColor(G[y:y + h, x:x + w], cv2.COLOR_RGB2HSV).astype(int); Hh, Ss, Vv = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    blatt = (Hh >= 55) & (Hh <= 95) & (Ss > 60) & (Vv < 205)
    bluete = ((Hh >= 18) & (Hh <= 34) & (Ss > 110) & (Vv > 150)) | ((Ss < 45) & (Vv > 205)) | ((Hh >= 100) & (Hh <= 175) & (Ss > 25) & (G[y:y + h, x:x + w, 2].astype(int) > G[y:y + h, x:x + w, 1].astype(int)))
    m = ndimage.binary_closing(ndimage.binary_opening(blatt | bluete, iterations=1), iterations=5)
    lab, n = ndimage.label(m); gr = ndimage.sum(m, lab, range(1, n + 1))
    staude = ndimage.binary_fill_holes(lab == np.argmax(gr) + 1)
    staude = ndimage.binary_fill_holes(ndimage.binary_closing(staude | ((blatt | bluete) & ndimage.binary_dilation(staude, iterations=25)), iterations=4))
    bl = ndimage.binary_dilation(bluete & staude, iterations=3)
    # jung: Blüten werden Blatt (Farbe des nächsten Blattpunkts, bleibt scharf) mit einer kleinen grünen Knospe
    blatt_da = blatt & staude & ~bl
    _, (iy, ix) = ndimage.distance_transform_edt(~blatt_da, return_indices=True)
    jung = V.copy(); jung[bl] = V[iy[bl], ix[bl]]
    blab, bn = ndimage.label(ndimage.binary_opening(bluete & staude, iterations=1))
    for cy_, cx_ in ndimage.center_of_mass(bluete, blab, range(1, bn + 1)):
        if np.isnan(cy_): continue
        cv2.ellipse(jung, (int(cx_), int(cy_)), (3, 7), 0, 0, 360, (96, 150, 60), -1, cv2.LINE_AA)
        cv2.ellipse(jung, (int(cx_) - 1, int(cy_) - 3), (1, 3), 0, 0, 360, (150, 196, 92), -1, cv2.LINE_AA)
    # Rasen statt Staude (Poisson-Klonen eines sauberen Rasenstücks, wie kulisse.py)
    # dazu der dunkle Hof (Schatten) der vollen Staude im Rasen, sonst färbt er die Füllung dunkel
    Lk = cv2.cvtColor(G[y:y + h, x:x + w], cv2.COLOR_RGB2LAB)[..., 0].astype(float)
    ring_ = ndimage.binary_dilation(staude, iterations=45) & ~ndimage.binary_dilation(staude, iterations=30)
    hof = ndimage.binary_dilation(staude, iterations=30) & (Lk < np.median(Lk[ring_]) - 8)
    lab_h, _ = ndimage.label(hof | staude); hof = (lab_h == lab_h[staude].max()) if staude.any() else hof
    weg = ndimage.binary_dilation(staude | hof, iterations=6)
    p_ = 6; out = cv2.copyMakeBorder(np.clip(V, 0, 255).astype(np.uint8), p_, p_, p_, p_, cv2.BORDER_REFLECT)
    mm = np.pad(weg, p_); ys, xs = np.where(mm); y0_, y1_, x0_, x1_ = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    # Rasenquelle ohne grobe Bänder (Kapellenwiese, gesucht: wenig grobe, etwas feine Helligkeitsschwankung); die
    # Quelle am Laubengang hat dunkle Bänder, die beim Klonen wie ein Schatten der Iris wirkten
    t = G[1080:1080 + 180, 620:620 + 180].astype(np.float32)
    t = np.concatenate([t, t[::-1]] * 2)[:y1_ - y0_]; t = np.concatenate([t, t[:, ::-1]] * 2, axis=1)[:, :x1_ - x0_]
    src = out.copy(); src[y0_:y1_, x0_:x1_] = np.clip(t, 0, 255).astype(np.uint8)
    grund = cv2.seamlessClone(src, out, (mm * 255).astype(np.uint8), ((x0_ + x1_) // 2, (y0_ + y1_) // 2), cv2.NORMAL_CLONE)[p_:-p_, p_:-p_].astype(np.float32)
    if os.environ.get("grund") == "bild":
        # Rasen von der KI ohne die Staude gemalt (grund.py, Daniels Idee 15.12.2026), statt geklontem Rasen
        grund = np.asarray(Image.open(f"{plan}/grund.png").convert("RGB"))[y:y + h, x:x + w].astype(np.float32)
        weg = weg | ndimage.binary_dilation(np.abs(grund - V).max(-1) > 8, iterations=2)
    ys, xs = np.where(staude); fy, fx = ys.max(), xs.mean()
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    sp = jung[y0:y1, x0:x1]; sm = cv2.GaussianBlur(staude[y0:y1, x0:x1].astype(np.float32), (0, 0), 1)
    sw, sh = max(2, int((x1 - x0) * ff)), max(2, int((y1 - y0) * ff))
    sp = cv2.resize(sp, (sw, sh), interpolation=cv2.INTER_AREA); sm = cv2.resize(sm, (sw, sh), interpolation=cv2.INTER_AREA)[..., None]
    ox, oy = int(fx - (fx - x0) * ff), int(fy - (fy - y0) * ff)
    frisch = grund.copy()
    frisch[oy:oy + sh, ox:ox + sw] = frisch[oy:oy + sh, ox:ox + sw] * (1 - sm) + sp * sm
    alpha = (cv2.GaussianBlur(ndimage.binary_dilation(weg, iterations=3).astype(np.float32), (0, 0), 2.5) * 255).astype(np.uint8)
    for zu, bild in (("frisch", frisch), ("jung", jung)):
        e = np.zeros((h, w, 4), np.uint8); e[..., :3] = np.clip(bild, 0, 255).astype(np.uint8)
        e[..., 3] = alpha if zu == "frisch" else (cv2.GaussianBlur(ndimage.binary_dilation(bl, iterations=3).astype(np.float32), (0, 0), 1.5) * 255).astype(np.uint8)
        Image.fromarray(e, "RGBA").save(f"{plan}/zustand/{st}-{zu}.png")
    print(st, "staude: Fläche", int(staude.sum()), "Blüten", int(bl.sum()))
    ansicht()
