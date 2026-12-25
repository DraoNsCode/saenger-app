// Prüft die Hilfen für „Chorlieder üben“ ohne Netz: Suche in der Liste und Fehlermeldungen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtere, meldung, KontoFehler, MELDUNGEN, kontoLoeschen, kontoBekannt, angemeldetAls, passwortAendern, passwortSetzen, istLeitung } from '../js/konto.js';

const LISTE = [
  { id: 1, sprache: 'D', kennung: 'D 47', nummer: 47, titel: 'Der Herr ist mein Hirte' },
  { id: 2, sprache: 'D', kennung: 'D 4', nummer: 4, titel: 'Vater, erhör uns' },
  { id: 3, sprache: 'R', kennung: 'R 47', nummer: 47, titel: 'Отче наш' },
];

test('Suche nach Nummer, Kennung, Titel und Sprache', () => {
  assert.deepEqual(filtere(LISTE, '47').map((l) => l.id), [1, 3]);
  assert.deepEqual(filtere(LISTE, '47', 'R').map((l) => l.id), [3]);
  assert.deepEqual(filtere(LISTE, 'd 47').map((l) => l.id), [1]);
  assert.deepEqual(filtere(LISTE, 'hirte').map((l) => l.id), [1]);
  assert.deepEqual(filtere(LISTE, 'отче').map((l) => l.id), [3]);
  assert.equal(filtere(LISTE, '').length, 3);
});

test('Zettel-Lieder: eigene Herkunft wie in der Dirigenten-App, Suche nach „ZD 2“ und „Zettel“', () => {
  const mitZettel = [...LISTE, { id: 4, sprache: 'D', kennung: 'ZD 2', nummer: 2, titel: 'Wir stehen an der Krippe' }, { id: 5, sprache: 'D', kennung: 'ZD 47', nummer: 47, titel: 'Zettel', zettel: true }];
  assert.deepEqual(filtere(mitZettel, '', 'zettel').map((l) => l.id), [4, 5]);
  assert.deepEqual(filtere(mitZettel, '', 'D').map((l) => l.id), [1, 2]);
  assert.deepEqual(filtere(mitZettel, 'zd 2').map((l) => l.id), [4]);
  assert.deepEqual(filtere(mitZettel, 'zd2').map((l) => l.id), [4]);
  assert.deepEqual(filtere(mitZettel, 'zettel').map((l) => l.id), [4, 5]);
  assert.deepEqual(filtere(mitZettel, '47', 'zettel').map((l) => l.id), [5]);
  assert.equal(filtere(mitZettel, '').length, 5);
});

test('Jede Fehlerart hat eine Meldung auf Deutsch', () => {
  for (const art of ['invalid_credentials', 'code', 'vorhanden', 'passwort', 'email', 'anmelden', 'nicht-erreichbar', 'netz', 'passwort-alt', 'same_password', 'weak_password', 'unbekannt', 'eigenes', 'verboten']) {
    assert.equal(meldung(new KontoFehler(art)), MELDUNGEN[art]);
  }
  assert.equal(meldung(new KontoFehler('gibt-es-nicht')), MELDUNGEN.fehler);
});

// Ein angemeldetes Konto im gespielten Speicher; antworte(url, optionen) liefert [Status, Daten]
async function mitKonto(antworte, lauf) {
  const daten = new Map([['choristen-app/konto', JSON.stringify({ token: 't', erneuern: 'e', bis: Date.now() + 3600000, email: 'probe@example.org' })]]);
  const alt = { fetch: globalThis.fetch, speicher: Object.getOwnPropertyDescriptor(globalThis, 'localStorage') };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => daten.get(k) ?? null, setItem: (k, v) => daten.set(k, v), removeItem: (k) => daten.delete(k) } });
  const anfragen = [];
  globalThis.fetch = async (url, o) => {
    anfragen.push([url, o]);
    const [status, d] = antworte(url, o);
    return new Response(JSON.stringify(d), { status });
  };
  try {
    await lauf(anfragen);
  } finally {
    globalThis.fetch = alt.fetch;
    if (alt.speicher) Object.defineProperty(globalThis, 'localStorage', alt.speicher);
    else delete globalThis.localStorage;
  }
}
const FRISCH = { access_token: 'frisch', refresh_token: 'e2', expires_in: 3600, user: { email: 'probe@example.org' } };

test('Konto löschen: nur mit Erfolg der Funktion ist das Konto vom Gerät weg', async () => {
  let status = 500;
  await mitKonto((url) => [url.includes('konto-loeschen') ? status : 200, status === 200 ? { ok: true } : { fehler: 'intern' }], async (anfragen) => {
    await assert.rejects(kontoLoeschen(), KontoFehler);
    assert.equal(angemeldetAls(), 'probe@example.org');
    status = 200;
    await kontoLoeschen();
    assert.equal(angemeldetAls(), null);
    assert.equal(kontoBekannt(), false, 'danach beginnt die Anmeldung mit „Konto anlegen“');
    assert.equal(anfragen[0][1].headers.Authorization, 'Bearer t');
  });
});

test('Passwort ändern: prüft zuerst das bisherige und nimmt die frische Anmeldung', async () => {
  await mitKonto((url) => (url.includes('/token') ? [200, FRISCH] : [200, {}]), async (anfragen) => {
    await assert.rejects(passwortAendern('alt-alt-1', 'kurz'), { art: 'passwort' });
    assert.equal(anfragen.length, 0);
    await passwortAendern('alt-alt-1', 'neu-neu-1');
    assert.deepEqual(JSON.parse(anfragen[0][1].body), { email: 'probe@example.org', password: 'alt-alt-1' });
    assert.equal(anfragen[1][1].method, 'PUT');
    assert.equal(anfragen[1][1].headers.Authorization, 'Bearer frisch');
    assert.equal(JSON.parse(anfragen[1][1].body).password, 'neu-neu-1');
  });
  await mitKonto(() => [400, { error_code: 'invalid_credentials' }], async (anfragen) => {
    await assert.rejects(passwortAendern('falsch-1', 'neu-neu-1'), { art: 'passwort-alt' });
    assert.equal(anfragen.length, 1, 'ohne richtiges bisheriges Passwort wird nichts geändert');
    assert.equal(angemeldetAls(), 'probe@example.org');
  });
});

test('Neues Passwort vergeben: nur die Chorleitung sieht den Knopf, Fehler kommen an', async () => {
  await mitKonto(() => [200, [{ user_id: 'x' }]], async () => assert.equal(await istLeitung(), true));
  await mitKonto(() => [200, []], async () => assert.equal(await istLeitung(), false));
  await mitKonto(() => [401, {}], async () => {
    assert.equal(await istLeitung(), false);
    assert.equal(angemeldetAls(), 'probe@example.org', 'die Nachfrage meldet niemanden ab');
  });
  await mitKonto(() => [403, { fehler: 'verboten' }], async () => assert.rejects(passwortSetzen('a@example.org', 'neu-neu-1'), { art: 'verboten' }));
});
