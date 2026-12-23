// Prüft die Lieder auf dem Gerät (js/lieder/geraet.js) mit einem nachgebauten Speicher
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const daten = new Map();
globalThis.caches = {
  async open(name) {
    if (!daten.has(name)) daten.set(name, new Map());
    const m = daten.get(name);
    return {
      put: async (u, r) => void m.set(u, r),
      match: async (u) => m.get(u)?.clone(),
      delete: async (u) => m.delete(u),
      keys: async () => [...m.keys()].map((url) => ({ url })),
    };
  },
  delete: async (name) => daten.delete(name),
};
const ablage = {};
globalThis.localStorage = { getItem: (k) => ablage[k] ?? null, setItem: (k, v) => (ablage[k] = v), removeItem: (k) => delete ablage[k] };

const { merkeListe, gespeicherteListe, merkeKlang, gespeicherterKlang, merkeNoten, gespeicherteNoten, fuelleGeraet, vergissLieder, netzOderGeraet, gehoertAufsGeraet } = await import('../js/lieder/geraet.js');
const { setzeGemerkt, merkeGeoeffnet } = await import('../js/lieder/merken.js');
const { leeren } = await import('../js/speicher.js');

const LIEDER = [
  { id: 1, kennung: 'D 1', titel: 'Eins', anhoeren: true, noten: 'https://noten.invalid/1.pdf?token=geheim' },
  { id: 2, kennung: 'R 2', titel: 'Zwei', anhoeren: false, noten: 'https://noten.invalid/2.pdf?token=geheim' },
  { id: 3, kennung: 'ZD 3', titel: 'Drei', anhoeren: true, noten: null },
];
const bytes = () => new Uint8Array([1, 2, 3]).buffer;
const holer = (log = []) => ({
  log,
  holeKlang: async (k) => (log.push(`klang ${k}`), merkeKlang(k, { daten: { k } })),
  holeNoten: async (l) => (log.push(`noten ${l.kennung}`), merkeNoten(l.kennung, bytes())),
});

beforeEach(async () => {
  await vergissLieder();
  leeren();
});

test('Befristete Links kommen nicht auf das Gerät, die Liste sagt, was ohne Internet geht', async () => {
  await merkeListe(LIEDER);
  assert.ok(![...daten.values()].some((m) => JSON.stringify([...m.keys()]).includes('geheim')));
  let liste = await gespeicherteListe();
  assert.deepEqual(liste.map((l) => [l.noten, l.hatNoten, l.aufGeraet]), [[null, true, false], [null, true, false], [null, false, false]]);
  assert.ok(!JSON.stringify(liste).includes('geheim'));
  await merkeKlang('D 1', { daten: {} });
  assert.equal((await gespeicherteListe())[0].aufGeraet, false, 'die Noten fehlen noch');
  await merkeNoten('D 1', bytes());
  await merkeNoten('R 2', bytes());
  await merkeKlang('ZD 3', { daten: {} });
  assert.deepEqual((await gespeicherteListe()).map((l) => l.aufGeraet), [true, true, true]);
});

test('Lieder mit Stern und zuletzt geöffnete kommen aufs Gerät, andere verschwinden wieder', async () => {
  setzeGemerkt('D 1', true);
  merkeGeoeffnet('ZD 3');
  assert.deepEqual(gehoertAufsGeraet(), ['D 1', 'ZD 3']);
  const h = holer();
  await fuelleGeraet(LIEDER, h);
  assert.deepEqual(h.log, ['klang D 1', 'noten D 1', 'klang ZD 3']);
  assert.deepEqual(await gespeicherterKlang('D 1'), { daten: { k: 'D 1' } });
  assert.equal((await gespeicherteNoten('D 1')).byteLength, 3);
  h.log.length = 0;
  await fuelleGeraet(LIEDER, h);
  assert.deepEqual(h.log, [], 'nichts doppelt laden');
  setzeGemerkt('D 1', false);
  await fuelleGeraet(LIEDER, h);
  assert.equal(await gespeicherterKlang('D 1'), null);
  assert.equal(await gespeicherteNoten('D 1'), null);
  assert.ok(await gespeicherterKlang('ZD 3'));
});

test('Abmelden löscht alles, auch was gerade noch lädt', async () => {
  await merkeListe(LIEDER);
  const laeuft = merkeNoten('D 1', bytes());
  await vergissLieder();
  await laeuft;
  assert.equal(await gespeicherteListe(), null);
  assert.equal(await gespeicherteNoten('D 1'), null);
});

test('Das Netz geht vor, das Gerät springt ein', async () => {
  const fehler = (art) => Object.assign(new Error(art), { art });
  const wartet = (ms, w) => new Promise((ok) => setTimeout(ok, ms, w));
  assert.equal(await netzOderGeraet(async () => 'netz', async () => 'geraet', 50), 'netz');
  assert.equal(await netzOderGeraet(async () => { throw fehler('netz'); }, async () => 'geraet', 50), 'geraet');
  assert.equal(await netzOderGeraet(() => wartet(200, 'netz'), async () => 'geraet', 20), 'geraet', 'langsames Netz');
  assert.equal(await netzOderGeraet(() => wartet(60, 'netz'), async () => null, 20), 'netz', 'ohne Gespeichertes warten');
  await assert.rejects(netzOderGeraet(async () => { throw fehler('netz'); }, async () => null, 20), { art: 'netz' });
  await assert.rejects(netzOderGeraet(async () => { throw fehler('anmelden'); }, async () => 'geraet', 20), { art: 'anmelden' }, 'abgemeldet gibt es keine Noten');
});
