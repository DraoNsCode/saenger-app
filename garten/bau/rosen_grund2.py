# Zweite Grundlage des Rosengartens (22.12.2026, Vorschlag von Claude): python garten/bau/rosen_grund2.py
# Ausgang ist blatt/rosen/zwischen.webp. Rasen wird zu altem rosa Pflaster (weniger Grün, Daniel), der dritte Rosenbusch rechts wird rosa.
from grundlage import *
from rosen_grund import weg_maske, tupfen
H, B = 1856, 1024

def pflaster(seed=4):
    r = np.random.default_rng(seed); i = np.full((H, B, 3), (88, 116, 118), np.uint8); y = -20
    while y < H + 40:
        h = r.uniform(38, 50); x = -60 + r.uniform(0, 50)
        while x < B + 40:
            b = r.uniform(52, 92); g = 3.5; p = np.array([[x + g, y + g], [x + b - g, y + g], [x + b - g, y + h - g], [x + g, y + h - g]]) + r.normal(0, 3, (4, 2))
            p[:, 1] += (p[:, 0] - 512) * .05
            f = np.array([(122, 134, 196), (108, 120, 182), (132, 146, 204), (116, 130, 176), (138, 156, 196)][r.integers(5)]) + r.normal(0, 7)
            cv2.fillPoly(i, [p.astype(np.int32)], np.clip(f, 0, 255).tolist(), cv2.LINE_AA); x += b
        y += h
    return i

if __name__ == "__main__":
    i = cv2.imread("garten/bau/blatt/rosen/zwischen.webp"); a = lab(i); L, A, Q = [a[..., k].copy() for k in range(3)]
    yy, xx = np.mgrid[:H, :B]
    rot = (A > 24) & (L < 53) & (xx > 745) & (yy > 830) & (yy < 1185); s = cv2.GaussianBlur(cv2.dilate(rot.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.2)
    for k, v in ((0, L * .8 + 36), (1, 30 + (A - 40) * .25), (2, Q * .12 + 5)): a[..., k] = a[..., k] * (1 - s) + v * s
    i = bgr(a)
    rasen = ((L > 36) & (A < -1) & (Q > 19) & (yy > 640) & (yy < 1740)).astype(np.uint8)
    rasen = cv2.morphologyEx(cv2.morphologyEx(rasen, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)), cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
    sand = cv2.morphologyEx(((L > 55) & (Q > 26) & (A > 1) & (A < 17)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((25, 25), np.uint8))
    n, z, st, _ = cv2.connectedComponentsWithStats(sand); sand = (z == 1 + st[1:, 4].argmax()).astype(np.uint8)
    rasen &= 1 - cv2.dilate(sand, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
    schutz = cv2.dilate(((A > 20) | (L < 27) | ((Q > 45) & (A > 5))).astype(np.uint8), np.ones((5, 5), np.uint8)); rasen &= 1 - schutz
    for m, q in (((190, 1115), (245, 165)), ((60, 1400), (110, 90)), ((820, 1530), (270, 215)), ((905, 1010), (170, 150)), ((745, 790), (130, 110)), ((70, 780), (100, 90))):
        e = np.zeros((H, B), np.uint8); cv2.ellipse(e, m, q, 0, 0, 360, 1, -1); rasen &= 1 - e                      # nicht durch die Büsche
    n, z, st, _ = cv2.connectedComponentsWithStats(rasen)
    for k in range(1, n):
        if st[k, 4] < 900: rasen[z == k] = 0
    hell = np.clip(cv2.GaussianBlur(L, (0, 0), 9) / 56, .55, 1.08)[..., None]                       # Schatten des Rasens bleiben
    i = weich(i, rasen, np.clip(pflaster() * hell, 0, 255), 1.5)
    # Weg unten auf die Breite von oben bringen (die KI malt ihn nach vorn breiter)
    eng = weg_maske(182); zuviel = (sand & (1 - eng) & (yy > 760)).astype(np.uint8); zuviel = cv2.morphologyEx(zuviel, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    i = weich(i, cv2.dilate(zuviel, np.ones((5, 5), np.uint8)) & (1 - eng), pflaster(), 1.5)
    saum = cv2.dilate(eng, np.ones((23, 23), np.uint8)) & (1 - eng) & cv2.dilate(zuviel, np.ones((9, 9), np.uint8)); i = tupfen(i, saum, [(58, 120, 108), (48, 100, 92), (70, 138, 124)], 260, (6, 14), 3)
    unten = (zuviel & (yy > 1745)).astype(np.uint8); i = tupfen(weich(i, unten, np.full_like(i, (52, 112, 100)), 3), unten, [(58, 126, 112), (48, 104, 92), (70, 140, 126)], 120, (10, 24), 9)
    fehlt = eng & (1 - sand) & (yy > 1500); mitte = np.median(i[(sand > 0) & (yy > 1300)], 0); i = weich(i, fehlt.astype(np.uint8), np.full_like(i, mitte.astype(np.uint8)), 2)
    i = cv2.medianBlur(i, 5)
    cv2.imwrite("garten/bau/vorgabe/rosen-grund2-voll.webp", i, [cv2.IMWRITE_WEBP_QUALITY, 93])
