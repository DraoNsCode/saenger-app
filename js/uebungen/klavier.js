// Etappe 3, „Taste am Klavier“ (LERNWEG.md, „Stationen der Etappe 3“, von Daniel vorläufig angenommen am 26.11.2026).
// Nur weiße Tasten; die schwarzen bekommen ihre Namen mit den Vorzeichen in Etappe 10 (Claudes Wahl, von Daniel überlassen,
// ENTSCHEIDUNGEN.md, „Etappe 3“). Jede Taste mit dem richtigen Namen zählt, egal in welcher Oktave („Der Buchstabe reicht“).
// leicht: nötige Station, vom Namen zur Taste. schwer: freiwillig, von der Note im Notenbild zur Taste.
// mittel: Spätblüher ab Etappe 10 (Claudes Wahl, 08.12.2026): die schwarzen Tasten mit ihren Namen (fis, b …).
// Kreuz heißt die Taste rechts daneben, Be links daneben; jede schwarze Taste hat damit zwei Namen.
import { h } from '../ui.js';
import { STIMMEN, abcTon, midi, waehle } from '../musik.js';
import { kopf, zeichne } from '../noten.js';
import { ton, jetzt, stopAlles } from '../klang.js';
import { NAMEN, notenname, bereichPos, diaAusPosIn, zufallsPos, einzelnote, zaehlText } from './namen.js';

// Namen der schwarzen Tasten (wie in Etappe 10, js/uebungen/vorzeichen.js): Kreuz vom Ton links, Be vom Ton rechts
const KREUZ_NAME = { c: 'cis', d: 'dis', f: 'fis', g: 'gis', a: 'ais' };
const BE_NAME = { d: 'des', e: 'es', g: 'ges', a: 'as', h: 'b' };
export const SCHWARZE = ['cis', 'dis', 'fis', 'gis', 'ais', 'des', 'es', 'ges', 'as', 'b'];
const NACH = { c: 'd', d: 'e', f: 'g', g: 'a', a: 'h' };

// Beide Namen der schwarzen Taste rechts neben einer weißen Taste
export function schwarzeNamen(weiss) {
  return [KREUZ_NAME[weiss], BE_NAME[NACH[weiss]]];
}

// Wo eine schwarze Taste liegt, vom Namen aus erklärt
export function schwarzOrt(name) {
  const kreuz = Object.entries(KREUZ_NAME).find(([, n]) => n === name);
  if (kreuz) {
    const w = kreuz[0];
    return `Das ${name} ist die schwarze Taste rechts neben dem ${w}: Das Kreuz macht das ${w} einen Halbton höher. Dieselbe Taste heißt auch ${BE_NAME[NACH[w]]}.`;
  }
  const be = Object.entries(BE_NAME).find(([, n]) => n === name);
  const w = be[0];
  const links = Object.keys(NACH).find((x) => NACH[x] === w);
  return `Das ${name} ist die schwarze Taste links neben dem ${w}: Das Be macht das ${w} einen Halbton tiefer. Dieselbe Taste heißt auch ${KREUZ_NAME[links]}.`;
}

export const WEISSE = 10; // Tasten auf der Klaviatur

// Wo eine weiße Taste liegt, an den Gruppen der schwarzen Tasten erklärt
export const TASTEN_ORT = {
  c: 'Das c liegt links neben den zwei schwarzen Tasten.',
  d: 'Das d liegt zwischen den zwei schwarzen Tasten.',
  e: 'Das e liegt rechts neben den zwei schwarzen Tasten.',
  f: 'Das f liegt links neben den drei schwarzen Tasten.',
  g: 'Das g liegt zwischen der ersten und der zweiten der drei schwarzen Tasten, von links gezählt.',
  a: 'Das a liegt zwischen der zweiten und der dritten der drei schwarzen Tasten, von links gezählt.',
  h: 'Das h liegt rechts neben den drei schwarzen Tasten.',
};

// Weiße Tasten ab einer diatonischen Zahl. Nach c, d, f, g und a folgt eine schwarze Taste.
export function tasten(startDia, anzahl = WEISSE) {
  return Array.from({ length: anzahl }, (_, i) => {
    const dia = startDia + i;
    const name = notenname(dia);
    return { dia, name, midi: midi(dia), schwarzDanach: i < anzahl - 1 && ['c', 'd', 'f', 'g', 'a'].includes(name) };
  });
}

let letzte = null;

export default {
  id: 'klavier',
  titel: 'Taste am Klavier',
  themaId: 'notennamen',
  aufgaben: 8,
  stufen: {
    leicht: 'Vom Namen zur Taste',
    mittel: 'Die schwarzen Tasten',
    schwer: 'Von der Note zur Taste',
  },
  erklaerung: [
    { stufen: ['mittel'], text: 'Die weißen Tasten heißen wie die Noten: **c d e f g a h**, dann wieder c.' },
    { stufen: ['leicht', 'schwer'], text: 'Die weißen Tasten heißen wie die Noten: **c d e f g a h**, dann wieder c. Die schwarzen Tasten bekommen ihre Namen später.' },
    'Die schwarzen Tasten helfen beim Finden. Sie liegen in Gruppen zu **zwei** und zu **drei**.',
    'Das **c** liegt links neben den zwei schwarzen Tasten, das **f** links neben den drei.',
    'Jede Taste mit dem richtigen Namen zählt, egal wie hoch oder tief sie liegt. Tippst du eine Taste an, hörst du ihren Ton.',
    { stufen: ['mittel'], text: 'Die schwarze Taste **rechts** neben einer weißen bekommt deren Namen mit **„is“** (rechts vom f liegt das fis), die schwarze Taste **links** daneben den Namen mit **„es“** (links vom g liegt das ges, links vom e das es, links vom h das b, eine der Ausnahmen). Jede schwarze Taste hat so zwei Namen. Zwischen e und f und zwischen h und c liegt keine schwarze Taste.' },
  ],
  neu(stufe, k) {
    const st = STIMMEN[k.stimme];
    if (stufe === 'mittel') return schwarzeAufgabe(st);
    // Klaviatur in der Lage der eigenen Stimme, Beginn auf einem zufälligen Namen
    const mitte = Math.round((st.bereich[0] + st.bereich[1]) / 2);
    const startDia = mitte - 4 - Math.floor(Math.random() * 3);
    let ziel;
    let notenBild = null;
    let notenText = null;
    if (stufe === 'schwer') {
      let pos;
      do pos = zufallsPos(bereichPos(k.stimme));
      while (notenname(diaAusPosIn(st.schluessel, pos)) === letzte);
      const dia = diaAusPosIn(st.schluessel, pos);
      ziel = notenname(dia);
      notenBild = einzelnote(kopf({ schluessel: st.schluessel }), abcTon(dia));
      notenText = zaehlText(st.schluessel, pos);
    } else {
      ziel = waehle(NAMEN.filter((n) => n !== letzte));
    }
    letzte = ziel;
    const reihe = tasten(startDia);
    return {
      eigene: (el, fertig) => klaviatur(el, { ziel, notenBild, notenText, reihe }, fertig),
      ziel,
      reihe,
      notenText, // für die Prüfung
    };
  },
};

// Spätblüher: eine schwarze Taste finden. Die Klaviatur zeigt c bis c (alle fünf schwarzen Tasten genau einmal)
// mit breiteren schwarzen Tasten, damit sie sich gut antippen lassen.
let letzteSchwarze = null;
function schwarzeAufgabe(st) {
  const mitte = Math.round((st.bereich[0] + st.bereich[1]) / 2);
  const startDia = mitte - (((mitte % 7) + 7) % 7); // das c an oder unter der Mitte des Tonraums
  let ziel;
  do ziel = waehle(SCHWARZE);
  while (ziel === letzteSchwarze);
  letzteSchwarze = ziel;
  const reihe = tasten(startDia, 8);
  return {
    eigene: (el, fertig) => klaviatur(el, { ziel, reihe, schwarz: true }, fertig),
    ziel,
    reihe,
  };
}

function klaviatur(el, { ziel, notenBild, notenText, reihe, schwarz = false }, fertig) {
  let beantwortet = false;
  el.append(h('h2', { class: 'frage' }, notenBild ? 'Tippe auf eine Taste mit dem Namen dieser Note.' : `Tippe auf ein ${ziel}.`));
  el.append(h('p', { class: 'frage-hinweis' }, schwarz ? 'Gesucht ist eine schwarze Taste. Ein Name mit „is“ liegt rechts neben seiner weißen Taste (fis rechts vom f), ein Name mit „es“ links daneben (ges links vom g).' : 'Jede Taste mit diesem Namen zählt.'));
  if (notenBild) {
    const karte = h('div', { class: 'noten-karte' });
    el.append(karte);
    zeichne(karte, notenBild, { breite: 150, scale: 1.9 });
  }
  // Klasse „optionen“, damit der Klick-Test die Tasten wie Antworten findet; weiße Tasten zuerst
  const brett = h('div', { class: 'optionen klaviatur' + (schwarz ? ' mit-schwarz' : ''), role: 'group', 'aria-label': 'Klaviatur' });
  el.append(brett);
  const weisse = reihe.map((t, i) => {
    const b = h('button', { class: 'taste weiss', type: 'button', 'aria-label': `Weiße Taste ${i + 1}` }, h('span', { class: 'tasten-name' }, t.name));
    b.addEventListener('click', () => {
      ton(t.midi, jetzt() + 0.02, 0.8);
      antwort(b, t);
    });
    brett.append(b);
    return b;
  });
  const schwarze = [];
  reihe.forEach((t, i) => {
    if (!t.schwarzDanach) return;
    const namen = schwarzeNamen(t.name);
    const b = schwarz
      ? h('button', { class: 'taste schwarz', type: 'button', 'aria-label': `Schwarze Taste rechts neben ${t.name}` }, h('span', { class: 'tasten-name' }, namen.join(' ')))
      : h('button', { class: 'taste schwarz', type: 'button', tabindex: '-1', 'aria-hidden': 'true' });
    b.style.left = `${((i + 1) / reihe.length) * 100}%`;
    // Ohne den Spätblüher klingen schwarze Tasten nur, sie sind keine Antwort
    b.addEventListener('click', () => {
      ton(t.midi + 1, jetzt() + 0.02, 0.8);
      if (schwarz) antwort(b, { name: null, namen });
    });
    brett.append(b);
    schwarze.push({ b, namen });
  });

  function antwort(b, t) {
    if (beantwortet) return;
    beantwortet = true;
    const ok = schwarz ? !!t.namen && t.namen.includes(ziel) : t.name === ziel;
    brett.classList.add('beantwortet');
    b.classList.add(ok ? 'richtig' : 'falsch');
    reihe.forEach((x, i) => {
      if (!schwarz && x.name === ziel && weisse[i] !== b) weisse[i].classList.add('loesung');
      weisse[i].setAttribute('aria-disabled', 'true');
    });
    if (schwarz) schwarze.forEach((x) => {
      if (x.namen.includes(ziel) && x.b !== b) x.b.classList.add('loesung');
      x.b.setAttribute('aria-disabled', 'true');
    });
    let text = null;
    if (!ok && schwarz) text = `${t.namen ? `Du hast die schwarze Taste getippt, die ${t.namen.join(' und ')} heißt.` : `Das ${t.name} ist eine weiße Taste. Gesucht ist eine schwarze.`} ${schwarzOrt(ziel)}`;
    // Mit Notenbild liegt der Fehler meist beim Lesen: zuerst die Note erklären, dann die Taste
    else if (!ok) text = notenText ? `${notenText} ${TASTEN_ORT[ziel]}` : `Du hast ein ${t.name} getippt. ${TASTEN_ORT[ziel]}`;
    // Für den Rückblick auf der Ergebnisseite (BEWERTUNG.md, W3)
    // Bei den weißen Tasten zeigt eine Klaviatur, wo das Gesuchte liegt; bei den schwarzen sagt es der Text
    const markiert = reihe.map((x, i) => (x.name === ziel ? i : -1)).filter((i) => i >= 0);
    const rueckblick = {
      frage: notenBild ? 'Welche Taste hat den Namen dieser Note?' : `Tippe auf ein ${ziel}.`,
      abc: notenBild,
      breite: 150,
      scale: 1.9,
      bildEl: schwarz ? null : () => klaviaturBild(reihe, { markiert, namen: true }),
      loesung: notenBild ? { text: ziel } : null,
    };
    fertig({ richtig: ok, text, rueckblick });
  }

  return () => stopAlles();
}

// Klaviatur nur zum Ansehen (Etappe 5): markiert = Indizes der weißen Tasten, die hervorgehoben sind.
// namen: Namen auf den weißen Tasten zeigen.
export function klaviaturBild(reihe, { markiert = [], namen = false } = {}) {
  const brett = h('div', { class: 'klaviatur bild', role: 'img', 'aria-label': 'Klaviatur' + (markiert.length ? ' mit hervorgehobenen Tasten' : '') });
  reihe.forEach((t, i) => {
    brett.append(h('div', { class: 'taste weiss' + (markiert.includes(i) ? ' markiert' : '') }, namen ? h('span', { class: 'tasten-name sichtbar' }, t.name) : null));
  });
  reihe.forEach((t, i) => {
    if (!t.schwarzDanach) return;
    const b = h('div', { class: 'taste schwarz' });
    b.style.left = `${((i + 1) / reihe.length) * 100}%`;
    brett.append(b);
  });
  return brett;
}
