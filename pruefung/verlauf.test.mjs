// Zurückgeste (Daniel, 23.12.2026): nur zur Hauptansicht, nicht durch alle geöffneten Seiten. Ablauf im Browser: klicktest.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { stufen, rueckZiel } from '../js/verlauf.js';

test('Im Verlauf stehen höchstens Garten, Hauptansicht des Reiters und eine Seite', () => {
  assert.deepEqual(stufen(''), ['#/weg']);
  assert.deepEqual(stufen('#/weg'), ['#/weg']);
  for (const a of ['#/themen', '#/thema/takt', '#/scheune', '#/liste', '#/station/x', '#/heute/x', '#/ueben/lieder', '#/ueben/singen', '#/ueben/singen/uebungen', '#/einstellungen'])
    assert.deepEqual(stufen(a), ['#/weg', a]);
  assert.deepEqual(stufen('#/ueben/lied/7'), ['#/weg', '#/ueben/lieder', '#/ueben/lied/7']);
  assert.deepEqual(stufen('#/ueben/uebung/sirene'), ['#/weg', '#/ueben/singen', '#/ueben/uebung/sirene']);
});

test('Zurück führt zur Hauptansicht des Reiters, auch wenn dort im Verlauf ein anderer steht', () => {
  assert.equal(rueckZiel('#/ueben/lied/7', 1, '#/ueben/lieder'), '#/ueben/lieder');
  assert.equal(rueckZiel('#/ueben/lied/7', 1, '#/ueben/singen'), '#/ueben/lieder');
  assert.equal(rueckZiel('#/ueben/lied/7', 1, '#/thema/takt'), '#/ueben/lieder');
  assert.equal(rueckZiel('#/ueben/uebung/sirene', 1, '#/ueben/singen/uebungen'), '#/ueben/singen/uebungen');
  assert.equal(rueckZiel('#/thema/takt', 0, '#/weg'), '#/weg');
  assert.equal(rueckZiel('#/ueben/lieder', 0, '#/weg'), '#/weg');
});
