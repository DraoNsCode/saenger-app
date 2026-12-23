// Prüft den Umbau vom 23.12.2026: „Meine Lieder“, die Suche nach der Kategorie und wo sich die App öffnet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filtere } from '../js/konto.js';
import { mische } from '../js/abgleich.js';
import { ersetzeZustand, zustand, aendere, merkeBereich, startAdresse, ergebnisErfassen, zuruecksetzen } from '../js/speicher.js';
import { liedWahl, merkeWahl } from '../js/lieder/merken.js';
import { stelleAus } from '../js/lieder/plan.js';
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

test('Suche nach der Nummer: Beim Tippen steht das genaue Lied vorn, dann die mit demselben Anfang', () => {
  const l = (n) => ({ id: n, sprache: 'D', kennung: `D ${n}`, nummer: n, titel: 'Lied', kategorie: null });
  assert.deepEqual(filtere([l(1), l(14), l(40), l(4), l(47)], '4').map((x) => x.id), [4, 40, 47]);
});

test('Einstellungen je Lied: auf zwei Geräten gilt die letzte Wahl, Zurücksetzen lässt sie stehen', () => {
  const a = { stimme: 'A', ueben: { ablauf: {}, wahl: { 'D 1': { tempo: 0.8, am: 10 }, 'D 2': { art: 'nur', am: 9 } } } };
  const b = { stimme: 'A', ueben: { ablauf: {}, wahl: { 'D 1': { tempo: 1, am: 20 }, 'R 3': { art: 'alle', am: 1 } } } };
  const soll = { 'D 1': { tempo: 1, am: 20 }, 'D 2': { art: 'nur', am: 9 }, 'R 3': { art: 'alle', am: 1 } };
  assert.deepEqual(mische(a, b).ueben.wahl, soll);
  assert.deepEqual(mische(b, a).ueben.wahl, soll);
  ersetzeZustand({ stimme: 'A', ueben: { ablauf: {}, wahl: soll } });
  zuruecksetzen();
  assert.deepEqual(zustand().ueben.wahl, soll);
  merkeWahl('D 2', { tempo: 0.7 });
  assert.equal(liedWahl('D 2').art, 'nur');
  assert.equal(liedWahl('D 2').tempo, 0.7);
});

test('Eine Stelle aus zwei angetippten Takten: das kürzeste Stück, auch rund um eine Wiederholung', () => {
  const kf = { ablauf: [0, 1, 2, 0, 1, 2, 3, 4] };
  assert.deepEqual(stelleAus(kf, 0, 1), { von: 0, bis: 1 });
  assert.deepEqual(stelleAus(kf, 1, 1), { von: 1, bis: 1 });
  // Takt 2 und 3 liegen erst nach der Wiederholung nebeneinander
  assert.deepEqual(stelleAus(kf, 2, 3), { von: 5, bis: 6 });
  // verkehrt herum angetippt
  assert.deepEqual(stelleAus(kf, 4, 2), { von: 5, bis: 7 });
  // zweiter Schluss: Takt 1 kommt nie vor Takt 2 dieses Durchgangs
  assert.deepEqual(stelleAus({ ablauf: [3, 1] }, 1, 3), { von: 0, bis: 1 });
});
