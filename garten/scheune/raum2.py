"""Leeren Raum in drei Bändern kräftiger malen: raum2.py vorlagen | raum2.py fuegen <oben> <mitte> <unten>"""
import sys, cv2, numpy as np
Q, BAND = "garten/scheune/blatt/v2/leer-matt.webp", [(0, 760), (620, 1440), (1330, 2048)]
def kraft(b):
    l = cv2.cvtColor(b.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); g = cv2.GaussianBlur(l[..., 0], (0, 0), 60)
    l[..., 0] = np.clip(52 + (l[..., 0] - 50) * 1.16 + (l[..., 0] - g) * .25, 0, 100); l[..., 1:] *= 1.14
    return (np.clip(cv2.cvtColor(l, cv2.COLOR_LAB2BGR), 0, 1) * 255)
if sys.argv[1] == "vorlagen":
    b = kraft(cv2.imread(Q))
    for i, (a, e) in enumerate(BAND): cv2.imwrite(f"garten/scheune/vorgabe/raum-{i}.webp", cv2.resize(b[a:e].astype(np.uint8), (1536, round((e - a) * 1.5 / 16) * 16), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 95])
else:
    r = None
    for (a, e), p in zip(BAND, sys.argv[2:]):
        t = cv2.resize(cv2.imread(p), (1024, e - a), interpolation=cv2.INTER_AREA).astype(np.float32)
        if r is None: r = np.zeros((2048, 1024, 3), np.float32); r[a:e] = t; bis = e; continue
        # Naht: dort wechseln, wo beide Bilder sich am ähnlichsten sind (kürzester Weg), schmal weich
        n = bis - a; d = cv2.GaussianBlur(np.abs(r[a:bis] - t[:n]).sum(2), (0, 0), 2); k = d.copy(); rand = 25; k[:rand] += 1e4; k[-rand:] += 1e4; w = k.copy()
        for x in range(1, 1024): v = w[:, x - 1]; w[:, x] = k[:, x] + np.minimum(v, np.minimum(np.r_[v[1:], 1e9], np.r_[1e9, v[:-1]]))
        y = int(w[:, -1].argmin()); m = np.zeros((n, 1024), np.float32)
        for x in range(1023, -1, -1):
            m[y:, x] = 1
            if x: y = max(0, y - 1) + int(w[max(0, y - 1):y + 2, x - 1].argmin())
        m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]; r[a:bis] = r[a:bis] * (1 - m) + t[:n] * m; r[bis:e] = t[n:]; bis = e
    cv2.imwrite("garten/scheune/blatt/v2/leer.webp", r.round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 95])
    # Rechts oben an der Wand blieb ein grauer Wischer: Steine von daneben gespiegelt darüber
    x0, y0, y1 = 896, 566, 822; z = r[y0:y1, x0:].copy(); q = r[y0:y1, 640:640 + 1024 - x0][:, ::-1].copy()
    q += z[-60:].mean((0, 1)) * .5 + z.mean((0, 1)) * .5 - q.mean((0, 1)); m = np.zeros(z.shape[:2], np.float32); m[14:-14, 18:] = 1; m = cv2.copyMakeBorder(m, 0, 0, 0, 40, cv2.BORDER_REPLICATE); m = cv2.GaussianBlur(m, (0, 0), 7)[:, :-40, None]
    r[y0:y1, x0:] = z * (1 - m) + q * m; cv2.imwrite("garten/scheune/blatt/v2/leer.webp", r.round().clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 95])
