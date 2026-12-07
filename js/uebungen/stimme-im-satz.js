// Etappe 9, „Deine Stimme im Satz“ (LERNWEG.md, Etappe 9: „die eigene Stimme im Satz hören“). Claudes Wahl vom
// 08.12.2026: Ein kurzer vierstimmiger Satz erklingt zweimal. Beim zweiten Mal singt die eigene Stimme bei einem
// Akkord einen anderen Ton (einen Schritt höher oder tiefer). Bei welchem? So übt man, die eigene Stimme aus dem
// Zusammenklang herauszuhören, wie im Chor.
// leicht: Die eigene Stimme klingt lauter und als Klavier, die anderen leise als Orgel. schwer: alle gleich laut.
// Die Sätze sind kurze Kadenzen in C-Dur und a-Moll, damit das Notenbild ohne Vorzeichen auskommt (in Moll das gis).
// Freiwillig, die Stationen hängen an „Der Einsatzton“ (js/lernweg.js, „an“). Die Lieder aus dem Chorliederbuch
// eignen sich (noch) nicht: zu wenige sind übertragen, und sie liegen nur für Angemeldete im Netz.
import { STIMMEN, abcTon, waehle } from '../musik.js';
import { kopf } from '../noten.js';
import { ton, audio } from '../klang.js';

const ROLLEN = ['S', 'A', 'T', 'B'];

// Je Akkord [Sopran, Alt, Tenor, Bass] als MIDI-Nummern, klingend (der Tenor steht im Bassschlüssel, wie im Chor).
// Alle Töne liegen im Tonraum der Stimme (js/musik.js, STIMMEN.bereich).
export const SAETZE = [
  { name: 'I–IV–V–I in C-Dur', moll: false, akkorde: [[72, 67, 64, 48], [72, 69, 65, 53], [71, 67, 62, 55], [72, 67, 64, 48]] },
  { name: 'I–vi–IV–V in C-Dur', moll: false, akkorde: [[76, 67, 64, 48], [76, 69, 60, 57], [77, 69, 60, 53], [74, 67, 59, 55]] },
  { name: 'I–IV–I–V in C-Dur', moll: false, akkorde: [[67, 64, 60, 48], [69, 65, 60, 53], [67, 64, 60, 48], [67, 62, 59, 55]] },
  { name: 'i–iv–V–i in a-Moll', moll: true, akkorde: [[69, 64, 60, 45], [69, 65, 62, 50], [68, 64, 59, 52], [69, 64, 60, 45]] },
];

const DUR_TOENE = [0, 2, 4, 5, 7, 9, 11];
const MOLL_TOENE = [9, 11, 0, 2, 4, 5, 8]; // harmonisches a-Moll, wie im Chor mit gis
const NAME = { 0: 'c', 2: 'd', 4: 'e', 5: 'f', 7: 'g', 8: 'gis', 9: 'a', 11: 'h' };
const STUFE = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 8: 4, 9: 5, 11: 6 };

export function tonName(m) {
  return NAME[((m % 12) + 12) % 12];
}

// MIDI-Nummer als ABC-Note (nur die Töne, die in den Sätzen vorkommen können)
export function abcAusMidi(m) {
  const pc = ((m % 12) + 12) % 12;
  const dia = (Math.floor(m / 12) - 1) * 7 + STUFE[pc];
  return (pc === 8 ? '^' : '') + abcTon(dia);
}

// Der Nachbarton in der Tonleiter des Satzes, nach oben (+1) oder unten (-1)
export function nachbar(m, richtung, moll) {
  const toene = moll ? MOLL_TOENE : DUR_TOENE;
  for (let x = m + richtung; Math.abs(x - m) <= 2; x += richtung) if (toene.includes(((x % 12) + 12) % 12)) return x;
  return null;
}

// Grenzen des Tonraums als MIDI (aus der diatonischen Zählung in STIMMEN.bereich)
function grenzen(rolle) {
  const halb = [0, 2, 4, 5, 7, 9, 11];
  const m = (dia) => 12 * (Math.floor(dia / 7) + 1) + halb[((dia % 7) + 7) % 7];
  return STIMMEN[rolle].bereich.map(m);
}

let letzte = null;

// Eine Aufgabe als reine Daten (für die Prüfung ohne Klang): welcher Satz, welcher Akkord, welcher neue Ton
export function aufgabe(rolle) {
  const v = ROLLEN.indexOf(rolle);
  const [tief, hoch] = grenzen(rolle);
  for (let versuch = 0; versuch < 50; versuch++) {
    const satz = waehle(SAETZE);
    const i = waehle([0, 1, 2, 3]);
    if (letzte && letzte.satz === satz && letzte.i === i) continue;
    const alt = satz.akkorde[i][v];
    for (const richtung of waehle([[1, -1], [-1, 1]])) {
      const neu = nachbar(alt, richtung, satz.moll);
      if (neu == null || neu < tief || neu > hoch) continue;
      // nicht auf einen Ton, den eine andere Stimme im selben Akkord schon singt (er ginge im Klang unter)
      if (satz.akkorde[i].some((x, j) => j !== v && x % 12 === neu % 12)) continue;
      letzte = { satz, i };
      const linie = satz.akkorde.map((a) => a[v]);
      const geaendert = linie.map((x, j) => (j === i ? neu : x));
      return { satz, i, alt, neu, linie, geaendert, v };
    }
  }
  throw new Error('Keine passende Aufgabe gefunden');
}

const SCHLAG = 0.95; // Sekunden je Akkord
const PAUSE = 1.1; // zwischen den beiden Durchgängen

function spieleSatz(akkorde, v, t0, laut) {
  akkorde.forEach((akk, i) => {
    akk.forEach((m, j) => {
      const eigene = j === v;
      if (laut) ton(m, t0 + i * SCHLAG, SCHLAG * 0.95, eigene ? { art: 'klavier', staerke: 0.85 } : { art: 'orgel', staerke: 0.16 });
      else ton(m, t0 + i * SCHLAG, SCHLAG * 0.92, { art: 'orgel', staerke: 0.3 });
    });
  });
  return t0 + akkorde.length * SCHLAG;
}

export default {
  id: 'stimme-im-satz',
  titel: 'Deine Stimme im Satz',
  themaId: 'zusammenklang',
  aufgaben: 8,
  stufen: {
    leicht: 'Lauter als die anderen',
    schwer: 'Alle gleich laut',
  },
  erklaerung: [
    'Im Chor singst du deine Stimme, während die anderen gleichzeitig etwas anderes singen. Dabei hilft es, die eigene Stimme im **Zusammenklang** herauszuhören.',
    'Hier erklingt ein kurzer Satz für vier Stimmen mit vier Akkorden, und zwar **zweimal**. Beim zweiten Mal singt deine Stimme bei **einem** Akkord einen anderen Ton. Bei welchem?',
    'Achte nur auf deine Stimme. Im Bild siehst du ihre vier Töne, so wie sie beim ersten Mal klingen.',
    'Zuerst klingt deine Stimme lauter als die anderen. In der schwereren Station klingen alle gleich laut, so wie im Chor.',
  ],
  neu(stufe, k) {
    const rolle = ROLLEN.includes(k.stimme) ? k.stimme : 'S';
    const a = aufgabe(rolle);
    const laut = stufe !== 'schwer';
    const zweite = a.satz.akkorde.map((akk, i) => akk.map((m, j) => (i === a.i && j === a.v ? a.neu : m)));
    const spiele = () => {
      const t0 = audio().currentTime + 0.1;
      const ende = spieleSatz(a.satz.akkorde, a.v, t0, laut);
      spieleSatz(zweite, a.v, ende + PAUSE, laut);
    };
    const schluessel = STIMMEN[rolle].schluessel;
    const noten = a.linie.map((m, j) => `"^${j + 1}"${abcAusMidi(m)}`).join(' ');
    const richtung = a.neu > a.alt ? 'höher' : 'tiefer';
    const vergleich = `Bei Akkord ${a.i + 1} war dein Ton beim zweiten Mal ein ${tonName(a.neu)}, beim ersten Mal ein ${tonName(a.alt)}, also einen Schritt ${richtung}.`;
    return {
      frage: 'Bei welchem Akkord singt deine Stimme beim zweiten Mal einen anderen Ton?',
      hinweis: laut ? 'Deine Stimme ist die laute mit Klavierklang. Die anderen Stimmen klingen leise, wie eine Orgel.' : 'Alle Stimmen klingen gleich laut.',
      bild: { abc: kopf({ schluessel }) + `${noten} |]`, breite: 220, scale: 1.6 },
      klang: spiele,
      klangAuto: true,
      optionen: [1, 2, 3, 4].map((n) => ({ text: String(n), wert: String(n) })),
      spalten: 4,
      loesung: String(a.i + 1),
      warum: `${vergleich} Zum Vergleich hörst du jetzt deine Stimme allein, erst wie beim ersten, dann wie beim zweiten Mal.`,
      nachherText: `${vergleich} Zum Vergleich hörst du jetzt deine Stimme allein, erst wie beim ersten, dann wie beim zweiten Mal.`,
      nachher: () => {
        const t0 = audio().currentTime + 0.1;
        a.linie.forEach((m, j) => ton(m, t0 + j * 0.6, 0.55, { art: 'klavier', staerke: 0.7 }));
        a.geaendert.forEach((m, j) => ton(m, t0 + 3.2 + j * 0.6, 0.55, { art: 'klavier', staerke: 0.7 }));
      },
      aufgabe: a, // für die Prüfung
    };
  },
};
