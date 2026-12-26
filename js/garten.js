// Was im Garten schon wächst. Die Bilder und Maße stehen in js/garten-daten.js (erzeugt), die Ansicht in js/views/garten.js.
// Nach einer Pflichtstation blüht ihr Beet, jede freiwillige bringt ein kleines Bild dazu, und ist im Thema alles
// geschafft, kommt ein großes Stück (Daniel, 17.12.2026, ENTSCHEIDUNGEN.md, „Freiwilliges im Garten“).
import { THEMEN, thema, alleStationen } from './lernplan/plan.js';
import { zustand, stationGeschafft, themaGeschafft, naechsteStation, allesOffen } from './speicher.js';

// Spätblüher zählen für das große Stück nicht: Sie erscheinen erst Themen später (Claudes Wahl, GARTEN-PLAN.md, Abschnitt 5).
const bereichFertig = (t) => themaGeschafft(t.id) && t.stationen.every((s) => s.ab || stationGeschafft(s.id));
const wegFertig = () => THEMEN.every((t) => themaGeschafft(t.id));

// wann: Id einer Station, „bereich“ (alles in diesem Thema), „weg“ (alle 14 Themen) oder „ganz“ (dazu alles Freiwillige)
export function waechst(wann, themaId) {
  if (wann === 'bereich') return bereichFertig(thema(themaId));
  if (wann === 'weg') return wegFertig();
  if (wann === 'ganz') return wegFertig() && alleStationen().every((s) => stationGeschafft(s.id));
  return stationGeschafft(wann);
}

// Über allem, was hinter dem eigenen Thema liegt, steht Nebel (Daniel, 23.12.2026). Die Kapelle (themaId null) öffnet sich,
// wenn alle 14 Themen geschafft sind. Mit „Alle Stationen öffnen“ gibt es keinen Nebel.
export function bereichOffen(themaId) {
  const n = naechsteStation();
  if (!n || allesOffen()) return true;
  return !!themaId && THEMEN.indexOf(thema(themaId)) <= THEMEN.indexOf(thema(n.themaId));
}

// Alle 14 Themen sind geschafft, die Feier in der Kapelle (js/views/kapelle.js) steht noch aus. Bis dahin bleibt die Kapelle im
// Garten im Nebel, damit sie erst dort aufleuchtet (Claudes Wahl, 26.12.2026).
export const feierOffen = () => !naechsteStation() && !zustand().gesehen.kapelle;
// Namen der Abzeichen aus der letzten Runde. Sie hat keine Ergebnisseite, das Fenster am Ende der Feier nennt sie.
export const feierNeues = [];
