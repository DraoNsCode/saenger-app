// Prüft den Umbau vom 23.12.2026: „Meine Lieder“, die Suche nach der Kategorie und wo sich die App öffnet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtere } from '../js/konto.js';
import { mische } from '../js/abgleich.js';
import { ersetzeZustand, zustand, aendere, merkeBereich, startAdresse, ergebnisErfassen, zuruecksetzen } from '../js/speicher.js';
import { wegStationen } from '../js/lernplan/plan.js';

test('Suche nach der Kategorie: Treffer im Titel stehen vorn, sonst bleibt die Reihenfolge', () => {
  const liste = [
    { id: 1, sprache: 'D', kennung: 'D 1', nummer: 1, titel: 'Bleibe bei uns', kategorie: 'Trost' },
    { id: 2, sprache: 'D', kennung: 'D 2', nummer: 2, titel: 'Trost der Welt', kategorie: null },
    { id: 3, sprache: 'D', kennung: 'D 3', nummer: 3, titel: 'Lobet den Herrn', kategorie: 'Lob und Dank' },
  ];
  assert.deepEqual(filtere(liste, 'trost').map((l) => l.id), [2, 1]);
  assert.deepEqual(filtere(liste, '').map((l) => l.id), [1, 2, 3]);
});

test('„Meine Lieder“ auf zwei Geräten: je Lied gilt die letzte Wahl, auch das Entfernen', () => {
  const a = { stimme: 'A', ueben: { ablauf: {}, gemerkt: { 'D 1': { an: true, am: 10 }, 'D 2': { an: false, am: 30 } } } };
  const b = { stimme: 'A', ueben: { ablauf: {}, gemerkt: { 'D 1': { an: false, am: 20 }, 'D 2': { an: true, am: 5 }, 'R 3': { an: true, am: 1 } } } };
  const soll = { 'D 1': { an: false, am: 20 }, 'D 2': { an: false, am: 30 }, 'R 3': { an: true, am: 1 } };
  assert.deepEqual(mische(a, b).ueben.gemerkt, soll);
  assert.deepEqual(mische(b, a).ueben.gemerkt, soll);
});

test('Die App öffnet sich, wo man zuletzt geübt hat, ohne Angabe im Garten', () => {
  ersetzeZustand({});
  assert.equal(startAdresse(), '#/weg');
  aendere((z) => merkeBereich(z, 'lieder'));
  assert.equal(startAdresse(), '#/ueben/lieder');
  ergebnisErfassen({ station: wegStationen()[0].id, richtig: 8, gesamt: 8 });
  assert.equal(startAdresse(), '#/weg');
});

test('Fortschritt zurücksetzen lässt „Meine Lieder“ stehen', () => {
  ersetzeZustand({ stimme: 'A', ueben: { ablauf: {}, gemerkt: { 'D 1': { an: true, am: 1 } } } });
  zuruecksetzen();
  assert.deepEqual(zustand().ueben.gemerkt, { 'D 1': { an: true, am: 1 } });
});
