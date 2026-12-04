# Passt Beet-Ebenen in ein Idealbild ein (Baustein B, Phase 4, Vorschlag von Claude, 01.12.2026).
#
# Weg: Das Idealbild „voll“ bleibt unverändert. Jede Ebene (frisch oder jung eines Beets) ist eine einzelne
# Bildbearbeitung des Idealbilds. Die Bearbeitung malt das ganze Bild neu, etwas verschoben und heller. Deshalb
# übernimmt das Werkzeug nur die Zone des Beets, verschiebt sie so, dass der Rasen rundherum am besten passt,
# gleicht ihre Farben am Rasen rundherum an das Idealbild an und setzt sie weich ins Idealbild.
#
#   python garten/werkstatt/einpassen.py <auftrag.json>
#
# auftrag.json: {"ideal": "pfad.webp", "ziel": "ordner/", "rand": 50, "farbrand": 120,
#                "ebenen": [{"name": "tulpen-frisch", "quelle": "bild.png", "zone": [[x, y], ...]}, ...],
#                "grund": ["tulpen-frisch", ...]}
# Ausgabe: je Ebene <ziel>/<name>.webp (Idealbild mit eingesetzter Zone), <ziel>/voll.webp (das Idealbild)
# und <ziel>/frisch.webp (Idealbild mit allen unter „grund“ genannten Ebenen). Braucht Pillow.
# rand: Breite des Rings zum Ausrichten. farbrand: Breite des Rings für den Farbabgleich (breiter, damit einzelne
# Dinge am Beet wie eine Schubkarre nicht die Farbe verfälschen). "farbe": false bei einer Ebene schaltet den
# Farbabgleich ab, etwa wenn die Quelle schon ein eingesetzter, angeglichener Ausschnitt ist.
# "ausschnitt": [x0, y0, x1, y1] bei einer Ebene (04.12.2026): Die Quelle ist ein bearbeiteter Ausschnitt des Idealbilds
# (für Beete, die die KI im ganzen Bild verwechselt). Das Werkzeug richtet ihn aus (Maßstab und Verschiebung, verglichen
# außerhalb der Zone, weil die KI Ausschnitte manchmal leicht zoomt), setzt ihn an seine Stelle und gleicht keine
# Farbe mehr ab (nur die Erde, wenn "erde" gesetzt ist).
# "erde": true (für den ganzen Auftrag) bringt danach die Erde in jeder Zone auf die mittlere Erdfarbe des
# Idealbilds (dunkle braune Bildpunkte in allen Zonen). Pflanzen bleiben, verschoben wird nur, was nach Erde aussieht.
# "erde": false bei einer Ebene schaltet das dort ab: Wo kaum offene Erde ist (Bäume, Sträucher in der Wiese), träfe es
# Stämme und Schatten (Kirschgarten, 04.12.2026).
import json
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat


def flaechen(zone):
    # Eine Zone ist ein Vieleck [[x, y], ...] oder mehrere [[[x, y], ...], ...] (04.12.2026, Terrassen beiderseits der Treppe)
    return zone if isinstance(zone[0][0], (list, tuple)) else [zone]


def punkte(zone):
    return [p for f in flaechen(zone) for p in f]


def zonenmaske(groesse, zone, weich=0):
    m = Image.new('L', groesse, 0)
    d = ImageDraw.Draw(m)
    for f in flaechen(zone):
        d.polygon([tuple(p) for p in f], fill=255)
    return m.filter(ImageFilter.GaussianBlur(weich)) if weich else m


def schiebe(bild, dx, dy):
    return bild.transform(bild.size, Image.AFFINE, (1, 0, dx, 0, 1, dy), resample=Image.BILINEAR)


def ring_um(groesse, zone, rand):
    xs = [p[0] for p in punkte(zone)]
    ys = [p[1] for p in punkte(zone)]
    kasten = (max(0, min(xs) - rand), max(0, min(ys) - rand), min(groesse[0], max(xs) + rand), min(groesse[1], max(ys) + rand))
    ring = Image.new('L', groesse, 0)
    ImageDraw.Draw(ring).rectangle(kasten, fill=255)
    return kasten, ImageChops.subtract(ring, zonenmaske(groesse, zone).filter(ImageFilter.MaxFilter(21)))


def einpassen(ideal, quelle, zone, rand=50, farbrand=120, farbe=True):
    # Ring: der Kasten um die Zone ohne die (etwas vergrößerte) Zone, dort ist Rasen in beiden Bildern
    kasten, ring = ring_um(ideal.size, zone, rand)
    ring_k = ring.crop(kasten)
    o_k = ideal.convert('L').crop(kasten)

    def fehler(dx, dy):
        e_k = schiebe(quelle, dx, dy).convert('L').crop(kasten)
        return ImageStat.Stat(ImageChops.difference(o_k, e_k), ring_k).mean[0]

    beste = min((fehler(dx, dy), dx, dy) for dx in range(-16, 17, 4) for dy in range(-16, 17, 4))
    _, bx, by = beste
    beste = min((fehler(dx, dy), dx, dy) for dx in range(bx - 3, bx + 4) for dy in range(by - 3, by + 4))
    f, dx, dy = beste
    e = schiebe(quelle, dx, dy)
    # Farben: Mittel und Streuung je Kanal im breiten Ring auf die des Idealbilds bringen
    if farbe:
        _, fring = ring_um(ideal.size, zone, farbrand)
        so = ImageStat.Stat(ideal, fring)
        se = ImageStat.Stat(e, fring)
        kanaele = []
        for k, kanal in enumerate(e.split()):
            s = max(0.8, min(1.25, so.stddev[k] / max(se.stddev[k], 1)))
            m_o, m_e = so.mean[k], se.mean[k]
            kanaele.append(kanal.point(lambda v, s=s, m_o=m_o, m_e=m_e: max(0, min(255, round((v - m_e) * s + m_o)))))
        e = Image.merge('RGB', kanaele)
    nach = ImageStat.Stat(ImageChops.difference(ideal.convert('L').crop(kasten), e.convert('L').crop(kasten)), ring_k).mean[0]
    return e, {'versatz': [dx, dy], 'fehler_vorher': round(f, 1), 'fehler_nachher': round(nach, 1)}


def ausschnitt_einsetzen(ideal, neu, box, zone):
    # Grob auf halber Größe (Maßstab 0,6 bis 1,9, Verschiebung bis 100), dann fein. Die KI zoomt Ausschnitte
    # mit breitem Format teils um die Hälfte heran (Terrassen, 04.12.2026).
    orig = ideal.crop(box)
    W, H = orig.size
    xs, ys = [p[0] for p in punkte(zone)], [p[1] for p in punkte(zone)]
    innen = (min(xs) - box[0] + 25, min(ys) - box[1] + 25, max(xs) - box[0] - 25, max(ys) - box[1] - 25)
    maske = Image.new('L', (W, H), 255)
    ImageDraw.Draw(maske).rectangle(innen, fill=0)

    def fehler(o, m, n_bild, s, dx, dy, w, h):
        n = n_bild.resize((max(1, round(w * s)), max(1, round(h * s))), Image.BILINEAR)
        ox, oy = (n.width - w) // 2 + dx, (n.height - h) // 2 + dy
        t = Image.new('L', (w, h), 128)
        t.paste(n, (-ox, -oy))
        return ImageStat.Stat(ImageChops.difference(o, t), m).mean[0]

    k = 2
    o2 = orig.convert('L').resize((W // k, H // k)).filter(ImageFilter.GaussianBlur(1))
    m2 = maske.resize((W // k, H // k))
    n2 = neu.convert('L').filter(ImageFilter.GaussianBlur(2))
    beste = None
    s = 0.6
    while s <= 1.9:
        for dx in range(-50, 51, 4):
            for dy in range(-50, 51, 4):
                f = fehler(o2, m2, n2, s, dx, dy, W // k, H // k)
                if not beste or f < beste[0]:
                    beste = (f, s, dx * k, dy * k)
        s = round(s + 0.05, 3)
    o = orig.convert('L').filter(ImageFilter.GaussianBlur(2))
    _, s0, dx0, dy0 = beste
    beste = None
    for s in [s0 - 0.025, s0 - 0.0125, s0, s0 + 0.0125, s0 + 0.025]:
        for dx in range(dx0 - 6, dx0 + 7, 2):
            for dy in range(dy0 - 6, dy0 + 7, 2):
                f = fehler(o, maske, n2, s, dx, dy, W, H)
                if not beste or f < beste[0]:
                    beste = (f, s, dx, dy)
    f, s, dx, dy = beste
    n = neu.resize((round(W * s), round(H * s)), Image.LANCZOS)
    t = orig.copy()
    t.paste(n, (-((n.width - W) // 2 + dx), -((n.height - H) // 2 + dy)))
    ganz = ideal.copy()
    ganz.paste(t, box[:2])
    return ganz, {'massstab': round(s, 3), 'verschiebung': [dx, dy], 'rand': round(f, 1)}


def ist_erde(r, g, b):
    return r > g > b and r - b > 25 and (r + g + b) / 3 < 125 and r < 170


def erdmittel(bild, maske):
    px, mp = bild.load(), maske.load()
    s, n = [0, 0, 0], 0
    for y in range(0, bild.height, 2):
        for x in range(0, bild.width, 2):
            if mp[x, y] and ist_erde(*px[x, y]):
                for k in range(3):
                    s[k] += px[x, y][k]
                n += 1
    return [v / max(n, 1) for v in s]


def erde_angleichen(bild, zone, ziel_farbe):
    m = zonenmaske(bild.size, zone)
    ist = erdmittel(bild, m)
    d = [ziel_farbe[k] - ist[k] for k in range(3)]
    erdmaske = Image.new('L', bild.size, 0)
    ep, bp, mp = erdmaske.load(), bild.load(), m.load()
    for y in range(bild.height):
        for x in range(bild.width):
            if mp[x, y] and ist_erde(*bp[x, y]):
                ep[x, y] = 255
    erdmaske = erdmaske.filter(ImageFilter.GaussianBlur(2))
    verschoben = Image.merge('RGB', [c.point(lambda v, dk=dk: max(0, min(255, round(v + dk)))) for c, dk in zip(bild.split(), d)])
    return Image.composite(verschoben, bild, erdmaske), [round(v) for v in d]


def main(auftrag_pfad):
    a = json.load(open(auftrag_pfad, encoding='utf-8'))
    ideal = Image.open(a['ideal']).convert('RGB')
    rand = a.get('rand', 50)
    farbrand = a.get('farbrand', 120)
    ziel = a['ziel']
    ideal.save(ziel + 'voll.webp', 'WEBP', quality=82, method=6)
    flicken = {}
    if a.get('erde'):
        alle = Image.new('L', ideal.size, 0)
        for eb in a['ebenen']:
            alle = ImageChops.lighter(alle, zonenmaske(ideal.size, eb['zone']))
        erdfarbe = erdmittel(ideal, alle)
    for eb in a['ebenen']:
        quelle = Image.open(eb['quelle']).convert('RGB')
        aus = None
        if 'ausschnitt' in eb:
            quelle, aus = ausschnitt_einsetzen(ideal, quelle, eb['ausschnitt'], eb['zone'])
        e, info = einpassen(ideal, quelle, eb['zone'], rand, farbrand, eb.get('farbe', 'ausschnitt' not in eb))
        if aus:
            info['ausschnitt'] = aus
        if a.get('erde') and eb.get('erde', True):  # je Ebene abschaltbar, wo kaum offene Erde ist (Bäume, Sträucher)
            e, info['erde'] = erde_angleichen(e, eb['zone'], erdfarbe)
        m = zonenmaske(ideal.size, eb['zone'], 10)
        flicken[eb['name']] = (e, m)
        Image.composite(e, ideal, m).save(ziel + eb['name'] + '.webp', 'WEBP', quality=82, method=6)
        print(eb['name'], info)
    grund = ideal
    for n in a.get('grund', []):
        e, m = flicken[n]
        grund = Image.composite(e, grund, m)
    grund.save(ziel + 'frisch.webp', 'WEBP', quality=82, method=6)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('Aufruf: python garten/werkstatt/einpassen.py <auftrag.json>')
    main(sys.argv[1])
