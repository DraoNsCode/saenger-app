// Prüft die bekannten Lieder im Lernweg (js/lernplan/lieder.js): Noten, Akkorde, Silben und wie oft sie in einer Runde
// vorkommen. Ob sie richtig klingen, hört nur ein Mensch.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const speicher = {};
globalThis.localStorage = { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => (speicher[k] = String(v)), removeItem: (k) => delete speicher[k] };

const { LIEDER, DREIER, VIERER, anfang, inLage, ohneAchtel, liedKlang } = await import('../js/lernplan/lieder.js');
const { alleStationen } = await import('../js/lernplan/plan.js');
const { aufgabenPlan, aufgabenGeber } = await import('../js/lernplan/runde.js');
const { dauer } = await import('../js/lernplan/zeile.js');

const ROLLEN = ['S', 'A', 'T', 'B'];
const station = (id) => alleStationen().find((s) => s.id === id);
const runde = (id, stimme) => {
  const plan = aufgabenPlan(station(id));
  const gib = aufgabenGeber(plan, { stimme }, false);
  return plan.map((s) => gib(s));
};

test('Lieder: Takte voll, je Takt ein Akkord, nicht mehr Silben als Noten', () => {
  for (const l of Object.values(LIEDER)) {
    const takte = l.auftakt ? l.takte.slice(1) : l.takte;
    takte.forEach((t, i) => {
      const d = dauer(t);
      const letzter = i === takte.length - 1;
      assert.ok(d === l.voll || (letzter && l.auftakt && d >= l.voll - l.auftakt), `${l.id}, Takt ${i + 1}: ${d}`);
    });
    assert.equal(l.akkorde.length, takte.length, l.id);
    (l.text || '').split('|').forEach((t, i) => assert.ok(!l.text || t.trim().split(/\s+/).length <= l.takte[i].filter((n) => !n.pause).length, `${l.id}, Silben in Takt ${i + 1}`));
  }
});

test('Lieder: Die Begleitung setzt nur auf der 1 einen tiefen Ton, auch nach einem Auftakt', () => {
  for (const l of [...DREIER, ...VIERER])
    for (const stimme of ROLLEN)
      for (const leer of [false, true]) {
        const [melodie, bass] = liedKlang({ stimme }, l, { leer }).spuren;
        const eins = bass.noten.map((n) => n.t);
        assert.equal(eins.length, l.akkorde.length, l.id);
        if (leer) assert.ok(eins.every((t) => t % l.voll === 0), `${l.id}: ${eins}`);
        assert.equal(eins[0] - melodie.noten[0].t, l.auftakt, l.id);
      }
});

test('„Dreier oder Vierer?“: sechs von acht sind bekannte Lieder, keines zweimal, die Antwort stimmt (Daniel, 23.12.2026)', () => {
  for (const id of ['dreier-vierer', 'nur-melodie'])
    for (const stimme of ROLLEN)
      for (let r = 0; r < 5; r++) {
        const lieder = runde(id, stimme).filter((a) => LIEDER[a.kennung]);
        assert.equal(lieder.length, 6);
        assert.equal(new Set(lieder.map((a) => a.kennung)).size, 6);
        for (const a of lieder) {
          assert.equal(a.loesung, LIEDER[a.kennung].takt[0]);
          assert.ok(!a.frage.includes(LIEDER[a.kennung].titel) && !a.hinweis, 'Der Titel steht erst in der Rückmeldung');
        }
      }
});

test('„Der Auftakt“: In jeder Runde kommen bekannte Lieder vor, keines zweimal', () => {
  for (const stimme of ROLLEN) {
    let zahl = 0;
    for (let r = 0; r < 10; r++) {
      const text = runde('auftakt', stimme).map((a) => a.bild.zeile.takte.flat().map((n) => n.silbe).filter(Boolean).join(' ')).filter(Boolean);
      assert.equal(new Set(text).size, text.length, text.join(' / '));
      zahl += text.length;
    }
    assert.ok(zahl >= 20, `${stimme}: nur ${zahl} Lieder in 10 Runden`);
  }
});

test('Lieder im Bild: liegen für jede Stimme gut, vor dem Thema „Achtel“ ohne kurze Noten', () => {
  for (const l of Object.values(LIEDER).filter((x) => x.text)) for (const stimme of ROLLEN) assert.ok(inLage({ stimme }, anfang(l, 2)), `${l.id} ${stimme}`);
  for (const id of ['wo-sind-wir', 'auftakt', 'auftakt-zwei', 'schlag-zwei-takte'])
    for (const stimme of ROLLEN) for (const a of runde(id, stimme)) assert.ok(ohneAchtel(a.bild.zeile.takte), id);
});
