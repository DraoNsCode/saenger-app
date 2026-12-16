// Prüft die Fundstücke der Gartenscheune (js/abzeichen.js, Baustein F, Claudes Wahl vom 07.12.2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { THEMEN, wegStationen } from '../js/lernplan/plan.js';
import { ersetzeZustand, zustand } from '../js/speicher.js';
import { alleFunde, neueFunde, laengsteReihe, laengstePause, RUNDEN_IM_THEMA, BILDER } from '../js/abzeichen.js';

const leer = () => ({ plan: { stationen: {}, gesehen: {}, runden: {} }, tage: [], fehlerfrei: 0, abzeichen: {}, ueben: { ablauf: {} } });
const geschafft = (versuche = 1) => ({ geschafft: true, beste: 8, gesamt: 8, versuche });
const fund = (id, e) => alleFunde(e).flatMap((r) => r.funde).find((f) => f.id === id);

test('Zwei Regale: je Thema ein Fundstück und die Glocke, dazu Besonderes; zu jedem gibt es ein Bild', () => {
  ersetzeZustand(leer());
  const [garten, besonderes] = alleFunde();
  assert.equal(garten.funde.length, THEMEN.length + 1);
  assert.ok(garten.funde.length <= 16 && besonderes.funde.length <= 12, 'vier Bretter mit je vier oder drei Plätzen');
  assert.equal(garten.funde.at(-1).bild, 'glocke');
  const alle = [...garten.funde, ...besonderes.funde];
  assert.equal(new Set(alle.map((f) => f.id)).size, alle.length);
  for (const f of alle) {
    assert.ok(f.stufen.length >= 1 && f.stufen.length <= 3, `${f.id}: eine bis drei Stufen`);
    assert.equal(f.anzahl, 0, `${f.id}: am Anfang nichts gefunden`);
    assert.ok(f.name && existsSync(new URL(`../${BILDER}${f.bild || f.id}.webp`, import.meta.url)), `${f.id}: Bild fehlt`);
  }
  for (const f of garten.funde) assert.ok(f.satz, f.id);
});

test('Thema: geschafft, alle freiwilligen, Runden im Thema', () => {
  const t = THEMEN[0];
  const id = `thema-${t.id}`;
  const z = leer();
  for (const s of wegStationen(t)) z.plan.stationen[s.id] = geschafft(2);
  ersetzeZustand(z);
  assert.equal(fund(id).anzahl, 1);
  for (const s of t.stationen.filter((s) => s.freiwillig)) z.plan.stationen[s.id] = geschafft();
  z.plan.runden[t.id] = RUNDEN_IM_THEMA - 1;
  ersetzeZustand(z);
  assert.equal(fund(id).anzahl, 2);
  z.plan.runden[t.id] += 1;
  ersetzeZustand(z);
  assert.equal(fund(id).anzahl, 3);
  assert.equal(fund(`thema-${THEMEN[1].id}`).anzahl, 0);
});

test('Besonderes aus dem Fortschritt', () => {
  const z = leer();
  z.plan.stationen[wegStationen()[0].id] = geschafft();
  z.fehlerfrei = 10;
  z.tage = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07', '2026-11-30'];
  z.ueben.ablauf.einsingen = 5;
  ersetzeZustand(z);
  assert.equal(fund('amsel').anzahl, 1);
  assert.equal(fund('kristall').anzahl, 2);
  assert.equal(fund('giesskanne').anzahl, 1);
  assert.equal(fund('spaten').anzahl, 1);
  assert.equal(fund('herbstzeitlose').anzahl, 1);
  assert.equal(fund('teekanne').anzahl, 1);
  assert.equal(fund('schluessel').anzahl, 0, 'nur ein Abschluss zählt');
  z.plan.stationen[THEMEN[0].stationen.at(-1).id] = geschafft();
  ersetzeZustand(z);
  assert.equal(fund('schluessel').anzahl, 1);
});

test('Reihen und Pausen von Übungstagen', () => {
  assert.equal(laengsteReihe([]), 0);
  assert.equal(laengsteReihe(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-03']), 3);
  assert.equal(laengstePause(['2026-12-01', '2026-12-16']), 14);
  assert.equal(laengstePause(['2026-12-01', '2026-12-15']), 13);
});

test('Ereignisse zählen nur im Moment und bleiben dann gespeichert', () => {
  ersetzeZustand(leer());
  assert.equal(fund('laterne').anzahl, 0);
  const neu = neueFunde({ stunde: 21 });
  assert.deepEqual(neu.map((n) => n.fund.id), ['laterne']);
  assert.equal(fund('laterne').anzahl, 1, 'gespeichert');
  assert.equal(neueFunde({ stunde: 21 }).length, 0, 'nur einmal neu');
  assert.equal(neueFunde({ stunde: 6 })[0].fund.id, 'tautropfen');
  assert.equal(neueFunde({ stunde: 12 }).length, 0);
  assert.ok(zustand().abzeichen['fund-laterne-1']);
});
