// Gezielt üben nach dem Weg (Baustein J): Ausbau und Pflege nebeneinander (Richtung 3, Daniel, 19.11.2026).
// Festgelegt (ENTSCHEIDUNGEN.md, „Gezielt üben nach dem Weg“):
// - Ein Thema ist unter „Themen“ (Reiter „Üben“) und in der automatischen Auswahl frei, sobald es auf dem Weg geschafft ist.
// - Ausbau: Was geschafft ist, bleibt geschafft. Pflege: Die App stößt Wiederholungen an für Übungen, die lange nicht
//   geübt wurden oder Fehler hatten. Verloren geht dabei nichts.
// Die Einzelheiten sind Claudes Wahl vom 07.12.2026 (ENTSCHEIDUNGEN.md, „Gezielt üben: Umsetzung“):
// - Ausbau: jede sichtbare freiwillige Station eines geschafften Themas, die noch nicht geschafft ist.
// - Pflege gilt je Übung, das ist eine Pflichtstation mit ihren freiwilligen: „lange nicht geübt“ heißt, an keiner
//   davon seit PFLEGE_TAGE Tagen geübt; „Fehler“ heißt, die letzte Runde an einer geschafften war nicht geschafft.
//   Vorgeschlagen wird dann die Station mit dem Fehler, sonst die letzte geschaffte in der Reihenfolge der App.
// - „Heute üben“ wählt zuerst Fehler, dann abwechselnd Ausbau und lange nicht Geübtes (ältestes zuerst).
//   Was heute schon geübt wurde, kommt ans Ende. „Alles gemischt“ zählt weder für Ausbau noch für Pflege.
import { THEMEN, pflichtStationen, freieZu } from './lernplan/plan.js';
import { heute, themaGeschafft, allesOffen, stationSichtbar, stationGeschafft, stationStand } from './speicher.js';

export const PFLEGE_TAGE = 21;

export const GRUND = {
  ausbau: 'Freiwillig, noch offen',
  fehler: 'Beim letzten Mal nicht geschafft',
  lange: 'Länger nicht geübt',
};

export const themaFrei = (themaId) => allesOffen() || themaGeschafft(themaId);

const tageZwischen = (von, bis) => Math.round((Date.parse(bis) - Date.parse(von)) / 86400000);

// Fortschritt eines Themas: jede sichtbare Station zählt gleich, mit Abschluss (Daniel, 19.11.2026)
export function themaFortschritt(t) {
  const alle = t.stationen.filter((s) => stationSichtbar(s.id));
  return { geschafft: alle.filter((s) => stationGeschafft(s.id)).length, gesamt: alle.length };
}

// Ausbau und Pflege in einem Thema. Ist das Thema noch nicht geschafft, ist beides leer.
export function themaStand(t, jetzt = heute()) {
  if (!themaGeschafft(t.id)) return { ausbau: [], pflege: [] };
  const ausbau = [];
  const pflege = [];
  for (const s of pflichtStationen(t)) {
    const gruppe = [s, ...freieZu(s)].filter((x) => stationSichtbar(x.id));
    for (const x of gruppe) if (!stationGeschafft(x.id)) ausbau.push({ station: x, grund: 'ausbau', zuletzt: stationStand(x.id).zuletzt || '' });
    const geschaffte = gruppe.filter((x) => stationGeschafft(x.id));
    const zuletzt = gruppe.map((x) => stationStand(x.id).zuletzt || '').sort().at(-1);
    const fehler = geschaffte.find((x) => stationStand(x.id).wackelt);
    if (fehler) pflege.push({ station: fehler, grund: 'fehler', zuletzt });
    else if (zuletzt && tageZwischen(zuletzt, jetzt) >= PFLEGE_TAGE) pflege.push({ station: geschaffte.at(-1), grund: 'lange', zuletzt });
  }
  return { ausbau, pflege };
}

// Vorschläge für „Heute üben“ über alle geschafften Themen, in der Reihenfolge, in der die App sie anbietet
export function vorschlaege(jetzt = heute()) {
  const ausbau = [];
  const fehler = [];
  const lange = [];
  for (const t of THEMEN) {
    const st = themaStand(t, jetzt);
    ausbau.push(...st.ausbau);
    st.pflege.forEach((p) => (p.grund === 'fehler' ? fehler : lange).push(p));
  }
  lange.sort((a, b) => (a.zuletzt < b.zuletzt ? -1 : a.zuletzt > b.zuletzt ? 1 : 0));
  const liste = [...fehler];
  for (let i = 0; i < Math.max(ausbau.length, lange.length); i++) {
    if (ausbau[i]) liste.push(ausbau[i]);
    if (lange[i]) liste.push(lange[i]);
  }
  const heuteGeuebt = (v) => v.zuletzt === jetzt;
  return [...liste.filter((v) => !heuteGeuebt(v)), ...liste.filter(heuteGeuebt)];
}

// Der nächste Vorschlag, möglichst nicht die Station, die gerade geübt wurde
export function naechsterVorschlag(ohneId = null) {
  return vorschlaege().find((v) => v.station.id !== ohneId) || null;
}
