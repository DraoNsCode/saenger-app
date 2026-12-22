// Der Garten: Zu jeder Station gehören ein Trittstein und genau ein Bild, und js/garten-daten.js passt zu den Bildern.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const speicher = new Map();
globalThis.localStorage ??= { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };

const { THEMEN, wegStationen, alleStationen } = await import('../js/lernplan/plan.js');
const { aendere } = await import('../js/speicher.js');
const { waechst } = await import('../js/garten.js');
const { ORT, BREITE, HOEHE, BEREICH_HOCH, STEINE, BEREICHE } = await import('../js/garten-daten.js');

const geschafft = (ids) => aendere((z) => (z.plan.stationen = Object.fromEntries(ids.map((id) => [id, { geschafft: true, beste: 8, gesamt: 8, versuche: 1 }]))));
const zuSehen = () => BEREICHE.flatMap((b) => b.ebenen.filter((e) => waechst(e.wann, b.thema)).map((e) => e.wann));

test('ein Bereich je Thema in der Reihenfolge des Weges, am Ende die Kapelle', () => {
  assert.deepEqual(BEREICHE.map((b) => b.thema), [...THEMEN.map((t) => t.id), null]);
  for (const b of BEREICHE.slice(0, -1)) assert.deepEqual(b.steine.map((s) => s.id), wegStationen(THEMEN.find((t) => t.id === b.thema)).map((s) => s.id), b.name);
});

test('jede Station lässt genau ein Bild wachsen, jeder Bereich hat ein großes Stück', () => {
  for (const [i, t] of THEMEN.entries()) {
    const wann = BEREICHE[i].ebenen.map((e) => e.wann).sort();
    assert.deepEqual(wann, [...t.stationen.map((s) => s.id), 'bereich'].sort(), BEREICHE[i].name);
  }
  assert.deepEqual([...new Set(BEREICHE.at(-1).ebenen.map((e) => e.wann))].sort(), ['ganz', 'weg']);
});

test('die Steine führen nach oben, liegen im Bild und lassen sich einzeln antippen', () => {
  const alle = BEREICHE.flatMap((b) => b.steine.map((s) => ({ ...s, y: b.y + s.y })));
  alle.forEach((s, i) => {
    assert.ok(s.x > 90 && s.x < BREITE - 90 && s.y > 0 && s.y < HOEHE, s.id);
    if (!i) return;
    const v = alle[i - 1];
    assert.ok(s.y <= v.y, `${s.id} liegt unter ${v.id}`);
    // auf einem 360 Punkte breiten Handy mindestens 48 Punkte auseinander
    assert.ok((Math.hypot(s.x - v.x, s.y - v.y) * 360) / BREITE >= 48, `${s.id} liegt zu nah an ${v.id}`);
  });
});

test('js/garten-daten.js ist aktuell (sonst: node garten/bau/app.mjs)', () => {
  const bilder = [...STEINE, ...BEREICHE.flatMap((b) => [b.grund, b.oben, ...b.ebenen.map((e) => e.bild)])].filter(Boolean);
  for (const b of bilder) {
    const [pfad, summe] = b.split('?v=');
    assert.equal(createHash('md5').update(readFileSync(new URL(`../${ORT}${pfad}`, import.meta.url))).digest('hex').slice(0, 8), summe, pfad);
  }
  assert.equal(BEREICHE[0].y + BEREICH_HOCH, HOEHE);
});

test('der Garten wächst mit: Beet, kleines Bild, großes Stück, Kapelle', () => {
  const [t] = THEMEN;
  const [erste] = t.stationen;
  geschafft([]);
  assert.deepEqual(zuSehen(), []);
  geschafft([erste.id]);
  assert.deepEqual(zuSehen(), [erste.id]);
  // Spätblüher zählen für das große Stück nicht
  geschafft(t.stationen.filter((s) => !s.ab).map((s) => s.id));
  assert.ok(zuSehen().includes('bereich'));
  geschafft(t.stationen.filter((s) => !s.ab).slice(1).map((s) => s.id));
  assert.ok(!zuSehen().includes('bereich'));
  geschafft(wegStationen().map((s) => s.id));
  assert.ok(zuSehen().includes('weg') && !zuSehen().includes('ganz') && !zuSehen().includes('bereich'));
  geschafft(alleStationen().map((s) => s.id));
  assert.equal(zuSehen().length, BEREICHE.flatMap((b) => b.ebenen).length);
});
