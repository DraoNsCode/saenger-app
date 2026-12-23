// Lieder auf dem Gerät (Claudes Wahl, 23.12.2026): „Meine Lieder“ und die zuletzt geöffneten gehen auch ohne Internet, mit
// Noten und zum Anhören. Dazu die Liste aller Lieder. Alles liegt in einem eigenen Speicher des Browsers (Cache API) und
// verschwindet beim Abmelden: Die Noten sind nicht öffentlich (ENTSCHEIDUNGEN.md, 26.11.2026). Befristete Links werden nicht
// gespeichert. Mit Internet gilt immer, was aus dem Netz kommt, das Gespeicherte ist nur der Ersatz.
import { gemerkteLieder, zuletztGeoeffnet } from './merken.js';

const NAME = 'choristen-app/lieder';
const HOECHSTENS = 60; // so viele Lieder liegen höchstens auf dem Gerät
const VERALTET = 7 * 24 * 3600000; // danach neu holen, falls Noten oder Klang inzwischen verbessert wurden

const gibt = () => typeof caches !== 'undefined';
const ort = (art, name = '') => new URL(`geraet/${art}/${encodeURIComponent(name)}`, globalThis.location?.href.split(/[?#]/)[0] || 'https://app.invalid/').href;

// Abmelden macht alles ungültig, was gerade noch lädt
let runde = 0;

async function lege(art, name, inhalt, typ) {
  const meine = runde;
  if (!gibt()) return;
  try {
    const c = await caches.open(NAME);
    if (meine !== runde) return;
    await c.put(ort(art, name), new Response(inhalt, { headers: { 'Content-Type': typ, 'X-Zeit': String(Date.now()) } }));
    if (meine !== runde) await caches.delete(NAME);
  } catch (e) {
    /* Speicher voll oder gesperrt: dann eben nur mit Internet */
  }
}
async function nimm(art, name) {
  if (!gibt()) return null;
  try {
    return (await (await caches.open(NAME)).match(ort(art, name))) || null;
  } catch (e) {
    return null;
  }
}

// ---------- Liste ----------
export function merkeListe(lieder) {
  const ohneLinks = lieder.map(({ noten, ...l }) => ({ ...l, hatNoten: !!noten }));
  return lege('liste', 'alle', JSON.stringify(ohneLinks), 'application/json');
}
export async function gespeicherteListe() {
  const liste = await nimm('liste', 'alle').then((r) => r?.json()).catch(() => null);
  if (!Array.isArray(liste)) return null;
  const da = await gespeichertes();
  return liste.map((l) => ({ ...l, noten: null, aufGeraet: liegtDa(l, da) }));
}

// ---------- Klang und Noten ----------
export const merkeKlang = (kennung, klang) => lege('klang', kennung, JSON.stringify(klang), 'application/json');
export const gespeicherterKlang = (kennung) => nimm('klang', kennung).then((r) => (r ? r.json() : null)).catch(() => null);
export const merkeNoten = (kennung, bytes) => lege('noten', kennung, bytes, 'application/pdf');
export const gespeicherteNoten = (kennung) => nimm('noten', kennung).then((r) => (r ? r.arrayBuffer() : null)).catch(() => null);

// Was da ist: „noten D 1“, „klang D 1“
async function gespeichertes() {
  if (!gibt()) return new Set();
  try {
    const anfang = ort('x').slice(0, -2); // …/geraet/
    const alle = await (await caches.open(NAME)).keys();
    return new Set(alle.map((q) => q.url.slice(anfang.length).split('/')).map(([art, name]) => `${art} ${decodeURIComponent(name)}`));
  } catch (e) {
    return new Set();
  }
}
const hatNoten = (l) => l.hatNoten ?? !!l.noten;
const liegtDa = (l, da) => (!hatNoten(l) || da.has(`noten ${l.kennung}`)) && (!l.anhoeren || da.has(`klang ${l.kennung}`)) && (hatNoten(l) || !!l.anhoeren);

// Welche Lieder aufs Gerät gehören: zuerst die mit Stern, dann die zuletzt geöffneten
export const gehoertAufsGeraet = () => [...new Set([...gemerkteLieder(), ...zuletztGeoeffnet()])].slice(0, HOECHSTENS);

// Fehlendes nachladen und wegräumen, was nicht mehr dazugehört. holeKlang(kennung) und holeNoten(lied) legen selbst ab (js/konto.js).
export async function fuelleGeraet(lieder, { holeKlang, holeNoten }) {
  if (!gibt() || globalThis.navigator?.connection?.saveData) return;
  const meine = runde;
  const wunsch = gehoertAufsGeraet();
  const da = await gespeichertes();
  for (const eintrag of da) {
    const [art, ...rest] = eintrag.split(' ');
    if (art === 'liste' || wunsch.includes(rest.join(' '))) continue;
    await (await caches.open(NAME)).delete(ort(art, rest.join(' ')));
  }
  const fehlt = async (art, kennung) => {
    if (!da.has(`${art} ${kennung}`)) return true;
    const r = await nimm(art, kennung);
    return !r || Date.now() - Number(r.headers.get('X-Zeit')) > VERALTET;
  };
  // Nacheinander, damit das Laden eines geöffneten Lieds Vorrang behält
  for (const kennung of wunsch) {
    const l = lieder.find((x) => x.kennung === kennung);
    if (!l || meine !== runde) continue;
    try {
      if (l.anhoeren && (await fehlt('klang', kennung))) await holeKlang(kennung);
      if (l.noten && (await fehlt('noten', kennung))) await holeNoten(l);
    } catch (e) {
      if (e?.art === 'netz' || e?.art === 'anmelden') return;
    }
  }
}

// Ohne Anmeldung bleiben keine Noten auf dem Gerät
export function vergissLieder() {
  runde++;
  if (gibt()) return caches.delete(NAME).catch(() => false);
}

// Aus dem Netz, sonst vom Gerät. Liegt etwas auf dem Gerät und das Netz ist langsam, geht es nach der Frist damit weiter; das
// Netz lädt im Hintergrund zu Ende und legt den neuen Stand ab. Ohne Netz und ohne Gespeichertes gilt der Fehler des Netzes.
export async function netzOderGeraet(netz, gespeichert, frist = 2500) {
  const laden = netz();
  laden.catch(() => {});
  const da = await gespeichert();
  if (!da) return laden;
  if (globalThis.navigator?.onLine === false) return da;
  let uhr;
  const wecker = new Promise((ok) => (uhr = setTimeout(ok, frist, da)));
  try {
    return await Promise.race([laden, wecker]);
  } catch (e) {
    if (e?.art === 'anmelden') throw e;
    return da;
  } finally {
    clearTimeout(uhr);
  }
}
