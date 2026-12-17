// Zu Thema 4: gängige italienische Wörter für Tempo und Charakter (Daniel, 17.12.2026, ENTSCHEIDUNGEN.md).
// Welche Wörter, wie schnell sie hier klingen und dass das Tempo Pflicht und der Charakter freiwillig ist: Claudes Wahl.
import { midi, waehle, mische, B, notenbild } from './gemeinsam.js';

const { r } = B;

// Von langsam nach schnell. tempo: so klingt es hier. Zwei Wörter weiter ist es immer mehr als anderthalbmal so schnell
export const TEMPO = [
  { wort: 'Largo', heisst: 'sehr langsam', tempo: 44 },
  { wort: 'Adagio', heisst: 'langsam', tempo: 60 },
  { wort: 'Andante', heisst: 'gemächlich, wie beim Gehen', tempo: 80 },
  { wort: 'Moderato', heisst: 'mittelschnell', tempo: 106 },
  { wort: 'Allegro', heisst: 'schnell', tempo: 138 },
  { wort: 'Presto', heisst: 'sehr schnell', tempo: 168 },
];
const REIHE = `Von langsam nach schnell: ${TEMPO.map((t) => t.wort).join(', ')}.`;

// s: Stärke, d: wie viel von der Notenlänge klingt, betont: die 1 lauter, voll: mit Akkorden. anders: Wörter, deren Klang klar anders ist.
// nah: Wörter mit ähnlicher Bedeutung, sie stehen nie als falsche Antwort daneben
export const CHARAKTER = [
  { wort: 'dolce', heisst: 'zart und weich', klang: { tempo: 76, s: 0.38, d: 1 }, anders: ['marcato', 'maestoso'], nah: ['tranquillo', 'cantabile'] },
  { wort: 'tranquillo', heisst: 'ruhig', klang: { tempo: 60, s: 0.5, d: 1 }, anders: ['giocoso', 'marcato'], nah: ['dolce', 'cantabile'] },
  { wort: 'cantabile', heisst: 'fließend, wie ein schönes Lied', nah: ['dolce', 'tranquillo', 'legato', 'espressivo', 'con moto'] },
  { wort: 'maestoso', heisst: 'feierlich', klang: { tempo: 66, s: 1, d: 0.95, voll: true }, anders: ['dolce', 'giocoso'], nah: [] },
  { wort: 'marcato', heisst: 'jeden Ton deutlich betont', klang: { tempo: 96, s: 1, d: 0.5 }, anders: ['dolce', 'legato', 'tranquillo'], nah: [] },
  { wort: 'giocoso', heisst: 'fröhlich', klang: { tempo: 152, s: 0.72, d: 0.45 }, anders: ['maestoso', 'tranquillo'], nah: ['con moto'] },
  { wort: 'espressivo', heisst: 'mit viel Ausdruck', nah: ['cantabile'] },
  { wort: 'legato', heisst: 'alle Töne verbunden, ohne Lücken', klang: { tempo: 96, s: 0.7, d: 1 }, anders: ['marcato'], nah: ['cantabile'] },
  { wort: 'con moto', heisst: 'bewegt, nicht schleppend', nah: ['giocoso', 'cantabile'] },
];
const charakter = (wort) => CHARAKTER.find((c) => c.wort === wort);

// Zwei Takte Melodie aus Vierteln und einer Halben am Schluss
const TAKTE = [r(1, 1, 1, 1), r(1, 1, 2)];
function stueck(k) {
  const grund = B.grundton(k, { tief: 0, hoch: 5 });
  const g = B.melodie(7, { hoch: 5, ende: [0, 2, 4] });
  return { grund, takte: B.singe(TAKTE, g.map((x) => x + grund)), dias: g.map((x) => x + grund) };
}
const bildMit = (k, m, wort, mehr = {}) => notenbild(k, m.takte.map((t, i) => t.map((n, j) => (i + j ? n : { ...n, oben: wort }))), { breite: 290, scale: 1.4, ...mehr });

// Dieselbe Melodie, verschieden gespielt. wie: { tempo, s, d, voll }, mal: so oft hintereinander
function spielart(m, { tempo, s = 0.75, d = 0.98, voll = false }, mal = 1) {
  const tief = (midi(m.grund) % 12) + 36 + (midi(m.grund) % 12 < 5 ? 12 : 0);
  const melodie = [];
  const bass = [];
  for (let x = 0; x < mal; x++) {
    let t = x * 8;
    m.takte.flat().forEach((n, i) => {
      melodie.push({ t, d: n.d * d, m: midi(n.dia), s, i });
      t += n.d;
    });
    for (let i = 0; i < 8; i++) {
      bass.push({ t: x * 8 + i, d, m: tief + (i % 2 ? 7 : 0), s });
      if (voll && i % 2 === 0) bass.push({ t: x * 8 + i, d: 1.9, m: tief + 12, s }, { t: x * 8 + i, d: 1.9, m: tief + 7, s });
    }
  }
  return { tempo, spuren: [{ noten: melodie, v: 0, staerke: 0.9 }, { noten: bass, staerke: 0.5 }] };
}
// Schnelle Stücke laufen zweimal, sonst wären sie vorbei, bevor man das Tempo spürt
const imTempo = (m, t) => spielart(m, { tempo: t.tempo }, t.tempo > 90 ? 2 : 1);

// ---------- Tempo ----------

// Falsche Antworten liegen nie direkt daneben: Ob etwas Largo oder Adagio ist, kann man nicht eindeutig hören
const fern = (i) => mische(TEMPO.filter((_, j) => Math.abs(i - j) >= 2)).slice(0, 2);

function tempoWort(k, um) {
  const i = Math.floor(Math.random() * TEMPO.length);
  const t = TEMPO[i];
  const m = stueck(k);
  const tipp = REIHE;
  if (um.nr % 3 === 0)
    return {
      frage: 'Was heißt das Wort über den Noten?',
      tipp,
      bild: bildMit(k, m, t.wort),
      optionen: mische([t, ...fern(i)]).map((x) => ({ text: x.heisst[0].toUpperCase() + x.heisst.slice(1), wert: x.wort })),
      spalten: 1,
      loesung: t.wort,
      warum: `${t.wort} heißt: ${t.heisst}. So klingt es.`,
      gut: `So klingt ${t.wort}.`,
      nachher: spielart(m, { tempo: t.tempo }),
      kennung: 'l' + t.wort,
      antwort: t.wort,
    };
  if (um.nr % 3 === 1)
    return {
      frage: 'Welches Wort passt zu diesem Tempo?',
      tipp,
      klang: imTempo(m, t),
      optionen: mische([t, ...fern(i)]).map((x) => ({ text: x.wort, wert: x.wort })),
      spalten: 1,
      loesung: t.wort,
      warum: `Das war ${t.wort}: ${t.heisst}.`,
      gut: `${t.wort}: ${t.heisst}.`,
      kennung: 'h' + t.wort,
      antwort: t.wort,
    };
  const drei = mische(TEMPO.map((_, j) => j)).slice(0, 3);
  const schnell = Math.random() < 0.5;
  const richtig = TEMPO[schnell ? Math.max(...drei) : Math.min(...drei)];
  const sortiert = [...drei].sort((a, b) => a - b).map((j) => TEMPO[j].wort);
  return {
    frage: `Welches dieser drei Wörter steht für das ${schnell ? 'schnellste' : 'langsamste'} Tempo?`,
    tipp,
    optionen: drei.map((j) => ({ text: TEMPO[j].wort, wert: TEMPO[j].wort })),
    spalten: 1,
    loesung: richtig.wort,
    warum: `Von langsam nach schnell: ${sortiert.join(', ')}.`,
    kennung: 'r' + schnell + sortiert.join(),
    antwort: richtig.wort,
  };
}

// ---------- Charakter ----------

const gross = (x) => x[0].toUpperCase() + x.slice(1);
const andere = (c) => mische(CHARAKTER.filter((x) => x !== c && !c.nah.includes(x.wort))).slice(0, 2);

function charakterWort(k, um) {
  const m = stueck(k);
  if (um.nr % 3 === 1) {
    const c = waehle(CHARAKTER.filter((x) => x.klang));
    const gegen = charakter(waehle(c.anders));
    const optionen = mische([c, gegen]).map((x, i) => ({ text: ['Erste', 'Zweite'][i], wert: x.wort, klang: spielart(m, x.klang, x.klang.tempo > 90 ? 2 : 1) }));
    return {
      frage: `Welche Fassung passt zu „${c.wort}“?`,
      hinweis: 'Du hörst zwei Fassungen derselben Melodie. Welche gerade klingt, leuchtet.',
      optionen,
      loesung: c.wort,
      warum: `${gross(c.wort)} heißt: ${c.heisst}. Die andere Fassung war ${gegen.wort}: ${gegen.heisst}.`,
      gut: `${gross(c.wort)}: ${c.heisst}. Die andere Fassung war ${gegen.wort}: ${gegen.heisst}.`,
      kennung: 'h' + c.wort + gegen.wort,
      antwort: c.wort,
    };
  }
  const c = waehle(CHARAKTER);
  if (um.nr % 3 === 0)
    return {
      frage: 'Was heißt das Wort über den Noten?',
      bild: bildMit(k, m, c.wort),
      optionen: mische([c, ...andere(c)]).map((x) => ({ text: gross(x.heisst), wert: x.wort })),
      spalten: 1,
      loesung: c.wort,
      warum: `${gross(c.wort)} heißt: ${c.heisst}.`,
      nachher: c.klang ? spielart(m, c.klang) : undefined,
      kennung: 'l' + c.wort,
      antwort: c.wort,
    };
  return {
    frage: `Welches Wort heißt „${c.heisst}“?`,
    optionen: mische([c, ...andere(c)]).map((x) => ({ text: x.wort, wert: x.wort })),
    spalten: 1,
    loesung: c.wort,
    warum: `${gross(c.wort)} heißt: ${c.heisst}.`,
    kennung: 'w' + c.wort,
    antwort: c.wort,
  };
}

// ---------- Stationen ----------

// Erklärung mit Hörbeispielen: dieselbe Melodie in jedem Beispiel einer Karte
const hoerKarte = (text, beispiele) => (k) => {
  const m = stueck(k);
  return { text, hoeren: beispiele.map(([wort, wie]) => ({ text: wort, klang: spielart(m, wie) })) };
};
const tempoBeispiele = (a, b) => TEMPO.slice(a, b).map((t) => [t.wort, { tempo: t.tempo }]);
const charakterBeispiele = (...worte) => worte.map((w) => [gross(w), charakter(w).klang]);

export const TEMPO_WOERTER = {
  id: 'tempo-woerter',
  titel: 'Andante oder Allegro?',
  was: 'Italienische Wörter für das Tempo: Du liest sie über den Noten oder hörst, welches passt.',
  wissen: [
    (k) => ({
      text: ['Über dem Anfang eines Liedes steht oft ein **italienisches Wort**. Es sagt, wie schnell das Lied geht.', 'Wie schnell genau, zeigt der Dirigent.'],
      bild: bildMit(k, stueck(k), 'Andante'),
    }),
    hoerKarte('**Largo** heißt sehr langsam, **Adagio** langsam. **Andante** ist etwas schneller: gemächlich, wie beim Gehen.', tempoBeispiele(0, 3)),
    hoerKarte('**Moderato** heißt mittelschnell, **Allegro** schnell, **Presto** sehr schnell.', tempoBeispiele(3, 6)),
  ],
  neu: tempoWort,
  frei: [
    {
      id: 'charakter-woerter',
      titel: 'Dolce oder maestoso?',
      was: 'Italienische Wörter dafür, wie es klingen soll: zart, feierlich, fröhlich und mehr.',
      wissen: [
        hoerKarte(['Andere italienische Wörter sagen, **wie** es klingen soll. Auch sie stehen über den Noten, am Anfang oder mitten im Lied.', '**Dolce** heißt zart und weich, **tranquillo** ruhig, **cantabile** fließend, wie ein schönes Lied.'], charakterBeispiele('dolce', 'tranquillo')),
        hoerKarte('**Maestoso** heißt feierlich, **giocoso** fröhlich. **Marcato** heißt: jeden Ton deutlich betont.', charakterBeispiele('maestoso', 'giocoso', 'marcato')),
        hoerKarte('**Legato** heißt: alle Töne verbunden, ohne Lücken. **Espressivo** heißt: mit viel Ausdruck. **Con moto** heißt: bewegt, nicht schleppend.', charakterBeispiele('legato')),
      ],
      neu: charakterWort,
    },
  ],
};
