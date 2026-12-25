// Ausgewogene Aufgaben (BEWERTUNG.md, W4) und enger Tonraum (W2).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mischPlan, waehler } from '../js/auswahl.js';
import { bereichPos } from '../js/lernplan/namen.js';

const zufall = (liste) => liste[Math.floor(Math.random() * liste.length)];

test('im Abschluss kommt jede Station vor, eine Tipp-Übung höchstens einmal', () => {
  const paare = ['a', 'b', 'c', 'd', 'e'].map((uebung) => ({ uebung, stufe: 'leicht', tippen: uebung === 'a' }));
  for (let i = 0; i < 200; i++) {
    const plan = mischPlan(paare);
    assert.equal(plan.length, 8);
    for (const p of paare) assert.ok(plan.some((x) => x.uebung === p.uebung));
    assert.equal(plan.filter((x) => x.uebung === 'a').length, 1);
  }
});

test('keine Antwort deutlich öfter, jede kommt vor, keine Aufgabe zweimal hintereinander', () => {
  for (const antworten of [['Schritt', 'Sprung'], ['S', 'A', 'T', 'B'], ['c', 'd', 'e', 'f', 'g', 'a', 'h']]) {
    for (let lauf = 0; lauf < 100; lauf++) {
      const naechste = waehler(new Map([['x', 8]]));
      const runde = Array.from({ length: 8 }, () =>
        naechste('x', () => {
          const loesung = zufall(antworten);
          return { frage: 'Was?', loesung, warum: `${loesung}${zufall([1, 2, 3])}` };
        })
      );
      const zahl = antworten.map((x) => runde.filter((a) => a.loesung === x).length);
      assert.ok(Math.min(...zahl) >= 1, `fehlt: ${zahl}`);
      assert.ok(Math.max(...zahl) <= Math.ceil(8 / antworten.length) + 1, `zu oft: ${zahl}`);
      runde.forEach((a, i) => i && assert.notEqual(a.warum, runde[i - 1].warum));
    }
  }
});

// So war es beim „Auftakt“: Am ersten Platz der Runde gab es nur zwei Aufgaben, danach alle vier Antworten (26.12.2026)
test('auch wenn der erste Platz der Runde kaum Auswahl hat, bleibt es ausgewogen', () => {
  for (let lauf = 0; lauf < 200; lauf++) {
    const naechste = waehler(new Map([['x', 8]]));
    const platz = (nr) => () => {
      const loesung = zufall(nr ? ['a', 'b', 'c', 'd'] : ['a', 'b']);
      return { loesung, kennung: loesung + (nr ? zufall([1, 2]) : 1) };
    };
    const runde = Array.from({ length: 8 }, (_, nr) => naechste('x', platz(nr), (i) => platz(i % 8)()));
    for (const x of 'abcd') assert.equal(runde.filter((a) => a.loesung === x).length, 2, runde.map((a) => a.loesung).join());
    runde.forEach((a, i) => i && assert.notEqual(a.kennung, runde[i - 1].kennung));
  }
});

test('Tenor im engen Tonraum ohne zweite Hilfslinie, sonst bleibt der Tonraum', () => {
  assert.equal(bereichPos('T', true)[1], 11);
  assert.equal(bereichPos('T')[1], 13);
  for (const s of ['S', 'A', 'B']) assert.deepEqual(bereichPos(s, true), bereichPos(s));
});
