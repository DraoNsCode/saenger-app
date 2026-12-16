// Thema 12: Dreiklang, Dur und Moll
import { STIMMEN, midi, zufall, waehle, mische, B, notenbild, satzbild, tonfolge } from './gemeinsam.js';
import { toene } from '../zeile.js';
import { ziffernHoeren, ziffer, halbtoene } from './ziffern.js';
import { ROLLEN } from './chorblatt.js';

// ---------- Dur oder Moll? ----------

const dreiklang = (grund, moll) => [grund, grund + (moll ? 3 : 4), grund + 7];
// Erst nacheinander, dann zusammen
function gebrochen(grund, moll, { nur = false, tempo = 88 } = {}) {
  const t = dreiklang(grund, moll);
  return nur ? tonfolge([t], { dauern: 3, tempo, staerke: 0.5 }) : tonfolge([...t, t], { dauern: [1, 1, 1, 3], tempo, staerke: 0.55 });
}
const DURMOLL = [{ text: 'Dur', wert: 'dur' }, { text: 'Moll', wert: 'moll' }];
// Der Vergleich klingt immer auf demselben Ton, die Aufgabe auf einem anderen
const vergleich = (k, mehr) => {
  const c = { S: 60, A: 60, T: 48, B: 48 }[k.stimme];
  return [{ text: 'So klingt Dur', klang: gebrochen(c, false, mehr) }, { text: 'So klingt Moll', klang: gebrochen(c, true, mehr) }];
};
function durMoll(k, { nur = false } = {}) {
  const moll = Math.random() < 0.5;
  const grund = { S: 60, A: 60, T: 48, B: 48 }[k.stimme] + waehle([-5, -3, -2, 2, 3, 5, 7]);
  const name = moll ? 'Moll' : 'Dur';
  const anders = moll ? 'Dur' : 'Moll';
  const mitte = moll ? 'In Moll liegt der mittlere Ton einen Halbton tiefer.' : 'In Dur liegt der mittlere Ton einen Halbton höher.';
  return {
    frage: 'Dur oder Moll?',
    tipp: 'Hör dir zuerst beide Vergleiche an. Moll klingt dunkler. Welchem ist der Klang ähnlicher?',
    klang: gebrochen(grund, moll, { nur }),
    vergleich: vergleich(k, { nur }),
    optionen: DURMOLL,
    loesung: moll ? 'moll' : 'dur',
    warum: `Es war ${name}. ${mitte} Du hörst noch einmal ${name}, dann zum Vergleich ${anders}.`,
    gut: `Du hörst noch einmal ${name}, dann zum Vergleich ${anders}.`,
    nachher: { folge: [{ klang: gebrochen(grund, moll, { nur }), pause: 0.5 }, { klang: gebrochen(grund, !moll, { nur }) }] },
    kennung: `${grund}:${moll}`,
    antwort: moll ? 'moll' : 'dur',
  };
}

// Vier Takte mit Begleitung. In Moll ist die 7 im Akkord auf der 5 erhöht, wie in den meisten Liedern.
const FOLGEN = [[0, 3, 4, 0], [0, 4, 4, 0], [0, 0, 4, 0]];
function zeileDurMoll(k) {
  const moll = Math.random() < 0.5;
  const n = waehle([3, 4]);
  const folge = waehle(FOLGEN);
  const RH = { 3: [[2, 1], [1, 1, 1], [2, 1]], 4: [[2, 1, 1], [1, 1, 2], [1, 1, 1, 1], [2, 2]] };
  const rhythmus = [0, 1, 2].map(() => B.r(...waehle(RH[n]))).concat([B.r(n)]);
  const grund = { S: 60, A: 60, T: 48, B: 48 }[k.stimme] + waehle([0, 2, 4, 5]) - (k.stimme === 'B' ? 5 : 0);
  const leiter = moll ? B.MOLL : B.DUR;
  const ton = (x, akkord) => {
    const s = ((x % 7) + 7) % 7;
    const hoeher = moll && akkord === 4 && (s === 6 || s === 5) ? 1 : 0;
    return grund + leiter[s] + 12 * Math.floor(x / 7) + hoeher;
  };
  let g;
  // Die 3 muss vorkommen, sonst hört man den Unterschied nicht, und am Schluss steht die 1 oder die 3
  do {
    g = B.melodieZu(folge, rhythmus);
    g[g.length - 1] = waehle([0, 2]);
  } while (g[0] % 7 !== 2 && !g.slice(0, rhythmus[0].length).some((x) => x % 7 === 2));
  let t = 0;
  let i = 0;
  const melodie = rhythmus.flatMap((takt, ti) =>
    takt.map((x) => {
      const note = { t, d: x.d, m: ton(g[i++], folge[ti]) };
      t += x.d;
      return note;
    })
  );
  const bass = folge.map((s, ti) => ({ t: ti * n, d: n * 0.95, m: B.hoerbar(ton(s >= 4 ? s - 7 : s, s) - 12) }));
  const akkorde = folge.flatMap((s, ti) => (ti === 3 ? [0] : Array.from({ length: n - 1 }, (_, j) => j + 1)).flatMap((j) => [0, 2, 4].map((x) => ({ t: ti * n + j, d: ti === 3 ? n * 0.9 : 0.5, m: B.hoerbar(ton((s >= 4 ? s - 7 : s) + x, s)) }))));
  const klang = { tempo: waehle([96, 104]), spuren: [{ noten: melodie, staerke: 0.75 }, { noten: bass, staerke: 0.6 }, { noten: akkorde, staerke: 0.22 }] };
  return {
    frage: 'Klingt die Zeile nach Dur oder Moll?',
    klang,
    optionen: DURMOLL,
    loesung: moll ? 'moll' : 'dur',
    warum: moll ? 'Moll. Die 3 liegt einen Halbton tiefer als in Dur, deshalb klingt es dunkler. Du hörst noch einmal den Schluss-Dreiklang.' : 'Dur. Die 3 liegt einen Halbton höher als in Moll, deshalb klingt es heller. Du hörst noch einmal den Schluss-Dreiklang.',
    gut: 'Du hörst noch einmal den Schluss-Dreiklang.',
    nachher: gebrochen(grund, moll),
    kennung: JSON.stringify(melodie),
    antwort: moll ? 'moll' : 'dur',
  };
}

// ---------- In Moll singen ----------

function mollSingen(k) {
  const grund = { S: 64, A: 59, T: 52, B: 47 }[k.stimme] + zufall(0, 4);
  const m = [0, 1, 2, 1, 0].map((x) => grund + halbtoene(x, B.MOLL));
  return {
    art: 'singen',
    frage: 'Sing 1 2 3 2 1 in Moll.',
    hinweis: 'Du hörst die 1. Die 3 liegt tiefer als in Dur.',
    klang: tonfolge([grund], { dauern: 3 }),
    hoerText: 'Die 1 hören',
    nachher: tonfolge(m, { dauern: [1, 1, 1, 1, 2], tempo: 76 }),
    kennung: String(grund),
  };
}

// ---------- Einsatzton ----------

// Anfangsakkorde aus eigenen Sätzen: alle Stimmen auf der 1, 3 oder 5. Für den Bass auch einmal die 3 oder 5 unten.
const AKKORDE = [
  { S: 35, A: 30, T: 25, B: 21 }, // c' e g c, weite Lagen folgen darunter (diatonisch gezählt)
  { S: 37, A: 32, T: 28, B: 21 },
  { S: 32, A: 30, T: 28, B: 21 },
  { S: 35, A: 32, T: 30, B: 21 },
  { S: 39, A: 32, T: 30, B: 21 },
  { S: 37, A: 32, T: 28, B: 25 },
  { S: 35, A: 30, T: 28, B: 25 },
  { S: 35, A: 32, T: 28, B: 23 },
  { S: 39, A: 35, T: 28, B: 23 },
];
const VERSCHOBEN = [[0, 0], [1, 2], [-1, -2], [-2, 3], [3, -1], [-3, 1]]; // Schritte und passende Vorzeichen
const stufe = (x) => ((x % 7) + 7) % 7;

function anfangsAkkord(k) {
  for (;;) {
    const a = waehle(AKKORDE);
    const [s, vz] = waehle(VERSCHOBEN);
    const dia = Object.fromEntries(ROLLEN.map((x) => [x, a[x] + s]));
    if (!ROLLEN.every((x) => dia[x] >= STIMMEN[x].bereich[0] - 1 && dia[x] <= STIMMEN[x].bereich[1] + 1)) continue;
    if (dia[k.stimme] < STIMMEN[k.stimme].bereich[0] || dia[k.stimme] > STIMMEN[k.stimme].bereich[1]) continue;
    const eigene = stufe(dia[k.stimme] - s); // 0, 2 oder 4
    return { dia, s, vz, eigene };
  }
}
function einsatzton(k, { klang: art = 'beides', singen = false } = {}) {
  const { dia, s, vz, eigene } = anfangsAkkord(k);
  const satz = { takt: null, vz };
  ROLLEN.forEach((x) => (satz[x] = [[{ d: 4, dia: dia[x] }]]));
  // Die 1 steht bei einer Stimme, die sie singt, am liebsten im Bass, sonst bei einer anderen. Nie nur am eigenen Ton.
  const mitEins = ['B', 'T', 'A', 'S'].filter((x) => stufe(dia[x] - s) === 0);
  const wer = mitEins.find((x) => x !== k.stimme) || mitEins[0];
  satz[wer][0][0][wer === 'S' || wer === 'T' ? 'oben' : 'unten'] = '1';
  const m = Object.fromEntries(ROLLEN.map((x) => [x, toene(satz[x], vz)[0].m]));
  const ton = m[k.stimme];
  // 1 3 5 in der Lage der eigenen Stimme, so dass der eigene Ton dabei ist
  const eins = ton - halbtoene(eigene);
  const drei = [0, 2, 4].map((x) => eins + halbtoene(x));
  const akkord = tonfolge([ROLLEN.map((x) => m[x])], { dauern: 3, tempo: 76, staerke: 0.42 });
  const einzeln = tonfolge(drei, { dauern: [1, 1, 2], tempo: 88 });
  const vorher = { beides: { folge: [{ klang: akkord, pause: 0.5 }, { klang: einzeln }] }, akkord, eins: tonfolge([eins], { dauern: 2.5, tempo: 76 }) }[art];
  const v = ROLLEN.indexOf(k.stimme);
  const bild = satzbild(satz, { breite: 170, scale: 1.3, marke: [[v, 0]] });
  const wort = `Dein Ton ist die ${ziffer(eigene)}`;
  const gemeinsam = { bild, kennung: `${JSON.stringify(dia)}:${vz}`, antwort: String(eigene) };
  if (singen)
    return {
      ...gemeinsam,
      art: 'singen',
      frage: 'Summ deinen Einsatzton.',
      hinweis: `Du hörst den ersten Akkord. Deine Note ist farbig, die 1 ist eingezeichnet.`,
      klang: akkord,
      hoerText: 'Akkord noch einmal',
      nachher: { spuren: [{ noten: [{ t: 0, d: 3, m: ton, i: 0 }], v, staerke: 0.8 }], tempo: 76 },
    };
  const optionen = mische([0, 2, 4].map((x, i) => ({ wert: String(x), klang: tonfolge([drei[i]], { dauern: 1.6, tempo: 76 }) })));
  return {
    ...gemeinsam,
    frage: 'Welcher Ton ist dein Einsatzton?',
    hinweis: { beides: 'Du hörst den ersten Akkord, dann 1 3 5, dann die Töne zur Auswahl.', akkord: 'Du hörst den ersten Akkord, dann die Töne zur Auswahl.', eins: 'Du hörst die 1, dann die Töne zur Auswahl.' }[art],
    tipp: `${wort}, also der ${['erste', '', 'zweite', '', 'dritte'][eigene]} Ton von 1 3 5.`,
    klang: vorher,
    hoerText: 'Alles noch einmal',
    optionen,
    loesung: String(eigene),
    warum: `${wort}. Du hörst jetzt den Akkord und dann deinen Ton.`,
    gut: `${wort}.`,
    nachher: { folge: [{ klang: akkord, pause: 0.3 }, { klang: { spuren: [{ noten: [{ t: 0, d: 3, m: ton, i: 0 }], v, staerke: 0.8 }], tempo: 76 } }] },
  };
}

export default {
  id: 'dreiklang',
  teil: 'C',
  titel: 'Dreiklang, Dur und Moll',
  ziel: 'Du hörst, ob es nach Dur oder Moll klingt, und findest deinen ersten Ton im Akkord.',
  stationen: [
    {
      id: 'dur-moll',
      titel: 'Dur oder Moll?',
      was: 'Ein Dreiklang erklingt, erst nacheinander, dann zusammen. Dur oder Moll?',
      wissen: [
        (k) => {
          const g = B.grundton(k, { hoch: 4 });
          const takte = [[{ d: 1, dia: g, unten: '1' }, { d: 1, dia: g + 2, unten: '3' }, { d: 1, dia: g + 4, unten: '5' }], [{ d: 4, dia: g, mit: [g + 2, g + 4] }]];
          return {
            text: 'Mehrere Töne zugleich heißen **Akkord**. Die Töne 1, 3 und 5 zusammen heißen **Dreiklang**. Singen vier Stimmen einen Dreiklang, kommt ein Ton doppelt vor.',
            bild: notenbild(k, takte, { breite: 240, scale: 1.5 }),
            hoeren: [{ text: 'Anhören', klang: gebrochen(midi(g), false) }],
          };
        },
        (k) => ({
          text: 'Ein Dreiklang klingt nach **Dur** oder nach **Moll**. Der Unterschied ist nur ein Halbton: In Moll liegt der mittlere Ton tiefer. Viele empfinden Dur als heller, Moll als dunkler.',
          hoeren: vergleich(k),
        }),
        { text: 'Etwa vier von zehn eurer Lieder stehen in Moll, bei den russischen sind es etwa zwei von drei.' },
      ],
      neu: (k) => durMoll(k),
      frei: [
        { id: 'nur-klang', titel: 'Nur der Klang', was: 'Alle drei Töne erklingen gleich zusammen.', neu: (k) => ({ ...durMoll(k, { nur: true }), tipp: null }) },
        { id: 'zeile-dur-moll', titel: 'Klingt die Zeile nach Dur oder Moll?', was: 'Eine kurze Zeile erklingt. Dur oder Moll?', neu: zeileDurMoll },
      ],
    },
    {
      id: 'ziffern-moll',
      titel: 'Ziffern in Moll',
      was: 'Wie „Ziffern hören“, aber in Moll: erst 1 3 5 3 1, dann ein Ton.',
      wissen: [
        (k) => {
          const g = { S: 62, A: 59, T: 50, B: 47 }[k.stimme];
          const folge = (l) => tonfolge([0, 2, 4, 2, 0].map((x) => g + halbtoene(x, l)), { dauern: [1, 1, 1, 1, 2], tempo: 100 });
          return {
            text: 'Auch in Moll ist der Grundton die **1**. Die **3** liegt einen Halbton tiefer als in Dur.',
            hoeren: [{ text: '1 3 5 3 1 in Moll', klang: folge(B.MOLL) }, { text: '1 3 5 3 1 in Dur', klang: folge(B.DUR) }],
          };
        },
      ],
      neu: (k) => ziffernHoeren(k, [0, 2, 4], { leiter: B.MOLL, tipp: 'Summ den letzten Ton und geh dann im Kopf in Schritten hinunter, bis du auf der 1 ankommst.' }),
      frei: [
        { id: 'ziffern-moll-5', titel: 'Von 1 bis 5 in Moll', was: 'Jetzt können es auch die 2 und die 4 sein.', neu: (k) => ziffernHoeren(k, [0, 1, 2, 3, 4], { leiter: B.MOLL }) },
        { id: 'moll-singen', titel: 'In Moll singen', was: 'Du hörst den Grundton und singst von dort 1 2 3 2 1 in Moll.', aufgaben: 4, neu: mollSingen },
      ],
    },
    {
      id: 'einsatzton',
      titel: 'Finde deinen Einsatzton',
      was: 'Der erste Akkord erklingt. Welcher Ton ist deiner?',
      wissen: [
        (k) => {
          const satz = { takt: null, vz: 0, S: [[{ d: 4, dia: 35 }]], A: [[{ d: 4, dia: 32 }]], T: [[{ d: 4, dia: 30 }]], B: [[{ d: 4, dia: 21, unten: '1' }]] };
          return {
            text: 'Der erste Akkord eines Lieds steht meist auf der 1. Dein erster Ton ist deshalb fast immer die **1**, die **3** oder die **5**, in euren Liedern bei mehr als neun von zehn.',
            bild: satzbild(satz, { breite: 170, scale: 1.45, marke: [[ROLLEN.indexOf(k.stimme), 0]], unter: `Die 1 ist das c. Farbig: dein Ton, die ${{ S: '1', A: '5', T: '3', B: '1' }[k.stimme]}.` }),
            hoeren: [{ text: 'Akkord anhören', klang: tonfolge([ROLLEN.map((x) => midi(satz[x][0][0].dia))], { dauern: 3, tempo: 76, staerke: 0.42 }) }],
          };
        },
        { text: ['So findest du ihn: Zähl im Notenblatt ab, ob dein Ton die 1, die 3 oder die 5 ist. Dann sing im Kopf vom Grundton aus **1 3 5** und halte bei deiner Ziffer an.', 'Steht die 1 eine Oktave höher oder tiefer, ist es trotzdem die 1. Auch die 3 und die 5 bleiben gleich.'] },
      ],
      neu: (k) => einsatzton(k),
      frei: [
        { id: 'nur-akkord', titel: 'Nur der Akkord', was: 'Ohne 1 3 5 danach. Du hörst deinen Ton gleich aus dem Akkord heraus.', neu: (k) => ({ ...einsatzton(k, { klang: 'akkord' }), tipp: null }) },
        { id: 'nur-die-1', titel: 'Nur die 1', was: 'Statt des ganzen Akkords hörst du nur die 1 und suchst deinen Ton von dort aus.', neu: (k) => ({ ...einsatzton(k, { klang: 'eins' }), tipp: null }) },
        { id: 'einsatzton-summen', titel: 'Den Einsatzton summen', was: 'Erst summen, dann vergleichen.', aufgaben: 4, neu: (k) => einsatzton(k, { singen: true }) },
      ],
    },
  ],
};
