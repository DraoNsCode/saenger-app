// Einführungen zeigen nur, was zur Stufe und zum eigenen Schlüssel gehört (BEWERTUNG.md, W6).
import test from 'node:test';
import assert from 'node:assert/strict';
import klavier from '../js/uebungen/klavier.js';
import ablauf from '../js/uebungen/ablauf.js';
import notenname from '../js/uebungen/notenname.js';

const texte = (u, stufe, schluessel) =>
  u.erklaerung
    .filter((a) => typeof a === 'string' || ((!a.stufen || a.stufen.includes(stufe)) && (!a.schluessel || a.schluessel === schluessel)))
    .map((a) => (typeof a === 'string' ? a : a.text))
    .join(' ');

test('Klavier: die Namen der schwarzen Tasten nur in der Stufe dazu', () => {
  assert.doesNotMatch(texte(klavier, 'leicht'), /„is“/);
  assert.doesNotMatch(texte(klavier, 'schwer'), /„is“/);
  assert.match(texte(klavier, 'mittel'), /„is“/);
});

test('Reihenfolge: auf „Leicht“ kein D.C., D.S. und keine Coda', () => {
  assert.doesNotMatch(texte(ablauf, 'leicht'), /D\.C\.|D\.S\.|Coda|Klammern/);
  assert.match(texte(ablauf, 'schwer'), /D\.C\. al Fine/);
  assert.doesNotMatch(texte(ablauf, 'schwer'), /Coda/);
  assert.match(texte(ablauf, 'mittel'), /Coda/);
});

test('Wie heißt die Note: nur der eigene Schlüssel', () => {
  assert.doesNotMatch(texte(notenname, 'leicht', 'treble'), /Bassschlüssel/);
  assert.doesNotMatch(texte(notenname, 'leicht', 'bass'), /Violinschlüssel/);
});
