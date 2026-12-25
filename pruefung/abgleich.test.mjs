// Prüft das Zusammenführen des Fortschritts (Gerät und Konto) ohne Netz.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mische, gleich, abgleichen } from '../js/abgleich.js';
import { ersetzeZustand, zustand } from '../js/speicher.js';

const geraet = {
  stimme: 'T',
  plan: {
    stationen: { a: { geschafft: true, beste: 7, gesamt: 8, versuche: 2 }, b: { geschafft: false, beste: 4, gesamt: 8, versuche: 1 } },
    gesehen: { a: true },
    runden: { takt: 3, schlag: 1 },
  },
  tage: ['2026-11-20', '2026-11-27'],
  fehlerfrei: 1,
  abzeichen: { erste: '2026-11-21' },
  gesehen: { x: true },
  einstellungen: { lautstaerke: 0.5, strohhalm: false },
  ueben: { ablauf: { einsingen: 3 } },
};
const konto = {
  stimme: 'T',
  stationen: { alt: { geschafft: true, beste: 8, gesamt: 8, versuche: 1 } },
  plan: {
    stationen: { b: { geschafft: true, beste: 6, gesamt: 8, versuche: 3 }, c: { geschafft: true, beste: 8, gesamt: 8, versuche: 1 } },
    gesehen: { b: true },
    runden: { takt: 5 },
  },
  tage: ['2026-11-19', '2026-11-20'],
  fehlerfrei: 4,
  abzeichen: { erste: '2026-11-19', zweite: '2026-11-22' },
  gesehen: { y: true },
  einstellungen: { lautstaerke: 0.9, strohhalm: true },
  ueben: { ablauf: { einsingen: 1, nachher: 2 } },
};

test('Nichts Geschafftes geht verloren', () => {
  const m = mische(geraet, konto);
  const { stationen, runden, gesehen } = m.plan;
  assert.deepEqual(Object.keys(stationen).sort(), ['a', 'b', 'c']);
  assert.equal(stationen.b.geschafft, true);
  assert.equal(stationen.b.beste, 6);
  assert.equal(stationen.b.versuche, 3);
  assert.deepEqual(runden, { takt: 5, schlag: 1 });
  assert.deepEqual(gesehen, { a: true, b: true });
  assert.ok(m.stationen.alt, 'Angaben des früheren Lernwegs bleiben im Konto liegen');
  assert.deepEqual(m.tage, ['2026-11-19', '2026-11-20', '2026-11-27']);
  assert.equal(m.fehlerfrei, 4);
  assert.deepEqual(m.abzeichen, { erste: '2026-11-19', zweite: '2026-11-22' });
  assert.deepEqual(m.gesehen, { x: true, y: true });
  assert.deepEqual(m.ueben.ablauf, { einsingen: 3, nachher: 2 });
});

test('Einstellungen: dieses Gerät, auf einem neuen Gerät die aus dem Konto', () => {
  assert.equal(mische(geraet, konto).einstellungen.lautstaerke, 0.5);
  const neu = { stimme: null, plan: { stationen: {} }, einstellungen: { lautstaerke: 0.8 } };
  const m = mische(neu, konto);
  assert.equal(m.einstellungen.lautstaerke, 0.9);
  assert.equal(m.einstellungen.strohhalm, true);
  assert.equal(m.stimme, 'T');
});

test('Zweimal zusammenführen ändert nichts mehr', () => {
  const einmal = mische(geraet, konto);
  assert.deepEqual(mische(einmal, konto), einmal);
  assert.deepEqual(mische(geraet, null), geraet);
});

test('Runden von heute: am selben Tag die größere Zahl, sonst der spätere Tag', () => {
  const a = { ...geraet, heute: { tag: '2026-12-07', runden: 3 } };
  assert.deepEqual(mische(a, { ...konto, heute: { tag: '2026-12-07', runden: 5 } }).heute, { tag: '2026-12-07', runden: 5 });
  assert.deepEqual(mische(a, { ...konto, heute: { tag: '2026-12-06', runden: 9 } }).heute, { tag: '2026-12-07', runden: 3 });
  assert.deepEqual(mische(geraet, { ...konto, heute: { tag: '2026-12-06', runden: 9 } }).heute, { tag: '2026-12-06', runden: 9 });
});

test('Misslungene Runden hintereinander gelten nur, solange die Station nirgends geschafft ist', () => {
  const a = { stimme: 'A', plan: { stationen: { x: { geschafft: true, beste: 6, versuche: 1 } } } };
  const b = { stimme: 'A', plan: { stationen: { x: { geschafft: false, beste: 4, versuche: 3, daneben: 2 }, y: { geschafft: false, beste: 2, versuche: 2, daneben: 2 } } } };
  const m = mische(a, b).plan.stationen;
  assert.ok(m.x.geschafft && !m.x.daneben);
  assert.equal(m.y.daneben, 2);
  assert.ok(mische(a, { stimme: 'A', stationen: {} }).plan.stationen.x.geschafft, 'Konto ohne neuen Lernweg');
});

test('Zurückgesetzt bleibt zurückgesetzt, auch wenn das Konto oder ein anderes Gerät den alten Stand noch hat', () => {
  const alt = { ...konto, ueben: { ablauf: { einsingen: 4 }, lieder: ['D 9'], gemerkt: { 'D 1': { an: true, am: 5 } }, wahl: { 'D 1': { tempo: 0.8, am: 5 } } } };
  const neu = { stimme: 'T', neuAb: 1000, plan: { stationen: {}, gesehen: {}, runden: {} }, tage: [], fehlerfrei: 0, abzeichen: {}, gesehen: {}, heute: null, einstellungen: {}, ueben: { ablauf: {} } };
  for (const m of [mische(neu, alt), mische(alt, neu)]) {
    assert.deepEqual(m.plan, { stationen: {}, gesehen: {}, runden: {} });
    assert.deepEqual([m.tage, m.fehlerfrei, m.abzeichen, m.heute, m.stationen], [[], 0, {}, null, undefined]);
    assert.deepEqual(m.ueben.ablauf, {});
    assert.equal(m.neuAb, 1000);
    assert.equal(m.stimme, 'T');
    assert.ok(m.ueben.gemerkt['D 1'].an && m.ueben.wahl['D 1'].tempo === 0.8, '„Meine Lieder“ sind kein Fortschritt');
  }
  // Was nach dem Zurücksetzen geschafft wird, zählt wieder auf beiden Geräten
  const weiter = { ...neu, plan: { stationen: { a: { geschafft: true, beste: 8, gesamt: 8, versuche: 1 } }, gesehen: {}, runden: {} } };
  assert.ok(mische(neu, weiter).plan.stationen.a.geschafft);
  assert.deepEqual(mische(mische(weiter, alt), alt), mische(weiter, alt));
});

test('Am selben Tag sagt der Stand mit mehr Versuchen, ob es wackelt', () => {
  const mit = (versuche, wackelt) => ({ stimme: 'A', plan: { stationen: { x: { geschafft: true, beste: 8, versuche, zuletzt: '2026-12-25', ...(wackelt && { wackelt }) } } } });
  assert.equal(mische(mit(3), mit(2, true)).plan.stationen.x.wackelt, undefined);
  assert.equal(mische(mit(2, true), mit(3)).plan.stationen.x.wackelt, undefined);
  assert.equal(mische(mit(2), mit(3, true)).plan.stationen.x.wackelt, true);
});

test('Gleich heißt gleicher Inhalt, die Reihenfolge der Angaben zählt nicht', () => {
  assert.ok(gleich({ a: 1, b: { c: [1, 2], d: 3 } }, { b: { d: 3, c: [1, 2] }, a: 1 }));
  assert.ok(!gleich({ a: [1, 2] }, { a: [2, 1] }));
});

test('Ein Gerät mit älterem Stand überschreibt das Konto nicht', async () => {
  const st = (...ids) => Object.fromEntries(ids.map((id) => [id, { geschafft: true, beste: 8, gesamt: 8, versuche: 1 }]));
  let imKonto = { stimme: 'A', plan: { stationen: st('a', 'b'), gesehen: {}, runden: {} } };
  let gesendet = 0;
  const vorher = [globalThis.localStorage, globalThis.fetch];
  const ablage = new Map([['choristen-app/konto', JSON.stringify({ token: 'x', bis: Date.now() + 3600000, email: 'probe@example.org' })]]);
  globalThis.localStorage = { getItem: (k) => ablage.get(k) ?? null, setItem: (k, v) => ablage.set(k, v), removeItem: (k) => ablage.delete(k) };
  globalThis.fetch = async (_, o = {}) => {
    if (o.method === 'POST') {
      gesendet++;
      imKonto = JSON.parse(o.body).daten;
    }
    return { ok: true, json: async () => [{ daten: structuredClone(imKonto) }] };
  };
  try {
    ersetzeZustand({ stimme: 'A', plan: { stationen: st('a', 'c') } });
    assert.equal(await abgleichen(), true, 'Hier ist etwas dazugekommen');
    assert.deepEqual(Object.keys(imKonto.plan.stationen).sort(), ['a', 'b', 'c']);
    assert.deepEqual(Object.keys(zustand().plan.stationen).sort(), ['a', 'b', 'c']);
    assert.equal(await abgleichen(), false);
    assert.equal(gesendet, 1, 'Ohne Änderung wird nichts geschrieben');
  } finally {
    [globalThis.localStorage, globalThis.fetch] = vorher;
  }
});
