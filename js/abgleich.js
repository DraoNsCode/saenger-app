// Fortschritt im Konto (Baustein E; Daniel, 27.11.2026: „Die App an sich soll ja über Konten laufen“).
// Der Browser bleibt der erste Speicher, damit die App auch ohne Netz und bei pausiertem Supabase-Projekt läuft.
// Nach dem Anmelden, beim Start, kurz nach jeder Änderung und wenn die App nach einer Pause wieder nach vorn kommt, gleicht sie
// mit ihrer Zeile in „fortschritt“ ab. Immer erst holen und zusammenführen, dann schreiben: Bis 25.12.2026 schrieb sie nach einer
// Änderung nur, und ein Gerät mit älterem Stand überschrieb im Konto, was ein anderes geschafft hatte.
// Zusammengeführt wird so, dass nichts verloren geht, was auf einem der Geräte geschafft wurde (mische).
// Aufbau: Claudes Wahl (Daniel, 27.11.2026: „Baue es so, wie es am sinnvollsten ist“).
import { SAENGER_URL, SAENGER_SCHLUESSEL, token } from './konto.js';
import { zustand, ersetzeZustand, setzeBeiAenderung } from './speicher.js';

const max = (x, y) => Math.max(x || 0, y || 0);

// Stationen zweier Stände: geschafft bleibt geschafft, sonst das bessere Ergebnis
function mischeStationen(a, b) {
  const stationen = {};
  for (const id of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
    const x = a?.[id];
    const y = b?.[id];
    if (!x || !y) {
      stationen[id] = { ...(x || y) };
      continue;
    }
    const besser = (y.beste || 0) > (x.beste || 0) ? y : x;
    stationen[id] = { geschafft: !!(x.geschafft || y.geschafft), beste: besser.beste, gesamt: besser.gesamt, versuche: max(x.versuche, y.versuche) };
    // Pflege (js/gezielt.js): der spätere Tag; ob es wackelt, sagt die spätere Runde, am selben Tag
    // der Stand mit mehr Versuchen, bei gleich vielen eine von beiden
    const zx = x.zuletzt || '';
    const zy = y.zuletzt || '';
    if (zx || zy) stationen[id].zuletzt = zx > zy ? zx : zy;
    const spaeter = zx !== zy ? (zx > zy ? x : y) : (x.versuche || 0) !== (y.versuche || 0) ? ((x.versuche || 0) > (y.versuche || 0) ? x : y) : null;
    const wackelt = spaeter ? !!spaeter.wackelt : !!(x.wackelt || y.wackelt);
    if (wackelt) stationen[id].wackelt = true;
    // Wie oft „Alles gemischt“ schon aufgefrischt ist (js/auffrischen.js), sagt ebenso die spätere Runde
    const stufe = spaeter ? spaeter.stufe : max(x.stufe, y.stufe);
    if (stufe) stationen[id].stufe = stufe;
    // Misslungene Runden hintereinander zählen nur, solange die Station auf keinem Gerät geschafft ist
    const daneben = max(x.daneben, y.daneben);
    if (daneben && !stationen[id].geschafft) stationen[id].daneben = daneben;
  }
  return stationen;
}

// Ein Stand von vor dem Zurücksetzen: Es bleibt nur, was kein Fortschritt ist (wie zuruecksetzen in js/speicher.js)
function ohneFortschritt(s) {
  const { gemerkt, wahl } = s.ueben || {};
  return { version: s.version, stimme: s.stimme, einstellungen: s.einstellungen, ueben: { ablauf: {}, ...(gemerkt && { gemerkt }), ...(wahl && { wahl }) } };
}

// Zwei Stände zusammenführen. a ist der Stand auf diesem Gerät, b der im Konto.
export function mische(a, b) {
  if (!b) return a;
  if (!a) return b;
  const neuesGeraet = !a.stimme && !Object.keys(a.plan?.stationen || {}).length;
  // „Fortschritt zurücksetzen“ gilt überall. Ohne das käme alles zurück, wenn beim Zurücksetzen kein Internet da war oder ein
  // zweites Gerät den alten Stand noch hat (Fehler bis 23.12.2026).
  const neuAb = max(a.neuAb, b.neuAb);
  if ((a.neuAb || 0) < neuAb) a = ohneFortschritt(a);
  if ((b.neuAb || 0) < neuAb) b = ohneFortschritt(b);
  const ergebnis = { ...b, ...a };
  ergebnis.stimme = a.stimme || b.stimme || null;
  if (neuAb) ergebnis.neuAb = neuAb;

  const runden = { ...(b.plan?.runden || {}) };
  for (const [id, n] of Object.entries(a.plan?.runden || {})) runden[id] = max(runden[id], n);
  ergebnis.plan = {
    stationen: mischeStationen(a.plan?.stationen, b.plan?.stationen),
    gesehen: { ...(b.plan?.gesehen || {}), ...(a.plan?.gesehen || {}) },
    runden,
  };

  ergebnis.tage = [...new Set([...(a.tage || []), ...(b.tage || [])])].sort();
  ergebnis.fehlerfrei = max(a.fehlerfrei, b.fehlerfrei);

  const abzeichen = { ...(b.abzeichen || {}) };
  for (const [id, datum] of Object.entries(a.abzeichen || {})) abzeichen[id] = abzeichen[id] && abzeichen[id] < datum ? abzeichen[id] : datum;
  ergebnis.abzeichen = abzeichen;
  ergebnis.gesehen = { ...(b.gesehen || {}), ...(a.gesehen || {}) };
  // Geschaffte Runden heute: der spätere Tag, am selben Tag die größere Zahl
  const ha = a.heute, hb = b.heute;
  ergebnis.heute = !ha || !hb ? ha || hb || null : ha.tag === hb.tag ? { tag: ha.tag, runden: max(ha.runden, hb.runden) } : ha.tag > hb.tag ? ha : hb;

  // Einstellungen: auf einem neuen Gerät die aus dem Konto, sonst die dieses Geräts
  ergebnis.einstellungen = neuesGeraet ? { ...(a.einstellungen || {}), ...(b.einstellungen || {}) } : { ...(b.einstellungen || {}), ...(a.einstellungen || {}) };

  const ablauf = { ...(b.ueben?.ablauf || {}) };
  for (const [id, n] of Object.entries(a.ueben?.ablauf || {})) ablauf[id] = max(ablauf[id], n);
  ergebnis.ueben = { ...(b.ueben || {}), ...(a.ueben || {}), ablauf };
  // „Meine Lieder“: je Lied gilt, was zuletzt gewählt wurde, auch das Entfernen
  const gemerkt = { ...(b.ueben?.gemerkt || {}) };
  for (const [k, g] of Object.entries(a.ueben?.gemerkt || {})) if (!gemerkt[k] || g.am >= gemerkt[k].am) gemerkt[k] = g;
  if (Object.keys(gemerkt).length) ergebnis.ueben.gemerkt = gemerkt;
  // Einstellungen je Lied (js/lieder/merken.js): ebenso
  const wahl = { ...(b.ueben?.wahl || {}) };
  for (const [k, w] of Object.entries(a.ueben?.wahl || {})) if (!wahl[k] || w.am >= wahl[k].am) wahl[k] = w;
  if (Object.keys(wahl).length) ergebnis.ueben.wahl = wahl;
  return ergebnis;
}

function nutzerId(t) {
  try {
    const teil = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(teil)).sub || null;
  } catch (e) {
    return null;
  }
}

async function kopf() {
  const t = await token();
  return { t, kopf: { apikey: SAENGER_SCHLUESSEL, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' } };
}

async function laden() {
  const { kopf: k } = await kopf();
  const r = await fetch(`${SAENGER_URL}/rest/v1/fortschritt?select=daten`, { headers: k });
  if (!r.ok) throw new Error(`laden ${r.status}`);
  const zeilen = await r.json();
  return zeilen[0]?.daten || null;
}

async function senden(daten) {
  const { t, kopf: k } = await kopf();
  const zeile = { daten };
  const id = nutzerId(t);
  if (id) zeile.user_id = id;
  const r = await fetch(`${SAENGER_URL}/rest/v1/fortschritt?on_conflict=user_id`, {
    method: 'POST',
    headers: { ...k, Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(zeile),
  });
  if (!r.ok) throw new Error(`senden ${r.status}`);
}

// Zwei Stände gleich? Ohne auf die Reihenfolge der Angaben zu achten, die Datenbank ordnet sie um
export function gleich(a, b) {
  const geordnet = (x) => JSON.stringify(x, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([p], [q]) => (p < q ? -1 : 1))) : v));
  return geordnet(a) === geordnet(b);
}

let sitzung = 0; // Abmelden macht ungültig, was gerade noch lädt
let zuletzt = 0; // wann es zuletzt geklappt hat (ms)

// Holen, zusammenführen, zurückschreiben. Gibt zurück, ob sich auf diesem Gerät etwas geändert hat.
export async function abgleichen() {
  const meine = sitzung;
  const imKonto = await laden();
  if (meine !== sitzung) throw new Error('abgemeldet');
  const vorher = zustand();
  const neu = mische(vorher, imKonto);
  const geaendert = !gleich(neu, vorher);
  ersetzeZustand(neu);
  if (!gleich(neu, imKonto)) await senden(neu);
  zuletzt = Date.now();
  return geaendert;
}

const PAUSE = 5 * 60000; // so alt darf der Stand sein, wenn die App wieder nach vorn kommt
let zeitgeber = null;
let ungesichert = false; // es gibt etwas zu holen oder zu schreiben, das noch nicht geklappt hat
let beiNeuem = null;

// Klappt es nicht, etwa ohne Internet, versucht es die App später noch einmal
function versuche() {
  clearTimeout(zeitgeber);
  zeitgeber = null;
  const meine = sitzung;
  ungesichert = false; // was während des Abgleichs dazukommt, setzt es wieder
  return abgleichen().then(
    (geaendert) => geaendert && beiNeuem?.(),
    () => {
      if (meine === sitzung) ungesichert = true;
    }
  );
}
function spaeter() {
  ungesichert = true;
  clearTimeout(zeitgeber);
  zeitgeber = setTimeout(versuche, 3000);
}

let gestartet = false;
// beiNeuemStand: wenn ein anderes Gerät etwas geändert hat. gleich: auch schon nach diesem ersten Abgleich
export function starteAbgleich(beiNeuemStand, { gleich: sofort = true } = {}) {
  setzeBeiAenderung(spaeter);
  if (!gestartet) {
    gestartet = true;
    document.addEventListener('visibilitychange', () => {
      if (ungesichert || (!document.hidden && beiNeuem && Date.now() - zuletzt > PAUSE)) versuche();
    });
    window.addEventListener('online', () => ungesichert && versuche());
  }
  beiNeuem = sofort ? beiNeuemStand : null;
  const meine = sitzung;
  return versuche().then(() => {
    if (meine === sitzung) beiNeuem = beiNeuemStand;
  });
}

export function stoppeAbgleich() {
  sitzung++;
  clearTimeout(zeitgeber);
  zeitgeber = null;
  ungesichert = false;
  beiNeuem = null;
  setzeBeiAenderung(null);
}
