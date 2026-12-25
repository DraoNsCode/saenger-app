// Gezielt üben nach dem Weg (Baustein J): Ausbau und Pflege nebeneinander (Richtung 3, Daniel, 19.11.2026).
// Festgelegt (ENTSCHEIDUNGEN.md, „Gezielt üben nach dem Weg“):
// - Ein Thema ist unter „Themen“ (Reiter „Üben“) und in der automatischen Auswahl frei, sobald es auf dem Weg geschafft ist.
// - Ausbau: Was geschafft ist, bleibt geschafft. Pflege: Die App stößt Wiederholungen an für Übungen, die lange nicht
//   geübt wurden oder Fehler hatten. Verloren geht dabei nichts.
// Seit 25.12.2026 (Daniel: Vorschlag mit A; ENTSCHEIDUNGEN.md, „Wiederholen: ganze Themen, wachsende Abstände“):
// - Ausbau: jede sichtbare freiwillige Station eines geschafften Themas, die noch nicht geschafft ist.
// - Pflege, „auffrischen“: ein ganzes Thema mit „Alles gemischt“, wenn es wieder dran ist (js/auffrischen.js).
// - Pflege, „fehler“: eine schon geschaffte Übung, deren letzte Runde nicht geschafft war.
// - „Heute üben“ nennt zuerst Fehler, dann Themen zum Auffrischen (das am längsten fällige zuerst), dann Ausbau.
//   Was heute schon geübt wurde, kommt ans Ende.
import { THEMEN, thema, pflichtStationen, freieZu } from './lernplan/plan.js';
import { heute, themaGeschafft, allesOffen, stationSichtbar, stationGeschafft, stationStand } from './speicher.js';
import { istFaellig, pause, tageZwischen } from './auffrischen.js';

// Warum die App etwas vorschlägt, als Satz ohne Punkt
export function grundText(v) {
  if (v.grund === 'ausbau') return 'Freiwillig, noch nicht geschafft';
  if (v.grund === 'fehler' || stationStand(v.station.id).wackelt) return 'Beim letzten Mal nicht geschafft';
  return `Zuletzt vor ${Math.floor(v.tage / 7)} Wochen geübt`;
}

// Name eines Vorschlags: Beim Auffrischen geht es um das Thema, sonst um die Übung
export const vorschlagName = (v) => (v.grund === 'auffrischen' ? thema(v.station.themaId).titel : v.station.titel);

export const themaFrei = (themaId) => allesOffen() || themaGeschafft(themaId);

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
    for (const x of gruppe) if (stationGeschafft(x.id) && stationStand(x.id).wackelt) pflege.push({ station: x, grund: 'fehler', zuletzt: stationStand(x.id).zuletzt || '' });
  }
  const gemischt = t.stationen.find((s) => s.mischung);
  const st = stationStand(gemischt.id);
  if (istFaellig(st, jetzt)) {
    const tage = tageZwischen(st.zuletzt, jetzt);
    pflege.push({ station: gemischt, grund: 'auffrischen', zuletzt: st.zuletzt, tage, ueber: tage - pause(st) });
  }
  return { ausbau, pflege };
}

// Vorschläge für „Heute üben“ über alle geschafften Themen, in der Reihenfolge, in der die App sie anbietet
export function vorschlaege(jetzt = heute()) {
  const staende = THEMEN.map((t) => themaStand(t, jetzt));
  const pflege = staende.flatMap((s) => s.pflege);
  const liste = [
    ...pflege.filter((p) => p.grund === 'fehler'),
    ...pflege.filter((p) => p.grund === 'auffrischen').sort((a, b) => b.ueber - a.ueber),
    ...staende.flatMap((s) => s.ausbau),
  ];
  const heuteGeuebt = (v) => v.zuletzt === jetzt;
  return [...liste.filter((v) => !heuteGeuebt(v)), ...liste.filter(heuteGeuebt)];
}

// Der nächste Vorschlag, möglichst nicht die Station, die gerade geübt wurde
export function naechsterVorschlag(ohneId = null) {
  return vorschlaege().find((v) => v.station.id !== ohneId) || null;
}
