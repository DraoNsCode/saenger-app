# Motive für die freiwilligen Übungen aus den Bögen in blatt/details/ schneiden (22.12.2026, Vorschlag von Claude, nach Daniels Rückmeldung).
#   python garten/bau/motive.py [motiv …] -> teile/details/<motiv>.webp mit durchsichtigem Grund
# Jedes Motiv ist einmalig: andere Haltung, schräg von oben gesehen. Kasten je Motiv in Fünfhundertsteln des Bogens (x0, y0, x1, y1).
import cv2
import numpy as np
from grundlage import bgr, lab
MOTIVE = {
 "wagen": ("wagen", None), "muehle": ("muehle", None), "bank": ("bank", None), "glocke": ("glocke", None),
 "pavillon": ("pavillon", None), "laube": ("laube", None), "schildkroete": ("rosen", (246, 314, 484, 484)),
 "igel-geht": ("igel", (44, 40, 228, 172)), "igel-apfel": ("igel", (44, 198, 236, 328)), "igel-familie": ("igel", (272, 198, 458, 328)),
 "katze-schlaeft": ("katze", (32, 40, 228, 204)), "katze-liegt": ("katze", (264, 62, 476, 200)), "katze-laeuft": ("katze", (24, 254, 246, 456)), "katze-putzt": ("katze", (288, 258, 474, 464)),
 "murmel-liegt": ("murmel", (8, 70, 252, 176)), "murmel-paar": ("murmel", (12, 246, 254, 462)), "murmel-blume": ("murmel", (286, 248, 490, 462)),
 "hoernchen-rennt": ("hoernchen", (36, 30, 284, 206)), "hoernchen-nuss": ("hoernchen", (298, 28, 482, 214)), "hoernchen-sitzt": ("hoernchen", (24, 274, 230, 462)), "hoernchen-graebt": ("hoernchen", (264, 274, 478, 466)),
 "rabe-pickt": ("vogel", (8, 104, 250, 234)), "rabe-fliegt": ("vogel", (254, 26, 484, 232)), "eule-schlaeft": ("vogel", (62, 262, 192, 454)), "eule-fliegt": ("vogel", (234, 248, 484, 454)),
 "falter-drei": ("lavendel", (38, 42, 244, 246)), "falter": ("lavendel", (142, 42, 244, 146)), "eidechse": ("lavendel", (278, 80, 460, 262)), "lavendelkorb": ("lavendel", (28, 266, 240, 464)), "kupferkanne": ("lavendel", (258, 312, 474, 462)),
 "steine-hoch": ("stein", (50, 50, 212, 242)), "steine-flach": ("stein", (256, 106, 446, 238)), "wasseramsel": ("stein", (62, 284, 232, 456)), "schuh": ("stein", (256, 256, 444, 456)),
 "kuerbisse": ("wein", (40, 34, 250, 200)), "weinkrug": ("wein", (296, 38, 456, 206)), "zuber": ("wein", (48, 216, 234, 368)), "apfelkorb": ("wein", (270, 316, 464, 470)),
 "traenke": ("hof", (40, 46, 234, 248)), "buch": ("hof", (250, 100, 472, 250)), "steinhase": ("hof", (46, 262, 208, 464)), "urne": ("hof", (266, 264, 458, 466)),
 "giesskanne": ("terrasse", (36, 54, 236, 234)), "tomatenkorb": ("terrasse", (272, 46, 460, 232)), "kerzenglaeser": ("terrasse", (54, 274, 234, 454)), "windrad-weiss": ("terrasse", (288, 252, 446, 464)),
 "spatz-pickt": ("vorrat", (40, 98, 232, 220)), "toepfe": ("vorrat", (268, 60, 462, 238)), "eimer": ("vorrat", (60, 250, 226, 450)), "spatz-schaut": ("vorrat", (296, 300, 462, 452)),
 "amsel": ("obst-1", (36, 64, 236, 254)), "vogelhaus": ("obst-1", (284, 56, 444, 254)), "lamm": ("obst-1", (40, 304, 262, 464)), "narzissentopf": ("obst-1", (278, 262, 446, 464)),
 "nest": ("obst-2", (36, 46, 248, 208)), "kueken": ("obst-2", (266, 82, 474, 212)), "milchkanne": ("obst-2", (46, 228, 236, 468)), "primelkiste": ("obst-2", (268, 260, 488, 470)),
 "taube": ("hof-1", (44, 48, 236, 252)), "krug-blau": ("hof-1", (290, 52, 466, 254)), "zitronenkorb": ("hof-1", (46, 276, 250, 446)), "besen": ("hof-1", (260, 268, 464, 462)),
 "hauswurz": ("hof-2", (52, 46, 250, 220)), "brotkorb": ("hof-2", (260, 60, 476, 236)), "hocker": ("hof-2", (56, 242, 252, 464)), "rotkehlchen": ("hof-2", (292, 288, 460, 458)),
 "huhn": ("gemuese-1", (36, 60, 240, 258)), "moehrenkorb": ("gemuese-1", (268, 46, 480, 256)), "handschuhe": ("gemuese-1", (34, 276, 240, 462)), "maulwurf": ("gemuese-1", (264, 296, 470, 462)),
 "schnecke": ("gemuese-2", (36, 106, 236, 238)), "zinkkanne": ("gemuese-2", (244, 56, 474, 246)), "zwiebeln": ("gemuese-2", (40, 268, 240, 458)), "blaumeise": ("gemuese-2", (296, 284, 470, 458)),
 "kraeutertopf": ("kraeuter-1", (40, 44, 246, 262)), "moerser": ("kraeuter-1", (272, 50, 474, 260)), "kraeuterbund": ("kraeuter-1", (38, 282, 258, 468)), "teekanne": ("kraeuter-1", (264, 282, 478, 468)),
 "kamillenkorb": ("kraeuter-2", (36, 40, 236, 234)), "erdschale": ("kraeuter-2", (270, 52, 470, 232)), "hase": ("kraeuter-2", (60, 246, 236, 458)), "picknickkorb": ("kraeuter-2", (264, 268, 474, 466)),
 "feldmaus": ("korn-1", (42, 82, 216, 262)), "sonnenblumen": ("korn-1", (262, 50, 464, 274)), "rebhuhn": ("korn-1", (284, 300, 466, 464)), "kornsack": ("korn-2", (46, 46, 262, 272)), "mohnkrug": ("korn-2", (284, 44, 462, 278))}
GEFUELLT = {"kerzenglaeser", "zuber"}                   # Glas lässt den Grund durchscheinen: ganze Fläche behalten

def schneiden(bogen, kasten, gefuellt=False):
    """Ding vom einfarbigen Grund lösen. Der Schatten auf dem Blatt hat denselben Farbton wie der Grund und fällt mit weg."""
    b = cv2.imread(f"garten/bau/blatt/details/{bogen}.webp"); s = b.shape[0] / 500; k = [0, 0, 500, 500] if kasten is None else kasten; x0, y0, x1, y1 = (int(max(0, min(500, q)) * s) for q in k); q = b[y0:y1, x0:x1]; a = lab(q)
    r = lab(np.concatenate([b[:20].reshape(1, -1, 3), b[-20:].reshape(1, -1, 3)], 1))[0]; f = np.median(r, 0); n = np.hypot(f[1], f[2]); e = f[1:] / n; laengs = a[..., 1] * e[0] + a[..., 2] * e[1]; quer = np.abs(a[..., 1] * e[1] - a[..., 2] * e[0])
    grund = (laengs > n * .5) & (quer < 7 + .16 * laengs) & (a[..., 0] > f[0] - 34); ding = cv2.morphologyEx((~grund).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    m = np.full(ding.shape, cv2.GC_PR_BGD, np.uint8); m[ding > 0] = cv2.GC_PR_FGD; m[cv2.erode(ding, np.ones((9, 9), np.uint8)) > 0] = cv2.GC_FGD; m[cv2.dilate(ding, np.ones((9, 9), np.uint8)) == 0] = cv2.GC_BGD; cv2.setRNGSeed(1)
    cv2.grabCut(q, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); d = np.isin(m, (1, 3)).astype(np.uint8); z, l, st, _ = cv2.connectedComponentsWithStats(d); d = np.isin(l, [i for i in range(1, z) if st[i, 4] > 500]).astype(np.uint8)
    if gefuellt: c, _ = cv2.findContours(cv2.morphologyEx(d, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(d, c, -1, 1, -1)
    innen = cv2.erode(d, np.ones((7, 7), np.uint8)); _, nr = cv2.distanceTransformWithLabels(1 - innen, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.where(innen > 0); t = np.zeros((nr.max() + 1, 2), int); t[nr[ys, xs]] = np.stack([ys, xs], 1); p = t[nr]   # Rand ohne Stich vom Blatt
    rand = (innen == 0)[..., None]; farbe = np.where(rand, q[p[..., 0], p[..., 1]], q); 
    hell = cv2.GaussianBlur(a[..., 0], (0, 0), 3); sch = np.clip((f[0] - 5 - hell) / f[0] * 2.2, 0, .5) * (cv2.dilate(d, np.ones((7, 7), np.uint8)) == 0) * ((laengs > n * .4) & (quer < 12 + .2 * laengs)); u = (sch > .05).astype(np.uint8); z, l, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(u, np.ones((13, 13), np.uint8)))
    nah = np.unique(l[cv2.dilate(d, np.ones((25, 25), np.uint8)) > 0]); sch = (sch * np.isin(l, [i for i in nah if i and st[i, 4] > 900])).astype(np.float32); sch = np.maximum(sch, cv2.GaussianBlur(sch, (0, 0), 9)); sch[d > 0] = np.maximum(sch, cv2.dilate(sch, np.ones((21, 21), np.uint8)))[d > 0]     # gemalter Schatten vom Blatt, unter dem Ding weitergeführt
    ys, xs = np.where((d > 0) | (sch > .05)); w = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return np.dstack([farbe, cv2.GaussianBlur(d.astype(np.float32), (0, 0), 1.2) * 255])[w].astype(np.uint8), (np.clip(sch, 0, 1) * 255)[w].astype(np.uint8)

def nachtlicht(t):
    """Laube bei Nacht: Das Dach liegt im Dunkeln, darunter leuchtet die Laterne warm auf Pfosten, Bank und Boden."""
    f = t[..., :3].astype(np.float32); ys, xs = np.where(t[..., 3] > 127); x0, y0, b, h = xs.min(), ys.min(), np.ptp(xs) + 1, np.ptp(ys) + 1; yy, xx = np.mgrid[:t.shape[0], :t.shape[1]]; u, v = (xx - x0) / b, (yy - y0) / h
    dach = cv2.GaussianBlur(((v < .33) | (((u - .5) / .5) ** 2 + ((v - .33) / .222) ** 2 < 1)).astype(np.float32), (0, 0), 1.5)[..., None]; nah = np.exp(-(((u - .5) / .42) ** 2 + ((v - .66) / .34) ** 2))[..., None]
    grau = f.mean(2, keepdims=True); kalt = (grau + (f - grau) * .7) * np.array((.68, .55, .56)) + np.array((14, 8, 4)); warm = f * (np.array((.50, .56, .60)) + np.array((.30, .56, .72)) * nah) + np.array((10, 40, 66)) * nah ** 2; t[..., :3] = np.clip(kalt * dach + warm * (1 - dach), 0, 255); return t

def ohne_blatt(t, s, rosa):
    """Reste des Blatts zwischen den Teilen eines Dings (Speichen, Bauch) durchsichtig machen, dafür dort Schatten."""
    l = lab(t[..., :3]); m = ((l[..., 0] > 58) & (l[..., 1] > 13) & (l[..., 2] < 5) if rosa else (l[..., 2] < -14)).astype(np.uint8); z, q, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))); m = np.isin(q, [i for i in range(1, z) if st[i, 4] > 25]).astype(np.uint8)
    m = cv2.dilate(m, np.ones((5, 5), np.uint8)); t[..., 3] = np.where(m > 0, 0, t[..., 3]); return t, np.where(m > 0, np.maximum(s, 110), s).astype(np.uint8)

if __name__ == "__main__":
    import os, sys
    for n in sys.argv[1:] or MOTIVE:
        bogen, k = MOTIVE[n]
        if os.path.exists(f"garten/bau/blatt/details/{bogen}.webp"): t, s = schneiden(bogen, k, n in GEFUELLT); t = nachtlicht(t) if n == "laube" else t; t, s = ohne_blatt(t, s, n == "muehle") if n in ("muehle", "schildkroete") else (t, s); cv2.imwrite(f"garten/bau/teile/details/{n}.webp", t, [cv2.IMWRITE_WEBP_QUALITY, 92]); cv2.imwrite(f"garten/bau/teile/details/{n}-schatten.webp", s, [cv2.IMWRITE_WEBP_QUALITY, 85])
