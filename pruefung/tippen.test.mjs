// Klopfen: zusätzliche Tipper, Prellen, gleichmäßige Verschiebung, Ausgabeverzögerung (BEWERTUNG.md, K1 und K2).
import test from 'node:test';
import assert from 'node:assert/strict';
import { vergleiche, halteHinweis, tippText } from '../js/uebungen/tippen.js';
import { ausgabeVerzug } from '../js/klang.js';

const sps = 60 / 72;
const halbe = [{ beginn: 0, d: 2 }, { beginn: 2, d: 2 }];
const ziele = halbe.map((n) => 10 + n.beginn * sps);
const ende = 10 + 4 * sps;
const schlaege = (liste) => liste.map((s) => 10 + s * sps);

test('jeder zusätzliche Tipper zählt, auch auf dem letzten Schlag', () => {
  const e = vergleiche(ziele, schlaege([0, 1, 2, 3]), 0.16, ende);
  assert.equal(e.anzahl, 2);
  assert.equal(e.extra, 2);
  assert.match(halteHinweis(e.extraZeiten, halbe, 10, sps), /Halben .* zwei Schläge/);
  assert.match(tippText(e, false, 'Noten'), /2-mal zu viel/);
});

test('Prellen und ein Tipper auf die nächste Eins zählen nicht', () => {
  const e = vergleiche(ziele, [10, 10.06, ziele[1], ende], 0.16, ende);
  assert.equal(e.anzahl, 2);
  assert.equal(e.extra, 0);
});

test('ein ungenauer Tipper ist daneben, nicht zu viel', () => {
  const e = vergleiche(ziele, [10, ziele[1] + 0.25], 0.16, ende);
  assert.equal(e.anzahl, 1);
  assert.equal(e.extra, 0);
});

test('Tippen in eine Pause wird benannt', () => {
  const noten = [{ beginn: 0, d: 1 }, { beginn: 1, d: 1, pause: true }, { beginn: 2, d: 2 }];
  assert.match(halteHinweis(schlaege([1]), noten, 10, sps), /Pause/);
});

test('gleichmäßig zu spät oder zu früh wird erkannt und benannt', () => {
  const acht = Array.from({ length: 8 }, (_, i) => 10 + i * 0.79);
  for (const [v, wort] of [[0.35, 'spät'], [-0.33, 'früh']]) {
    const e = vergleiche(acht, acht.map((z) => z + v), 0.15, 10 + 8 * 0.79);
    assert.ok(e.anzahl < 8);
    assert.match(tippText(e, false, 'Schlägen'), new RegExp(`gleichmäßig, aber etwas zu ${wort}`));
  }
  const wirr = vergleiche(acht, acht.map((z, i) => z + (i % 2 ? 0.35 : -0.1)), 0.15, 10 + 8 * 0.79);
  assert.equal(wirr.verschoben, null);
});

test('die gemeldete Ausgabeverzögerung wird ausgeglichen, nicht doppelt', () => {
  const c = (extra) => ({ currentTime: 5, outputLatency: 0.2, ...extra });
  const stempel = (contextTime) => ({ getOutputTimestamp: () => ({ contextTime, performanceTime: 1000 }) });
  assert.equal(ausgabeVerzug(c(), 1000), 0.2);
  assert.equal(ausgabeVerzug(c(stempel(4.99)), 1000), 0.2);
  assert.ok(Math.abs(ausgabeVerzug(c(stempel(4.7)), 1000) - 0.3) < 1e-9);
  assert.equal(ausgabeVerzug({ currentTime: 5, baseLatency: 0.01 }, 1000), 0.01);
});
