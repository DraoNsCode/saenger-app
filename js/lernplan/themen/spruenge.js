// Thema 10: Sprünge. Jeder Sprung hat zwei Namen: den Abstand (Terz) und die Ziffern (1 – 3).
import { STIMMEN, midi, notenname, zufall, waehle, mische, B, notenbild, zeilenKlang, tonfolge, texte, gross } from './gemeinsam.js';
import { ziffer, ziffernwort, halbtoene, geruest } from './ziffern.js';
import { lied, alsTitel, liedKlang } from '../lieder.js';

export const INTERVALL = { 1: 'Sekunde', 2: 'Terz', 3: 'Quarte', 4: 'Quinte', 5: 'Sexte', 6: 'Septime', 7: 'Oktave' };
const ZAHL = { 1: 'zwei', 2: 'drei', 3: 'vier', 4: 'fünf', 5: 'sechs', 6: 'sieben', 7: 'acht' };
const stufe = (dia) => ((dia % 7) + 7) % 7;
const reineWeite = { 1: [1, 2], 2: [3, 4], 3: [5], 4: [7], 5: [8, 9], 6: [10, 11], 7: [12] };

// ---------- Wie groß ist der Sprung? ----------

function zweiNoten(k, weiten) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (;;) {
    const n = waehle(weiten);
    const unten = zufall(a, b - n);
    // f–h klingt anders als jede andere Quarte und bleibt draußen
    if (reineWeite[n].includes(midi(unten + n) - midi(unten))) return { n, unten };
  }
}
function wieGross(k, weiten, optionen, { zugleich = false } = {}) {
  const { n, unten } = zweiNoten(k, weiten);
  const auf = zugleich || Math.random() < 0.6;
  const [von, bis] = auf ? [unten, unten + n] : [unten + n, unten];
  const takte = [zugleich ? [{ d: 4, dia: unten, mit: [unten + n] }] : [{ d: 2, dia: von }, { d: 2, dia: bis }]];
  const namen = Array.from({ length: n + 1 }, (_, i) => notenname(von + (auf ? i : -i)));
  return {
    frage: 'Wie groß ist der Abstand?',
    hinweis: zugleich ? 'Die zwei Noten stehen übereinander und erklingen zugleich.' : null,
    tipp: 'Zähl jede Linie und jeden Zwischenraum, beide Noten zählen mit: zwei = Sekunde, drei = Terz, vier = Quarte, fünf = Quinte.',
    bild: notenbild(k, takte, { breite: zugleich ? 130 : 170, scale: 1.7 }),
    optionen: texte(optionen(n).map((x) => INTERVALL[x])),
    spalten: 2,
    loesung: INTERVALL[n],
    naheliegend: [n - 1, n + 1].map((x) => INTERVALL[x]).filter(Boolean),
    warum: `Zähl beide mit: ${namen.join(', ')}. Das sind ${ZAHL[n]} Töne, also eine ${INTERVALL[n]}.`,
    nachher: zugleich ? { folge: [{ klang: zeilenKlang(takte), pause: 0.2 }, { klang: tonfolge([midi(unten), midi(unten + n)], { dauern: [1, 2] }), ohneBild: true }] } : zeilenKlang(takte),
    antwort: String(n),
    kennung: `${von}:${bis}:${zugleich}`,
  };
}
// Vier Namen nebeneinander, der richtige ist dabei
const fenster = (n) => {
  const ab = zufall(Math.max(2, n - 3), Math.min(4, n));
  return [0, 1, 2, 3].map((x) => ab + x);
};

// Zwei Terzen vom selben Ton aus
function zweiTerzen(k) {
  const start = B.grundMidi(k, 5);
  const klang = (n) => tonfolge([start, start + n], { dauern: [1, 2], tempo: 76 });
  const frageGross = Math.random() < 0.6;
  const optionen = mische([{ wert: 'gross', klang: klang(4) }, { wert: 'klein', klang: klang(3) }]);
  const loesung = frageGross ? 'gross' : 'klein';
  const wo = optionen[0].wert === loesung ? 'Die erste' : 'Die zweite';
  optionen.forEach((o, i) => (o.text = ['Erste', 'Zweite'][i]));
  const ziel = start + (frageGross ? 4 : 3);
  let von = start;
  let bis = ziel;
  const weiss = (m) => [0, 2, 4, 5, 7, 9, 11].includes(((m % 12) + 12) % 12);
  do von--; while (!weiss(von));
  do bis++; while (!weiss(bis) || bis - von < 8);
  return {
    frage: frageGross ? 'Welche Terz ist größer?' : 'Welche Terz ist kleiner?',
    hinweis: 'Beide beginnen mit demselben Ton.',
    optionen,
    loesung,
    warum: `${wo} ist die ${frageGross ? 'große Terz: vier' : 'kleine Terz: drei'} Halbtöne.`,
    gut: `Die ${frageGross ? 'große Terz hat vier' : 'kleine Terz hat drei'} Halbtöne.`,
    nachher: klang(frageGross ? 4 : 3),
    nachherKlavier: { namen: true, von, bis, an: [start, ziel] },
    kennung: `${start}:${loesung}:${optionen[0].wert}`,
    antwort: loesung + optionen.findIndex((o) => o.wert === loesung),
  };
}

// ---------- Von welcher Ziffer zu welcher? ----------

const AUF = [[0, 2], [0, 3], [0, 4], [2, 4], [-3, 0]];
const AB = [[4, 2], [2, 0], [4, 0], [3, 0], [0, -3]];
const paarText = ([x, y]) => `${ziffernwort(x)} – ${ziffernwort(y)}`;
// „von der tiefen 5“, „zur oberen 1“
const gebeugt = (x) => ziffernwort(x).replace(/^(tiefe|obere) /, '$1n ');
const inWorten = ([x, y]) => `Von der ${gebeugt(x)} ${y > x ? 'hinauf' : 'hinunter'} zur ${gebeugt(y)} ist es eine **${INTERVALL[Math.abs(y - x)]}**.`;

// Eine Zeile, die mit der 1 beginnt und den gewünschten Sprung genau einmal enthält
function zeileMitSprung(k, paare, { n = 7 } = {}) {
  for (let versuch = 0; versuch < 20000; versuch++) {
    const vz = waehle([0, 0, 1, -1, 2, -2]);
    const grund = B.grundton(k, { vz, tief: -3, hoch: 4 });
    const [a, b] = STIMMEN[k.stimme].bereich;
    const g = B.melodie(n, { tief: -3, hoch: 4, start: [0], ende: [0, 2], spruenge: 1.6, weit: 5, mit: paare.length === 1 ? paare[0] : null });
    if (g.some((x) => grund + x < a || grund + x > b)) continue;
    const spruenge = g.map((x, i) => [x, g[i + 1], i]).slice(0, -1).filter(([x, y]) => Math.abs(y - x) >= 2);
    const passend = spruenge.filter(([x, y]) => paare.some(([p, q]) => p === x && q === y));
    if (passend.length !== 1) continue;
    const [x, y, i] = passend[0];
    const rhythmus = [B.r(1, 1, 1, 1), n === 7 ? B.r(1, 1, 2) : B.r(1, 1, 1, 1)];
    const takte = B.singe(rhythmus, g.map((z) => z + grund));
    takte[0][0].oben = '1';
    return { vz, g, takte, paar: [x, y], i };
  }
  throw new Error(`Keine Zeile mit dem Sprung ${paare.map(paarText).join(', ')} gefunden`);
}
function ziffernSprung(k, paare) {
  const ziel = waehle(paare);
  const { vz, takte, paar, i, g } = zeileMitSprung(k, [ziel]);
  const andere = mische(paare.filter((p) => p !== ziel)).slice(0, 3);
  const klang = zeilenKlang(takte, { vz });
  const zwei = klang.spuren[0].noten.filter((x) => x.i === i || x.i === i + 1);
  return {
    frage: 'Welche zwei Ziffern verbindet der farbige Sprung?',
    tipp: 'Zähl von der eingezeichneten 1 bis zur ersten farbigen Note, dann bis zur zweiten.',
    bild: notenbild(k, takte, { vz, takt: '4/4', breite: 310, scale: 1.35, marke: [i, i + 1] }),
    optionen: mische([ziel, ...andere]).map((p) => ({ text: paarText(p), wert: paarText(p) })),
    loesung: paarText(paar),
    warum: inWorten(paar),
    gut: inWorten(paar),
    nachher: { tempo: 72, spuren: [{ ...klang.spuren[0], noten: zwei.map((x, j) => ({ ...x, t: j * 1.2, d: j ? 2 : 1.15 })) }] },
    antwort: paarText(paar),
    kennung: `${g.join()}:${vz}`,
  };
}
function findeSprung(k) {
  const ziel = waehle([...AUF, ...AB]);
  const { vz, takte, i, g } = zeileMitSprung(k, [ziel], { n: 8 });
  const mitName = Math.random() < 0.4;
  return {
    art: 'noten',
    frage: `Wo ist der Sprung von der ${gebeugt(ziel[0])} zur ${gebeugt(ziel[1])}?`,
    hinweis: `Tipp auf die Note nach dem Sprung.${mitName ? ` Es ist eine ${INTERVALL[Math.abs(ziel[1] - ziel[0])]}.` : ''}`,
    bild: notenbild(k, takte, { vz, takt: '4/4', breite: 320, scale: 1.3 }),
    ziel: [i + 1],
    moeglich: g.map((_, j) => j).slice(1),
    warum: `${inWorten(ziel)} Hier sind es die ${i + 1}. und die ${i + 2}. Note.`,
    nachher: zeilenKlang(takte, { vz }),
    antwort: paarText(ziel),
    kennung: `${g.join()}:${vz}`,
  };
}

// ---------- Welcher Sprung war das? ----------

const sprungText = ([x, y], name = true) => `${name ? `${INTERVALL[Math.abs(y - x)]}, ` : ''}${ziffernwort(x)} – ${ziffernwort(y)}`;
function sprungHoeren(k, paare, { tipp = null, spalten = 1, anzahl = paare.length } = {}) {
  const ziel = waehle(paare);
  const [x, y] = ziel;
  const hoch = Math.max(4, ...paare.flat());
  const tief = Math.min(0, ...paare.flat());
  const grund = B.grundMidi(k, halbtoene(hoch) - halbtoene(tief)) - halbtoene(tief);
  const m = (z) => grund + halbtoene(z);
  const gehoert = tonfolge([m(x), m(y)], { dauern: [1.5, 2.5], tempo: 80 });
  const weg = Array.from({ length: Math.abs(y - x) + 1 }, (_, i) => x + i * Math.sign(y - x));
  const andere = mische(paare.filter((p) => p !== ziel)).slice(0, anzahl - 1);
  const sortiert = [ziel, ...andere].sort((p, q) => paare.indexOf(p) - paare.indexOf(q));
  return {
    frage: 'Welcher Sprung kam am Ende?',
    hinweis: 'Zuerst hörst du 1 3 5 3 1, dann den Sprung.',
    tipp,
    klang: { folge: [{ klang: geruest(grund), pause: 0.8 }, { klang: gehoert }] },
    optionen: sortiert.map((p) => ({ text: sprungText(p), wert: paarText(p), hoeren: tonfolge(p.map(m), { dauern: [1.5, 2.5], tempo: 80 }) })),
    spalten,
    loesung: paarText(ziel),
    warum: `${inWorten(ziel)} Du hörst jetzt alle Töne dazwischen und dann noch einmal den Sprung.`,
    nachher: { folge: [{ klang: tonfolge(weg.map(m), { dauern: weg.map((_, i) => (i === weg.length - 1 ? 1.6 : 0.8)), tempo: 100 }), pause: 0.4 }, { klang: gehoert }] },
    kennung: `${paarText(ziel)}:${grund}`,
    antwort: paarText(ziel),
  };
}
function sprungSingen(k) {
  const ziel = waehle([[0, 2], [0, 3], [0, 4], [-3, 0], [0, 5]]);
  const [x, y] = ziel;
  const grund = { S: 65, A: 60, T: 53, B: 48 }[k.stimme] + zufall(0, 2) - (y > 4 ? 2 : 0) + (x < 0 ? 3 : 0);
  const m = (z) => grund + halbtoene(z);
  const weg = Array.from({ length: y - x + 1 }, (_, i) => x + i);
  return {
    art: 'singen',
    frage: `Sing von der ${gebeugt(x)} zur ${gebeugt(y)}.`,
    hinweis: `Zuerst alle Töne: **${weg.map(ziffer).join(' ')}**. Dann nur noch den Sprung: **${ziffer(x)} ${ziffer(y)}**. Du hörst den ersten Ton.`,
    klang: tonfolge([m(x)], { dauern: 3, tempo: 80 }),
    hoerText: 'Ersten Ton hören',
    nachher: { folge: [{ klang: tonfolge(weg.map(m), { dauern: weg.map((_, i) => (i === weg.length - 1 ? 2 : 1)), tempo: 84 }), pause: 0.6 }, { klang: tonfolge([m(x), m(y)], { dauern: [1, 2], tempo: 72 }) }] },
    kennung: paarText(ziel) + grund,
    antwort: paarText(ziel),
  };
}

export default {
  id: 'spruenge',
  teil: 'B',
  titel: 'Sprünge',
  ziel: 'Du erkennst und triffst die Sprünge, die im Chor am häufigsten vorkommen.',
  stationen: [
    {
      id: 'wie-gross',
      titel: 'Wie groß ist der Sprung?',
      was: 'Du siehst zwei Noten und zählst den Abstand ab.',
      wissen: [
        (k) => {
          const c = B.grundton(k, { hoch: 2 });
          const takte = [[{ d: 2, dia: c, unten: 'c' }, { d: 2, dia: c + 2, unten: 'e' }]];
          return {
            text: 'Der Abstand zwischen zwei Tönen heißt **Intervall**. Man zählt beide Töne mit: Von c bis e sind es drei (c, d, e), also eine **Terz**.',
            bild: notenbild(k, takte, { breite: 180, scale: 1.7 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte) }],
          };
        },
        { text: ['Die Namen: **Sekunde** 2, **Terz** 3, **Quarte** 4, **Quinte** 5. Die Sekunde ist ein Schritt, ab der Terz ist es ein Sprung.', 'Größer wird es seltener: **Sexte** 6, **Septime** 7, **Oktave** 8.'] },
        { text: 'In euren Liedern bleibt eine Stimme meist auf demselben Ton oder geht einen Schritt weiter. Nur etwa jedes vierte Mal springt sie.' },
      ],
      neu: (k) => wieGross(k, [1, 2, 2, 3, 3, 4, 4], () => [1, 2, 3, 4]),
      frei: [
        {
          id: 'bis-oktave',
          titel: 'Bis zur Oktave',
          was: 'Auch Sexte, Septime und Oktave, auch zwei Noten übereinander.',
          neu: (k) => ({ ...wieGross(k, [2, 3, 4, 5, 5, 6, 7, 7], fenster, { zugleich: Math.random() < 0.4 }), tipp: null }),
        },
        {
          id: 'grosse-kleine-terz',
          titel: 'Große und kleine Terz',
          was: 'Zwei Terzen im Vergleich: Eine ist einen Halbton größer.',
          wissen: [
            { text: 'Nicht alle Terzen sind gleich groß. Die **große Terz** hat vier Halbtöne, zum Beispiel c – e.', klavier: { von: 60, bis: 71, an: [60, 64] }, hoeren: [{ text: 'Große Terz', klang: tonfolge([60, 64], { dauern: [1, 2], tempo: 76 }) }] },
            { text: 'Die **kleine Terz** hat nur drei, zum Beispiel c – es. Am Namen Terz ändert das nichts: Auch c, d, es sind drei Töne.', klavier: { von: 60, bis: 71, an: [60, 63] }, hoeren: [{ text: 'Kleine Terz', klang: tonfolge([60, 63], { dauern: [1, 2], tempo: 76 }) }] },
          ],
          neu: zweiTerzen,
        },
      ],
    },
    {
      id: 'ziffer-zu-ziffer',
      titel: 'Von welcher Ziffer zu welcher?',
      was: 'In einer Zeile ist ein Sprung farbig. Welche zwei Ziffern verbindet er?',
      wissen: [
        (k) => {
          const c = B.grundton(k, { hoch: 4 });
          const takte = [2, 3, 4].map((n) => [{ d: 1, dia: c, unten: '1' }, { d: 1, dia: c + n, unten: String(n + 1) }]);
          const l = lied('D 52', 'lobe-den-herren');
          return {
            text: `Jeder Sprung hat zwei Namen: den Abstand und die **Ziffern**. Von der 1 zur 3 ist es eine Terz, von der 1 zur 4 eine Quarte, von der 1 zur 5 eine Quinte. Die Quinte hörst du gleich am Anfang von ${alsTitel(l)}: ${l.repertoire ? '1 5' : '1 1 5'}.`,
            bild: notenbild(k, takte, { breite: 280, scale: 1.4 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 80 }) }, { text: 'Das Lied dazu', klang: liedKlang(k, l, { ohneBass: true }) }],
          };
        },
        (k) => {
          const c = B.grundton(k, { tief: -3, hoch: 3 });
          const takte = [[{ d: 2, dia: c, unten: '1' }, { d: 2, dia: c + 3, unten: '4' }], [{ d: 2, dia: c - 3, unten: 'tiefe 5' }, { d: 2, dia: c, unten: '1' }]];
          const l = lied('D 33', 'amazing-grace');
          return {
            text: `Derselbe Abstand kommt an verschiedenen Stellen vor: Auch von der **tiefen 5 hinauf zur 1** ist es eine Quarte. Viele eurer Lieder fangen so an, auch ${alsTitel(l)}.`,
            bild: notenbild(k, takte, { breite: 270, scale: 1.4 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 112 }) }, { text: alsTitel(l), klang: liedKlang(k, l, { ohneBass: true }) }],
          };
        },
      ],
      neu: (k) => ziffernSprung(k, AUF),
      frei: [
        { id: 'abwaerts', titel: 'Abwärts', was: 'Der Sprung geht nach unten, zum Beispiel von der 5 zur 3.', neu: (k) => ({ ...ziffernSprung(k, AB), tipp: null }) },
        { id: 'finde-sprung', titel: 'Finde den Sprung', was: 'Gefragt ist zum Beispiel 1 – 5. Du suchst die Stelle in einer ganzen Zeile.', neu: findeSprung },
      ],
    },
    {
      id: 'sprung-hoeren',
      titel: 'Welcher Sprung war das?',
      was: 'Du hörst 1 3 5 3 1, dann einen Sprung von der 1 aus.',
      wissen: [
        (k) => {
          const grund = B.grundMidi(k, 7);
          const m = (z) => grund + halbtoene(z);
          const beispiel = (n) => ({
            text: `${INTERVALL[n]}, 1 – ${n + 1}`,
            klang: { folge: [{ klang: tonfolge(Array.from({ length: n + 1 }, (_, i) => m(i)), { dauern: 0.8, tempo: 100 }), pause: 0.4 }, { klang: tonfolge([m(0), m(n)], { dauern: [1, 2], tempo: 80 }) }] },
          });
          return { text: 'Einen Sprung stellt man sich vor, bevor man ihn singt. Die Ziffern helfen dabei: Sing im Kopf alle Töne dazwischen, dann nur noch den ersten und den letzten.', hoeren: [beispiel(2), beispiel(3), beispiel(4)] };
        },
      ],
      neu: (k) => sprungHoeren(k, [[0, 2], [0, 3], [0, 4]], { tipp: 'Sing im Kopf von der 1 in Schritten hinauf: 1, 2, 3 … Bei welcher Ziffer triffst du den zweiten Ton?' }),
      frei: [
        { id: 'nicht-von-1', titel: 'Nicht nur von der 1', was: 'Auch von der tiefen 5 zur 1 und abwärts, zum Beispiel von der 5 zur 3.', neu: (k) => sprungHoeren(k, [[-3, 0], [0, 4], [2, 4], [4, 2], [4, 0], [2, 0]], { anzahl: 4 }) },
        { id: 'sprung-oktave', titel: 'Bis zur Oktave', was: 'Auch die großen Sprünge.', neu: (k) => sprungHoeren(k, [[0, 2], [0, 3], [0, 4], [0, 5], [0, 7]]) },
        { id: 'spruenge-singen', titel: 'Sprünge singen', was: 'Du singst erst alle Töne dazwischen, dann nur noch den ersten und den letzten.', aufgaben: 4, neu: sprungSingen },
      ],
    },
  ],
};
