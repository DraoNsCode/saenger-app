# Setzt zwei gemalte Fenster an ihrer Überlappung zusammen (Vorschlag von Claude, 11.12.2026).
#
# Beide Fenster malen in der Überlappung dasselbe Stück Lageplan (ControlNet), also stehen Weg, Beete
# und Bäume an derselben Stelle. Anders sind nur Pinselstrich und Farbton. Deshalb:
#   1. Farbangleich: ein Wert je Farbkanal (Median alt minus neu auf Boden und Weg der Überlappung,
#      höchstens 20), auf das neue Fenster gerechnet (in der Überlappung voll, darüber langsam auslaufend).
#   2. Naht: ein Pfad von links nach rechts durch die Überlappung, wo alt und neu am ähnlichsten sind
#      (wie beim „Image Quilting“). Dinge aus dem Plan (Beete, Bäume, Hecken, Wasser) darf er nicht
#      schneiden, jedes Ding kommt ganz aus einem Fenster.
#   3. Weicher Übergang entlang der Naht (wenige Bildpunkte).
import numpy as np

def weich(a, s):
    """Gauß-ähnliche Weichzeichnung (dreimal Kastenfilter) für float-Felder (H, W[, C]), randrichtig."""
    r = max(1, int(round(s * 0.87)))
    def kasten(x, achse):
        x = np.moveaxis(x, achse, 0)
        c = np.cumsum(np.concatenate([np.zeros((1,) + x.shape[1:]), x], 0), 0)
        n = x.shape[0]
        i = np.arange(n)
        lo, hi = np.clip(i - r, 0, n), np.clip(i + r + 1, 0, n)
        y = c[hi] - c[lo]
        return np.moveaxis(y, 0, achse)
    eins = np.ones(a.shape[:2] + (1,) * (a.ndim - 2))
    num, den = a.astype(float), eins
    for _ in range(3):
        for ax in (0, 1):
            num, den = kasten(num, ax), kasten(den, ax)
    return num / den

def angleich(alt, neu, boden=None, grenze=20):
    """Wie viel zum neuen Fenster addiert werden muss, damit es im Ton zum alten passt: ein Wert je
    Farbkanal (Median der Unterschiede auf Boden und Weg), höchstens grenze. Ein örtlich wechselnder
    Angleich (erste Fassung) färbte Dinge um, wo die Fenster Verschiedenes malen: Wasser wurde lila,
    Beeren geisterhaft hell. Ein Wert je Fenster gleicht nur den Gesamtton an, den Rest macht die Naht."""
    d = alt.astype(float) - neu.astype(float)
    sel = d.reshape(-1, 3) if boden is None else d[boden]
    if len(sel) < 1000: sel = d.reshape(-1, 3)
    D = np.clip(np.median(sel, 0), -grenze, grenze)
    return np.broadcast_to(D, d.shape).copy()

def nahtpfad(kosten, sprung=3, glaette=0.6):
    """Billigster Pfad von links nach rechts durch kosten (h, w): je Spalte eine Zeile."""
    h, w = kosten.shape
    E = kosten[:, 0].copy()
    zur = np.zeros((h, w), np.int16)
    for x in range(1, w):
        beste = np.full(h, np.inf); wahl = np.zeros(h, np.int16)
        for d in range(-sprung, sprung + 1):
            v = np.full(h, np.inf)
            if d >= 0: v[d:] = E[:h - d] if d else E
            else: v[:d] = E[-d:]
            v = v + glaette * abs(d)
            besser = v < beste
            beste[besser] = v[besser]; wahl[besser] = d
        E = beste + kosten[:, x]
        zur[:, x] = wahl
    y = int(np.argmin(E)); pfad = [y]
    for x in range(w - 1, 0, -1):
        y = y - int(zur[y, x]); pfad.append(y)
    return np.array(pfad[::-1])

def zusammensetzen(alt, neu, objekte, rand=70, weichrand=7, auslauf=500, oben=None):
    """alt: (u, w, 3) Überlappung aus dem schon gemalten Bild. neu: ganzes neues Fenster (h, w, 3), seine
    untersten u Zeilen sind die Überlappung. objekte: (u, w) Plankarte der Überlappung (255 = Ding).
    Gibt (Fenster fertig, Naht je Spalte in Fensterzeilen, Kennzahlen) zurück."""
    h, w, _ = neu.shape; u = alt.shape[0]; o = h - u
    neu = neu.astype(float); alt = alt.astype(float)
    D = angleich(alt, neu[o:], boden=objekte < 200)
    korr = np.zeros_like(neu)
    korr[o:] = D
    # über der Überlappung: Korrektur der obersten Überlappungszeilen, linear auslaufend
    oberkante = D[:40].mean(0)
    for yy in range(o):
        f = max(0.0, 1 - (o - yy) / auslauf)
        korr[yy] = oberkante * f
    neu_k = np.clip(neu + korr, 0, 255)
    # Kosten der Naht: Unterschied nach dem Angleich, Dinge fast verboten, Ränder der Überlappung teuer
    diff = np.abs(alt - neu_k[o:]).sum(2)
    diff = weich(diff, 2)
    ding = weich((objekte >= 200).astype(float), 6) > 0.02     # Dinge mit etwas Abstand
    k = diff + 4000.0 * ding
    k[:rand] += 1e5; k[-rand:] += 1e5
    pfad = nahtpfad(k)
    # Maske: über der Naht neu, darunter alt, weich entlang der Naht
    m = (np.arange(u)[:, None] < pfad[None, :]).astype(float)
    m = weich(m, weichrand)
    aus = neu_k.copy()
    aus[o:] = m[..., None] * neu_k[o:] + (1 - m[..., None]) * alt
    werte = {"naht_min": int(pfad.min()), "naht_max": int(pfad.max()),
             "durch_dinge": int(ding[pfad, np.arange(w)].sum()),
             "diff_vor": round(float(np.abs(alt - neu[o:]).mean()), 1),
             "diff_nach": round(float(np.abs(alt - neu_k[o:]).mean()), 1),
             "ton_vor": [round(float(v), 1) for v in (alt - neu[o:]).reshape(-1, 3).mean(0)],
             "naht_diff": round(float(diff[pfad, np.arange(w)].mean()), 1)}
    return aus.astype(np.uint8), pfad + o, werte
