// Der Lernweg: 14 Themen, 48 Pflichtstationen, 93 freiwillige (Daniel, 16. und 17.12.2026, ENTSCHEIDUNGEN.md; Inhalt in
// THEMEN-NEU.md). Seit 17.12.2026 der Weg der App (Daniel: „Baue den neuen Lernweg ein.“), er ersetzt die elf Etappen.
// Der Weg führt durch die Pflichtstationen und je Thema einen gemischten Abschluss, freiwillige liegen daneben.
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

// Wie viele richtige Aufgaben eine Runde braucht (ENTSCHEIDUNGEN.md, 19.11.2026 und 15.12.2026): 6 von 8, bei Runden mit
// 4 Aufgaben 3. Andere Rundenlängen gibt es nicht. Für sie ist nichts entschieden, deshalb ein Fehler statt einer Annahme.
const NOETIG = { 8: 6, 4: 3 };
export function noetigeRichtige(gesamt) {
  if (!(gesamt in NOETIG)) throw new Error(`Für Runden mit ${gesamt} Aufgaben ist nicht festgelegt, wie viele richtig sein müssen.`);
  return NOETIG[gesamt];
}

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

export const THEMEN = [hochTief, schlag, takt, chorblatt, notennamen, achtel, ziffern, punktBogen, kreuzBe, spruenge, schnell, dreiklang, stimmeChor, neuesLied].map(ausbauen);

const ALLE = THEMEN.flatMap((t) => t.stationen);
const JE_ID = new Map(ALLE.map((s) => [s.id, s]));
const WEG = ALLE.filter((s) => !s.freiwillig);

export const alleStationen = () => ALLE;
export const thema = (id) => THEMEN.find((t) => t.id === id) || null;
export const station = (id) => JE_ID.get(id) || null;
export const pflichtStationen = (t) => t.stationen.filter((s) => !s.freiwillig && !s.mischung);
export const freieZu = (s) => thema(s.themaId).stationen.filter((f) => f.zu === s.id);
export const aufgabenZahl = (s) => s.aufgaben || (s.tippen ? 4 : 8);

// Was auf dem Weg liegt: Pflichtstationen und Abschluss, für ein Thema oder alle
export const wegStationen = (t = null) => (t ? WEG.filter((s) => s.themaId === t.id) : WEG);

// Was auf dem Weg nach dieser Station kommt (nach einer freiwilligen: was nach ihrer Pflichtstation kommt)
export const danach = (s) => WEG[WEG.findIndex((x) => x.id === (s.freiwillig ? s.zu : s.id)) + 1] || null;
