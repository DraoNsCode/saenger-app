// Lieder aus dem Repertoire des Chors in den Übungen (Daniel, 23.12.2026: „Mit bekannten Liedern meinte ich eigentlich
// Lieder aus dem Repertoire“). Hier stehen nur Nummern und Takte. Noten und Titel stehen nie im
// Repository, es ist öffentlich: Die App holt sie nach der Anmeldung (Tabelle lieder_klang und Liste der Lieder) und merkt sich
// die Ausschnitte auf dem Gerät.
// Welche Lieder und welches Tempo, hat Claude gewählt. Alle gelten in der Dirigenten-App als erlernt, die Ausschnitte
// sind am 23.12.2026 mit dem Chorliederbuch verglichen.
//
//   von      Index des ersten Takts in der Klangfassung (mit Auftakt: der Auftakt), takte: so viele volle Takte
//   auftakt  Länge in Vierteln
//   dur      Grundton der Dur-Tonart mit denselben Vorzeichen (0 = c, 3 = es …). Damit steht das Bild ohne Vorzeichen da
//   tempo    Viertel je Minute
import { klangAusschnitte, lieder as liederListe, angemeldetAls } from '../konto.js';
import { taktLaenge } from './zeile.js';

export const REPERTOIRE = [
  // Drei Schläge
  { id: 'D 15', takt: '3/4', von: 0, takte: 4, auftakt: 1, dur: 0, tempo: 84 },
  { id: 'D 32', takt: '3/4', von: 0, takte: 4, auftakt: 1, dur: 8, tempo: 112 },
  { id: 'D 36', takt: '3/4', von: 0, takte: 4, auftakt: 0, dur: 3, tempo: 96 },
  { id: 'D 90', takt: '3/4', von: 0, takte: 4, auftakt: 1, dur: 10, tempo: 120 },
  { id: 'D 99', takt: '3/4', von: 0, takte: 4, auftakt: 0, dur: 8, tempo: 108 },
  { id: 'R 5', takt: '3/4', von: 0, takte: 4, auftakt: 1, dur: 8, tempo: 96 },
  { id: 'R 42', takt: '3/4', von: 1, takte: 4, auftakt: 1, dur: 10, tempo: 80 },
  { id: 'R 53', takt: '3/4', von: 0, takte: 5, auftakt: 1, dur: 8, tempo: 92 },

  // Vier Schläge
  { id: 'D 10', takt: '4/4', von: 0, takte: 4, auftakt: 1, dur: 3, tempo: 80 },
  { id: 'D 22', takt: '4/4', von: 0, takte: 4, auftakt: 0, dur: 8, tempo: 116 },
  { id: 'D 23', takt: '4/4', von: 0, takte: 4, auftakt: 0, dur: 0, tempo: 104 },
  { id: 'D 33', takt: '4/4', von: 0, takte: 4, auftakt: 1, dur: 8, tempo: 100 },
  { id: 'D 37', takt: '4/4', von: 0, takte: 4, auftakt: 0, dur: 0, tempo: 104 },
  { id: 'D 75', takt: '4/4', von: 0, takte: 4, auftakt: 0, dur: 5, tempo: 88 },
  { id: 'D 77', takt: '4/4', von: 0, takte: 4, auftakt: 1.5, dur: 0, tempo: 92 },
  { id: 'D 93', takt: '4/4', von: 0, takte: 4, auftakt: 1, dur: 0, tempo: 112 },
  { id: 'R 6', takt: '4/4', von: 0, takte: 4, auftakt: 2, dur: 10, tempo: 88 },
  { id: 'R 14', takt: '4/4', von: 0, takte: 4, auftakt: 1, dur: 5, tempo: 84 },
  { id: 'R 32', takt: '4/4', von: 0, takte: 4, auftakt: 1, dur: 5, tempo: 100 },
  { id: 'ZD 2', takt: '4/4', von: 0, takte: 4, auftakt: 1, dur: 3, tempo: 80 },

  // Zwei Schläge zu je drei Achteln
  { id: 'D 74', takt: '6/8', von: 0, takte: 4, auftakt: 0.5, dur: 5, tempo: 84 },
  { id: 'D 89', takt: '6/8', von: 1, takte: 4, auftakt: 0, dur: 2, tempo: 84 },

  // Nur für einzelne Beispiele, nicht für „Dreier oder Vierer?“
  { id: 'D 52', takt: '2/2', von: 0, takte: 4, auftakt: 0, dur: 5, tempo: 108 },
  { id: 'R 26', takt: '6/4', von: 0, takte: 2, auftakt: 1, dur: 7, tempo: 112 },
  { id: 'R 22', takt: '4/4', von: 0, takte: 2, auftakt: 0.5, dur: 3, tempo: 84 },
  // Der Schluss des Lieds, er endet auf dem Grundton
  { id: 'D 23 Schluss', kennung: 'D 23', takt: '4/4', von: 4, takte: 4, auftakt: 0, dur: 0, tempo: 104 },
];
export const kennungVon = (e) => e.kennung || e.id;

const rund = (x) => Math.round(x * 48) / 48;
const DUR = [0, 2, 4, 5, 7, 9, 11];

// Aus der ganzen Klangfassung nur die Takte des Ausschnitts: { S: [[t, d, m]], A, T, B }, t in Vierteln ab dem ersten
// vollen Takt, der Auftakt liegt vor 0. null, wenn die Klangfassung nicht zu den Angaben oben passt.
export function ausschnitt(e, daten) {
  const voll = taktLaenge(e.takt);
  const erster = e.von + (e.auftakt ? 1 : 0);
  const ende = voll * e.takte - e.auftakt;
  const takte = (daten?.takte || []).slice(erster, erster + e.takte);
  if (takte.length < e.takte) return null;
  if (takte.some((t, i) => `${t.z}/${t.t}` !== e.takt || (i < e.takte - 1 ? Math.abs(t.l - voll) > 0.01 : t.l < voll - e.auftakt - 0.01))) return null;
  const linie = (rolle) => daten.linien.find((l) => l.rolle === rolle)?.noten || [];
  const beginn = (ti) => (ti < erster ? -daten.takte[ti].l : (ti - erster) * voll);
  const stimmen = {};
  for (const rolle of 'SATB') {
    const noten = [];
    let gebunden = false;
    for (const [ti, pos, d, m, bogen] of [...linie(rolle)].sort((a, b) => a[0] - b[0] || a[1] - b[1] || b[3] - a[3])) {
      if (ti < e.von || ti >= erster + e.takte) continue;
      const t = rund(beginn(ti) + pos);
      if (t < -e.auftakt - 0.01 || t >= ende - 0.01) continue;
      const letzte = noten.at(-1);
      if (letzte && t < letzte[0] + letzte[1] - 0.01) continue; // geteilte Stimme: nur der obere Ton
      if (gebunden && letzte?.[2] === m) letzte[1] = rund(letzte[1] + d);
      else noten.push([t, rund(d), m]);
      gebunden = !!bogen;
    }
    noten.forEach((n) => (n[1] = rund(Math.min(n[1], ende - n[0]))));
    stimmen[rolle] = noten;
  }
  if (!stimmen.S.length || Math.abs(stimmen.S[0][0] + e.auftakt) > 0.01) return null;
  return stimmen;
}

// Töne ohne Vorzeichen auf die Notenlinien, nach C-Dur (a-Moll) versetzt. null: Der Ton gehört nicht zur Tonleiter
function alsDia(m, dur) {
  const x = m - (dur > 6 ? dur - 12 : dur);
  const i = DUR.indexOf(((x % 12) + 12) % 12);
  return i < 0 ? null : 28 + i + 7 * (Math.floor(x / 12) - 5);
}

// Ein Lied, wie es die Übungen brauchen (dieselbe Form wie in lieder.js, statt Akkorden die vier Stimmen)
export function alsLied(e, { titel, stimmen }) {
  const voll = taktLaenge(e.takt);
  const ende = voll * e.takte - e.auftakt;
  const takte = Array.from({ length: e.takte + (e.auftakt ? 1 : 0) }, () => []);
  // Über den Taktstrich gehaltene Töne werden geteilt und bekommen einen Haltebogen
  const setze = (von, bis, mehr) => {
    for (let t = von; t < bis - 0.01; ) {
      const ti = Math.floor(t / voll + 1e-6);
      // In 6/8 und 6/4 auch in der Taktmitte teilen, wie im Notenblatt. Nur ein Ton über den ganzen Takt bleibt ganz
      const mitte = (ti + 0.5) * voll;
      const ganz = Math.min(bis, (ti + 1) * voll);
      const stop = /^6\//.test(e.takt) && t < mitte - 0.01 && ganz > mitte + 0.01 && ganz - t < voll - 0.01 ? mitte : ganz;
      takte[ti + (e.auftakt ? 1 : 0)].push({ d: rund(stop - t), ...mehr, ...(mehr.pause || stop > bis - 0.01 ? {} : { bogen: true }) });
      t = stop;
    }
  };
  let t = -e.auftakt;
  for (const [ab, d, m] of stimmen.S) {
    setze(t, ab, { pause: true });
    setze(ab, ab + d, { dia: alsDia(m, e.dur) });
    t = ab + d;
  }
  setze(t, ende, { pause: true });
  return { id: e.id, titel, takt: e.takt, tempo: e.tempo, voll, auftakt: e.auftakt, zahl: e.takte, takte, stimmen, repertoire: true };
}

// ---------- Laden ----------

let lieder = new Map();
export const repertoireLied = (id) => lieder.get(id) || null;
export const repertoireLieder = () => [...lieder.values()];

// zeilen: Map Kennung -> Klangfassung, titel: Map Kennung -> Titel. Liefert die Ausschnitte, die dazu passen
export function schneide(zeilen, titel) {
  const teile = REPERTOIRE.map((e) => [e.id, { titel: titel.get(kennungVon(e)), stimmen: ausschnitt(e, zeilen.get(kennungVon(e))) }]);
  return Object.fromEntries(teile.filter(([, x]) => x.titel && x.stimmen));
}
export function setzeRepertoire(ausschnitte) {
  lieder = new Map(REPERTOIRE.filter((e) => ausschnitte[e.id]).map((e) => [e.id, alsLied(e, ausschnitte[e.id])]));
}

const REPERTOIRE_SPEICHER = 'choristen-app/repertoire';
// Ändert sich die Liste oben, wird neu geladen, sonst einmal am Tag (die Klangfassungen werden noch verbessert)
const STAND = JSON.stringify(REPERTOIRE);
const TAG = 24 * 3600000;

// Nach der Anmeldung. Ohne Verbindung bleibt es beim zuletzt Geladenen, sonst bei den allgemein bekannten Liedern.
export async function ladeRepertoire() {
  let da = null;
  try {
    da = JSON.parse(localStorage.getItem(REPERTOIRE_SPEICHER));
    if (da?.stand !== STAND) da = null;
    if (da) setzeRepertoire(da.lieder);
  } catch (e) {
    da = null;
  }
  if (da && Date.now() - da.zeit < TAG) return;
  try {
    const [zeilen, { lieder: liste }] = await Promise.all([klangAusschnitte([...new Set(REPERTOIRE.map(kennungVon))]), liederListe()]);
    const neu = schneide(zeilen, new Map(liste.map((l) => [l.kennung, l.titel])));
    if (!Object.keys(neu).length || !angemeldetAls()) return; // inzwischen abgemeldet
    setzeRepertoire(neu);
    localStorage.setItem(REPERTOIRE_SPEICHER, JSON.stringify({ stand: STAND, zeit: Date.now(), lieder: neu }));
  } catch (e) {
    /* nicht erreichbar oder Speicher gesperrt */
  }
}

// Ohne Anmeldung bleiben keine Noten auf dem Gerät
export function vergissRepertoire() {
  lieder = new Map();
  try {
    localStorage.removeItem(REPERTOIRE_SPEICHER);
  } catch (e) {
    /* Speicher gesperrt */
  }
}
