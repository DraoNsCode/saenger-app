// Neuer Lernweg: 14 Themen, 47 Pflichtstationen, 92 freiwillige (Daniel, 16.12.2026, ENTSCHEIDUNGEN.md; Inhalt in
// THEMEN-NEU.md). Ersetzt den bisherigen Weg noch nicht: zu finden nur unter #/neu. Der heutige Weg steht in js/lernweg.js.
// Station: { id, titel, was, wissen: [Karten], neu(k, um), tippen?, reihe?, aufgaben?, frei: [freiwillige Stationen] }
//   was     ein Satz, was man tut; wissen: Erklärung vor der ersten Runde, eine Karte je Gedanke (js/lernplan/runde.js)
//   neu     liefert eine Aufgabe als Daten (js/lernplan/arten.js). um: { hilfe, nr, anzahl, runde }
//   tippen  Tipp-Übung mit 4 Aufgaben; reihe: Aufgaben bauen aufeinander auf und werden nicht ausgewogen gewählt
//   ab      freiwillige Station, die erst mit diesem späteren Thema erscheint (Spätblüher)
import hochTief from './themen/hoch-tief.js';
import schlag from './themen/schlag.js';
import takt from './themen/takt.js';
import chorblatt from './themen/chorblatt.js';
import notennamen from './themen/notennamen.js';
import achtel from './themen/achtel.js';
import ziffern from './themen/ziffern.js';
import punktBogen from './themen/punkt-bogen.js';
import kreuzBe from './themen/kreuz-be.js';
import spruenge from './themen/spruenge.js';
import schnell from './themen/schnell.js';
import dreiklang from './themen/dreiklang.js';
import stimmeChor from './themen/stimme-chor.js';
import neuesLied from './themen/neues-lied.js';

export const TEILE = [
  { id: 'A', titel: 'Das Notenblatt verstehen', satz: 'Danach kannst du deine Stimme mitlesen, ihre Noten benennen und im Schlag bleiben.' },
  { id: 'B', titel: 'Töne und Rhythmen', satz: 'Danach hast du Tonleiter, Sprünge und die häufigsten Rhythmen im Ohr.' },
  { id: 'C', titel: 'Sicher im Chor', satz: 'Danach findest du deinen Ton, hältst deine Stimme und bereitest ein neues Lied selbst vor.' },
];

// Ab so vielen misslungenen Runden hintereinander gibt es Hilfe
export const HILFE_AB = 2;

function ausbauen(t) {
  const stationen = t.stationen.flatMap((s) => {
    const pflicht = { ...s, themaId: t.id, frei: undefined };
    const frei = s.frei.map((f) => ({ ...f, themaId: t.id, freiwillig: true, zu: s.id, zuStation: pflicht }));
    return [pflicht, ...frei];
  });
  stationen.push({ id: `${t.id}-gemischt`, titel: 'Alles gemischt', was: 'Aus jeder Übung dieses Themas kommt etwas vor.', themaId: t.id, mischung: true });
  return { ...t, stationen };
}

export const PLAN = [hochTief, schlag, takt, chorblatt, notennamen, achtel, ziffern, punktBogen, kreuzBe, spruenge, schnell, dreiklang, stimmeChor, neuesLied].map(ausbauen);

export const alleStationenNeu = () => PLAN.flatMap((t) => t.stationen);
export const planThema = (id) => PLAN.find((t) => t.id === id) || null;
export const planStation = (id) => alleStationenNeu().find((s) => s.id === id) || null;
export const pflichtStationen = (t) => t.stationen.filter((s) => !s.freiwillig && !s.mischung);
export const freieZu = (s) => planThema(s.themaId).stationen.filter((f) => f.zu === s.id);
export const aufgabenZahl = (s) => s.aufgaben || (s.tippen ? 4 : 8);

// Was auf dem Weg nach dieser Station kommt: die nächste Pflichtstation oder der Abschluss
export function danach(s) {
  const weg = alleStationenNeu().filter((x) => !x.freiwillig);
  const i = weg.findIndex((x) => x.id === (s.freiwillig ? s.zu : s.id));
  return weg[i + 1] || null;
}
