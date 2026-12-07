// Etappe 5, „Welche Ziffer?“. Vorschlag von Claude vom 26.11.2026, umgesetzt, nicht entschieden (LERNWEG.md).
// Gelesen wird in C-Dur, die 1 ist das c (Vorzeichen kommen erst in Etappe 10). Die obere 1 bleibt die 1.
// leicht: nötige Station, die 1 steht als erste Note da. schwer: freiwillig, nur die Note, die 1 ist das c.
// mittel: Spätblüher ab Etappe 10 (Claudes Wahl, 08.12.2026): Dur mit bis zu drei Vorzeichen, die 1 aus den Vorzeichen finden.
import { STIMMEN, abcTon, midi, zufall, waehle } from '../musik.js';
import { kopf } from '../noten.js';
import { spieleFolge } from '../klang.js';
import { notenname, diaAusPosIn } from './namen.js';
import { ziffer } from './ziffern.js';
import { C_POS } from './tonleiter.js';
import { TONARTEN, KREUZ, BE, KREUZ_FOLGE, BE_FOLGE, kopfMitTonart } from './vorzeichen.js';

let letzte = null;

// Spätblüher „Ziffern in anderen Tonarten“: Lage der Dur-1 über dem c (diatonisch) und die Buchstaben mit Vorzeichen
const DUR_ABSTAND = { g: 4, d: 1, a: 5, f: 3, b: 6, es: 2 };
const KREUZ_TOENE = ['f', 'c', 'g', 'd'];
const BE_TOENE = ['h', 'e', 'a', 'd'];
let letzteTonart = null;

export function tonartName(t) {
  return t.dur[0].toUpperCase() + t.dur.slice(1) + '-Dur';
}

function inTonart(k) {
  const s = STIMMEN[k.stimme].schluessel;
  let t;
  do t = waehle(TONARTEN.filter((x) => x.zahl <= 3));
  while (t === letzteTonart);
  letzteTonart = t;
  // Die Tonleiter von der 1 bis zur oberen 1 so legen, dass sie möglichst mitten im System steht
  const abstand = DUR_ABSTAND[t.dur];
  const p1 = [C_POS[s] + abstand, C_POS[s] + abstand - 7].sort((a, b) => Math.abs(a - 0.5) - Math.abs(b - 0.5))[0];
  let j;
  do j = zufall(0, 7);
  while (j === letzte);
  letzte = j;
  const kreuz = t.art === 'kreuz';
  const vorz = new Set((kreuz ? KREUZ_TOENE : BE_TOENE).slice(0, t.zahl));
  const name = (x) => {
    const n = notenname(diaAusPosIn(s, p1 + x));
    return vorz.has(n) ? (kreuz ? KREUZ : BE)[n] : n;
  };
  const klang = (x) => {
    const d = diaAusPosIn(s, p1 + x);
    return midi(d) + (vorz.has(notenname(d)) ? (kreuz ? 1 : -1) : 0);
  };
  const liste = (kreuz ? KREUZ_FOLGE : BE_FOLGE).slice(0, t.zahl).join(', ');
  const regel = kreuz
    ? `${t.zahl === 1 ? `Das Kreuz ist ${liste}` : `Die Kreuze sind ${liste}. Das letzte Kreuz ist ${KREUZ_FOLGE[t.zahl - 1]}`}, die 7. Einen Halbton höher liegt die 1: ${t.dur}.`
    : t.zahl === 1
      ? 'Ein einzelnes Be heißt: Die 1 ist f.'
      : `Die Be sind ${liste}. Das vorletzte Be ist ${BE_FOLGE[t.zahl - 2]}: Das ist die 1.`;
  const zaehlen = Array.from({ length: j + 1 }, (_, x) => `${ziffer(x)} ${name(x)}`).join(' · ');
  return {
    frage: 'Welche Ziffer hat die Note?',
    hinweis: 'Finde zuerst die 1 aus den Vorzeichen. Dann zähl von der 1 hinauf.',
    bild: { abc: kopfMitTonart(s, t.abc) + `x2 ${abcTon(diaAusPosIn(s, p1 + j))}4 x2 |]`, breite: 200, scale: 1.8 },
    optionen: Array.from({ length: 7 }, (_, x) => ({ text: String(x + 1), wert: String(x + 1) })),
    spalten: 4,
    loesung: ziffer(j),
    warum: `${regel} Die Note ist das ${name(j)}. Von der 1 (${t.dur}) hinauf gezählt: ${zaehlen}.${j === 7 ? ' Die obere 1 bleibt die 1.' : ''}`,
    nachher: () => spieleFolge(Array.from({ length: j + 1 }, (_, x) => ({ midi: klang(x), schlaege: x === j ? 1.5 : 0.5 })), { tempo: 90 }),
    stufeIndex: j, // für die Prüfung
    tonart: t,
  };
}

export default {
  id: 'ziffer-lesen',
  titel: 'Welche Ziffer?',
  themaId: 'ziffern',
  aufgaben: 8,
  stufen: {
    leicht: 'Die 1 steht daneben',
    mittel: 'In anderen Tonarten',
    schwer: 'Nur die Note, die 1 ist das c',
  },
  erklaerung: [
    'In C-Dur ist das **c** die **1**. Von dort zählst du die Tonleiter hinauf: c ist 1, d ist 2, e ist 3, f ist 4, g ist 5, a ist 6, h ist 7.',
    'Das nächste c ist wieder die **1**, die obere 1.',
    'Ziffern sagen dir, wo ein Ton in der Tonleiter steht. Das hilft dir, Töne sicher zu treffen. Die meisten Lieder enden auf der 1.',
    'In anderen Tonarten (wenn du die Vorzeichen kennst, Etappe 10): Finde zuerst die 1 aus den Vorzeichen. Von dort zählst du genauso hinauf, die Vorzeichen ändern am Zählen nichts.',
  ],
  neu(stufe, k) {
    if (stufe === 'mittel') return inTonart(k);
    const s = STIMMEN[k.stimme].schluessel;
    const c = C_POS[s];
    let j;
    do j = zufall(stufe === 'leicht' ? 1 : 0, 7);
    while (j === letzte);
    letzte = j;
    const d1 = diaAusPosIn(s, c);
    const d2 = diaAusPosIn(s, c + j);
    const z = ziffer(j);
    const zaehlen = Array.from({ length: j + 1 }, (_, x) => `${ziffer(x)} ${notenname(diaAusPosIn(s, c + x))}`).join(' · ');
    const abc =
      stufe === 'leicht'
        ? kopf({ schluessel: s }) + `x "_1"${abcTon(d1)}2 ${abcTon(d2)}2 x |]`
        : kopf({ schluessel: s }) + `x2 ${abcTon(d2)}4 x2 |]`;
    return {
      frage: stufe === 'leicht' ? 'Die erste Note ist die 1. Welche Ziffer hat die zweite?' : 'Welche Ziffer hat die Note?',
      hinweis: stufe === 'schwer' ? 'In C-Dur ist das c die 1.' : null,
      bild: { abc, breite: 180, scale: 1.8 },
      optionen: Array.from({ length: 7 }, (_, x) => ({ text: String(x + 1), wert: String(x + 1) })),
      spalten: 4,
      loesung: z,
      warum: `Die Note ist das ${notenname(d2)}. Von der 1 (c) hinauf gezählt: ${zaehlen}.${j === 7 ? ' Die obere 1 bleibt die 1.' : ''}`,
      nachher: () => spieleFolge(Array.from({ length: j + 1 }, (_, x) => ({ midi: midi(diaAusPosIn(s, c + x)), schlaege: x === j ? 1.5 : 0.5 })), { tempo: 90 }),
      stufeIndex: j, // für die Prüfung
    };
  },
};
