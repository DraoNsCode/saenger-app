// Fortschritt im Konto (Baustein E; Daniel, 27.11.2026: „Die App an sich soll ja über Konten laufen“).
// Der Browser bleibt der erste Speicher, damit die App auch ohne Netz und bei pausiertem Supabase-Projekt läuft.
// Nach dem Anmelden, beim Start und kurz nach jeder Änderung gleicht die App mit ihrer Zeile in „fortschritt“ ab.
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
    // Pflege (js/gezielt.js): der spätere Tag; ob es wackelt, sagt die spätere Runde, am selben Tag eine von beiden
    const zx = x.zuletzt || '';
    const zy = y.zuletzt || '';
    if (zx || zy) stationen[id].zuletzt = zx > zy ? zx : zy;
    const wackelt = zx === zy ? !!(x.wackelt || y.wackelt) : !!(zx > zy ? x : y).wackelt;
    if (wackelt) stationen[id].wackelt = true;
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

// Holen, zusammenführen, zurückschreiben. Gibt zurück, ob sich auf diesem Gerät etwas geändert hat.
export async function abgleichen() {
  const vorher = JSON.stringify(zustand());
  const imKonto = await laden();
  const neu = mische(zustand(), imKonto);
  ersetzeZustand(neu);
  await senden(neu);
  return JSON.stringify(neu) !== vorher;
}

// Den Stand dieses Geräts ins Konto schreiben, ohne zusammenzuführen (nach „Fortschritt zurücksetzen“ und vor dem Abmelden)
export async function sichern() {
  await senden(zustand());
}

let zeitgeber = null;
let ungesichert = false;
// Sichern und merken, ob es geklappt hat; ohne Netz später noch einmal versuchen
function sichernMitMerken() {
  return sichern()
    .then(() => (ungesichert = false))
    .catch(() => (ungesichert = true));
}
function spaeterSichern() {
  ungesichert = true;
  clearTimeout(zeitgeber);
  zeitgeber = setTimeout(sichernMitMerken, 3000);
}

let gestartet = false;
export function starteAbgleich(beiNeuemStand) {
  setzeBeiAenderung(spaeterSichern);
  if (!gestartet) {
    gestartet = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && ungesichert) {
        clearTimeout(zeitgeber);
        zeitgeber = null;
        sichernMitMerken();
      } else if (!document.hidden && ungesichert) sichernMitMerken();
    });
    window.addEventListener('online', () => ungesichert && sichernMitMerken());
  }
  return abgleichen()
    .then((geaendert) => geaendert && beiNeuemStand && beiNeuemStand())
    .catch(() => {});
}

export function stoppeAbgleich() {
  clearTimeout(zeitgeber);
  zeitgeber = null;
  ungesichert = false;
  setzeBeiAenderung(null);
}
