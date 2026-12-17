// Thema 4: Das Chorblatt
import { STIMMEN, midi, zufall, waehle, mische, B, notenbild, satzbild, schluesselVon } from './gemeinsam.js';
import { abcTon } from '../../musik.js';
import { TEMPO_WOERTER } from './italienisch.js';

export const ROLLEN = ['S', 'A', 'T', 'B'];
export const WO = {
  S: 'obere Zeile, Hälse nach oben',
  A: 'obere Zeile, Hälse nach unten',
  T: 'untere Zeile, Hälse nach oben',
  B: 'untere Zeile, Hälse nach unten',
};
const VIERER = B.SAETZE.filter((s) => s.takt === '4/4');

// ---------- Mitlesen ----------

// Anfang jeder Note einer Stimme
function anfaenge(takte) {
  let t = 0;
  return takte.flat().map((n) => {
    const a = { t, d: n.d };
    t += n.d;
    return a;
  });
}
// kurz: nur zwei Takte, also eine Zeile (mit Hilfe)
function mitlesen(k, { laut = true, mitten = false, kurz = false } = {}) {
  const v = ROLLEN.indexOf(k.stimme);
  const ab = kurz ? waehle([0, 2]) : 0;
  const satz = kurz ? B.takte(waehle(VIERER), ab, ab + 2) : waehle(VIERER);
  const noten = anfaenge(satz[k.stimme]);
  // Die Musik hält nach einer Note der eigenen Stimme an, frühestens im zweiten Takt
  const moeglich = noten.map((_, i) => i).filter((i) => noten[i].t >= (mitten ? 7 : kurz ? 2 : 3) && i < noten.length - 1);
  const ziel = waehle(moeglich);
  const schluss = noten[ziel].t + noten[ziel].d;
  const start = mitten ? zufall(2, Math.max(2, Math.min(6, schluss - 5))) : 0;
  const spuren = B.satzSpuren(satz, { eigene: laut ? k.stimme : null });
  const klang = { tempo: 76, spuren: spuren.map((s) => ({ ...s, v: null, noten: B.ab(B.bis(s.noten, schluss), start) })) };
  const name = STIMMEN[k.stimme].name;
  return {
    art: 'noten',
    stopp: true,
    v,
    alleStimmen: true,
    frage: `Du singst ${name}. Welche deiner Noten hast du zuletzt gehört?`,
    hinweis: mitten ? 'Die Musik beginnt irgendwo in der Mitte. Hör auf deine Stimme und such die Stelle.' : 'Deine erste Note ist farbig.',
    tipp: `Fahr mit dem Finger deine Stimme entlang (${WO[k.stimme]}).`,
    bild: satzbild(satz, { umbruch: 2, marke: mitten ? [] : [[v, 0]] }),
    klang,
    hoerText: mitten ? 'Noch einmal hören' : 'Noch einmal von vorn',
    danach: 'Tipp auf deine letzte Note.',
    ziel: [ziel],
    moeglich: moeglich.filter((i) => Math.abs(i - ziel) <= 4).map((i) => [v, i]),
    warum: (paar) => (paar[0] !== v ? `Diese Note gehört zum ${STIMMEN[ROLLEN[paar[0]]].name}. Deine Stimme steht hier: ${WO[k.stimme]}.` : `Du warst ${Math.abs(paar[1] - ziel) === 1 ? 'eine Note' : `${Math.abs(paar[1] - ziel)} Noten`} zu ${paar[1] > ziel ? 'weit' : 'früh'}. Hör es dir noch einmal an, deine Noten leuchten mit.`),
    nachher: { tempo: 76, spuren: spuren.map((s, i) => ({ ...s, v: i === v ? v : null, staerke: i === v ? 0.85 : 0.16, noten: B.bis(s.noten, schluss) })) },
    kennung: JSON.stringify([satz.S, ziel, start]),
    antwort: String(ziel),
  };
}

// ---------- Der Weg durchs Lied ----------

const BUCHSTABEN = 'ABCDEFG';
const reihe = (nummern) => nummern.map((i) => BUCHSTABEN[i]).join(' ');
const von = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const liste = (nummern) => {
  const b = nummern.map((i) => BUCHSTABEN[i]);
  return b.length === 1 ? b[0] : `${b.slice(0, -1).join(', ')} und ${b[b.length - 1]}`;
};

// Takte mit Buchstaben. vor[i] steht direkt vor der Note von Takt i, strich[i] ist der Taktstrich danach
function taktbild(k, zahl, strich, vor = {}, { anfang = '', mehr = {} } = {}) {
  const g = B.grundton(k, { hoch: 4 });
  const dias = Array.from({ length: zahl }, () => g + zufall(0, 4));
  const noten = dias.map((d, i) => `${vor[i]?.davor || ''}"_${BUCHSTABEN[i]}"${vor[i]?.an || ''}${abcTon(d)}4 ${strich[i]}`).join(' ');
  return { abc: `X:1\nM:4/4\nL:1/4\nK:C clef=${schluesselVon(k)}\n${anfang}${noten}`, breite: 330, scale: 1.25, ...mehr };
}
function wegAufgabe(bild, richtig, falsche, warum, tipp) {
  const loesung = reihe(richtig);
  const andere = [...new Set(falsche.map(reihe))].filter((x) => x !== loesung);
  return {
    frage: 'In welcher Reihenfolge singst du die Takte?',
    bild,
    optionen: mische([loesung, ...mische(andere).slice(0, 2)]).map((x) => ({ text: x, wert: x })),
    spalten: 1,
    loesung,
    warum,
    tipp,
    antwort: loesung,
    kennung: bild.abc.replace(/[A-Ga-g][,']*4/g, '') + loesung,
  };
}

function wiederholung(k) {
  const art = waehle(['einfach', 'einfach', 'klammern', 'klammern', 'doppelt']);
  if (art === 'doppelt') {
    const [a, b] = waehle([[1, 2], [2, 1], [2, 2]]);
    const n = a + b;
    const strich = von(0, n - 1).map((i) => (i === a - 1 ? '::' : i === n - 1 ? ':|' : '|'));
    const erst = von(0, a - 1);
    const dann = von(a, n - 1);
    return wegAufgabe(
      taktbild(k, n, strich, {}, { anfang: '|: ' }),
      [...erst, ...erst, ...dann, ...dann],
      [[...erst, ...dann, ...erst, ...dann], [...erst, ...erst, ...dann], [...erst, ...dann, ...dann]],
      `Das sind zwei Wiederholungen hintereinander: zuerst ${liste(erst)} zweimal, dann ${liste(dann)} zweimal.`,
      'Geh mit dem Finger mit. Bei zwei Punkten links vom dicken Strich springst du einmal zurück.'
    );
  }
  const klammern = art === 'klammern';
  const vorher = zufall(0, 1);
  const drin = klammern ? zufall(1, 2) : zufall(vorher ? 1 : 2, 2);
  const ohneZeichen = !vorher && Math.random() < 0.5;
  const start = vorher;
  const ende = vorher + drin - 1; // letzter wiederholter Takt (ohne Klammer)
  const n = vorher + drin + (klammern ? 2 : 1);
  const strich = von(0, n - 1).map((i) => {
    if (i === n - 1) return '|]';
    if (klammern) return i === ende ? '|1' : i === ende + 1 ? ':|2' : vorher && i === start - 1 ? '|:' : '|';
    return i === ende ? ':|' : vorher && i === start - 1 ? '|:' : '|';
  });
  const bild = taktbild(k, n, strich, {}, { anfang: vorher || ohneZeichen ? '' : '|: ' });
  const davor = von(0, start - 1);
  const teil = von(start, ende);
  const woher = vorher ? `Die Wiederholung beginnt erst bei ${BUCHSTABEN[start]}.` : ohneZeichen ? 'Links fehlt das Zeichen. Deshalb geht es zurück zum Anfang.' : '';
  if (klammern) {
    const k1 = ende + 1;
    const k2 = ende + 2;
    return wegAufgabe(
      bild,
      [...davor, ...teil, k1, ...teil, k2],
      [[...davor, ...teil, k1, ...teil, k1, k2], von(0, n - 1), ...(vorher ? [[...davor, ...teil, k1, ...davor, ...teil, k2]] : []), [...davor, ...teil, k1, k2, ...teil, k2]],
      `Beim ersten Mal singst du Klammer 1 (${BUCHSTABEN[k1]}) und gehst zurück zu ${BUCHSTABEN[start]}. Beim zweiten Mal lässt du sie aus und singst gleich Klammer 2 (${BUCHSTABEN[k2]}).`,
      'Beim zweiten Mal überspringst du die Klammer 1 und singst dafür die 2.'
    );
  }
  const nach = von(ende + 1, n - 1);
  return wegAufgabe(
    bild,
    [...davor, ...teil, ...teil, ...nach],
    [von(0, n - 1), [...davor, ...teil, ...davor, ...teil, ...nach], [...davor, ...teil, ende, ...nach], [...von(0, n - 1), ...von(0, n - 1)], [...davor, ...teil, ...nach, ...teil]],
    `${woher ? woher + ' ' : ''}${liste(teil)} singst du zweimal, dann geht es mit ${BUCHSTABEN[nach[0]]} weiter.`,
    'Geh mit dem Finger mit. Bei zwei Punkten links vom dicken Strich springst du einmal zurück.'
  );
}

// D.C. und D.S., mit Fine oder mit Coda
function sprung(k, { coda = false } = {}) {
  const mitZeichen = Math.random() < 0.5;
  const n = mitZeichen ? zufall(4, 5) : zufall(3, 4);
  const segno = mitZeichen ? zufall(1, n - 3) : null;
  const halt = mitZeichen ? zufall(segno + 1, n - 2) : zufall(0, n - 2);
  const ziel = coda ? 'Coda' : 'Fine';
  const wort = `${segno == null ? 'D.C.' : 'D.S.'} al ${ziel}`;
  const vor = {};
  const an = (i, x) => (vor[i] = { ...(vor[i] || {}), an: (vor[i]?.an || '') + x });
  if (segno != null) an(segno, '!segno!');
  an(halt, coda ? '!coda!' : '"^Fine"');
  vor[n - 1] = { ...(vor[n - 1] || {}), davor: `"^${wort}"` };
  const gesamtZahl = n + (coda ? 1 : 0);
  if (coda) vor[n] = { davor: 'x3 ', an: '!coda!' };
  const strich = von(0, gesamtZahl - 1).map((i) => (i === gesamtZahl - 1 ? '|]' : coda && i === n - 1 ? '||' : '|'));
  const bild = taktbild(k, gesamtZahl, strich, vor, { mehr: { rechts: coda ? 8 : 70, breite: coda ? 335 : 280 } });
  const alle = von(0, n - 1);
  const zurueck = von(segno ?? 0, halt);
  const richtig = [...alle, ...zurueck, ...(coda ? [n] : [])];
  const falsche = coda
    ? [[...alle, n], [...alle, ...von(segno ?? 0, n - 1), n], [...alle, ...zurueck], ...(segno == null ? [] : [[...alle, ...von(0, halt), n]])]
    : [alle, [...alle, ...von(segno ?? 0, n - 1)], ...(segno == null ? [] : [[...alle, ...von(0, halt)]]), [...alle, n - 1]];
  const b = (i) => `Takt ${BUCHSTABEN[i]}`;
  const weg = segno == null ? 'Du gehst zurück zum Anfang' : `Du gehst zurück zum Zeichen über ${b(segno)}`;
  return wegAufgabe(
    bild,
    richtig,
    falsche,
    coda ? `${weg} und singst bis zum ersten Coda-Zeichen über ${b(halt)}. Diesen Takt singst du noch, dann springst du zur Coda am Schluss (${b(n)}).` : `${weg} und singst bis zum Wort Fine über ${b(halt)}. Diesen Takt singst du noch, dann ist Schluss.`,
    null
  );
}

// ---------- Zeichen ----------

// an: Zeichen vor der ersten, mitte: vor der dritten, schluss: vor der letzten Note
const ZEICHEN = {
  p: { an: '!p!', gruppe: 'laut', name: 'Das ist ein p, gesprochen „piano“', tu: 'Leise singen' },
  f: { an: '!f!', gruppe: 'laut', name: 'Das ist ein f, gesprochen „forte“', tu: 'Laut singen' },
  pp: { an: '!pp!', gruppe: 'laut', name: 'Das ist pp, gesprochen „pianissimo“', tu: 'Sehr leise singen' },
  ff: { an: '!ff!', gruppe: 'laut', name: 'Das ist ff, gesprochen „fortissimo“', tu: 'Sehr laut singen' },
  mp: { an: '!mp!', gruppe: 'laut', name: 'Das ist mp, gesprochen „mezzopiano“', tu: 'Nicht ganz leise singen' },
  mf: { an: '!mf!', gruppe: 'laut', name: 'Das ist mf, gesprochen „mezzoforte“', tu: 'Nicht ganz laut singen' },
  auf: { an: '!<(!', schluss: '!<)!', gruppe: 'anders', name: 'Die Gabel öffnet sich', tu: 'Allmählich lauter werden' },
  zu: { an: '!>(!', schluss: '!>)!', gruppe: 'anders', name: 'Die Gabel schließt sich', tu: 'Allmählich leiser werden' },
  cresc: { mitte: '"_cresc."', gruppe: 'anders', name: 'cresc. ist die Abkürzung für „crescendo“', tu: 'Allmählich lauter werden' },
  dim: { mitte: '"_dim."', gruppe: 'anders', name: 'dim. ist die Abkürzung für „diminuendo“', tu: 'Allmählich leiser werden' },
  rit: { mitte: '"^rit."', gruppe: 'anders', name: 'rit. ist die Abkürzung für „ritardando“', tu: 'Langsamer werden' },
  tempo: { mitte: '"^a tempo"', gruppe: 'anders', name: 'Nach einem rit. folgt oft a tempo', tu: 'Wieder im alten Tempo singen' },
  fermate: { schluss: '!fermata!', gruppe: 'halt', name: 'Das ist eine Fermate', tu: 'Aushalten, bis der Dirigent abwinkt' },
  atem: { mitte: '!breath!', gruppe: 'halt', name: 'Das ist ein Atemzeichen', tu: 'Hier atmen' },
};
const SELTEN = {
  punkt: { alle: '.', name: 'Das ist ein Punkt über oder unter der Note', tu: 'Die Töne kurz singen, mit kleinen Lücken' },
  strich: { alle: '!tenuto!', name: 'Das ist ein Strich über oder unter der Note', tu: 'Die Töne breit singen und ganz aushalten' },
  akzent: { alle: '!>!', name: 'Das ist ein Akzent', tu: 'Die Töne am Anfang betonen' },
};
function zeichenbild(k, z, mehr = {}) {
  const t = B.grundton(k, { hoch: 4 });
  const dias = B.melodie(4, { hoch: 4, ende: [0, 2, 4] }).map((x) => x + t);
  const deko = ['', '', '', ''];
  if (z.alle) deko.fill(z.alle);
  if (z.an) deko[0] = z.an;
  if (z.mitte) deko[2] = z.mitte;
  if (z.schluss) deko[3] = z.schluss;
  const takte = [dias.map((dia, i) => ({ d: 1, dia, deko: deko[i] }))];
  return notenbild(k, takte, { breite: 220, scale: 1.5, ...mehr });
}
function zeichenFrage(k, tafel) {
  const id = waehle(Object.keys(tafel));
  const z = tafel[id];
  const andere = Object.values(tafel).filter((x) => x.tu !== z.tu);
  const nah = andere.filter((x) => x.gruppe === z.gruppe);
  const falsche = [...new Set([waehle(nah.length ? nah : andere), ...mische(andere)].map((x) => x.tu))].slice(0, 2);
  return {
    frage: 'Was tust du bei diesem Zeichen?',
    tipp: 'p ist leise, f ist laut. Eine Gabel, die sich öffnet, heißt lauter. Unter dem Fragezeichen oben stehen alle Zeichen noch einmal.',
    bild: zeichenbild(k, z),
    optionen: mische([z.tu, ...falsche]).map((x) => ({ text: x, wert: x })),
    spalten: 1,
    loesung: z.tu,
    warum: `${z.name}. Das heißt: ${z.tu[0].toLowerCase()}${z.tu.slice(1)}.`,
    antwort: id,
    kennung: id,
  };
}

// Ein Ton mehrmals, der sich verändert
const HOERBAR = {
  auf: { s: [0.2, 0.32, 0.48, 0.68, 0.85, 1], an: '!<(!', schluss: '!<)!', text: 'Der Ton wurde lauter. Dafür steht die Gabel, die sich öffnet.' },
  zu: { s: [1, 0.85, 0.66, 0.46, 0.3, 0.18], an: '!>(!', schluss: '!>)!', text: 'Der Ton wurde leiser. Dafür steht die Gabel, die sich schließt.' },
  rit: { z: [1, 1, 1.2, 1.5, 1.9, 2.4], mitte: '"^rit."', text: 'Die Töne kamen immer langsamer. Dafür steht rit.' },
  fermate: { z: [1, 1, 1, 1, 1, 3.4], schluss: '!fermata!', text: 'Der letzte Ton wurde ausgehalten. Dafür steht die Fermate.' },
};
function zeichenKlang(m, { s = [], z = [] }) {
  let t = 0;
  const noten = Array.from({ length: 6 }, (_, i) => {
    const d = z[i] || 1;
    const n = { t, d: d * 0.95, m, s: s[i] ?? 0.7, i };
    t += d;
    return n;
  });
  return { spuren: [{ noten, v: 0, staerke: 0.9 }], tempo: 108 };
}
function zeichenHoeren(k) {
  const id = waehle(Object.keys(HOERBAR));
  const dia = B.grundton(k, { hoch: 4 }) + 2;
  const bild = (x) => {
    const z = HOERBAR[x];
    const deko = ['', '', '', '', '', ''];
    if (z.an) deko[0] = z.an;
    if (z.mitte) deko[2] = z.mitte;
    if (z.schluss) deko[5] = z.schluss;
    return notenbild(k, [deko.map((d) => ({ d: 1, dia, deko: d }))]);
  };
  const andere = mische(Object.keys(HOERBAR).filter((x) => x !== id)).slice(0, 2);
  const klang = zeichenKlang(midi(dia), HOERBAR[id]);
  return {
    frage: 'Welches Zeichen hast du gehört?',
    klang,
    klangAnders: true, // das Zeichen verändert Lautstärke und Tempo
    optionen: mische([id, ...andere]).map((x) => ({ ...bild(x), wert: x, breite: 200, scale: 1.25 })),
    spalten: 1,
    loesung: id,
    warum: HOERBAR[id].text,
    nachher: klang,
    kennung: id + andere.join(),
    antwort: id,
  };
}
const SELTEN_KLANG = { punkt: { d: 0.35, s: 0.7 }, strich: { d: 0.99, s: 0.7 }, akzent: { d: 0.8, s: 1 } };
function seltenKlang(m, id) {
  const { d, s } = SELTEN_KLANG[id];
  return { tempo: 92, spuren: [{ noten: [0, 1, 2, 3].map((t) => ({ t, d, m: Array.isArray(m) ? m[t] : m, s, i: t })), v: 0, staerke: 0.9 }] };
}

export default {
  id: 'chorblatt',
  teil: 'A',
  titel: 'Das Chorblatt',
  ziel: 'Du findest deine Stimme auf jeder Seite, weißt, wo du weitersingst, und kennst die häufigsten Zeichen und italienischen Wörter.',
  stationen: [
    {
      id: 'chor-mitlesen',
      titel: 'Mitlesen mit allen Stimmen',
      was: 'Der ganze Chor erklingt. Du liest deine Stimme mit, bis die Musik anhält.',
      wissen: [
        () => ({
          text: 'Vier Stimmen stehen übereinander: **Sopran und Alt** in der oberen Zeile, **Tenor und Bass** in der unteren. Was genau übereinander steht, erklingt gleichzeitig.',
          bild: satzbild(B.takte(VIERER[1], 0, 1), { breite: 230, scale: 1.35 }),
          hoeren: [{ text: 'Alle zusammen', klang: { tempo: 76, spuren: B.satzSpuren(B.takte(VIERER[1], 0, 1)) } }],
        }),
        (k) => ({
          text: `Der **Notenhals** ist der Strich an der Note. Zeigt er nach oben, gehört die Note der höheren Stimme, nach unten der tieferen.`,
          bild: satzbild(B.takte(VIERER[1], 0, 1), { breite: 230, scale: 1.35, marke: [0, 1, 2, 3].map((i) => [ROLLEN.indexOf(k.stimme), i]), unter: `Farbig: ${STIMMEN[k.stimme].name}, ${WO[k.stimme]}.` }),
          hoeren: [{ text: 'Nur deine Stimme', klang: { tempo: 76, spuren: B.satzSpuren(B.takte(VIERER[1], 0, 1)).filter((_, i) => i === ROLLEN.indexOf(k.stimme)) } }],
        }),
        (k) => {
          const v = ROLLEN.indexOf(k.stimme);
          const satz = VIERER[1];
          const n0 = satz[k.stimme].slice(0, 2).flat().length;
          return {
            text: 'Am Ende der Zeile geht es in der nächsten Zeile **deiner Stimme** weiter, nicht in der Stimme darunter.',
            bild: satzbild(satz, { umbruch: 2, breite: 320, scale: 1.1, marke: [[v, n0 - 1], [v, n0]], unter: 'Farbig: deine letzte Note in der ersten und deine erste in der zweiten Zeile.' }),
          };
        },
      ],
      neu: (k, um) => mitlesen(k, { kurz: um.hilfe }),
      frei: [
        { id: 'chor-gleich-laut', titel: 'Alle gleich laut', was: 'Deine Stimme wird nicht mehr hervorgehoben.', neu: (k) => ({ ...mitlesen(k, { laut: false }), tipp: null }) },
        { id: 'chor-dazukommen', titel: 'Mitten im Lied dazukommen', was: 'Die Musik läuft schon. Du hörst zu und suchst die Stelle im Notenblatt.', neu: (k) => ({ ...mitlesen(k, { mitten: true }), tipp: null }) },
      ],
    },
    {
      id: 'weg-durchs-lied',
      titel: 'Der Weg durchs Lied',
      was: 'Du siehst Takte mit Wiederholungszeichen. In welcher Reihenfolge singst du sie?',
      wissen: [
        (k) => ({
          text: 'Hier hat jeder Takt einen Buchstaben. Stehen **zwei Punkte links** an einem dicken Strich, wiederholst du: zurück bis zu dem dicken Strich mit den Punkten **rechts**.',
          bild: { ...taktbild(k, 4, ['|:', '|', ':|', '|]']), unter: 'Man singt: A B C B C D' },
        }),
        (k) => ({
          text: 'Kommt davor kein Strich mit Punkten rechts, gehst du zurück zum **Anfang**.',
          bild: { ...taktbild(k, 3, ['|', ':|', '|]']), unter: 'Man singt: A B A B C' },
        }),
        (k) => ({
          text: 'Stehen darüber **Klammern mit 1 und 2**, singst du beim zweiten Mal die 2 statt der 1.',
          bild: { ...taktbild(k, 4, ['|', '|1', ':|2', '|]'], {}, { anfang: '|: ' }), unter: 'Man singt: A B C A B D' },
        }),
      ],
      neu: wiederholung,
      frei: [
        {
          id: 'da-capo',
          titel: 'Zurück zum Anfang oder zum Zeichen',
          was: 'D.C. und D.S.: Du springst zurück und hörst beim Wort Fine auf.',
          wissen: [
            (k) => ({
              text: '**D.C. al Fine** heißt: noch einmal von vorn, bis zum Wort Fine (Ende). Den Takt unter „Fine“ singst du noch.',
              bild: { ...taktbild(k, 3, ['|', '|', '|]'], { 1: { an: '"^Fine"' }, 2: { davor: '"^D.C. al Fine"' } }, { mehr: { rechts: 70, breite: 260 } }), unter: 'Man singt: A B C A B' },
            }),
            (k) => ({
              text: '**D.S. al Fine** heißt: zurück zum Zeichen, einem schrägen S mit Strich und zwei Punkten, und von dort bis Fine.',
              bild: { ...taktbild(k, 4, ['|', '|', '|', '|]'], { 1: { an: '!segno!' }, 2: { an: '"^Fine"' }, 3: { davor: '"^D.S. al Fine"' } }, { mehr: { rechts: 70, breite: 280 } }), unter: 'Man singt: A B C D B C' },
            }),
          ],
          neu: (k) => sprung(k),
        },
        {
          id: 'coda',
          titel: 'Mit Coda',
          was: 'Der Sprung zum Schlussteil.',
          wissen: [
            (k) => ({
              text: ['Die **Coda** ist ein Schlussteil. Ihr Zeichen ist ein Kreis mit einem Kreuz darin.', '**D.C. al Coda** heißt: von vorn bis zum ersten Coda-Zeichen. Diesen Takt singst du noch, dann springst du zur Coda am Schluss. D.S. al Coda geht genauso, nur ab dem Zeichen mit dem schrägen S.'],
              bild: { ...taktbild(k, 4, ['|', '|', '||', '|]'], { 1: { an: '!coda!' }, 2: { davor: '"^D.C. al Coda"' }, 3: { davor: 'x3 ', an: '!coda!' } }, { mehr: { breite: 330 } }), unter: 'Man singt: A B C A B D' },
            }),
          ],
          neu: (k) => sprung(k, { coda: true }),
        },
      ],
    },
    {
      id: 'zeichen',
      titel: 'Was bedeutet das Zeichen?',
      was: 'Du siehst ein Zeichen in einer kurzen Melodie und wählst, was du tust.',
      wissen: [
        (k) => ({
          text: '**p** heißt leise, **f** laut. Ein m davor mildert ab, doppelt verstärkt: pp, p, mp, mf, f, ff.',
          bild: notenbild(k, [['!pp!', '!p!', '!mp!', '!mf!', '!f!', '!ff!'].map((deko) => ({ d: 1, dia: B.grundton(k, { hoch: 4 }) + 2, deko }))], { breite: 290, scale: 1.3, unter: 'Von sehr leise bis sehr laut' }),
        }),
        (k) => {
          const dia = B.grundton(k, { hoch: 4 }) + 2;
          const zeile = (a, b) => notenbild(k, [[a, '', '', '', '', b].map((deko) => ({ d: 1, dia, deko }))]).zeile.takte[0];
          return {
            text: 'Die **Gabel**, die sich öffnet, heißt lauter werden. Die sich schließt, leiser werden. Statt der Gabel steht manchmal cresc. für lauter und dim. für leiser.',
            bild: notenbild(k, [zeile('!<(!', '!<)!'), zeile('!>(!', '!>)!')], { breite: 300, scale: 1.2 }),
            hoeren: [
              { text: 'Lauter', klang: { ...zeichenKlang(midi(dia), HOERBAR.auf) } },
              { text: 'Leiser', klang: { ...zeichenKlang(midi(dia), HOERBAR.zu), spuren: zeichenKlang(midi(dia), HOERBAR.zu).spuren.map((s) => ({ ...s, noten: s.noten.map((n) => ({ ...n, i: n.i + 6 })) })) } },
            ],
          };
        },
        (k) => ({
          text: ['Ein kleiner Bogen mit Punkt heißt **Fermate**: aushalten, bis der Dirigent abwinkt.', '**rit.** heißt langsamer werden, **a tempo** wieder im alten Tempo.'],
          bild: notenbild(k, [['', '', '"^rit."', ''].map((deko, i) => ({ d: 1, dia: B.grundton(k, { hoch: 4 }) + [2, 3, 1, 0][i], deko })), [{ d: 4, dia: B.grundton(k, { hoch: 4 }), deko: '!fermata!' }]], { breite: 260, scale: 1.3 }),
        }),
        (k) => ({
          text: 'Ein **Komma** über der Zeile heißt: hier atmen.',
          bild: notenbild(k, [['', '!breath!', '', ''].map((deko, i) => ({ d: 1, dia: B.grundton(k, { hoch: 4 }) + [0, 2, 3, 1][i], deko }))], { breite: 200, scale: 1.5 }),
        }),
      ],
      neu: (k) => zeichenFrage(k, ZEICHEN),
      frei: [
        { id: 'zeichen-hoeren', titel: 'Welches Zeichen hörst du?', was: 'Ein Ton wird mehrmals gespielt und verändert sich. Du wählst das passende Zeichen.', neu: zeichenHoeren },
        {
          id: 'zeichen-selten',
          titel: 'Seltenere Zeichen',
          was: 'Punkt, Strich und Akzent über oder unter der Note.',
          wissen: [
            (k) => {
              const g = B.grundton(k, { hoch: 4 });
              const dias = [g, g + 1, g + 2, g + 1];
              const bild = (id) => notenbild(k, [dias.map((dia) => ({ d: 1, dia, deko: SELTEN[id].alle }))], { breite: 200, scale: 1.4 });
              return { text: 'Ein **Punkt** über oder unter der Note heißt: kurz singen, mit kleinen Lücken. Verwechsle ihn nicht mit dem Punkt **hinter** der Note, der sie länger macht.', bild: bild('punkt'), hoeren: [{ text: 'Anhören', klang: seltenKlang(dias.map(midi), 'punkt') }] };
            },
            (k) => {
              const g = B.grundton(k, { hoch: 4 });
              const dias = [g, g + 1, g + 2, g + 1];
              return { text: 'Ein kleiner **Strich** heißt: breit singen und ganz aushalten.', bild: notenbild(k, [dias.map((dia) => ({ d: 1, dia, deko: SELTEN.strich.alle }))], { breite: 200, scale: 1.4 }), hoeren: [{ text: 'Anhören', klang: seltenKlang(dias.map(midi), 'strich') }] };
            },
            (k) => {
              const g = B.grundton(k, { hoch: 4 });
              const dias = [g, g + 1, g + 2, g + 1];
              return { text: 'Ein kleiner Keil heißt **Akzent**: den Anfang des Tons betonen.', bild: notenbild(k, [dias.map((dia) => ({ d: 1, dia, deko: SELTEN.akzent.alle }))], { breite: 200, scale: 1.4 }), hoeren: [{ text: 'Anhören', klang: seltenKlang(dias.map(midi), 'akzent') }] };
            },
          ],
          neu: (k) => {
            if (Math.random() < 0.6) return { ...zeichenFrage(k, SELTEN), tipp: null };
            // umgekehrt: zur Bedeutung das Bild
            const id = waehle(Object.keys(SELTEN));
            const g = zeichenbild(k, SELTEN[id]).zeile.takte[0].map((n) => n.dia);
            return {
              frage: `In welchem Bild sollst du ${{ punkt: 'kurz singen, mit kleinen Lücken', strich: 'breit singen und ganz aushalten', akzent: 'den Anfang jedes Tons betonen' }[id]}?`,
              optionen: mische(Object.keys(SELTEN)).map((x) => ({ ...notenbild(k, [g.map((dia) => ({ d: 1, dia, deko: SELTEN[x].alle }))]), wert: x, breite: 190, scale: 1.25 })),
              spalten: 1,
              loesung: id,
              warum: `${SELTEN[id].name}. Das heißt: ${SELTEN[id].tu[0].toLowerCase()}${SELTEN[id].tu.slice(1)}.`,
              nachher: seltenKlang(g.map(midi), id),
              klangAnders: true,
              antwort: id,
              kennung: 'b' + id,
            };
          },
        },
      ],
    },
    TEMPO_WOERTER,
  ],
};
