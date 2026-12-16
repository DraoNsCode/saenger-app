// Prüft Notennamen, Tonräume und Merkhilfen (js/lernplan/namen.js), ohne Browser.
// Start: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STIMMEN, notenname, abcTon } from '../js/musik.js';
import { bereichPos, diaAusPosIn, zaehlText, ortText, WOERTER, TASTEN_ORT } from '../js/lernplan/namen.js';

const STIMMLISTE = ['S', 'A', 'T', 'B'];
const NAMEN = ['c', 'd', 'e', 'f', 'g', 'a', 'h'];

// Claudes Wahl, von Daniel überlassen (ENTSCHEIDUNGEN.md, „Etappe 3“). Ändert Daniel sie, hier im selben Schritt anpassen.
test('Tonraum je Stimme wie entschieden', () => {
  const ist = Object.fromEntries(STIMMLISTE.map((s) => [s, STIMMEN[s].bereich.map(abcTon).join(' bis ')]));
  assert.deepEqual(ist, { S: 'C bis g', A: 'A, bis d', T: 'C, bis F', B: 'F,, bis C' });
});

test('Notennamen: c d e f g a h, dann wieder c', () => {
  assert.deepEqual([28, 29, 30, 31, 32, 33, 34, 35].map(notenname), [...NAMEN, 'c']);
  assert.equal(notenname(27), 'h');
});

test('Tonraum jeder Stimme enthält alle sieben Namen', () => {
  for (const s of STIMMLISTE) {
    const [von, bis] = bereichPos(s);
    const namen = new Set();
    for (let p = von; p <= bis; p++) namen.add(notenname(diaAusPosIn(STIMMEN[s].schluessel, p)));
    assert.equal(namen.size, 7, `Stimme ${s}`);
  }
});

test('Merkhilfe nennt den richtigen Namen und die Stelle', () => {
  for (const sch of ['treble', 'bass'])
    for (let p = -4; p <= 13; p++) {
      const t = zaehlText(sch, p);
      assert.ok(t.includes(`das ${notenname(diaAusPosIn(sch, p))}.`), `${sch} ${p}: ${t}`);
      assert.ok(ortText(p).length > 0);
    }
});

test('Notenwörter: nur Buchstaben aus c d e f g a h, keins doppelt; jede Taste hat ihre Beschreibung', () => {
  for (const w of WOERTER) for (const b of w.toLowerCase()) assert.ok(NAMEN.includes(b), `${w}: ${b}`);
  assert.equal(new Set(WOERTER).size, WOERTER.length);
  for (const name of NAMEN) assert.ok(TASTEN_ORT[name], name);
});
