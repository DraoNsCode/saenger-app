// Prüft das gezielte Üben (js/gezielt.js, Baustein J): Freischalten, Ausbau und Pflege.
// Festgelegt von Daniel (19.11.2026): frei mit geschafftem Thema, geschafft bleibt geschafft, Pflege für lange nicht
// Geübtes und Fehler. Schwellen und Reihenfolge sind Claudes Wahl vom 07.12.2026 (ENTSCHEIDUNGEN.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMEN, wegStationen, pflichtStationen, freieZu } from '../js/lernplan/plan.js';
import { ersetzeZustand, zustand, ergebnisErfassen } from '../js/speicher.js';
import { themaFrei, themaFortschritt, themaStand, vorschlaege, naechsterVorschlag, PFLEGE_TAGE } from '../js/gezielt.js';
import { mische } from '../js/abgleich.js';

const leer = () => ({ plan: { stationen: {}, gesehen: {}, runden: {} }, tage: [], fehlerfrei: 0, abzeichen: {}, gesehen: {}, einstellungen: {}, ueben: { ablauf: {} } });
const [t1, t2] = THEMEN;
const [erste, zweite] = pflichtStationen(t1);
const [frei] = freieZu(erste);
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

test('Pflege: lange nicht geübt, ab PFLEGE_TAGE, je Übung die letzte geschaffte Station', () => {
  const z = thema1(vor(PFLEGE_TAGE - 1));
  z.plan.stationen[frei.id] = geschafft(vor(PFLEGE_TAGE - 1));
  ersetzeZustand(z);
  assert.deepEqual(themaStand(t1, JETZT).pflege, []);
  const z2 = thema1(vor(PFLEGE_TAGE));
  z2.plan.stationen[frei.id] = geschafft(vor(PFLEGE_TAGE));
  ersetzeZustand(z2);
  const pflege = themaStand(t1, JETZT).pflege;
  assert.equal(pflege.length, pflichtStationen(t1).length, 'eine je Übung, der Abschluss nicht');
  assert.equal(pflege[0].station.id, frei.id);
  assert.ok(pflege.every((p) => p.grund === 'lange'));
  // Eine Runde an irgendeiner Station der Übung zählt als geübt
  z2.plan.stationen[freieZu(erste).at(-1).id] = { geschafft: false, beste: 4, gesamt: 8, versuche: 1, zuletzt: vor(2) };
  ersetzeZustand(z2);
  assert.equal(themaStand(t1, JETZT).pflege.length, pflichtStationen(t1).length - 1);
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

test('Heute üben: zuerst Fehler, dann abwechselnd Ausbau und lange nicht Geübtes, heute Geübtes zuletzt', () => {
  const z = thema1(vor(40));
  z.plan.stationen[zweite.id] = { ...geschafft(vor(3)), wackelt: true };
  const heute = t1.stationen.filter((s) => s.freiwillig && !s.ab).at(-1);
  z.plan.stationen[heute.id] = { geschafft: false, beste: 3, gesamt: 8, versuche: 1, zuletzt: JETZT };
  ersetzeZustand(z);
  const v = vorschlaege(JETZT);
  assert.equal(v[0].grund, 'fehler');
  assert.equal(v[0].station.id, zweite.id);
  assert.deepEqual(v.slice(1, 4).map((x) => x.grund), ['ausbau', 'lange', 'ausbau']);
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
