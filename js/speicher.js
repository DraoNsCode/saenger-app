// Fortschritt im Browser (localStorage). Mit dem Konto gleicht js/abgleich.js ihn ab (Daniel, 27.11.2026: Die App läuft über Konten).
import { stufeNach } from './auffrischen.js';
import { THEMEN, station, wegStationen, noetigeRichtige } from './lernplan/plan.js';

// Der alte Name der App bleibt in den Schlüsseln, sonst ginge der gespeicherte Fortschritt verloren (23.12.2026)
const SCHLUESSEL = 'choristen-app/v1';

function leer() {
  return {
    version: 1,
    stimme: null,
    neuAb: 0, // wann der Fortschritt zuletzt zurückgesetzt wurde (ms): Älteres aus dem Konto oder von anderen Geräten zählt nicht mehr
    tage: [], // Tage, an denen geübt wurde (JJJJ-MM-TT)
    fehlerfrei: 0,
    abzeichen: {}, // Abzeichen in der Scheune: „scheune-<id>-<stufe>“ -> Datum (js/abzeichen.js), „fund-…“ aus der Zeit davor
    heute: null, // { tag, runden }: geschaffte Runden am heutigen Tag
    gesehen: {}, // was schon einmal aufgeleuchtet hat (neue Abzeichen)
    einstellungen: { lautstaerke: 0.8 }, // dazu allesOffen: zum Ausprobieren alle Stationen frei (js/views/einstellungen.js)
    // Übe-Teil: ablauf: wie oft jeder Ablauf gestartet wurde (für die Auswahl reihum), lieder: zuletzt geöffnete Lieder,
    // gemerkt: „Meine Lieder“, Kennung -> { an, am } (js/views/lieder.js), zuletzt: wo zuletzt geübt wurde (startAdresse)
    ueben: { ablauf: {} },
    // Lernweg (js/lernplan/): stationen: id -> { geschafft, beste, gesamt, versuche, zuletzt, daneben, wackelt, stufe },
    // gesehen: Erklärungen, die schon gezeigt wurden, runden: Thema -> geschaffte Runden.
    // Stände von vor dem 17.12.2026 enthalten noch stationen, runden und uebungen der elf Etappen; die App liest sie nicht.
    plan: { stationen: {}, gesehen: {}, runden: {} },
  };
}

// Ein gespeicherter Stand, ergänzt um alles, was es damals noch nicht gab
function vollstaendig(stand) {
  const l = leer();
  return { ...l, ...stand, plan: { ...l.plan, ...stand.plan } };
}

let z = lade();

function lade() {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (roh) return vollstaendig(JSON.parse(roh));
  } catch (e) {
    /* Speicher nicht verfügbar */
  }
  return leer();
}

let beiAenderung = null;
// Wird nach jedem Speichern aufgerufen (Abgleich mit dem Konto)
export function setzeBeiAenderung(fn) {
  beiAenderung = fn;
}

function schreibe() {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(z));
  } catch (e) {
    /* Speicher voll oder gesperrt */
  }
}

export function speichere() {
  schreibe();
  if (beiAenderung) beiAenderung();
}

// Ganzen Zustand ersetzen (nach dem Abgleich), ohne erneut einen Abgleich anzustoßen
export function ersetzeZustand(neu) {
  z = vollstaendig(neu);
  schreibe();
}

// Beim Abmelden: alles auf diesem Gerät löschen, der Fortschritt liegt im Konto
export function leeren() {
  const lautstaerke = z.einstellungen?.lautstaerke;
  z = leer();
  if (lautstaerke != null) z.einstellungen.lautstaerke = lautstaerke;
  schreibe();
}

export function zustand() {
  return z;
}

export function aendere(fn) {
  fn(z);
  speichere();
}

export function zuruecksetzen() {
  const stimme = z.stimme;
  const einstellungen = z.einstellungen;
  const { gemerkt, wahl } = z.ueben || {}; // „Meine Lieder“ und die Einstellungen je Lied sind kein Fortschritt
  z = leer();
  z.stimme = stimme;
  z.einstellungen = einstellungen;
  z.neuAb = Date.now();
  if (gemerkt) z.ueben.gemerkt = gemerkt;
  if (wahl) z.ueben.wahl = wahl;
  speichere();
}

// Die App öffnet sich dort, wo man zuletzt geübt hat (Claudes Wahl, 23.12.2026): am Anfang im Garten, später, wenn man vor
// allem Lieder lernt, bei den Liedern. Es zählt, was man getan hat (Runde, Lied, Ablauf), nicht, wo man nur geschaut hat.
const START = { weg: '#/weg', lieder: '#/ueben/lieder', singen: '#/ueben/singen' };
export const startAdresse = () => START[z.ueben?.zuletzt] || START.weg;
export function merkeBereich(s, bereich) {
  s.ueben = s.ueben || { ablauf: {} };
  s.ueben.zuletzt = bereich;
}

export function heute() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Ergebnis einer Runde eintragen. Üben unter „Themen“ zählt genauso wie auf dem Weg (Daniel, 19.11.2026).
// zuletzt und wackelt: für die Pflege (js/gezielt.js), der Tag der letzten Runde und ob sie an einer schon geschafften
// Station misslang. daneben: misslungene Runden hintereinander, solange die Station offen ist; ab zwei gibt es Hilfe
// (Daniel, 16.12.2026). stufe: nur bei „Alles gemischt“, siehe js/auffrischen.js. Geschafft bleibt geschafft. neu: die Station ist jetzt zum ersten Mal geschafft.
export function ergebnisErfassen({ station: id, richtig, gesamt }) {
  const geschafft = richtig >= noetigeRichtige(gesamt);
  let neu = false;
  aendere((s) => {
    const tag = heute();
    if (!s.tage.includes(tag)) s.tage.push(tag);
    merkeBereich(s, 'weg');
    if (richtig === gesamt) s.fehlerfrei += 1;
    if (geschafft) {
      const themaId = station(id).themaId;
      s.plan.runden[themaId] = (s.plan.runden[themaId] || 0) + 1;
      s.heute = { tag, runden: (s.heute?.tag === tag ? s.heute.runden : 0) + 1 };
    }
    const st = (s.plan.stationen[id] = s.plan.stationen[id] || { geschafft: false, beste: 0, gesamt, versuche: 0 });
    if (station(id).mischung) {
      const stufe = stufeNach(st, geschafft, tag);
      if (stufe) st.stufe = stufe;
      else delete st.stufe;
    }
    st.versuche += 1;
    st.gesamt = gesamt;
    st.beste = Math.max(st.beste, richtig);
    st.zuletzt = tag;
    if (geschafft) {
      neu = !st.geschafft;
      st.geschafft = true;
      delete st.daneben;
      delete st.wackelt;
    } else if (st.geschafft) st.wackelt = true;
    else st.daneben = (st.daneben || 0) + 1;
  });
  return { geschafft, neu };
}

export function stationStand(id) {
  return z.plan.stationen[id] || { geschafft: false, beste: 0, gesamt: 0, versuche: 0, daneben: 0 };
}

export const stationGeschafft = (id) => stationStand(id).geschafft;

// Zum Ausprobieren alles frei (Einstellungen). Geschafft ist dadurch nichts.
export const allesOffen = () => !!z.einstellungen.allesOffen;

// Die nächste offene Station auf dem Weg. Freiwillige Stationen zählen nicht.
export function naechsteStation() {
  return wegStationen().find((s) => !stationGeschafft(s.id)) || null;
}

// Ein Thema ist geschafft, wenn seine Pflichtstationen und der Abschluss geschafft sind.
export const themaGeschafft = (themaId) => THEMEN.find((t) => t.id === themaId).stationen.every((s) => s.freiwillig || stationGeschafft(s.id));

// Ein Thema ist erreicht, wenn alle Themen davor geschafft sind.
export const themaErreicht = (themaId) => THEMEN.slice(0, THEMEN.findIndex((t) => t.id === themaId)).every((t) => themaGeschafft(t.id));

// Spätblüher erscheinen erst, wenn das Thema erreicht ist, dessen Wissen sie brauchen (ENTSCHEIDUNGEN.md, 19.11.2026).
export function stationSichtbar(id) {
  const s = station(id);
  return !!s && (allesOffen() || !s.ab || themaErreicht(s.ab));
}

// Auf dem Weg öffnen sich die Stationen nacheinander. Freiwillige öffnen sich, sobald ihre Pflichtstation geschafft ist,
// Spätblüher zusätzlich erst, wenn sie sichtbar sind.
export function stationOffen(id) {
  const s = station(id);
  if (!s) return false;
  if (allesOffen() || stationGeschafft(id)) return true;
  if (s.freiwillig) return stationGeschafft(s.zu) && stationSichtbar(id);
  return naechsteStation()?.id === id;
}

// Fortschritt auf dem Weg, für ein Thema oder im Ganzen
export function wegFortschritt(t = null) {
  const alle = wegStationen(t);
  return { geschafft: alle.filter((s) => stationGeschafft(s.id)).length, gesamt: alle.length };
}
