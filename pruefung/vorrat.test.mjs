// Prüft, was der Service Worker (sw.js) und js/vorrat.js über die Dateien der App annehmen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { FESTE, alleBilder } from '../js/vorrat.js';

const WURZEL = new URL('../', import.meta.url);
const lies = (pfad) => readFileSync(new URL(pfad, WURZEL));

test('sw.js: FEST ist der Fingerabdruck von vendor/ und fonts/', () => {
  const summe = createHash('sha256');
  // Textdateien ohne \r, damit es auf Windows und im Repository dasselbe ergibt
  for (const d of [...FESTE].sort()) summe.update(d).update(/\.js$/.test(d) ? lies(d).toString('utf8').replaceAll('\r\n', '\n') : lies(d));
  const soll = `saenger-app/fest-${summe.digest('hex').slice(0, 12)}`;
  const ist = lies('sw.js').toString().match(/const FEST = '(.+?)'/)[1];
  assert.equal(ist, soll, `Eine Bibliothek oder Schrift hat sich geändert. In sw.js eintragen: const FEST = '${soll}'`);
});

test('Alle Schriften und Bibliotheken der App stehen im Vorrat', () => {
  const schriften = readdirSync(new URL('fonts/', WURZEL)).filter((d) => d.endsWith('.woff2')).map((d) => `fonts/${d}`);
  for (const s of schriften) assert.ok(FESTE.includes(s), `${s} fehlt in js/vorrat.js`);
  const benutzt = [...lies('css/app.css').toString().matchAll(/url\('\.\.\/(fonts\/[^']+)'\)/g)].map((m) => m[1]);
  for (const s of benutzt) assert.ok(FESTE.includes(s), `${s} fehlt in js/vorrat.js`);
});

test('Alle Bilder von Garten und Scheune sind da und tragen ihre Fassung in der Adresse', () => {
  const bilder = alleBilder();
  assert.ok(bilder.length > 200, `nur ${bilder.length} Bilder gefunden`);
  for (const b of bilder) assert.ok(existsSync(new URL(b.split('?')[0], WURZEL)), `${b} fehlt`);
  // Ohne ?v= bliebe ein geändertes Bild auf den Handys das alte
  for (const datei of ['js/garten-daten.js', 'js/scheune-daten.js']) {
    const ohne = lies(datei).toString().match(/[\w/-]+\.webp(?!\?v=)/g);
    assert.equal(ohne, null, `${datei}: ohne Fassung ${ohne}`);
  }
});

test('Die Musik zur Feier ist da, und der Service Worker legt sie aufs Gerät', () => {
  assert.ok(lies('klang/feier.mp3').length > 200000);
  assert.match(lies('js/vorrat.js').toString(), /'klang\/feier\.mp3'/);
  const muster = lies('sw.js').toString().match(/if \((\/\^\(js\|css\).*?)\.test\(pfad\)\) return CODE/)[1];
  assert.ok(new RegExp(muster.slice(1, -1)).test('klang/feier.mp3'));
});
