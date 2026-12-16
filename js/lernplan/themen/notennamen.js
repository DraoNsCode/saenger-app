// Thema 5: Notennamen
import { STIMMEN, midi, notenname, zufall, waehle, mische, B, notenbild, satzbild, zeilenKlang, texte, schluesselVon } from './gemeinsam.js';
import { NAMEN, SCHLUESSEL_NAME, ANDERER_SCHLUESSEL } from '../../musik.js';
import { tonname } from '../zeile.js';
import { diaAusPosIn, posAusDiaIn, bereichPos, bereichImSchluessel, zaehlText as zaehlTextAlt, ortText as ortTextAlt, MERKNOTEN } from '../../uebungen/namen.js';
import { WOERTER, wortPositionen, ablenkungen } from '../../uebungen/notenname.js';
import { TASTEN_ORT } from '../../uebungen/klavier.js';
import { WO, ROLLEN } from './chorblatt.js';

// „Notensystem“ wird auf dem neuen Weg nie erklärt, die fünf Linien schon
const einfach = (t) => t.replace(/dem (?:Notens|S)ystem/g, 'den fünf Linien');
const ortText = (...x) => einfach(ortTextAlt(...x));
const zaehlText = (...x) => einfach(zaehlTextAlt(...x));

const merk = (k) => MERKNOTEN[schluesselVon(k)].slice(0, 2).map((m) => m.pos); // Violin: g und c, Bass: f und c
const merkDias = (k) => ({ treble: [32, 28], bass: [24, 28] })[schluesselVon(k)];

// ---------- Der nächste Name ----------

function naechsterName(k, weiten) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  const n = waehle(weiten) * waehle([1, -1]);
  const start = zufall(a + Math.max(0, -n), b - Math.max(0, n));
  const ziel = start + n;
  const takte = [[{ d: 2, dia: start, oben: notenname(start) }, { d: 2, dia: ziel }]];
  const richtung = n > 0 ? 'hinauf' : 'hinunter';
  const schritte = Array.from({ length: Math.abs(n) + 1 }, (_, i) => notenname(start + i * Math.sign(n)));
  return {
    frage: 'Wie heißt die zweite Note?',
    tipp: n > 0 ? 'Es geht hinauf. Zähl weiter: c d e f g a h, dann wieder c.' : 'Es geht hinunter. Zähl rückwärts: h a g f e d c, dann wieder h.',
    bild: notenbild(k, takte, { breite: 160, scale: 1.7 }),
    optionen: texte(NAMEN),
    spalten: 4,
    loesung: notenname(ziel),
    warum: Math.abs(n) === 1 ? `Ein Schritt ${richtung}: ${n > 0 ? 'Über' : 'Unter'} dem ${notenname(start)} steht das ${notenname(ziel)}.` : `Zähl Linien und Zwischenräume ${richtung}: ${schritte.join(', ')}.`,
    nachher: zeilenKlang(takte),
    kennung: `${start}:${n}`,
  };
}

// ---------- Wie heißt die Note? ----------

function notenAufgabe(schluessel, pos) {
  const dia = diaAusPosIn(schluessel, pos);
  const takte = [[{ d: 4, dia }]];
  return {
    frage: 'Wie heißt die Note?',
    tipp: 'Such zuerst die nächste Merknote. Von dort zählst du Linien und Zwischenräume ab.',
    bild: notenbild({}, takte, { schluessel, breite: 120, scale: 1.9 }),
    optionen: texte(NAMEN),
    spalten: 4,
    loesung: notenname(dia),
    warum: zaehlText(schluessel, pos),
    nachher: zeilenKlang(takte),
    kennung: String(pos),
  };
}
// Erst die zwei Merknoten, dann ihre Nachbarn, dann alle Noten der Stimme. Keine Note zweimal.
function wieHeisst(k, um) {
  const s = schluesselVon(k);
  const schon = (um.runde.schon ??= new Set());
  const [von, bis] = bereichPos(k.stimme, 'leicht');
  const innen = (p) => p >= von && p <= bis && !schon.has(p);
  const m = merk(k);
  const alle = Array.from({ length: bis - von + 1 }, (_, i) => von + i);
  const stufen = [m, m.flatMap((p) => [p - 1, p + 1]), alle];
  const reihenfolge = um.nr < 2 ? [0, 1, 2] : um.nr < 5 ? [1, 2] : [2];
  for (const i of reihenfolge) {
    const frei = stufen[i].filter(innen);
    if (!frei.length) continue;
    const p = waehle(frei);
    schon.add(p);
    return notenAufgabe(s, p);
  }
  schon.clear();
  return wieHeisst(k, um);
}

// ---------- Klaviertasten ----------

const cUnter = (m) => m - (((m % 12) + 12) % 12);
function tastenAufgabe(k) {
  const [von, bis] = bereichPos(k.stimme, 'leicht');
  const dia = diaAusPosIn(schluesselVon(k), zufall(von, bis));
  const m = midi(dia);
  const takte = [[{ d: 4, dia }]];
  const name = notenname(dia);
  return {
    art: 'taste',
    frage: 'Welche Taste gehört zu dieser Note?',
    tipp: 'Das c liegt links neben den zwei schwarzen Tasten.',
    bild: notenbild(k, takte, { breite: 120, scale: 1.7 }),
    tasten: { von: cUnter(m), bis: cUnter(m) + 11 },
    ziel: [m],
    loesungText: name,
    warum: `Die Note ist ein ${name}. ${TASTEN_ORT[name]}`,
    kennung: String(dia),
    antwort: name,
  };
}
function schwarzeTaste(k) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (;;) {
    const dia = zufall(a, b);
    const vorz = waehle([1, -1]);
    const st = ((dia % 7) + 7) % 7;
    // e und h haben mit Kreuz, c und f mit Be keine schwarze Taste
    if ((vorz === 1 && [2, 6].includes(st)) || (vorz === -1 && [0, 3].includes(st))) continue;
    const m = midi(dia) + vorz;
    const name = tonname(dia, vorz);
    const takte = [[{ d: 4, dia, vorz }]];
    return {
      art: 'taste',
      frage: 'Welche Taste gehört zu dieser Note?',
      hinweis: 'Das Vorzeichen führt zu einer schwarzen Taste.',
      bild: notenbild(k, takte, { breite: 130, scale: 1.7 }),
      tasten: { von: cUnter(m), bis: cUnter(m) + 11 },
      ziel: [m],
      loesungText: name,
      warum: `Die Note heißt **${name}**: die schwarze Taste ${vorz === 1 ? 'rechts' : 'links'} neben dem ${notenname(dia)}.`,
      kennung: `${dia}${vorz}`,
      antwort: name,
    };
  }
}

// ---------- „Ab dem a, bitte“ ----------

function abDem(k, schluessel = schluesselVon(k)) {
  const eigen = schluessel === schluesselVon(k);
  const [von, bis] = eigen ? STIMMEN[k.stimme].bereich : bereichImSchluessel(schluessel).map((p) => diaAusPosIn(schluessel, p));
  for (;;) {
    const start = zufall(von, bis);
    const g = [start];
    while (g.length < 8) g.push(g[g.length - 1] + waehle([1, -1, 1, -1, 2, -2, 3, -3]));
    if (g.some((x) => x < von || x > bis)) continue;
    const namen = g.map(notenname);
    const einmal = namen.map((_, i) => i).filter((i) => i > 0 && namen.indexOf(namen[i]) === namen.lastIndexOf(namen[i]));
    if (!einmal.length) continue;
    const i = waehle(einmal);
    const takte = [g.slice(0, 4), g.slice(4)].map((t) => t.map((dia) => ({ d: 1, dia })));
    const pos = posAusDiaIn(schluessel, g[i]);
    return {
      art: 'noten',
      frage: `Ab dem ${namen[i]}, bitte.`,
      hinweis: `Tipp auf das ${namen[i]}.`,
      tipp: `Das ${namen[i]} steht ${ortText(pos)}.`,
      bild: notenbild(k, takte, { schluessel, takt: '4/4', breite: 300, scale: 1.25 }),
      ziel: [i],
      moeglich: g.map((_, j) => j),
      warum: (paar) => `Du hast das ${namen[paar[1]]} angetippt. Das ${namen[i]} steht ${ortText(pos)}.`,
      nachher: { ...zeilenKlang(takte), spuren: zeilenKlang(takte).spuren.map((s) => ({ ...s, noten: B.ab(s.noten, i) })) },
      kennung: `${g.join()}:${i}`,
      antwort: namen[i],
    };
  }
}
function abDemChor(k) {
  const v = ROLLEN.indexOf(k.stimme);
  for (;;) {
    const anfang = waehle([0, 2]);
    const satz = B.takte(waehle(B.SAETZE.filter((s) => s.takt === '4/4')), anfang, anfang + 2);
    const noten = satz[k.stimme].flat();
    const namen = noten.map((n) => notenname(n.dia));
    const einmal = namen.map((_, i) => i).filter((i) => namen.indexOf(namen[i]) === namen.lastIndexOf(namen[i]));
    if (!einmal.length) continue;
    const i = waehle(einmal);
    const pos = posAusDiaIn(schluesselVon(k), noten[i].dia);
    return {
      art: 'noten',
      v,
      alleStimmen: true,
      frage: `${STIMMEN[k.stimme].name}, ab dem ${namen[i]}, bitte.`,
      hinweis: `Tipp in deiner Stimme auf das ${namen[i]}.`,
      bild: satzbild(satz, { breite: 300, scale: 1.25 }),
      ziel: [i],
      warum: (paar) =>
        paar[0] !== v
          ? `Diese Note gehört zum ${STIMMEN[ROLLEN[paar[0]]].name}. Deine Stimme steht hier: ${WO[k.stimme]}.`
          : `Du hast das ${namen[paar[1]]} angetippt. Das ${namen[i]} steht ${ortText(pos)}.`,
      nachher: { tempo: 76, spuren: B.satzSpuren(satz, { eigene: k.stimme }) },
      kennung: JSON.stringify([noten, i]),
      antwort: namen[i],
    };
  }
}

export default {
  id: 'notennamen',
  teil: 'A',
  titel: 'Notennamen',
  ziel: 'Du kannst die Noten deiner Stimme benennen.',
  stationen: [
    {
      id: 'naechster-name',
      titel: 'Der nächste Name',
      was: 'Eine Note hat schon ihren Namen. Wie heißt die daneben?',
      wissen: [
        (k) => {
          const c = B.grundton(k, { hoch: 7 });
          const takte = [Array.from({ length: 8 }, (_, i) => ({ d: 1, dia: c + i, unten: notenname(c + i) }))];
          return {
            text: 'Es gibt sieben Namen: **c, d, e, f, g, a, h**. Danach beginnt es wieder mit c. Von einer Linie zum nächsten Zwischenraum geht es einen Namen weiter.',
            bild: notenbild(k, takte, { breite: 290, scale: 1.3 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 100 }) }],
          };
        },
      ],
      neu: (k) => naechsterName(k, [1]),
      frei: [{ id: 'name-spruenge', titel: 'Auch Sprünge', was: 'Die zweite Note steht weiter weg. Du zählst mehrere Namen weiter.', neu: (k) => ({ ...naechsterName(k, [2, 2, 3, 4]), tipp: null }) }],
    },
    {
      id: 'notenname',
      titel: 'Wie heißt die Note?',
      was: 'Du siehst eine Note und nennst ihren Namen.',
      reihe: true, // erst die Merknoten, dann nach und nach die anderen
      wissen: [
        (k) => {
          const violin = schluesselVon(k) === 'treble';
          const dia = violin ? 32 : 24;
          return {
            text: violin
              ? 'Der Schlüssel am Anfang legt einen Namen fest. Deiner ist der **Violinschlüssel**. Er kreist um die Linie, auf der das **g** steht.'
              : 'Der Schlüssel am Anfang legt einen Namen fest. Deiner ist der **Bassschlüssel**. Seine zwei Punkte stehen über und unter der Linie, auf der das **f** steht.',
            bild: notenbild(k, [[{ d: 4, dia, oben: violin ? 'g' : 'f' }]], { breite: 120, scale: 1.9 }),
          };
        },
        (k) => {
          const violin = schluesselVon(k) === 'treble';
          const [a, b] = merkDias(k);
          return {
            text: violin
              ? 'Merk dir zuerst zwei Noten: **g** und **c**. Das c steht unter den fünf Linien auf einem eigenen kurzen Strich, einer **Hilfslinie**. Die anderen findest du von dort aus.'
              : 'Merk dir zuerst zwei Noten: **f** und **c**. Das c steht über den fünf Linien auf einem eigenen kurzen Strich, einer **Hilfslinie**. Die anderen findest du von dort aus.',
            bild: notenbild(k, [[{ d: 2, dia: a, unten: notenname(a) }, { d: 2, dia: b, unten: notenname(b) }]], { breite: 170, scale: 1.7 }),
          };
        },
      ],
      neu: wieHeisst,
      frei: [
        {
          id: 'ganzes-system',
          titel: 'Das ganze Notensystem',
          was: 'Auch Noten, die deine Stimme selten singt.',
          neu: (k) => ({ ...notenAufgabe(schluesselVon(k), waehle([zufall(-4, 12), zufall(0, 8), waehle([-4, -3, -2, 10, 11, 12])])), tipp: null }),
        },
        {
          id: 'notenwoerter',
          titel: 'Notenwörter',
          was: 'Die Noten ergeben ein Wort, zum Beispiel „Gehege“.',
          neu: (k) => {
            const wort = waehle(WOERTER);
            const dias = wortPositionen(k.stimme, wort).map((p) => diaAusPosIn(schluesselVon(k), p));
            const takte = [dias.map((dia) => ({ d: 1, dia }))];
            return {
              frage: 'Welches Wort ergeben die Noten?',
              bild: notenbild(k, takte, { breite: 90 + 34 * dias.length, scale: 1.4 }),
              optionen: mische([wort, ...ablenkungen(wort)]).map((w) => ({ text: w, wert: w })),
              spalten: 1,
              loesung: wort,
              warum: `Die Noten heißen ${wort.toLowerCase().split('').join(', ')}.`,
              nachher: zeilenKlang(takte, { tempo: 100 }),
            };
          },
        },
        {
          id: 'note-taste',
          titel: 'Note und Taste',
          was: 'Du siehst eine Note und tippst die passende Klaviertaste.',
          wissen: [
            {
              text: 'Am Klavier stehen die schwarzen Tasten in Zweier- und Dreiergruppen. Links neben jeder **Zweiergruppe** liegt ein **c**. Von dort geht es auf den weißen Tasten weiter: d, e, f …',
              klavier: { von: 60, bis: 76, an: [60, 72] },
            },
          ],
          neu: tastenAufgabe,
        },
        {
          id: 'schwarze-tasten',
          titel: 'Schwarze Tasten',
          was: 'Kreuz und Be auf dem Klavier finden.',
          ab: 'kreuz-be',
          wissen: [
            { text: 'Ein **Kreuz** führt zur schwarzen Taste rechts neben der weißen: von f zu **fis**.', klavier: { von: 60, bis: 71, an: [66] } },
            { text: 'Ein **Be** führt zur schwarzen Taste links neben der weißen: von h zu **b**. Jede schwarze Taste hat deshalb zwei Namen.', klavier: { von: 60, bis: 71, an: [70] } },
          ],
          neu: schwarzeTaste,
        },
      ],
    },
    {
      id: 'ab-dem',
      titel: '„Ab dem a, bitte“',
      was: 'Du suchst eine Note in einer ganzen Zeile und tippst sie an.',
      neu: (k) => abDem(k),
      frei: [
        { id: 'ab-dem-chor', titel: 'Mit allen vier Stimmen', was: 'Du suchst die Note in deiner Stimme, zwischen den anderen.', neu: abDemChor },
        {
          id: 'anderer-schluessel',
          titel: 'Im anderen Schlüssel',
          was: 'Frauen im Bassschlüssel, Männer im Violinschlüssel.',
          wissen: [
            (k) => {
              const s = ANDERER_SCHLUESSEL[schluesselVon(k)];
              const violin = s === 'treble';
              const dias = violin ? [32, 28] : [24, 28];
              return {
                text: `So liest du mit, was die anderen singen: Im **${SCHLUESSEL_NAME[s]}** ${violin ? 'kreist der Schlüssel um die Linie mit dem **g**. Das c steht auf der ersten Hilfslinie darunter.' : 'stehen die zwei Punkte über und unter der Linie mit dem **f**. Das c steht auf der ersten Hilfslinie darüber.'}`,
                bild: notenbild(k, [dias.map((dia) => ({ d: 2, dia, unten: notenname(dia) }))], { schluessel: s, breite: 170, scale: 1.7 }),
              };
            },
          ],
          neu: (k) => ({ ...abDem(k, ANDERER_SCHLUESSEL[schluesselVon(k)]), tipp: null }),
        },
      ],
    },
  ],
};
