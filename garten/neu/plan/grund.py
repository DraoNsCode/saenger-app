# Grund ohne Module (Daniels Idee, 15.12.2026: „den Hintergrund/Untergrund getrennt von den Modulen darauf
# generieren, so könnte man einfacher die verschiedenen Zustände steuern“; Umsetzung Vorschlag von Claude).
# Für einzelne Stellen malt die KI den Grund ohne das Modul (Baum, Sträucher, Töpfe, Beete): Ausschnitt aus dem
# fertigen Bild (garten/entwurf/ausschnitt/grund-<name>.png), Qwen-Image-Edit „entferne … male nur Rasen“, Ergebnis
# lokal in <plan>/grund/ki-<name>.png. Dieses Skript richtet jedes KI-Bild genau am Ausschnitt aus, gleicht die Farben
# am Rand an (die KI malt etwas heller) und übernimmt nur, was sich in der erlaubten Fläche geändert hat.
# Ergebnis: <plan>/grund.png, so groß wie gemalt.png, überall gleich dem fertigen Bild außer an diesen Stellen.
# Darauf setzen gehoelz.py (grund=bild: junge Bäume und Sträucher auf sauberem Rasen) und module.py (Töpfe, Beete).
#
#   python grund.py <plan> [--ansicht]       Ansicht: roh/grund-<name>.png (vorher | KI | übernommen)
import os, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
plan = sys.argv[1]
# Ausschnitt (wie beim Hochladen), Flächen, in denen die KI etwas ändern darf (e = Ellipse cx,cy,rx,ry; r = Rechteck),
# und wahlweise das Modul selbst (zum Ausrichten wird nur die Umgebung genutzt; sonst die erlaubte Fläche)
STELLEN = {
    "weide": ((430, 6880, 1024, 7560), [("r", 515, 6890, 1024, 7525)], [("e", 790, 7200, 265, 230), ("e", 860, 7440, 210, 100)]),
    "apfel": ((180, 16880, 640, 17320), [("e", 410, 17070, 150, 128), ("e", 430, 17205, 110, 50)]),
    "kirsche": ((400, 11400, 800, 11800), [("r", 455, 11440, 765, 11725)]),
    "zaehlen": ((460, 12480, 860, 12880), [("r", 495, 12515, 835, 12795)]),
    "klopfen": ((90, 11660, 620, 12120), [("e", 355, 11895, 245, 205)]),
    "iris": ((220, 7330, 560, 7660), [("e", 392, 7500, 130, 118)]),
    "kreuzgang": ((0, 4280, 1024, 5380), [("r", 135, 4540, 460, 4815), ("r", 135, 4860, 460, 5135),
                                            ("r", 570, 4540, 905, 4815), ("r", 570, 4855, 905, 5130)]),
    # Beete ohne Pflanzen, aus dem vollen Bild (Ausschnitte rahmen-*.png, für Erdbeeren und Pfingstrosen rahmen2-*.png
    # mit mehr Rand, sonst zoomte die KI) (fünfte Prüfung, Punkt 3: Rahmen wechselte mit dem Zustand). Daraus
    # rechnet beete.py frisch und jung, der Rahmen kommt so in allen Zuständen aus dem vollen Bild.
    "rahmen-st-abschluss": ((466, 14768, 881, 15048), [("e", 673, 14908, 195, 128)]),
    "rahmen-nn-abschluss": ((529, 13160, 852, 13432), [("e", 690, 13296, 145, 120)]),
    "rahmen-ac-auftakt": ((109, 12249, 604, 12568), [("r", 179, 12319, 534, 12498)]),
    "rahmen-tn-vorzeichen": ((266, 3813, 571, 4044), [("e", 418, 3928, 135, 98)]),
    "rahmen-zc-zeichen": ((440, 9260, 783, 9559), [("e", 611, 9409, 155, 132)]),
    "rahmen-zc-ablauf": ((233, 8965, 554, 9254), [("e", 393, 9109, 142, 126)]),
    "rahmen-pk-hoeren": ((425, 5855, 923, 6201), [("e", 674, 6028, 182, 105)]),
    "rahmen-nb-linie": ((455, 18451, 838, 18726), [("r", 475, 18471, 818, 18706)]),
    "rahmen-pk-abschluss": ((394, 5569, 852, 5882), [("r", 414, 5589, 832, 5770)]),        # ohne Bänke und Büsche
}
# Stellen, an denen heller Kies oder Sand zum Beet gehört (dort nicht als Weg ausnehmen)
OHNE_WEG = {"rahmen-zc-zeichen", "rahmen-zc-ablauf", "rahmen-pk-abschluss"}
G = np.asarray(Image.open(f"{plan}/gemalt.png").convert("RGB"))
# Hof des Kreuzgangs: module.py setzt dort die Beete neu; der Grund wird vom Stand davor gerechnet (dessen Sicherung)
if os.path.exists("roh/vor-nachbessern/module-gemalt.png"):
    G = G.copy(); G[4335:5320, 100:935] = np.asarray(Image.open("roh/vor-nachbessern/module-gemalt.png").convert("RGB"))[4335:5320, 100:935]
grund = G.copy()
ansicht = "--ansicht" in sys.argv
os.makedirs("roh", exist_ok=True)
for name, (box, flaechen, *kern) in STELLEN.items():
    x0, y0, x1, y1 = box; kern = kern[0] if kern else flaechen
    q = f"{plan}/grund/ki-{name}.png"
    if not os.path.exists(q):
        print(name, "fehlt", q); continue
    a = G[y0:y1, x0:x1].astype(np.float32); h, w = a.shape[:2]
    ki = cv2.resize(np.asarray(Image.open(q).convert("RGB")), (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)
    Y, X = np.mgrid[y0:y1, x0:x1]
    def flaeche(liste):
        m = np.zeros((h, w), bool)
        for f in liste:
            if f[0] == "e": m |= ((X - f[1]) / f[3]) ** 2 + ((Y - f[2]) / f[4]) ** 2 <= 1
            else: m |= (X >= f[1]) & (X < f[3]) & (Y >= f[2]) & (Y < f[4])
        return m
    erlaubt = flaeche(flaechen)
    # der Weg bleibt, wie er ist (die KI malt die Wegkante etwas anders; an der Zonengrenze gab das eine gerade Kante)
    ai = a.astype(int); sand = (name not in OHNE_WEG) & (ai[..., 0] >= ai[..., 1]) & (ai[..., 0] > 150) & (ai[..., 1] > ai[..., 2] + 15)
    sand = ndimage.binary_opening(sand, iterations=2)
    lb_s, n_s = ndimage.label(sand)
    if n_s: sand = np.isin(lb_s, 1 + np.nonzero(ndimage.sum(sand, lb_s, range(1, n_s + 1)) > 3000)[0])   # nur der Weg, keine Blüten
    erlaubt &= ~ndimage.binary_dilation(sand, iterations=5)
    # Ausrichten (die KI verschiebt und zoomt leicht): affine ECC außerhalb des Moduls (kern; sonst der erlaubten Fläche)
    aussen = (~ndimage.binary_dilation(flaeche(kern), iterations=20)).astype(np.uint8) * 255
    grau = lambda b: cv2.GaussianBlur(cv2.cvtColor(np.clip(b, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32), (0, 0), 2)
    def ecc(start):
        try:
            return cv2.findTransformECC(grau(a), grau(ki), start.copy(), cv2.MOTION_AFFINE,
                                        (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-5), aussen, 5)[1]
        except cv2.error:
            return None
    warp = ecc(np.eye(2, 3, dtype=np.float32))
    if warp is None:
        # Die KI hat stark gezoomt (Beete): erst grob über markante Punkte (SIFT, Ähnlichkeit), dann ECC von dort
        sift = cv2.SIFT_create()
        ga, gk = (np.clip(b_, 0, 255).astype(np.uint8) for b_ in (cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2GRAY), cv2.cvtColor(ki.astype(np.uint8), cv2.COLOR_RGB2GRAY)))
        ka, da = sift.detectAndCompute(ga, None); kk, dk = sift.detectAndCompute(gk, None)
        paare = [m for m, n in cv2.BFMatcher().knnMatch(da, dk, k=2) if m.distance < 0.75 * n.distance]
        start, _ = cv2.estimateAffinePartial2D(np.float32([ka[m.queryIdx].pt for m in paare]), np.float32([kk[m.trainIdx].pt for m in paare]),
                                               method=cv2.RANSAC, ransacReprojThreshold=3.0)
        start = start.astype(np.float32)
        warp = ecc(start)
        # ECC nur nehmen, wenn es nahe am groben Ergebnis bleibt (bei der Pergola lief es sonst weg)
        if warp is not None and (np.abs(warp[:, :2] - start[:, :2]).max() > 0.08 or np.abs(warp[:, 2] - start[:, 2]).max() > 25): warp = None
        print(name, "grob über", len(paare), "Punkte", "und ECC" if warp is not None else "ohne ECC")
        if warp is None: warp = start
    ki = cv2.warpAffine(ki, warp, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
    # nur übernehmen, wo das KI-Bild wirklich liegt (am Rand sonst gespiegelt: grüne Schleier an der Pergola)
    gueltig = cv2.warpAffine(np.ones((h, w), np.uint8), warp, (w, h), flags=cv2.INTER_NEAREST | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    erlaubt &= ndimage.binary_erosion(gueltig > 0, iterations=6)
    # Grobe Farbabweichung der KI zuerst ausgleichen (Gewicht klein, wo sich viel geändert hat), sonst gilt überall
    # als geändert, was die KI nur etwas heller gemalt hat
    w0 = np.exp(-(np.abs(a - ki).sum(-1) / 60.0) ** 2)
    k0 = cv2.GaussianBlur((a - ki) * w0[..., None], (0, 0), 60) / (cv2.GaussianBlur(w0, (0, 0), 60)[..., None] + 1e-4)
    ki = np.clip(ki + k0, 0, 255)
    # Was sich geändert hat (in der erlaubten Fläche): dort wird KI-Grund genommen
    la, lk = (cv2.cvtColor(np.clip(b, 0, 255).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32) for b in (a, ki))
    d = cv2.GaussianBlur(np.linalg.norm(la - lk, axis=-1), (0, 0), 3)
    neu = (d > 14) & erlaubt
    neu = ndimage.binary_closing(ndimage.binary_opening(neu, iterations=2), iterations=6)
    lb, n = ndimage.label(neu)
    for i in range(1, n + 1):
        if (lb == i).sum() < 400: neu[lb == i] = False
    neu = ndimage.binary_fill_holes(neu)
    neu = ndimage.binary_dilation(neu, iterations=8) & ndimage.binary_dilation(erlaubt, iterations=4)
    # Farben angleichen: Unterschied (fertiges Bild - KI) dort, wo beide gleich sein sollten, weich ins Loch fortsetzen
    gw = (~ndimage.binary_dilation(neu, iterations=2)).astype(np.float32) * ndimage.binary_dilation(neu, iterations=70)
    korr = cv2.GaussianBlur((a - ki) * gw[..., None], (0, 0), 28) / (cv2.GaussianBlur(gw, (0, 0), 28)[..., None] + 1e-4)
    korr[cv2.GaussianBlur(gw, (0, 0), 28) < 1e-3] = 0
    kik = np.clip(ki + korr, 0, 255)
    m = cv2.GaussianBlur(neu.astype(np.float32), (0, 0), 4)[..., None]
    m = np.minimum(m, cv2.GaussianBlur(ndimage.binary_dilation(erlaubt, iterations=4).astype(np.float32), (0, 0), 3)[..., None])
    out = a * (1 - m) + kik * m
    grund[y0:y1, x0:x1] = np.clip(out, 0, 255).astype(np.uint8)
    print(name, "übernommen", int((m[..., 0] > 0.5).sum()), "Bildpunkte, Verschiebung", np.round(warp[:, 2], 1).tolist(), "Maßstab", np.round([warp[0, 0], warp[1, 1]], 3).tolist())
    if ansicht:
        rand = np.full((h, 6, 3), 255, np.float32)
        Image.fromarray(np.clip(np.hstack([a, rand, ki, rand, out]), 0, 255).astype(np.uint8)).save(f"roh/grund-{name}.png")
Image.fromarray(grund).save(f"{plan}/grund.png")
