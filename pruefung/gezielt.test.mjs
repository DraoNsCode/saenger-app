// Prüft das gezielte Üben (js/gezielt.js, Baustein J): Freischalten, Ausbau und Pflege.
// Festgelegt von Daniel (19.11.2026): frei mit geschaffter Etappe, geschafft bleibt geschafft, Pflege für lange nicht
// Geübtes und Fehler. Schwellen und Reihenfolge sind Claudes Wahl vom 07.12.2026 (ENTSCHEIDUNGEN.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMEN, noetigeStationen } from '../js/lernweg.js';
import { ersetzeZustand, zustand, ergebnisErfassen } from '../js/speicher.js';
import { themaFrei, themaFortschritt, themaStand, vorschlaege, naechsterVorschlag, PFLEGE_TAGE } from '../js/gezielt.js';
import { mische } from '../js/abgleich.js';

const leer = () => ({ stationen: {}, runden: {}, uebungen: {}, tage: [], fehlerfrei: 0, abzeichen: {}, gesehen: {}, ueben: { ablauf: {} } });
const [t1, t2] = THEMEN;
const geschafft = (zuletzt) => ({ geschafft: true, beste: 8, gesamt: 8, versuche: 1, ...(zuletzt ? { zuletzt } : {}) });
const JETZT = '2027-03-01';
const vor = (tage) => new Date(Date.parse(JETZT) - tage * 86400000).toISOString().slice(0, 10);

// Etappe 1 geschafft, alles am selben Tag
function etappe1(zuletzt = vor(1)) {
  const z = leer();
  for (const s of noetigeStationen(t1)) z.stationen[s.id] = geschafft(zuletzt);
  return z;
}

test('Frei ist ein Thema erst mit geschaffter Etappe', () => {
  ersetzeZustand(leer());
  assert.equal(themaFrei(t1.id), false);
  const z = etappe1();
  delete z.stationen[noetigeStationen(t1).at(-1).id];
  ersetzeZustand(z);
  assert.equal(themaFrei(t1.id), false, 'ohne Abschluss noch nicht frei');
  ersetzeZustand(etappe1());
  assert.equal(themaFrei(t1.id), true);
  assert.equal(themaFrei(t2.id), false);
  assert.deepEqual(themaStand(t2, JETZT), { ausbau: [], pflege: [] }, 'gesperrtes Thema: nichts vorschlagen');
  assert.equal(vorschlaege(JETZT).every((v) => v.station.themaId === t1.id), true);
});

test('Fortschritt: jede Station zählt gleich, mit Abschluss (Etappe 1: 6 von 12)', () => {
  ersetzeZustand(etappe1());
  const f = themaFortschritt(t1);
  assert.equal(f.geschafft, noetigeStationen(t1).length);
  assert.equal(f.gesamt, t1.stationen.length);
});

test('Ausbau: die freiwilligen Stationen eines freien Themas', () => {
  ersetzeZustand(etappe1());
  const ausbau = themaStand(t1, JETZT).ausbau.map((v) => v.station.id);
  assert.deepEqual(ausbau, t1.stationen.filter((s) => s.freiwillig).map((s) => s.id));
  assert.deepEqual(themaStand(t1, JETZT).pflege, [], 'gestern geübt: keine Pflege');
});

test('Pflege: lange nicht geübt, ab PFLEGE_TAGE, je Übung die schwerste geschaffte Station', () => {
  const z = etappe1(vor(PFLEGE_TAGE - 1));
  z.stationen['nb-linie-hilfslinien'] = geschafft(vor(PFLEGE_TAGE - 1));
  ersetzeZustand(z);
  assert.deepEqual(themaStand(t1, JETZT).pflege, []);
  const z2 = etappe1(vor(PFLEGE_TAGE));
  z2.stationen['nb-linie-hilfslinien'] = geschafft(vor(PFLEGE_TAGE));
  ersetzeZustand(z2);
  const pflege = themaStand(t1, JETZT).pflege;
  const uebungen = new Set(noetigeStationen(t1).filter((s) => !s.mischung).map((s) => s.uebung));
  assert.equal(pflege.length, uebungen.size, 'eine je Übung, der Abschluss nicht');
  assert.equal(pflege.find((p) => p.station.uebung === 'linie-zwischenraum').station.id, 'nb-linie-hilfslinien');
  assert.ok(pflege.every((p) => p.grund === 'lange'));
  // Eine Runde an irgendeiner Station der Übung zählt als geübt
  z2.stationen['nb-linie-aussen'] = { geschafft: false, beste: 4, gesamt: 8, versuche: 1, zuletzt: vor(2) };
  ersetzeZustand(z2);
  assert.equal(themaStand(t1, JETZT).pflege.some((p) => p.station.uebung === 'linie-zwischenraum'), false);
});

test('Pflege: Stationen ohne Datum zählen ab dem 07.12.2026', () => {
  const z = etappe1();
  for (const s of Object.values(z.stationen)) delete s.zuletzt;
  ersetzeZustand(z);
  assert.deepEqual(themaStand(t1, '2026-12-20').pflege, []);
  assert.ok(themaStand(t1, '2026-12-28').pflege.length > 0);
});

test('Pflege nach Fehler: geschafft bleibt geschafft, eine geschaffte Runde nimmt das Zeichen weg', () => {
  ersetzeZustand(etappe1());
  const s = noetigeStationen(t1)[0];
  ergebnisErfassen({ themaId: t1.id, uebungId: s.uebung, stufe: s.stufe, stationId: s.id, richtig: 3, gesamt: 8 });
  assert.equal(zustand().stationen[s.id].geschafft, true, 'geschafft bleibt geschafft');
  assert.equal(zustand().stationen[s.id].wackelt, true);
  const p = themaStand(t1).pflege;
  assert.equal(p.length, 1);
  assert.equal(p[0].station.id, s.id);
  assert.equal(p[0].grund, 'fehler');
  ergebnisErfassen({ themaId: t1.id, uebungId: s.uebung, stufe: s.stufe, stationId: s.id, richtig: 8, gesamt: 8 });
  assert.equal(zustand().stationen[s.id].wackelt, undefined);
  assert.deepEqual(themaStand(t1).pflege, []);
});

test('Eine nicht geschaffte Runde an einer offenen Station ist Ausbau, keine Pflege', () => {
  ersetzeZustand(etappe1());
  const f = t1.stationen.find((s) => s.freiwillig);
  ergebnisErfassen({ themaId: t1.id, uebungId: f.uebung, stufe: f.stufe, stationId: f.id, richtig: 2, gesamt: 8 });
  assert.equal(zustand().stationen[f.id].wackelt, undefined);
  assert.ok(themaStand(t1).ausbau.some((v) => v.station.id === f.id));
});

test('Heute üben: zuerst Fehler, dann abwechselnd Ausbau und lange nicht Geübtes, heute Geübtes zuletzt', () => {
  const z = etappe1(vor(40));
  z.stationen['nb-chorsatz'] = { ...geschafft(vor(3)), wackelt: true };
  z.stationen['nb-hoeren-vier'] = { geschafft: false, beste: 3, gesamt: 8, versuche: 1, zuletzt: JETZT };
  ersetzeZustand(z);
  const v = vorschlaege(JETZT);
  assert.equal(v[0].grund, 'fehler');
  assert.equal(v[0].station.id, 'nb-chorsatz');
  assert.equal(v[1].grund, 'ausbau');
  assert.equal(v[2].grund, 'lange');
  assert.equal(v[3].grund, 'ausbau');
  assert.equal(v.at(-1).station.id, 'nb-hoeren-vier', 'heute schon geübt: ans Ende');
  assert.equal(new Set(v.map((x) => x.station.id)).size, v.length, 'keine Station doppelt');
});

test('Nächster Vorschlag: nicht die Station, die gerade geübt wurde, außer es gibt nur sie', () => {
  const z = etappe1();
  for (const s of t1.stationen) z.stationen[s.id] = geschafft(new Date().toISOString().slice(0, 10));
  delete z.stationen['nb-linie-aussen'];
  ersetzeZustand(z);
  assert.equal(naechsterVorschlag()?.station.id, 'nb-linie-aussen');
  assert.equal(naechsterVorschlag('nb-linie-aussen'), null);
});

test('Abgleich: der spätere Tag, und ob es wackelt, sagt die spätere Runde', () => {
  const a = { ...leer(), stimme: 'sopran', stationen: { x: { ...geschafft('2027-01-05'), wackelt: true }, y: geschafft('2027-01-01') } };
  const b = { ...leer(), stimme: 'sopran', stationen: { x: geschafft('2027-01-09'), y: { ...geschafft('2027-01-01'), wackelt: true } } };
  const m = mische(a, b);
  assert.equal(m.stationen.x.zuletzt, '2027-01-09');
  assert.equal(m.stationen.x.wackelt, undefined);
  assert.equal(m.stationen.y.wackelt, true, 'am selben Tag: eine von beiden');
  assert.equal(m.stationen.x.geschafft, true);
});
