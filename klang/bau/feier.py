"""Musik zur Feier am Ziel (js/views/kapelle.js): baut klang/feier.mp3.

Johann Sebastian Bach, „Nun danket alle Gott“ aus der Kantate BWV 79, dritter Satz, gemeinfrei. Noten aus der Sammlung von
music21 (bach/bwv79.3). Gekürzt auf Takt 1 bis 10 (zwei Choralzeilen) und 55 bis 62 (Nachspiel); die Schlusswendung vor
Takt 11 und vor Takt 55 ist gleich. Es spielt MuseScore 4 mit seiner Klangsammlung „MS Basic“ (klang/LIZENZ.md).

Aufruf: python klang/bau/feier.py noten <ordner>    schreibt je Gruppe eine MusicXML-Datei
        MuseScore4.exe -o <gruppe>.wav <gruppe>.musicxml    je Gruppe
        python klang/bau/feier.py mischen <ordner>  mischt zu klang/feier.mp3 (braucht lameenc)
"""
import copy
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
TAKTE = [*range(1, 11), *range(55, 63)]
TEMPO = 120
LANGSAMER = {17: (0, 112), 18: (0, 84)}  # neuer Takt: (Schlag, Tempo), der letzte Akkord klingt aus

# Gruppe: (Stimmen im Satz, MIDI-Programm ab 0, Lautheit im Vergleich in dB, Platz links/rechts -1 bis 1)
GRUPPEN = {
    'orgel': ([3, 4, 5, 6], 19, 0, 0),
    'chor': ([3, 4, 5, 6], 52, -4, 0),
    'streicher': ([3, 4, 5, 6], 48, -5, 0.15),
    'trompete': ([3], 56, -3, 0.25),
    'horn': ([0, 1], 60, -1.5, -0.3),
    'pauke': ([2], 47, -8, 0.1),
    'bass': ([7], 43, -5, 0),
}


def noten(ordner):
    from music21 import clef, corpus, dynamics, instrument, stream, tempo

    satz = corpus.parse('bach/bwv79.3')
    for name, (stimmen, programm, _, _) in GRUPPEN.items():
        neu = stream.Score()
        for nr in stimmen:
            alt = {m.measureNumber: m for m in satz.parts[nr].getElementsByClass('Measure')}
            teil = stream.Part(id=f'{name}{nr}')
            klang = instrument.instrumentFromMidiProgram(programm)
            klang.partName = f'{name} {nr}'
            klang.transposition = None  # sonst spielt MuseScore die Hörner eine Quinte zu tief
            teil.insert(0, klang)
            for n, takt in enumerate(TAKTE, 1):
                m = stream.Measure(number=n)
                for e in alt[takt].recurse().notesAndRests:
                    neue = copy.deepcopy(e)
                    neue.expressions = []
                    m.insert(e.offset, neue)  # die Kopie kennt ihre Stelle im Takt nicht mehr
                if n == 1:
                    m.insert(0, clef.bestClef(alt[takt]) if nr != 2 else clef.BassClef())
                    m.insert(0, copy.deepcopy(satz.parts[nr].recurse().getElementsByClass('KeySignature')[0]))
                    m.insert(0, copy.deepcopy(satz.parts[nr].recurse().getElementsByClass('TimeSignature')[0]))
                    m.insert(0, dynamics.Dynamic('f'))
                    m.insert(0, tempo.MetronomeMark(number=TEMPO))
                if n in LANGSAMER:
                    schlag, t = LANGSAMER[n]
                    m.insert(schlag, tempo.MetronomeMark(number=t))
                teil.append(m)
            neu.insert(0, teil)
        neu.write('musicxml', Path(ordner) / f'{name}.musicxml')


def lies(datei):
    import numpy as np
    from scipy.io import wavfile

    rate, x = wavfile.read(datei)
    x = x.astype(np.float64) / (np.iinfo(x.dtype).max if x.dtype.kind == 'i' else 1)
    return rate, x if x.ndim == 2 else np.stack([x, x], 1)


def mischen(ordner):
    import lameenc
    import numpy as np
    from scipy.signal import butter, fftconvolve, sosfilt

    spuren = {n: lies(Path(ordner) / f'{n}.wav') for n in GRUPPEN}
    rate = next(iter(spuren.values()))[0]
    lang = max(len(x) for _, x in spuren.values())
    summe = np.zeros((lang, 2))
    ohr = butter(2, [250, 5000], 'band', fs=rate, output='sos')  # grob, was das Ohr als laut empfindet
    for name, (r, x) in spuren.items():
        assert r == rate
        _, _, db, seite = GRUPPEN[name]
        teile = np.array_split(sosfilt(ohr, x.mean(1)), len(x) // (rate // 4))
        pegel = np.array([np.sqrt(np.mean(t**2)) for t in teile])
        laut = np.sqrt(np.mean(pegel[pegel > pegel.max() * 0.1] ** 2))
        links, rechts = np.sqrt((1 - seite) / 2) * 1.414, np.sqrt((1 + seite) / 2) * 1.414
        summe[: len(x)] += x / laut * 10 ** (db / 20) * [links, rechts]
    # Kirchenraum: ein leiser Nachhall. Mehr davon verwischt die Akkordwechsel (nachgemessen)
    zufall = np.random.default_rng(79)
    t = np.arange(int(2.6 * rate)) / rate
    hall = zufall.standard_normal((len(t), 2)) * np.exp(-t / 0.25)[:, None] * np.minimum(t / 0.012, 1)[:, None]
    hall = sosfilt(butter(1, [350, 5000], 'band', fs=rate, output='sos'), hall, axis=0)
    hall /= np.sqrt((hall**2).sum(0))
    nass = np.stack([fftconvolve(summe[:, k], hall[:, k]) for k in (0, 1)], 1)
    aus = np.concatenate([summe, np.zeros((len(nass) - lang, 2))]) + 0.2 * nass
    # Etwas mehr Höhen, sonst klingt es am Handy dumpf
    aus = aus + 0.6 * sosfilt(butter(1, 2200, 'high', fs=rate, output='sos'), aus, axis=0)
    aus = sosfilt(butter(2, 45, 'high', fs=rate, output='sos'), aus, axis=0)
    # Stille am Anfang und Ende weg, Ende ausblenden
    laut = np.abs(aus).max(1) / np.abs(aus).max()
    an, ab = np.argmax(laut > 0.01), len(laut) - np.argmax(laut[::-1] > 0.004)
    aus = aus[max(0, an - int(0.03 * rate)) : ab]
    n = int(0.8 * rate)
    aus[-n:] *= np.linspace(1, 0, n)[:, None] ** 2
    # Spitzen sanft abrunden, dann auf -1 dB
    aus /= np.sqrt(np.mean(aus**2)) / 0.17
    aus = np.tanh(aus * 1.05) / 1.05
    aus *= 10 ** (-1 / 20) / np.abs(aus).max()
    enc = lameenc.Encoder()
    enc.set_bit_rate(112)
    enc.set_in_sample_rate(rate)
    enc.set_channels(2)
    enc.set_quality(2)
    ziel = HIER.parent / 'feier.mp3'
    ziel.write_bytes(enc.encode((aus * 32767).astype(np.int16).tobytes()) + enc.flush())
    print(f'{ziel}: {len(aus) / rate:.1f} s, {ziel.stat().st_size // 1024} KB, mittel {20 * np.log10(np.sqrt(np.mean(aus**2))):.1f} dB')
    np.save(Path(ordner) / 'misch.npy', aus)


if __name__ == '__main__':
    {'noten': noten, 'mischen': mischen}[sys.argv[1]](sys.argv[2])
