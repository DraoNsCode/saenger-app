// Der Klang der Chorlieder (js/klang.js, KLANGFARBEN), rein gerechnet. Daniel, 26.12.2026: Bei „Bass laut“ knarzte das Handy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KLANGFARBEN, teiltoene } from '../js/klang.js';

const staerken = (m, farbe) => teiltoene(m, true, farbe).map(([a, b]) => Math.hypot(a, b));
const spitze = (m, farbe) => {
  const t = teiltoene(m, true, farbe);
  let max = 0;
  for (let i = 0; i < 720; i++) {
    const w = (i / 720) * 2 * Math.PI;
    max = Math.max(max, Math.abs(t.reduce((s, [a, b], n) => s + a * Math.sin((n + 1) * w) + b * Math.cos((n + 1) * w), 0)));
  }
  return max;
};

for (const farbe of Object.keys(KLANGFARBEN)) {
  test(`${farbe}: tiefe Basstöne belasten den Handylautsprecher wenig`, () => {
    for (let m = 40; m <= 48; m++) {
      const s = staerken(m, farbe);
      const f0 = 440 * 2 ** ((m - 69) / 12);
      const tief = Math.hypot(...s.filter((_, i) => (i + 1) * f0 < 170));
      assert.ok(tief < 0.7, `${m}: ${tief.toFixed(2)} unter 170 Hz`); // bis 26.12.2026 waren es 0,89 bis 1,11
    }
  });
  test(`${farbe}: kein Ton hat eine viel höhere Spitze als die anderen`, () => {
    // Bis 26.12.2026 hatte der tiefe Bass 3,3, der Sopran 1,4
    for (let m = 40; m <= 81; m++) assert.ok(spitze(m, farbe) < 2.6, `${m}: ${spitze(m, farbe).toFixed(2)}`);
  });
}
