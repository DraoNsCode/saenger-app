// Der Klang der Chorlieder (js/klang.js), rein gerechnet. Daniel, 26.12.2026: Bei „Bass laut“ knarzte das Handy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { teiltoene } from '../js/klang.js';
import { mischungFuer } from '../js/lieder/mischung.js';

const staerken = (m) => teiltoene(m, true).map(([a, b]) => Math.hypot(a, b));
const spitze = (m) => {
  const t = teiltoene(m, true);
  let max = 0;
  for (let i = 0; i < 720; i++) {
    const w = (i / 720) * 2 * Math.PI;
    max = Math.max(max, Math.abs(t.reduce((s, [a, b], n) => s + a * Math.sin((n + 1) * w) + b * Math.cos((n + 1) * w), 0)));
  }
  return max;
};

test('Tiefe Basstöne belasten den Handylautsprecher wenig', () => {
  for (let m = 40; m <= 48; m++) {
    const f0 = 440 * 2 ** ((m - 69) / 12);
    const tief = Math.hypot(...staerken(m).filter((_, i) => (i + 1) * f0 < 170));
    assert.ok(tief < 0.7, `${m}: ${tief.toFixed(2)} unter 170 Hz`); // bis 26.12.2026 waren es 0,89 bis 1,11
  }
});

test('Kein Ton hat eine viel höhere Spitze als die anderen', () => {
  // Bis 26.12.2026 hatte der tiefe Bass 3,3, der Sopran 1,4
  for (let m = 40; m <= 81; m++) assert.ok(spitze(m) < 2.2, `${m}: ${spitze(m).toFixed(2)}`);
});

const L = (...rollen) => rollen.map((rolle) => ({ rolle }));
const laut = (linien, o) => mischungFuer(linien, o).map((x) => +x.laut.toFixed(3));

test('Mischung: „Alle“ gleich laut, „Nur“ und „Ohne“ lassen die richtigen weg', () => {
  const satb = L('S', 'A', 'T', 'B');
  assert.equal(new Set(laut(satb, { art: 'alle', eigene: [3] })).size, 1);
  assert.deepEqual(laut(satb, { art: 'nur', eigene: [3] }), [0, 0, 0, 1]);
  assert.equal(laut(satb, { art: 'ohne', eigene: [3] })[3], 0);
  // Hat das Lied die eigene Stimme nicht, hört man alle
  assert.deepEqual(laut(satb, { art: 'nur', eigene: [] }), laut(satb, { art: 'alle', eigene: [3] }));
});

test('Mischung: Das Klavier bleibt unter den Stimmen und lässt sich abschalten', () => {
  const mit = L('S', 'A', 'T', 'B', 'klavier');
  for (const art of ['alle', 'laut', 'ohne']) {
    const m = laut(mit, { art, eigene: [0] });
    assert.ok(m[4] > 0 && m[4] < m[1] * 0.6, `${art}: ${m}`);
    assert.equal(laut(mit, { art, eigene: [0], mitKlavier: false })[4], 0);
  }
  assert.equal(laut(mit, { art: 'nur', eigene: [0] })[4], 0);
});

test('Mischung: Mehr Linien machen das Ganze nicht lauter', () => {
  const summe = (m) => Math.hypot(...m);
  const vier = summe(laut(L('S', 'A', 'T', 'B'), { art: 'alle', eigene: [0] }));
  assert.ok(summe(laut(L('S', 'S', 'A', 'A', 'T', 'T', 'B', 'B'), { art: 'alle', eigene: [0, 1] })) <= vier + 0.01);
});
