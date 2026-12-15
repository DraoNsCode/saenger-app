// Prüft den Garten im Reiter „Garten“, ohne Browser.
// Start: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { THEMEN, noetigeStationen } from '../js/lernweg.js';

const wurzel = new URL('../', import.meta.url);
const lies = (pfad) => readFileSync(new URL(pfad, wurzel), 'utf8');

// Daniel, 15.12.2026 („Ja, umschalten“, ENTSCHEIDUNGEN.md „Garten: Neustart“): #/weg zeigt den neuen Garten.
test('#/weg zeigt den neuen Garten, der alte liegt unter #/garten-alt', () => {
  const app = lies('js/app.js');
  const fall = (name) => app.slice(app.indexOf(`case '${name}':`), app.indexOf('break;', app.indexOf(`case '${name}':`)));
  assert.match(fall('weg'), /zeigeGartenNeu\(inhalt\)/);
  assert.doesNotMatch(fall('weg'), /zeigeGarten\(inhalt\)/);
  assert.match(fall('garten-alt'), /zeigeGarten\(inhalt\)/);
});

test('jede nötige Station hat im neuen Garten einen Stein und die Ebenen frisch und jung', () => {
  const daten = JSON.parse(lies('garten/neu/web/garten.json'));
  const steine = new Map(daten.stationen.map((s) => [s.id, s]));
  for (const t of THEMEN) {
    for (const s of noetigeStationen(t)) {
      const stein = steine.get(s.id);
      assert.ok(stein, `Stein für ${s.id}`);
      assert.ok(stein.x > 0 && stein.x < daten.breite && stein.y > 0 && stein.y < daten.hoehe, `Stein ${s.id} im Bild`);
      const ebenen = daten.ebenen[s.id];
      assert.ok(ebenen?.frisch, `Ebene frisch für ${s.id}`);
      for (const stufe of Object.keys(ebenen)) {
        assert.ok(existsSync(new URL(`garten/neu/web/${ebenen[stufe].datei}`, wurzel)), `Datei ${ebenen[stufe].datei}`);
      }
    }
  }
  for (const k of daten.kacheln) assert.ok(existsSync(new URL(`garten/neu/web/${k.datei}`, wurzel)), `Kachel ${k.datei}`);
});
