# Abgelöst am 22.12.2026 durch details.py: flach von vorn gezeichnet, Daniel: „passt oft weder der Zeichenstil, noch die Perspektive (z.B. bei Rädern)“.
# Große Stücke der zweiten Gruppe als Vorlage (22.12.2026, Vorschlag von Claude): weiße Gartenbank, Mühle mit Wasserrad, Wagen mit Traubenkörben.
# Jede Funktion zeichnet in i und trägt den Umriss in m ein, danach übermalt die KI den vergrößerten Ausschnitt.
from werkzeug import *
from wein_grund import traube

def _werk(t, m):
    def poly(p, f): cv2.fillPoly(t, [np.int32(p)], np.clip(f, 0, 255).tolist(), cv2.LINE_AA); cv2.fillPoly(m, [np.int32(p)], 1)
    def strich(a, b, f, d): a, b = tuple(np.int32(a)), tuple(np.int32(b)); cv2.line(t, a, b, np.clip(f, 0, 255).tolist(), int(d), cv2.LINE_AA); cv2.line(m, a, b, 1, int(d))
    def oval(x, y, a, b, f, dick=-1): cv2.ellipse(t, (int(x), int(y)), (int(a), int(b)), 0, 0, 360, np.clip(f, 0, 255).tolist(), dick, cv2.LINE_AA); cv2.ellipse(m, (int(x), int(y)), (int(a), int(b)), 0, 0, 360, 1, dick)
    return poly, strich, oval

def gartenbank(i, m, x, y, b=236):
    """Weiße Holzbank mit Lehne, von vorn oben. x Mitte, y vorderer Fuß."""
    W, S, D = np.array((236, 240, 242), float), np.array((206, 206, 206), float), np.array((170, 164, 166), float); h = b / 2; i = schatten(i, vieleck((H, B), [(x - h + 14, y - 40), (x + h + 20, y - 46), (x + h + 74, y + 18), (x + h - 10, y + 30), (x - h + 40, y + 30)]), .62, 7); t = i.copy(); poly, strich, oval = _werk(t, m)
    for s in (-1, 1): strich((x + s * (h - 14), y - 30), (x + s * (h - 14), y - 150), S, 13)
    for k in np.linspace(-1, 1, 13)[1:-1]: strich((x + k * (h - 14), y - 82), (x + k * (h - 14), y - 150), W * (.97 if int(k * 20) % 2 else 1), 9)
    for u, v in ((y - 156, 15), (y - 92, 10)): strich((x - h + 8, u + 4), (x + h - 8, u + 4), D, v); strich((x - h + 8, u), (x + h - 8, u), W, v - 2)
    poly([(x - h + 14, y - 86), (x + h - 14, y - 86), (x + h, y - 42), (x - h, y - 42)], W); [strich((x - h + 12 - n * 4, y - 86 + n * 11), (x + h - 12 + n * 4, y - 86 + n * 11), D, 2) for n in (1, 2, 3)]; poly([(x - h, y - 42), (x + h, y - 42), (x + h, y - 29), (x - h, y - 29)], S)
    for s in (-1, 1): u = x + s * (h - 9); strich((u + 3, y), (u + 3, y - 74), D, 14); strich((u, y), (u, y - 74), W, 11); strich((x + s * (h - 13), y - 124), (u + s * 3, y - 80), S, 12); strich((x + s * (h - 13), y - 127), (u + s * 2, y - 84), W, 8)
    return t

def muehle(i, m, x, y, b=250):
    """Kleine Mühle: unten Feldstein, oben Holz, Schindeldach, rechts das Wasserrad im Bach."""
    h = b / 2; r = np.random.default_rng(7); i = schatten(i, vieleck((H, B), [(x - h + 30, y - 6), (x + h, y - 30), (x + h + 60, y + 26), (x - h + 70, y + 34)]), .58, 8); t = i.copy(); poly, strich, oval = _werk(t, m); ST, HO, DA = np.array((170, 182, 188), float), np.array((98, 134, 166), float), np.array((70, 74, 104), float)
    rx, ry, q = x + h + 34, y - 78, 94
    poly([(x + h - 60, y - 150), (x + h - 6, y - 168), (x + h - 6, y - 14), (x + h - 60, y)], HO * .62)                                                          # rechte Wand im Schatten
    poly([(x - h, y - 150), (x + h - 58, y - 150), (x + h - 58, y), (x - h, y)], HO); poly([(x - h, y - 66), (x + h - 58, y - 66), (x + h - 58, y), (x - h, y)], ST * .8)
    for k in np.arange(x - h + 13, x + h - 60, 17): strich((k, y - 148), (k, y - 68), HO * .74, 2)
    for z in range(3):
        k = x - h + 4 + 10 * (z % 2)
        while k < x + h - 84: w = r.uniform(26, 42); blatt(t, k + w / 2, y - 55 + z * 21, w / 2 - 1, 9, 0, ST * r.uniform(.88, 1.14)); k += w
    poly([(x - h + 26, y), (x - h + 26, y - 78), (x - h + 44, y - 94), (x - h + 62, y - 94), (x - h + 80, y - 78), (x - h + 80, y)], np.array((52, 74, 102))); [strich((x - h + 26 + k, y - 4), (x - h + 26 + k, y - 78), np.array((74, 104, 138)), 5) for k in (10, 27, 44)]
    poly([(x + 2, y - 130), (x + 46, y - 130), (x + 46, y - 88), (x + 2, y - 88)], np.array((230, 236, 238))); poly([(x + 8, y - 124), (x + 40, y - 124), (x + 40, y - 94), (x + 8, y - 94)], np.array((132, 104, 78))); strich((x + 24, y - 124), (x + 24, y - 94), np.array((230, 236, 238)), 4); strich((x + 8, y - 109), (x + 40, y - 109), np.array((230, 236, 238)), 4)
    dach = [(x - h - 22, y - 138), (x - h + 24, y - 254), (x + h - 34, y - 262), (x + h + 12, y - 150)]; poly(dach, DA)
    for z in range(6):
        v = z / 5; a, c = np.array(dach[1]) * (1 - v) + np.array(dach[0]) * v, np.array(dach[2]) * (1 - v) + np.array(dach[3]) * v
        for u in np.linspace(0, 1, 13): p = a * (1 - u) + c * u; blatt(t, p[0] + (6 if z % 2 else 0), p[1] + 6, 12, 13, 0, DA * r.uniform(.84, 1.3) * (1.08 - .16 * u))
    strich((x - h + 20, y - 256), (x + h - 30, y - 264), DA * 1.4, 10); poly([(x - 10, y - 262), (x + 22, y - 264), (x + 22, y - 304), (x - 10, y - 302)], ST * .92); poly([(x - 15, y - 300), (x + 27, y - 302), (x + 27, y - 314), (x - 15, y - 312)], ST * 1.1)
    R, RD = np.array((78, 112, 146), float), np.array((46, 66, 92), float); oval(rx + 12, ry + 3, q * .84, q, RD); blatt(t, rx + 12, ry + 3, q * .68, q * .82, 0, np.array((58, 62, 64), float)); 
    for w in np.arange(8, 368, 30): c = np.radians(w); strich((rx, ry), (rx + np.cos(c) * q * .78, ry + np.sin(c) * q * .94), R * .86, 7); e = np.array((rx + np.cos(c) * q * .8, ry + np.sin(c) * q * .96)); strich(e - (10, 0), e + (22, 5), R * (1.2 if np.sin(c) < 0 else .8), 12)
    oval(rx, ry, q * .8, q * .95, R, 11); oval(rx, ry, q * .5, q * .6, R * .9, 6); oval(rx, ry, 13, 15, RD); blatt(t, rx - 3, ry - 3, 8, 9, 0, R * 1.3)
    for _ in range(18): blatt(t, rx + r.normal() * 40, ry + q * .92 + r.normal() * 7, r.uniform(8, 17), r.uniform(4, 7), 0, (248, 244, 236)); oval(rx + 6, ry + q * .94, 64, 13, np.array((226, 212, 182)), 3)
    return t

def wagen(i, m, x, y, b=290):
    """Kleiner Holzwagen mit zwei Speichenrädern, beladen mit drei Körben voller Trauben."""
    h = b / 2; r = np.random.default_rng(5); i = schatten(i, vieleck((H, B), [(x - h + 10, y - 16), (x + h - 10, y - 24), (x + h + 46, y + 14), (x + h - 30, y + 30), (x - h + 50, y + 26)]), .58, 7); t = i.copy(); poly, strich, oval = _werk(t, m); F = np.array((84, 122, 160), float)
    strich((x - h + 16, y - 74), (x - h - 60, y - 22), F * .7, 12); strich((x - h + 16, y - 78), (x - h - 60, y - 26), F * 1.1, 6); poly([(x - h + 16, y - 128), (x + h - 16, y - 132), (x + h - 6, y - 104), (x - h + 6, y - 100)], F * .5)
    for n, (dx, q, art) in enumerate(((-84, 46, "blau"), (6, 50, "hell"), (92, 45, "rot"))):
        u, v = x + dx, y - 104; poly([(u - q, v - 44), (u + q, v - 44), (u + q * .8, v + 16), (u - q * .8, v + 16)], np.array((92, 148, 190), float) * .84); [strich((u - q + 3 + z * 3, v - 34 + z * 13), (u + q - 3 - z * 3, v - 34 + z * 13), np.array((112, 176, 214), float) * (1 if z % 2 else .86), 9) for z in range(4)]; oval(u, v - 46, q + 3, 13, np.array((122, 188, 224)))
        for k in range(4): traube(t, u + (k - 1.5) * q * .48, v - 86 + abs(k - 1.5) * 9 + r.normal() * 4, 32, art, n * 9 + k)
        for k in range(4): cv2.circle(m, (int(u + (k - 1.5) * q * .48), int(v - 66)), 25, 1, -1)
        for w in (-1, 1): blatt(t, u + w * q * .7, v - 66, 17, 11, w * 30, np.array((40, 116, 196) if n % 2 else (52, 170, 226), float)); cv2.circle(m, (int(u + w * q * .7), int(v - 66)), 13, 1, -1)
    poly([(x - h, y - 98), (x + h, y - 102), (x + h - 10, y - 46), (x - h + 10, y - 42)], F); [strich((x - h + 4 + k * 3, y - 80 + k * 19), (x + h - 4 - k * 3, y - 84 + k * 19), F * .66, 3) for k in range(2)]; [strich((x + k, y - 98), (x + k * .96, y - 44), F * .72, 9) for k in (-h + 14, -h * .34, h * .34, h - 14)]; strich((x - h, y - 99), (x + h, y - 103), F * 1.28, 8)
    for dx in (-h * .55, h * .55):
        u, v, q = x + dx, y - 40, 44; oval(u + 5, v + 3, q, q, F * .46, 9); oval(u, v, q, q, F * .92, 9); oval(u, v - 1, q - 1, q - 1, F * 1.2, 3); [strich((u, v), (u + np.cos(w) * q, v + np.sin(w) * q), F * .84, 6) for w in np.arange(.2, 6.3, .785)]; oval(u, v, 10, 10, F * .6); blatt(t, u - 2, v - 2, 6, 6, 0, F * 1.3)
    return t

if __name__ == "__main__":
    import sys
    v = "garten/bau/vorgabe/"; z = []
    for n, f, x, y in (("lavendel", gartenbank, 800, 620), ("stein", muehle, 800, 640), ("wein", wagen, 860, 620)): m = leer(); t = f(cv2.imread(v + n + "-grund.webp"), m, x, y); z.append(t[250:750, 524:1024])
    cv2.imwrite(sys.argv[1], np.hstack(z))
