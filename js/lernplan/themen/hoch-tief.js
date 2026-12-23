// Thema 1: Hoch und tief
import { STIMMEN, midi, zufall, waehle, mische, B, notenbild, zeilenKlang, tonfolge, texte, ORDNUNG } from './gemeinsam.js';
import { lied, alsTitel, inLage, liedFuer } from '../lieder.js';

const v = (n) => ({ d: 1, dia: n });
const HOCH = ['Höher', 'Gleich', 'Tiefer'];

// Beispiel für Erklärungen: eine Melodie in Positionen ab der untersten Linie
const ab = (k, pos, mehr = {}) => pos.map((p) => ({ d: 1, dia: STIMMEN[k.stimme].unten + p, ...mehr }));

function zweiToene(k, schritte) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  const weg = waehle(['Höher', 'Gleich', 'Tiefer', 'Höher', 'Tiefer']);
  const n = weg === 'Gleich' ? 0 : waehle(schritte) * (weg === 'Höher' ? 1 : -1);
  const start = zufall(a + 1 + Math.max(0, -n), b - 1 - Math.max(0, n));
  const klang = tonfolge([midi(start), null, midi(start + n)], { dauern: [1.6, 0.2, 2], tempo: 88 });
  return {
    frage: 'Wie ist der zweite Ton?',
    tipp: 'Summ beide Töne leise nach. Geht deine Stimme hinauf, hinunter oder bleibt sie?',
    klang,
    optionen: texte(HOCH),
    spalten: 1,
    loesung: weg,
    warum: weg === 'Gleich' ? 'Beide Töne waren gleich.' : `Der zweite Ton war ${weg.toLowerCase()}.`,
    nachher: klang,
    kennung: `${start}:${n}`,
  };
}

const ART = (n) => (n === 0 ? 'Gleich' : Math.abs(n) === 1 ? 'Schritt' : 'Sprung');
function schrittText(a, b, unten) {
  const n = Math.abs(b - a);
  if (n === 0) return 'Beide Noten stehen auf derselben Höhe: gleich.';
  const linie = (x) => (((x - unten) % 2) + 2) % 2 === 0;
  if (n === 1) return `Ein Schritt: ${linie(a) ? 'von der Linie zum nächsten Zwischenraum' : 'vom Zwischenraum zur nächsten Linie'}.`;
  if (n === 2) return `Ein Sprung: ${linie(a) ? 'von Linie zu Linie. Der Zwischenraum dazwischen ist ausgelassen.' : 'von Zwischenraum zu Zwischenraum. Die Linie dazwischen ist ausgelassen.'}`;
  return 'Ein Sprung: Dazwischen bleiben Linien und Zwischenräume frei.';
}
function schrittOderSprung(k, [tief, hoch]) {
  const u = STIMMEN[k.stimme].unten;
  const n = waehle([0, 1, -1, 1, -1, 2, -2, 3, -3, 4, -4]);
  const a = zufall(u + tief + Math.max(0, -n), u + hoch - Math.max(0, n));
  const takte = [[{ d: 2, dia: a }, { d: 2, dia: a + n }]];
  return {
    frage: 'Schritt, Sprung oder gleich?',
    tipp: 'Schau, ob zwischen den beiden Noten eine Linie oder ein Zwischenraum frei bleibt. Dann ist es ein Sprung.',
    bild: notenbild(k, takte, { breite: 150, scale: 1.8 }),
    optionen: texte(['Schritt', 'Sprung', 'Gleich']),
    spalten: 3,
    loesung: ART(n),
    warum: schrittText(a, a + n, u),
    nachher: zeilenKlang(takte),
  };
}

// Wie eine Tonfolge verläuft: hinauf, hinunter, gleich
const verlauf = (g) => g.slice(1).map((x, i) => Math.sign(x - g[i])).join('');
const weite = (g) => g.slice(1).map((x, i) => x - g[i]);

// Drei Tonfolgen, die mit demselben Ton beginnen. nah: Die falschen unterscheiden sich nur an einer Stelle
function tonfolgenWahl(k, anzahl, { nah = false } = {}) {
  const [tief, hoch] = STIMMEN[k.stimme].bereich;
  const start = zufall(tief + 3, hoch - 4);
  const eine = () => {
    const g = [0];
    while (g.length < anzahl) {
      const y = g[g.length - 1] + waehle([1, -1, 1, -1, 2, -2, 3, -3, 0]);
      if (y >= -3 && y <= 4) g.push(y);
    }
    return g;
  };
  const name = (x) => (start + x) % 7;
  const taugt = (g) =>
    new Set(g).size > 1 &&
    weite(g).every((w, i, l) => w !== 0 || l[i - 1] !== 0) &&
    // der schräge Sprung zwischen f und h kommt nicht vor
    weite(g).every((w, i) => Math.abs(w) !== 3 || ![name(g[i]), name(g[i + 1])].every((n) => n === 3 || n === 6));
  for (;;) {
    const g = eine();
    if (!taugt(g)) continue;
    const falsche = B.verschiedene(
      2,
      () => {
        if (!nah) return eine();
        const f = [...g];
        const i = zufall(1, anzahl - 1);
        f[i] += waehle([2, -2, 3, -3]);
        return f;
      },
      JSON.stringify,
      [g]
    ).filter((f) => taugt(f) && f.every((x) => x >= -4 && x <= 5));
    const alle = [g, ...falsche];
    if (alle.length < 3) continue;
    if (!nah && new Set(alle.map(verlauf)).size < 3) continue;
    // Bei ähnlichen Bildern muss man den Unterschied hören: nicht nur Schritt gegen Schritt an anderer Stelle
    if (nah && alle.some((x, i) => alle.some((y, j) => j > i && x.filter((n, s) => Math.abs(n - y[s]) >= 2).length === 0))) continue;
    return { start, alle };
  }
}
const WEG = { 1: 'hinauf', '-1': 'hinunter', 0: 'gleich' };
function wegText(g) {
  const teile = weite(g).map((w) => (w === 0 ? 'derselbe Ton' : `ein ${Math.abs(w) === 1 ? 'Schritt' : 'Sprung'} ${WEG[Math.sign(w)]}`));
  return `Richtig ist: ${teile.join(', ')}.`;
}
function notenbildWahl(k, anzahl, mehr = {}) {
  const { start, alle } = tonfolgenWahl(k, anzahl, mehr);
  const takte = alle.map((g) => [g.map((x, i) => ({ d: i === g.length - 1 ? 2 : 1, dia: start + x }))]);
  const optionen = mische(takte.map((t, i) => ({ ...notenbild(k, t), wert: String(i), breite: anzahl > 3 ? 190 : 160, scale: 1.25, hoeren: zeilenKlang(t, { tempo: 84 }) })));
  return {
    frage: 'Welches Bild hast du gehört?',
    hinweis: 'Alle drei beginnen mit demselben Ton.',
    tipp: 'Zeig die Töne mit der Hand: hinauf, hinunter oder gleich. Dann such das Bild mit demselben Weg.',
    klang: zeilenKlang(takte[0], { tempo: 84, v: null }),
    optionen,
    spalten: 1,
    loesung: '0',
    warum: wegText(alle[0]),
    nachher: zeilenKlang(takte[0], { tempo: 84 }),
    kennung: JSON.stringify(alle),
  };
}

// Liedanfänge, deren erste acht Töne (fast) alle gleich lang sind. Hier stehen sie als Viertel, denn lange und kurze
// Noten kommen erst in Thema 2
const achtToene = (k, l) => {
  const noten = l.takte.flat().slice(0, 8);
  return noten.some((n) => n.pause) ? null : inLage(k, [noten])?.[0].map((n) => n.dia);
};
const acht = (k) => ['D 23', 'R 26', 'ZD 2', 'freude-schoener', 'vom-himmel-hoch'].map((id) => lied(id)).filter((l) => l && achtToene(k, l));

// Mitlesen, bis die Musik anhält. l: das Lied, wenn es eines ist
function woSindWir(k, g, { mind = 3, l = null } = {}) {
  const takte = [g.map(v)];
  const n = zufall(mind, g.length - 2);
  const ganz = zeilenKlang(takte, { tempo: 92 });
  const teil = { ...ganz, spuren: ganz.spuren.map((s) => ({ ...s, v: null, noten: B.bis(s.noten, n + 1) })) };
  return {
    art: 'noten',
    stopp: true,
    frage: 'Welche Note hast du zuletzt gehört?',
    tipp: 'Fahr mit dem Finger mit: bei jedem Ton eine Note weiter.',
    bild: notenbild(k, takte, { breite: 290, scale: 1.2 }),
    klang: teil,
    hoerText: 'Noch einmal von vorn',
    ziel: [n],
    moeglich: g.map((_, i) => i).filter((i) => i > 0),
    warum: (paar) => `Es war die ${ORDNUNG[n]} Note, du hast die ${ORDNUNG[paar[1]]} angetippt.`,
    gut: `Es war die ${ORDNUNG[n]} Note.${l ? ` Das Lied heißt ${alsTitel(l)}.` : ''}`,
    nachher: teil.spuren.length ? { ...teil, spuren: teil.spuren.map((s) => ({ ...s, v: 0 })) } : null,
    kennung: JSON.stringify([g, n]),
  };
}

export default {
  id: 'hoch-tief',
  teil: 'A',
  titel: 'Hoch und tief',
  ziel: 'Du siehst an den Noten, ob eine Melodie steigt, fällt oder gleich bleibt, und hörst es auch.',
  stationen: [
    {
      id: 'hoeher-tiefer',
      titel: 'Höher, tiefer oder gleich?',
      was: 'Du hörst zwei Töne und vergleichst sie.',
      wissen: [
        (k) => ({
          text: 'Töne klingen **hoch** oder **tief**. Hör dir beides einmal an.',
          hoeren: [
            { text: 'Ein hoher Ton', klang: tonfolge([midi(STIMMEN[k.stimme].bereich[1])], { dauern: 2 }) },
            { text: 'Ein tiefer Ton', klang: tonfolge([midi(STIMMEN[k.stimme].bereich[0])], { dauern: 2 }) },
          ],
        }),
      ],
      // Zuerst große Abstände, dann kleinere
      neu: (k, um) => zweiToene(k, um.nr < 3 || um.hilfe ? [5, 6, 7] : [2, 3, 4]),
      frei: [
        { id: 'nur-ein-schritt', titel: 'Nur ein Schritt Unterschied', was: 'Die Töne liegen ganz nah beieinander.', neu: (k) => zweiToene(k, [1]) },
        {
          id: 'drei-toene',
          titel: 'Drei Töne',
          was: 'Welcher der drei Töne war der höchste?',
          neu: (k) => {
            const [a, b] = STIMMEN[k.stimme].bereich;
            let g;
            do g = [zufall(a, b), zufall(a, b), zufall(a, b)];
            while (new Set(g).size < 3 || Math.max(...g) - Math.min(...g) > 7 || [...g].sort((x, y) => x - y).some((x, i, l) => i && x - l[i - 1] < 2));
            const hoch = g.indexOf(Math.max(...g));
            const klang = tonfolge(g.map(midi), { dauern: [1.5, 1.5, 2], tempo: 88 });
            return {
              frage: 'Welcher Ton war der höchste?',
              klang,
              optionen: texte(['Der erste', 'Der zweite', 'Der dritte']),
              spalten: 1,
              loesung: ['Der erste', 'Der zweite', 'Der dritte'][hoch],
              warum: `Am höchsten war der ${['erste', 'zweite', 'dritte'][hoch]} Ton.`,
              nachher: klang,
              kennung: g.join(),
            };
          },
        },
      ],
    },
    {
      id: 'schritt-sprung',
      titel: 'Schritt, Sprung oder gleich?',
      was: 'Du siehst zwei Noten und vergleichst sie.',
      wissen: [
        (k) => ({
          text: 'Noten stehen auf **fünf Linien** und in den vier Zwischenräumen dazwischen. Man liest sie von links nach rechts.',
          bild: notenbild(k, [ab(k, [2]).concat(ab(k, [5]), ab(k, [4]), ab(k, [3]))], { breite: 240, scale: 1.4, unter: 'Die erste und die dritte Note stehen auf einer Linie, die anderen in einem Zwischenraum.' }),
        }),
        (k) => {
          const takte = [ab(k, [1, 2, 3, 4, 5, 6, 7])];
          return {
            text: 'Je höher die Note steht, desto **höher** klingt der Ton.',
            bild: notenbild(k, takte, { breite: 250, scale: 1.35 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 100 }) }],
          };
        },
        (k) => {
          const [a, b] = [ab(k, [2, 3]), ab(k, [2, 6])].map((x) => x.map((n) => ({ ...n, d: 2 })));
          a[0].unten = 'Schritt';
          b[0].unten = 'Sprung';
          const takte = [a, b];
          return {
            text: 'Von einer Linie zum nächsten Zwischenraum ist es ein **Schritt**, ebenso umgekehrt. Bleibt dazwischen eine Linie oder ein Zwischenraum frei, ist es ein **Sprung**.',
            bild: notenbild(k, takte, { breite: 260, scale: 1.4 }),
            hoeren: [
              { text: 'Schritt', klang: zeilenKlang([a]) },
              { text: 'Sprung', klang: { ...zeilenKlang([b]), spuren: zeilenKlang(takte).spuren.map((s) => ({ ...s, noten: B.ab(s.noten, 4) })) } },
            ],
          };
        },
      ],
      neu: (k) => schrittOderSprung(k, [0, 8]),
      frei: [
        {
          id: 'hilfslinien',
          titel: 'Mit Hilfslinien',
          was: 'Auch ganz hohe und ganz tiefe Noten.',
          wissen: [
            (k) => ({
              text: 'Reichen die fünf Linien nicht aus, bekommt die Note eigene kurze **Hilfslinien**. Man zählt sie genauso weiter: Linie, Zwischenraum, Linie.',
              bild: notenbild(k, [ab(k, [0, -1, -2, -3]).concat(ab(k, [8, 9, 10, 11]))], { breite: 280, scale: 1.35 }),
            }),
          ],
          neu: (k) => schrittOderSprung(k, waehle([[-5, 0], [8, 13]])),
        },
        {
          id: 'groesster-sprung',
          titel: 'Der größte Sprung',
          was: 'Du suchst den größten Sprung in einer ganzen Zeile.',
          neu: (k) => {
            const u = STIMMEN[k.stimme].unten;
            for (;;) {
              const g = [zufall(1, 7)];
              while (g.length < 8) g.push(g[g.length - 1] + waehle([1, -1, 1, -1, 2, -2, 3, -3, 5, -5, 0]));
              const w = weite(g).map(Math.abs);
              const max = Math.max(...w);
              if (g.some((x) => x < -1 || x > 9) || max < 4 || w.filter((x) => x >= max - 1).length > 1) continue;
              const i = w.indexOf(max) + 1;
              const takte = [g.map((x) => v(u + x))];
              return {
                art: 'noten',
                frage: 'Wo ist der größte Sprung?',
                hinweis: 'Tipp auf die Note nach dem Sprung.',
                bild: notenbild(k, takte, { breite: 290, scale: 1.2 }),
                ziel: [i],
                moeglich: g.map((_, j) => j).filter((j) => j > 0),
                warum: `Der größte Sprung geht von der ${ORDNUNG[i - 1]}n zur ${ORDNUNG[i]}n Note.`,
                nachher: zeilenKlang(takte, { tempo: 100 }),
                kennung: g.join(),
              };
            }
          },
        },
      ],
    },
    {
      id: 'notenbild',
      titel: 'Welches Notenbild passt?',
      was: 'Du hörst drei Töne und wählst das passende Bild.',
      neu: (k) => notenbildWahl(k, 3),
      frei: [
        { id: 'notenbild-lang', titel: 'Vier und fünf Töne', was: 'Längere Tonfolgen, ähnlichere Bilder.', neu: (k, um) => ({ ...notenbildWahl(k, um.nr < 4 ? 4 : 5, { nah: true }), tipp: null }) },
        {
          id: 'nachsummen',
          titel: 'Nachsummen',
          was: 'Du hörst drei Töne und summst sie nach.',
          aufgaben: 4,
          neu: (k) => {
            const g = B.melodie(3, { tief: 0, hoch: 4, ende: [0, 1, 2, 3, 4], spruenge: 0.8 });
            const klang = tonfolge(g.map((x) => midi(B.grundton(k) + x)), { dauern: [1, 1, 2], tempo: 76 });
            return { art: 'singen', frage: 'Summ die drei Töne nach.', klang, nachher: klang, kennung: g.join() };
          },
        },
        {
          id: 'notenbild-rhythmus',
          titel: 'Mit Rhythmus',
          was: 'Die Bilder unterscheiden sich auch in langen und kurzen Noten.',
          ab: 'achtel',
          neu: (k) => {
            const rhythmen = [[1, 1, 0.5, 0.5, 1], [0.5, 0.5, 1, 1, 1], [1, 0.5, 0.5, 1, 1], [1, 0.5, 0.5, 0.5, 0.5, 1], [0.5, 0.5, 0.5, 0.5, 1, 1]];
            const r = waehle(rhythmen);
            const r2 = waehle(rhythmen.filter((x) => x !== r && x.length === r.length));
            const { start, alle } = tonfolgenWahl(k, r.length, { nah: true });
            const baue = (g, d) => [g.map((x, i) => ({ d: d[i], dia: start + x }))];
            const takte = [baue(alle[0], r), baue(alle[0], r2), baue(alle[1], r)];
            return {
              frage: 'Welches Bild hast du gehört?',
              hinweis: 'Achte auf hoch und tief und auf lang und kurz.',
              klang: zeilenKlang(takte[0], { tempo: 80, v: null }),
              optionen: mische(takte.map((t, i) => ({ ...notenbild(k, t), wert: String(i), breite: 200, scale: 1.25 }))),
              spalten: 1,
              loesung: '0',
              warum: 'Hör es dir noch einmal an und lies im richtigen Bild mit.',
              nachher: zeilenKlang(takte[0], { tempo: 80 }),
              kennung: JSON.stringify(takte),
            };
          },
        },
      ],
    },
    {
      id: 'wo-sind-wir',
      titel: 'Wo sind wir?',
      was: 'Du liest eine Melodie mit, bis sie plötzlich anhält.',
      wissen: [
        (k) => {
          const l = lied('D 23', 'freude-schoener', (x) => achtToene(k, x));
          const takte = [achtToene(k, l).map(v)];
          return {
            text: 'Beim Mitlesen gehst du mit den Augen bei jedem Ton eine Note weiter. Hier leuchtet die Note, die gerade klingt.',
            bild: notenbild(k, takte, { breite: 290, scale: 1.2, unter: `Der Anfang von ${alsTitel(l)}` }),
            hoeren: [{ text: 'Anhören und mitlesen', klang: zeilenKlang(takte, { tempo: 92 }) }],
          };
        },
      ],
      neu: (k, um) => {
        const l = liedFuer(um, acht(k));
        if (l) return woSindWir(k, achtToene(k, l), { l });
        const g = B.melodie(8, { tief: 0, hoch: 5, ende: [0, 2, 4], spruenge: 1.2, gleich: 0.15 });
        const t = B.grundton(k, { hoch: 5 });
        return woSindWir(k, g.map((x) => x + t));
      },
      frei: [
        {
          id: 'gleiche-toene',
          titel: 'Viele gleiche Töne',
          was: 'Die Melodie bleibt oft auf derselben Höhe. Da verliert man leicht die Stelle.',
          neu: (k) => {
            const t = B.grundton(k, { hoch: 4 });
            for (;;) {
              const g = B.melodie(10, { tief: 0, hoch: 4, ende: [0, 2, 4], spruenge: 0.6, gleich: 9 });
              const gleich = weite(g).filter((w) => w === 0).length;
              if (gleich >= 4 && gleich <= 6) return woSindWir(k, g.map((x) => x + t), { mind: 4 });
            }
          },
        },
      ],
    },
  ],
};

