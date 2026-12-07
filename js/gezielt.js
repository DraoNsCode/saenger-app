// Gezielt üben nach dem Weg (Baustein J): Ausbau und Pflege nebeneinander (Richtung 3, Daniel, 19.11.2026).
// Festgelegt (ENTSCHEIDUNGEN.md, „Gezielt üben nach dem Weg“):
// - Ein Thema ist im Reiter „Themen“ und in der automatischen Auswahl frei, sobald seine Etappe geschafft ist.
// - Ausbau: Was geschafft ist, bleibt geschafft. Pflege: Die App stößt Wiederholungen an für Übungen, die lange nicht
//   geübt wurden oder Fehler hatten, kleine Zeichen im Garten zeigen das. Verloren geht dabei nichts.
// Die Einzelheiten sind Claudes Wahl vom 07.12.2026 (ENTSCHEIDUNGEN.md, „Gezielt üben: Umsetzung“):
// - Ausbau: jede sichtbare Station eines freien Themas, die noch nicht geschafft ist (das sind die freiwilligen).
// - Pflege gilt je Übung: „lange nicht geübt“ heißt, an keiner Station der Übung seit PFLEGE_TAGE Tagen geübt;
//   „Fehler“ heißt, die letzte Runde an einer geschafften Station der Übung war nicht geschafft.
//   Vorgeschlagen wird dann die Station mit dem Fehler, sonst die schwerste geschaffte.
// - „Heute üben“ wählt zuerst Fehler, dann abwechselnd Ausbau und lange nicht Geübtes (ältestes zuerst).
//   Was heute schon geübt wurde, kommt ans Ende. Abschlüsse (gemischte Runden) zählen weder für Ausbau noch für Pflege.
import { THEMEN, verfuegbar, uebungenImThema, station } from './lernweg.js';
import { zustand, heute, etappeGeschafft, stationSichtbar } from './speicher.js';

export const PFLEGE_TAGE = 21;
// Vor dem 07.12.2026 geschaffte Stationen haben kein Datum. Für sie zählt die Zeit ab diesem Tag.
const OHNE_DATUM = '2026-12-07';

export const GRUND = {
  ausbau: 'Freiwillig, noch offen',
  fehler: 'Beim letzten Mal nicht geschafft',
  lange: 'Länger nicht geübt',
};

export function themaFrei(themaId) {
  return etappeGeschafft(themaId);
}

function tageZwischen(von, bis) {
  return Math.round((Date.parse(bis) - Date.parse(von)) / 86400000);
}

// Fortschritt eines Themas: jede sichtbare Station zählt gleich, mit Abschluss (Daniel, 19.11.2026: Etappe 1: 6 von 12)
export function themaFortschritt(t) {
  const z = zustand();
  const alle = (t.stationen || []).filter((s) => stationSichtbar(s.id));
  return { geschafft: alle.filter((s) => z.stationen[s.id]?.geschafft).length, gesamt: alle.length };
}

// Ausbau und Pflege in einem Thema. Für Themen, die noch nicht frei sind, ist beides leer.
export function themaStand(t, jetzt = heute()) {
  if (!t || !verfuegbar(t) || !themaFrei(t.id)) return { ausbau: [], pflege: [] };
  const z = zustand();
  // mit themaId wie in alleStationen()
  const stationen = t.stationen.filter((s) => !s.mischung && stationSichtbar(s.id)).map((s) => ({ ...s, themaId: t.id }));
  const ausbau = stationen.filter((s) => !z.stationen[s.id]?.geschafft).map((s) => ({ station: s, grund: 'ausbau', zuletzt: z.stationen[s.id]?.zuletzt || '' }));
  const pflege = [];
  for (const uid of uebungenImThema(t)) {
    const eigene = stationen.filter((s) => s.uebung === uid);
    const geschaffte = eigene.filter((s) => z.stationen[s.id]?.geschafft);
    if (!geschaffte.length) continue;
    const zuletzt = eigene
      .map((s) => z.stationen[s.id]?.zuletzt || (z.stationen[s.id]?.geschafft ? OHNE_DATUM : ''))
      .sort()
      .at(-1);
    const fehler = geschaffte.find((s) => z.stationen[s.id].wackelt);
    if (fehler) pflege.push({ station: fehler, grund: 'fehler', zuletzt });
    else if (tageZwischen(zuletzt, jetzt) >= PFLEGE_TAGE) pflege.push({ station: geschaffte.at(-1), grund: 'lange', zuletzt });
  }
  return { ausbau, pflege };
}

// Vorschläge für „Heute üben“ über alle freien Themen, in der Reihenfolge, in der die App sie anbietet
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

// Braucht diese Station Pflege? Dann der Grund, sonst null.
export function pflegeGrund(stationId) {
  const s = station(stationId);
  if (!s) return null;
  const p = themaStand(THEMEN.find((t) => t.id === s.themaId)).pflege.find((x) => x.station.id === stationId);
  return p ? p.grund : null;
}
