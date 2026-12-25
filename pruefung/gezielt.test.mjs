// Prüft das gezielte Üben (js/gezielt.js, Baustein J): Freischalten, Ausbau und Pflege.
// Festgelegt von Daniel (19.11.2026): frei mit geschafftem Thema, geschafft bleibt geschafft, Pflege für lange nicht
// Geübtes und Fehler. Am 25.12.2026: ganze Themen auffrischen nach 4, 8, 16 Wochen, nach einem Fehlschlag nach einer Woche;
// zuerst Fehler, dann Auffrischen, dann Freiwilliges (ENTSCHEIDUNGEN.md, „Wiederholen: ganze Themen, wachsende Abstände“).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMEN, wegStationen, pflichtStationen, freieZu } from '../js/lernplan/plan.js';
import { ersetzeZustand, zustand, ergebnisErfassen } from '../js/speicher.js';
import { themaFrei, themaFortschritt, themaStand, vorschlaege, naechsterVorschlag, grundText } from '../js/gezielt.js';
import { PAUSEN, NACH_FEHLER, istFaellig, stufeNach } from '../js/auffrischen.js';
import { mische } from '../js/abgleich.js';

const leer = () => ({ plan: { stationen: {}, gesehen: {}, runden: {} }, tage: [], fehlerfrei: 0, abzeichen: {}, gesehen: {}, einstellungen: {}, ueben: { ablauf: {} } });
const [t1, t2] = THEMEN;
const [erste, zweite] = pflichtStationen(t1);
const [frei] = freieZu(erste);
const gemischt = t1.stationen.at(-1);
const geschafft = (zuletzt) => ({ geschafft: true, beste: 8, gesamt: 8, versuche: 1, ...(zuletzt ? { zuletzt } : {}) });
const JETZT = '2027-03-01';
const vor = (tage) => new Date(Date.parse(JETZT) - tage * 86400000).toISOString().slice(0, 10);

// Thema 1 geschafft, alles am selben Tag
function thema1(zuletzt = vor(1)) {
  const z = leer();
  for (const s of wegStationen(t1)) z.plan.stationen[s.id] = geschafft(zuletzt);
  return z;
}

test('Frei ist ein Thema erst, wenn es auf dem Weg geschafft ist, oder zum Ausprobieren', () => {
  ersetzeZustand(leer());
  assert.equal(themaFrei(t1.id), false);
  const z = thema1();
  delete z.plan.stationen[wegStationen(t1).at(-1).id];
  ersetzeZustand(z);
  assert.equal(themaFrei(t1.id), false, 'ohne Abschluss noch nicht frei');
  ersetzeZustand(thema1());
  assert.equal(themaFrei(t1.id), true);
  assert.equal(themaFrei(t2.id), false);
  assert.deepEqual(themaStand(t2, JETZT), { ausbau: [], pflege: [] }, 'gesperrtes Thema: nichts vorschlagen');
  assert.equal(vorschlaege(JETZT).every((v) => v.station.themaId === t1.id), true);
  ersetzeZustand({ ...leer(), einstellungen: { allesOffen: true } });
  assert.equal(themaFrei(t2.id), true);
  assert.deepEqual(vorschlaege(JETZT), [], 'alles offen: trotzdem kein Vorschlag für Ungeschafftes');
});

test('Fortschritt: jede sichtbare Station zählt gleich, mit Abschluss', () => {
  ersetzeZustand(thema1());
  const spaet = t1.stationen.filter((s) => s.ab).length;
  assert.deepEqual(themaFortschritt(t1), { geschafft: wegStationen(t1).length, gesamt: t1.stationen.length - spaet });
});

test('Ausbau: die freiwilligen Stationen eines freien Themas', () => {
  ersetzeZustand(thema1());
  const ausbau = themaStand(t1, JETZT).ausbau.map((v) => v.station.id);
  assert.deepEqual(ausbau, t1.stationen.filter((s) => s.freiwillig && !s.ab).map((s) => s.id));
  assert.deepEqual(themaStand(t1, JETZT).pflege, [], 'gestern geübt: keine Pflege');
});

test('Auffrischen: ein ganzes Thema mit „Alles gemischt“, nach 4, 8 und 16 Wochen', () => {
  assert.deepEqual(PAUSEN, [28, 56, 112]);
  PAUSEN.forEach((tage, stufe) => {
    const mit = (zuletzt) => {
      const z = thema1(vor(200)); // die einzelnen Übungen sind lange her, das allein stößt nichts an
      z.plan.stationen[gemischt.id] = { ...geschafft(zuletzt), ...(stufe && { stufe }) };
      ersetzeZustand(z);
      return themaStand(t1, JETZT).pflege;
    };
    assert.deepEqual(mit(vor(tage - 1)), []);
    const pflege = mit(vor(tage));
    assert.deepEqual(pflege.map((p) => [p.station.id, p.grund]), [[gemischt.id, 'auffrischen']]);
    assert.equal(grundText(pflege[0]), `Zuletzt vor ${tage / 7} Wochen geübt`);
  });
});

test('Auffrischen: wann die Stufe steigt, und was nach einem Fehlschlag geschieht', () => {
  const st = (tage, mehr = {}) => ({ ...geschafft(vor(tage)), ...mehr });
  assert.equal(stufeNach({ geschafft: false }, true, JETZT), 0, 'zum ersten Mal geschafft');
  assert.equal(stufeNach(st(28), true, JETZT), 1);
  assert.equal(stufeNach(st(56, { stufe: 1 }), true, JETZT), 2);
  assert.equal(stufeNach(st(112, { stufe: 2 }), true, JETZT), 2, 'mehr als 16 Wochen gibt es nicht');
  assert.equal(stufeNach(st(3), true, JETZT), 0, 'zu früh geübt zählt nicht als Stufe');
  assert.equal(stufeNach(st(112, { stufe: 2 }), false, JETZT), 1);
  assert.equal(stufeNach(st(7, { stufe: 1, wackelt: true }), false, JETZT), 1, 'zweimal misslungen: nur eine Stufe zurück');
  assert.equal(stufeNach(st(7, { stufe: 1, wackelt: true }), true, JETZT), 1);
  assert.equal(NACH_FEHLER, 7);
  assert.equal(istFaellig(st(6, { stufe: 2, wackelt: true }), JETZT), false);
  assert.equal(istFaellig(st(7, { stufe: 2, wackelt: true }), JETZT), true);
});

test('Eine Runde „Alles gemischt“ trägt die Stufe ein, andere Stationen haben keine', () => {
  const z = thema1('2026-01-01');
  ersetzeZustand(z);
  assert.equal(vorschlaege()[0].station.id, gemischt.id);
  ergebnisErfassen({ station: gemischt.id, richtig: 8, gesamt: 8 });
  assert.equal(zustand().plan.stationen[gemischt.id].stufe, 1);
  assert.deepEqual(themaStand(t1).pflege, [], 'danach steht nichts mehr an');
  ergebnisErfassen({ station: gemischt.id, richtig: 2, gesamt: 8 });
  assert.equal(zustand().plan.stationen[gemischt.id].stufe, undefined);
  assert.equal(zustand().plan.stationen[gemischt.id].geschafft, true, 'geschafft bleibt geschafft');
  assert.deepEqual(themaStand(t1).pflege, [], 'erst nach einer Woche wieder');
  ergebnisErfassen({ station: zweite.id, richtig: 8, gesamt: 8 });
  assert.equal('stufe' in zustand().plan.stationen[zweite.id], false);
});

test('Pflege nach Fehler: geschafft bleibt geschafft, eine geschaffte Runde nimmt das Zeichen weg', () => {
  ersetzeZustand(thema1());
  const runde = (richtig) => ergebnisErfassen({ station: zweite.id, richtig, gesamt: 8 });
  runde(3);
  assert.equal(zustand().plan.stationen[zweite.id].geschafft, true, 'geschafft bleibt geschafft');
  assert.equal(zustand().plan.stationen[zweite.id].wackelt, true);
  const p = themaStand(t1, JETZT).pflege.filter((x) => x.grund === 'fehler');
  assert.deepEqual(p.map((x) => x.station.id), [zweite.id]);
  runde(8);
  assert.equal(zustand().plan.stationen[zweite.id].wackelt, undefined);
});

test('Eine nicht geschaffte Runde an einer offenen Station ist Ausbau, keine Pflege', () => {
  ersetzeZustand(thema1());
  ergebnisErfassen({ station: frei.id, richtig: 2, gesamt: 8 });
  assert.equal(zustand().plan.stationen[frei.id].wackelt, undefined);
  assert.ok(themaStand(t1).ausbau.some((v) => v.station.id === frei.id));
});

test('Heute üben: zuerst Fehler, dann Themen zum Auffrischen, dann Ausbau, heute Geübtes zuletzt', () => {
  const z = thema1(vor(40));
  for (const s of wegStationen(t2)) z.plan.stationen[s.id] = geschafft(vor(50));
  z.plan.stationen[zweite.id] = { ...geschafft(vor(3)), wackelt: true };
  const heute = t1.stationen.filter((s) => s.freiwillig && !s.ab).at(-1);
  z.plan.stationen[heute.id] = { geschafft: false, beste: 3, gesamt: 8, versuche: 1, zuletzt: JETZT };
  ersetzeZustand(z);
  const v = vorschlaege(JETZT);
  assert.equal(v[0].grund, 'fehler');
  assert.equal(v[0].station.id, zweite.id);
  assert.deepEqual(v.slice(1, 3).map((x) => [x.grund, x.station.themaId]), [['auffrischen', t2.id], ['auffrischen', t1.id]], 'das am längsten fällige zuerst');
  assert.ok(v.slice(3).every((x) => x.grund === 'ausbau'));
  assert.equal(v.at(-1).station.id, heute.id, 'heute schon geübt: ans Ende');
  assert.equal(new Set(v.map((x) => x.station.id)).size, v.length, 'keine Station doppelt');
});

test('Nächster Vorschlag: nicht die Station, die gerade geübt wurde, außer es gibt nur sie', () => {
  const z = thema1();
  for (const s of t1.stationen) z.plan.stationen[s.id] = geschafft(new Date().toISOString().slice(0, 10));
  delete z.plan.stationen[frei.id];
  ersetzeZustand(z);
  assert.equal(naechsterVorschlag()?.station.id, frei.id);
  assert.equal(naechsterVorschlag(frei.id), null);
});

test('Abgleich: der spätere Tag, und ob es wackelt, sagt die spätere Runde', () => {
  const mit = (stationen) => ({ ...leer(), stimme: 'S', plan: { stationen, gesehen: {}, runden: {} } });
  const a = mit({ x: { ...geschafft('2027-01-05'), wackelt: true }, y: geschafft('2027-01-01') });
  const b = mit({ x: geschafft('2027-01-09'), y: { ...geschafft('2027-01-01'), wackelt: true } });
  const { x, y } = mische(a, b).plan.stationen;
  assert.equal(x.zuletzt, '2027-01-09');
  assert.equal(x.wackelt, undefined);
  assert.equal(y.wackelt, true, 'am selben Tag: eine von beiden');
  assert.equal(x.geschafft, true);
});

test('Abgleich: die Stufe beim Auffrischen sagt die spätere Runde', () => {
  const mit = (x) => ({ ...leer(), stimme: 'S', plan: { stationen: { x }, gesehen: {}, runden: {} } });
  const stufe = (a, b) => mische(mit(a), mit(b)).plan.stationen.x.stufe;
  const a = { ...geschafft('2027-01-05'), stufe: 2 };
  assert.equal(stufe(a, { ...geschafft('2027-02-05'), stufe: 1 }), 1);
  assert.equal(stufe({ ...geschafft('2027-02-05') }, a), undefined);
  assert.equal(stufe(a, geschafft('2027-01-05')), 2, 'am selben Tag, gleich viele Versuche: die höhere');
});
