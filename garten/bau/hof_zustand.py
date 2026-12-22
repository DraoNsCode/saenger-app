# Leerer Zustand und Ebenen des Klosterhofs, zweite Fassung (23.12.2026, Vorschlag von Claude); ersetzt den Hof-Teil von gruppe3_zustand.py.
#   python garten/bau/hof_zustand.py vorlagen   -> vorgabe/hof-z-<k>.webp, Ausschnitte zum Übermalen (img2img, etwa 0,5)
#   python garten/bau/hof_zustand.py ebenen     -> teile/hof/ aus den Übermalungen in blatt/hof/z-<k>.webp
# Was zu einer Station gehört, steht in der Zeichnung: Unterschied zwischen voller und leerer Unterlage, etwas verbreitert (Schatten, überhängende Zweige).
import sys
from hof_grund import *
from ablauf import heller, QUAL
from gruppe3_zustand import eng, flick, oben_fertig, oval, R, zone
from terrassen_zustand import greifen
import zustand as Z
NAME = "hof"
AUS = {"vier": (0, 440, 470), "drei": (560, 590, 464), "zwei": (0, 850, 560), "eins": (540, 1220, 484), "tor": (300, 0, 440)}
KASTEN = {"vier": R(0, 440, 520, 830), "drei": R(560, 560, 1024, 1110), "zwei": R(0, 850, 570, 1420), "eins": R(540, 1210, 1024, 1612), "tor": R(300, 0, 740, 372)}

def bild():
    i = cv2.imread("garten/bau/blatt/hof/voll-neu.webp").astype(np.float32)
    for f in ((592, 1588, 44, 24, 34, 36), (962, 1672, 76, 14, -30, -30), (770, 1716, 12, 9, 34, 6)): i = flick(i, *f)                 # Blatt wie eine Eidechse, heller Strich am Pflasterrand, roter Punkt
    return np.clip(i, 0, 255).astype(np.uint8)

def zonen():
    a, b = hof2(True), hof2(False); d = cv2.GaussianBlur(np.abs(a.astype(np.float32) - b).max(2), (0, 0), 1.5) > 10; m = {}
    for k, q in KASTEN.items(): m[k] = cv2.dilate((d & (zone(q) > 0)).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (37, 37))) & cv2.dilate(zone(q).astype(np.uint8), np.ones((13, 13), np.uint8))
    m["zwei"] |= zone(oval(440, 1250, 100, 74)).astype(np.uint8); m["vier"] |= zone(oval(410, 740, 70, 60)).astype(np.uint8); m["eins"] |= zone(oval(790, 1350, 190, 116)).astype(np.uint8); m["zwei"] |= zone(oval(214, 1010, 208, 156)).astype(np.uint8); m["tor"] |= (zone(oval(694, 312, 48, 44)) | zone(oval(382, 326, 50, 34))).astype(np.uint8) & (1 - zone(R(430, 0, 604, 1856)).astype(np.uint8)); m["drei"] &= 1 - zone(R(0, 0, 575, 1856)).astype(np.uint8); return m, b

def leer_skizze(v):
    m, u = zonen(); alle = np.maximum.reduce(list(m.values())); a, z = lab(u), lab(v); o = np.s_[1100:1560, 40:340]; frei = (alle[o] == 0); a[..., :] += (np.median(z[o][frei], 0) - np.median(a[o][frei], 0)) * .8; u = np.clip(bgr(a), 0, 255).astype(np.uint8)
    i = v.copy()
    for k, q in m.items(): i = weich(i, q, u, 5)
    return i, m

def vorlagen():
    i, m = leer_skizze(bild()); cv2.imwrite("garten/bau/vorgabe/hof-z-leer.webp", i, QUAL)
    for k, q in AUS.items(): Z.ablegen(f"hof-z-{k}", i, *q)

def leer():
    """Voller Hof, in jeder Zone der gemalte leere Zustand."""
    v = bild(); m, _ = zonen(); frei = 1 - cv2.dilate(np.maximum.reduce(list(m.values())), np.ones((41, 41), np.uint8)).astype(np.float32); g = v.astype(np.float32)
    for k, (x, y, s) in AUS.items():
        q = Z.ausschnitt(cv2.imread(f"garten/bau/blatt/hof/z-{k}.webp"), x, y, s, s, v, frei); a = Z.rand(m[k], 9, 4)
        yy, xx = np.arange(H, dtype=np.float32), np.arange(B, dtype=np.float32); sx = (np.clip((xx - x - 4) / 16, 0, 1) if x > 0 else np.ones(B)) * (np.clip((x + s - 5 - xx) / 16, 0, 1) if x + s < B else 1); sy = (np.clip((yy - y - 4) / 16, 0, 1) if y > 0 else np.ones(H)) * (np.clip((y + s - 5 - yy) / 16, 0, 1) if y + s < H else 1)
        a = (a * sy[:, None] * sx[None])[..., None]; g = g * (1 - a) + q * a
    g = flick(g, 610, 204, 13, 106, -30); g = flick(g, 599, 112, 15, 26, -32, 14)                       # Ziegelstreifen und Blatt rechts in der Bogenöffnung: Sand von daneben
    return v, m, g

def ebenen():
    v, m, g = leer(); e = Z.Ebenen(NAME, heller(.24, .3, .012, 1.06)); e.grund(g)
    for k in ("drei", "vier", "zwei", "eins"): e.dazu(k, v.astype(np.float32), Z.rand(m[k], 23, 4), art="pflicht")
    a = eng(NAME, v, Z.rand(m["tor"], 13, 4)); q, a = oben_fertig(NAME, v.astype(np.float32), a); e.dazu("tor", q, a, art="pflicht")                            # über der Mauer nur Blüten und Blätter: dahinter liegt der nächste Bereich
    e.fertig()

if __name__ == "__main__": globals()[sys.argv[1]]()
