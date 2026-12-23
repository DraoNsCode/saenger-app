// Thema 2: Der Schlag. Taktstriche und Taktangabe kommen erst in Thema 3, deshalb stehen die Rhythmen hier ohne.
import { midi, zufall, waehle, mische, B, rhythmusbild, rhythmusKlang, rhythmusWahl, klopfAufgabe, klopfTon, gesamt, schlaege, gross, reihum } from './gemeinsam.js';
import { lied, alsTitel, liedKlang } from '../lieder.js';

const { r } = B;

// ---------- Im Schlag bleiben ----------

// Vier Schläge einzählen, Musik, Stille, Musik. In der Stille läuft auch kein Klick mit.
function schlagMusik(k, { vorher = 4, still = 4, nachher = 4, tempo }) {
  const grund = B.grundton(k, { tief: 0, hoch: 5 });
  const g = [...B.melodie(vorher, { hoch: 5, ende: [0, 1, 2, 4] }), ...B.melodie(nachher, { hoch: 5, start: [2, 4], ende: [0] })];
  const zeit = [...Array(vorher).keys(), ...Array.from({ length: nachher }, (_, i) => vorher + still + i)];
  const bass = (midi(grund) % 12) + 36 + (midi(grund) % 12 < 5 ? 12 : 0);
  return {
    klang: {
      tempo,
      ein: 4,
      takt: 4,
      spuren: [
        { noten: zeit.map((t, i) => ({ t, d: 1, m: midi(grund + g[i]) })), staerke: 0.75 },
        { noten: zeit.map((t) => ({ t, d: 0.9, m: bass + (t % 2 ? 7 : 0) })), staerke: 0.5 },
      ],
    },
    anzahl: vorher + still + nachher,
    still: [vorher, vorher + still],
  };
}
// Jede der vier Aufgaben einer Runde hat ein anderes Tempo (Daniel, 17.12.2026). Die Zahlen hat Claude gewählt: Von einem
// zum nächsten sind es 10 bis 20 Prozent. Mit Hilfe liegen sie näher beieinander, ohne ganz langsam und ganz schnell.
const TEMPI = { normal: [68, 80, 94, 112], hilfe: [72, 80, 90, 102], langsam: [46, 52, 58, 64] };
function imSchlag(k, um, maß) {
  const m = schlagMusik(k, maß);
  return {
    art: 'schlag',
    frage: 'Tipp bei jedem Schlag einmal, auch wenn es still wird.',
    tipp: 'Zähl in der Stille leise weiter: 1, 2, 3, 4. Die Fläche zählt mit.',
    zaehlen: um.hilfe,
    pulsieren: um.hilfe,
    ...m,
    kennung: JSON.stringify(m.klang.spuren[0].noten),
  };
}

// ---------- Notenwerte ----------

const NAME = { 1: 'Viertel', 2: 'Halbe', 3: 'Halbe mit Punkt', 4: 'Ganze' };
const PAUSE = { 1: 'Viertelpause', 2: 'halbe Pause', 4: 'ganze Pause' };
const einZeichen = (d, pause = false) => rhythmusbild([[pause ? { d, pause: true } : { d }]], { breite: 90, scale: 1.8 });

function tonHoeren(k, d) {
  const klang = rhythmusKlang(k, [r(d)], { tempo: 80, klicks: 5 });
  return {
    frage: 'Welche Note hast du gehört?',
    hinweis: 'Zähl mit, wie viele Schläge der Ton dauert.',
    tipp: 'Zähl ab dem Beginn des Tons: 1, 2, 3 … Wie weit kommst du, bis er aufhört?',
    klang,
    optionen: [1, 2, 3, 4].map((x) => ({ ...rhythmusbild([r(x)]), wert: String(x), breite: 70, scale: 1.35 })),
    spalten: 2,
    loesung: String(d),
    warum: `Der Ton dauerte ${schlaege(d)}. Das ist eine ${NAME[d]}.`,
    gut: `${gross(schlaege(d))}, eine ${NAME[d]}.`,
    nachher: klang,
    antwort: `ton${d}`,
  };
}
function zeichenLesen(d, pause) {
  return {
    frage: pause ? 'Wie lange dauert diese Pause?' : 'Wie lange dauert diese Note?',
    tipp: pause
      ? 'Die halbe Pause liegt auf der Linie, die ganze hängt darunter. Die Viertelpause ist gezackt.'
      : 'Kopf ausgefüllt: 1 Schlag. Kopf hohl mit Strich: 2. Dazu ein Punkt: 3. Kopf hohl ohne Strich: 4.',
    bild: einZeichen(d, pause),
    optionen: [1, 2, 3, 4].map((x) => ({ text: x === 1 ? '1 Schlag' : `${x} Schläge`, wert: String(x) })),
    spalten: 2,
    loesung: String(d),
    naheliegend: pause ? ['1', '2', '4'] : undefined,
    warum: `Das ist eine ${pause ? PAUSE[d] : NAME[d]}. Sie dauert ${schlaege(d)}.`,
    antwort: `${pause ? 'pause' : 'note'}${d}`,
  };
}
// Abwechselnd hören und sehen. Zuerst die vier Noten, dann auch Pausen.
function wieLang(k, um) {
  if (um.nr % 2 === 0) return tonHoeren(k, zufall(1, 4));
  return um.nr < 3 ? zeichenLesen(zufall(1, 4), false) : zeichenLesen(waehle([1, 2, 4]), true);
}
function namenDerNoten() {
  const pause = Math.random() < 0.4;
  const werte = pause ? [1, 2, 4] : [1, 2, 3, 4];
  const d = waehle(werte);
  const namen = pause ? PAUSE : NAME;
  const grund = { loesung: String(d), antwort: `${pause}${d}` };
  if (Math.random() < 0.5)
    return {
      ...grund,
      frage: pause ? 'Wie heißt diese Pause?' : 'Wie heißt diese Note?',
      bild: einZeichen(d, pause),
      optionen: werte.map((x) => ({ text: gross(namen[x]), wert: String(x) })),
      spalten: 1,
      warum: `Das ist die ${namen[d]}. Sie dauert ${schlaege(d)}.`,
      kennung: `n${pause}${d}`,
    };
  return {
    ...grund,
    frage: `Welches Zeichen ist die ${namen[d]}?`,
    optionen: werte.map((x) => ({ ...einZeichen(x, pause), wert: String(x), breite: 70, scale: 1.35 })),
    spalten: 2,
    warum: `Die ${namen[d]} dauert ${schlaege(d)}.`,
    kennung: `z${pause}${d}`,
  };
}

// ---------- Rhythmen ----------

const DREI = [r(2, 1, 1), r(1, 2, 1), r(1, 1, 2)];
const ZWEI = [r(3, 1), r(1, 3), r(2, 2)];
// Mit einer Pause, vier Schläge, gleich viele Noten
const MIT_PAUSE = [
  [r(1, -1, 1, 1), r(1, 1, -1, 1), r(1, 1, 1, -1), r(-1, 1, 1, 1)],
  [r(2, -1, 1), r(1, -1, 2), r(1, -2, 1), r(2, 1, -1), r(-1, 1, 2)],
  [r(1, 2, -1), r(1, 1, -2), r(-1, 2, 1), r(1, -2, 1)],
];
const inWorten = (takt) => takt.map((n) => (n.pause ? 'Pause' : { 1: 'kurz', 2: 'lang', 3: 'sehr lang' }[n.d])).join(', ');

// muster: Rhythmen (je ein Takt), der erste ist richtig
export function rhythmusHoeren(k, muster, { tempo = 84, worte = true, breite = 190, ...mehr } = {}) {
  const takte = muster.map((m) => [m]);
  const klang = rhythmusKlang(k, takte[0], { tempo });
  return {
    frage: 'Welchen Rhythmus hast du gehört?',
    tipp: 'Achte auf den langen Ton: Kommt er am Anfang, in der Mitte oder am Schluss?',
    klang,
    ...rhythmusWahl(takte, { breite, klang: (t) => rhythmusKlang(k, t, { tempo }) }),
    warum: worte ? `Richtig ist: ${inWorten(muster[0])}.` : 'Hör es dir noch einmal an und lies im richtigen Bild mit.',
    nachher: klang,
    kennung: JSON.stringify(muster),
    antwort: JSON.stringify(muster[0]),
    ...mehr,
  };
}

// Acht Schläge aus zwei Hälften
const HAELFTEN = [r(1, 1, 2), r(2, 1, 1), r(2, 2), r(1, 1, 1, 1), r(1, 2, 1), r(3, 1), r(4)];
const HAELFTEN_PAUSE = [r(1, 1, 1, -1), r(1, -1, 1, 1), r(2, 1, -1), r(1, -1, 2), r(2, -2), r(1, 1, -1, 1), r(3, -1)];
function achtSchlaege({ pausen = false } = {}) {
  for (;;) {
    const [a, b] = pausen ? mische([waehle(HAELFTEN_PAUSE), waehle(HAELFTEN)]) : [waehle(HAELFTEN), waehle(HAELFTEN)];
    const t = [...a, ...b];
    const zahl = t.filter((n) => !n.pause).length;
    if (zahl >= 4 && zahl <= 7 && new Set(t.map((n) => n.d)).size > 1) return t;
  }
}
function rhythmusKlopfen(k, um, { pausen = false, ohneSchlag = false } = {}) {
  const takte = [achtSchlaege({ pausen })];
  return klopfAufgabe(k, takte, rhythmusbild(takte, { breite: 290, scale: 1.25 }), {
    ohneSchlag,
    hilfe: um.hilfe,
    tipp: 'Die App spielt den Rhythmus jetzt leise mit, und die Noten leuchten. Klopf mit.',
    kennung: JSON.stringify(takte),
  });
}
function langeRhythmen(k) {
  for (;;) {
    const a = achtSchlaege();
    const andere = B.verschiedene(2, () => mische(a), JSON.stringify, [a]);
    if (andere.length === 2 && a.length >= 5) return { ...rhythmusHoeren(k, [a, ...andere], { worte: false, breite: 260 }), tipp: null };
  }
}

// ---------- Den Ton aushalten ----------

const HALTEN = [[2, -2, 3, -1], [3, -1, 2, -2], [4, -2, 1, -1], [2, -1, 1, -1, 2, -1], [1, -1, 4, -2], [3, -1, 3, -1], [2, -2, 4]];
function aushalten(k, um) {
  const werte = waehle(HALTEN);
  const takte = [r(...werte)];
  return {
    art: 'halten',
    frage: 'Leg den Finger auf, solange der Ton dauert.',
    tipp: 'Die Fläche sagt dir jetzt, wann du hältst und wann du loslässt.',
    zaehlen: um.hilfe,
    bild: rhythmusbild(takte, { breite: 280, scale: 1.25 }),
    toene: B.klopfspur(takte, klopfTon(k)),
    dauer: gesamt(takte),
    klang: { spuren: [], tempo: 66, ein: 4, takt: 4, klicks: gesamt(takte) },
    nachher: rhythmusKlang(k, takte, { tempo: 66 }),
    kennung: werte.join(),
  };
}

export default {
  id: 'schlag',
  teil: 'A',
  titel: 'Der Schlag',
  ziel: 'Du bleibst im gleichmäßigen Schlag und weißt, wie lange du einen Ton hältst.',
  stationen: [
    {
      id: 'im-schlag',
      titel: 'Im Schlag bleiben',
      was: 'Du tippst bei jedem Schlag mit. Kurz wird es still, und du tippst weiter. Jede Aufgabe hat ein anderes Tempo.',
      tippen: true,
      wissen: [
        (k) => {
          const l = lied('D 23', 'freude-schoener');
          return {
            text: 'Musik hat einen gleichmäßigen **Schlag**, wie Schritte beim Gehen. Hör zu und klopf mit dem Fuß mit.',
            hoeren: [{ text: `${alsTitel(l)} anhören`, klang: { ...liedKlang(k, l, { tempo: 92 }), klicks: 16, laut: true, takt: 16 } }],
          };
        },
        {
          text: 'Vor jedem Tippen **zählt die App ein**: Du hörst ein paar Schläge im richtigen Tempo. Danach tippst du mit.',
          hoeren: [{ text: 'So klingt das Einzählen', klang: { spuren: [], tempo: 84, ein: 4, takt: 4 } }],
        },
      ],
      neu: (k, um) => imSchlag(k, um, { tempo: reihum(um, um.hilfe ? TEMPI.hilfe : TEMPI.normal) }),
      frei: [
        { id: 'acht-still', titel: 'Acht Schläge Stille', was: 'Die Musik bleibt doppelt so lange weg.', tippen: true, neu: (k, um) => imSchlag(k, um, { still: 8, tempo: reihum(um, TEMPI.normal) }) },
        { id: 'schlag-langsam', titel: 'Langsam', was: 'Im langsamen Tempo ist es schwerer, gleichmäßig zu bleiben.', tippen: true, neu: (k, um) => imSchlag(k, um, { tempo: reihum(um, TEMPI.langsam) }) },
      ],
    },
    {
      id: 'wie-lang',
      titel: 'Wie lang ist die Note?',
      was: 'Du hörst oder siehst eine Note und sagst, wie lange sie dauert.',
      wissen: [
        (k) => {
          const takte = [[1, 2, 3, 4].map((d) => ({ d, unten: String(d) }))];
          return {
            text: 'Eine **Viertel** dauert einen Schlag, eine **Halbe** zwei, eine **Halbe mit Punkt** drei, eine **Ganze** vier.',
            bild: rhythmusbild(takte, { breite: 260, scale: 1.4, unter: 'Viertel, Halbe, Halbe mit Punkt, Ganze. Darunter die Zahl der Schläge.' }),
            hoeren: [{ text: 'Anhören', klang: rhythmusKlang(k, takte, { tempo: 88 }) }],
          };
        },
        {
          text: 'In einer **Pause** singst du nicht, aber der Schlag geht weiter. Zu jeder Note gibt es eine Pause, die genauso lang ist.',
          bild: rhythmusbild([[1, 2, 4].map((d) => ({ d, pause: true, unten: String(d) }))], { breite: 230, scale: 1.4, unter: 'Viertelpause, halbe Pause, ganze Pause. Darunter die Zahl der Schläge.' }),
        },
        {
          text: 'Halbe und ganze Pause sehen fast gleich aus: Die **halbe liegt auf** der Linie, die **ganze hängt darunter**.',
          bild: rhythmusbild([[{ d: 2, pause: true, unten: 'halbe' }, { d: 4, pause: true, unten: 'ganze' }]], { breite: 160, scale: 1.8 }),
        },
      ],
      neu: wieLang,
      frei: [
        { id: 'namen-der-noten', titel: 'Die Namen dazu', was: 'Viertel, Halbe, Ganze: Welche Note heißt wie?', neu: namenDerNoten },
        {
          id: 'aushalten',
          titel: 'Den Ton aushalten',
          was: 'Du legst den Finger auf, solange der Ton dauert, und hebst ihn im richtigen Moment ab.',
          tippen: true,
          neu: aushalten,
        },
      ],
    },
    {
      id: 'rhythmus-hoeren',
      titel: 'Welcher Rhythmus erklingt?',
      was: 'Du hörst einen Rhythmus und wählst das passende Bild.',
      wissen: [
        (k) => {
          const takte = [r(2, 1, 1)];
          return {
            text: 'Lange und kurze Töne hintereinander heißen **Rhythmus**. Du hörst erst vier Schläge zum Einzählen, dann den Rhythmus.',
            bild: rhythmusbild(takte, { breite: 180, scale: 1.5, unter: 'Lang, kurz, kurz' }),
            hoeren: [{ text: 'Anhören', klang: rhythmusKlang(k, takte) }],
          };
        },
      ],
      neu: (k) => rhythmusHoeren(k, mische(waehle([DREI, DREI, ZWEI]))),
      frei: [
        {
          id: 'rhythmus-pausen',
          titel: 'Mit Pausen',
          was: 'In den Rhythmen kommen auch Pausen vor.',
          neu: (k) => ({ ...rhythmusHoeren(k, mische(waehle(MIT_PAUSE)).slice(0, 3)), tipp: null }),
        },
        { id: 'rhythmus-lang', titel: 'Längere Rhythmen', was: 'Acht statt vier Schläge.', neu: langeRhythmen },
      ],
    },
    {
      id: 'rhythmus-klopfen',
      titel: 'Rhythmus klopfen',
      was: 'Du siehst einen Rhythmus, hörst das Einzählen und klopfst ihn.',
      tippen: true,
      wissen: [
        (k) => {
          const takte = [r(2, 1, 1, 1, 1, 2)];
          return {
            text: 'Klopf bei jeder Note **einmal**, genau wenn sie beginnt. Ist die Note lang, wartest du und zählst weiter.',
            bild: rhythmusbild(takte, { breite: 280, scale: 1.25 }),
            hoeren: [{ text: 'So klingt es', klang: rhythmusKlang(k, takte, { tempo: 80 }) }],
          };
        },
      ],
      neu: (k, um) => rhythmusKlopfen(k, um),
      frei: [
        { id: 'klopfen-pausen', titel: 'Mit Pausen', was: 'In der Pause nicht klopfen, aber weiterzählen.', tippen: true, neu: (k, um) => rhythmusKlopfen(k, um, { pausen: true }) },
        { id: 'klopfen-still', titel: 'Ohne hörbaren Schlag', was: 'Nach dem Einzählen hältst du den Schlag selbst.', tippen: true, neu: (k, um) => rhythmusKlopfen(k, um, { ohneSchlag: true }) },
      ],
    },
  ],
};
