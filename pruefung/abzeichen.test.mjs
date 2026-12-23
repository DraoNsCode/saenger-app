// Prüft die Abzeichen in der Scheune (js/abzeichen.js, js/scheune-daten.js, ABZEICHEN.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { THEMEN, wegStationen, station } from '../js/lernplan/plan.js';
import { ersetzeZustand, zustand, ergebnisErfassen, stationStand, heute } from '../js/speicher.js';
import { alleAbzeichen, neueAbzeichen, naechsteZiele, ernteVon, laengstePause, wochenNacheinander, GRUPPEN } from '../js/abzeichen.js';
import { ORT, RAUM, DINGE, BREITE, HOEHE } from '../js/scheune-daten.js';

const leer = () => ({ plan: { stationen: {}, gesehen: {}, runden: {} }, tage: [], fehlerfrei: 0, abzeichen: {}, gesehen: {}, einstellungen: {}, ueben: { ablauf: {} } });
const geschafft = (beste = 7) => ({ geschafft: true, beste, gesamt: 8, versuche: 1 });
const abzeichen = (id, e) => alleAbzeichen(e).find((a) => a.id === id);
const vor = (tage) => new Date(Date.parse(`${heute()}T12:00:00Z`) - tage * 86400000).toISOString().slice(0, 10);
const themaFertig = (z, t) => wegStationen(t).forEach((s) => (z.plan.stationen[s.id] = geschafft()));
const neueIds = (e) => neueAbzeichen(e).map((n) => `${n.abzeichen.id}-${n.nr}`);

test('31 Abzeichen, 14 mit zweiter Stufe, am Anfang ist keins da', () => {
  ersetzeZustand(leer());
  const alle = alleAbzeichen();
  assert.equal(alle.length, 31);
  assert.equal(new Set(alle.map((a) => a.id)).size, 31);
  assert.deepEqual(GRUPPEN.map((g) => alle.filter((a) => a.gruppe === g.id).length), [14, 3, 4, 6, 4]);
  assert.deepEqual(alle.filter((a) => a.stufen.length === 2).map((a) => a.themaId), THEMEN.map((t) => t.id));
  for (const a of alle) assert.ok(!a.anzahl && a.name && a.stufen.every((s) => s.text), a.id);
  for (const u of alle.flatMap((a) => a.stufen[0].uebungen || [])) assert.ok(u.station, 'Übung eines Instruments fehlt im Lernweg');
});

test('Zu jeder Stufe gibt es ein Bild in der Scheune, js/scheune-daten.js ist aktuell (sonst: node garten/scheune/app.mjs)', () => {
  const alle = alleAbzeichen();
  assert.deepEqual(DINGE.map((d) => d.id).sort(), alle.map((a) => a.id).sort());
  for (const d of DINGE) {
    assert.equal(d.stufen.length, alle.find((a) => a.id === d.id).stufen.length, d.id);
    for (const { ding: [x, y, b, h] } of d.stufen) assert.ok(x >= 0 && y >= 0 && x + b <= BREITE && y + h <= HOEHE, d.id);
  }
  for (const b of [RAUM, ...DINGE.flatMap((d) => d.stufen.map((s) => s.bild))]) {
    const [pfad, summe] = b.split('?v=');
    assert.equal(createHash('md5').update(readFileSync(new URL(`../${ORT}${pfad}`, import.meta.url))).digest('hex').slice(0, 8), summe, pfad);
  }
});

test('Ernte: das Thema geschafft, vier Wochen später „Alles gemischt“ noch einmal', () => {
  const t = THEMEN[0];
  const nochmal = { station: `${t.id}-gemischt`, geschafft: true, stunde: 12 };
  const z = leer();
  themaFertig(z, t);
  ersetzeZustand(z);
  assert.ok(neueIds(nochmal).includes(`${t.id}-1`));
  assert.equal(neueIds(nochmal).length, 0, 'nicht am selben Tag reich');
  zustand().abzeichen[`scheune-${t.id}-1`] = vor(27);
  assert.equal(neueIds(nochmal).length, 0, 'nach 27 Tagen noch nicht');
  zustand().abzeichen[`scheune-${t.id}-1`] = vor(28);
  assert.equal(naechsteZiele()[0].abzeichen.id, t.id, 'steht unter „Bald so weit“');
  assert.equal(neueIds({ ...nochmal, geschafft: false }).length, 0, 'misslungen zählt nicht');
  assert.equal(neueIds({ ...nochmal, station: t.stationen[0].id }).length, 0, 'andere Station zählt nicht');
  assert.deepEqual(neueIds(nochmal), [`${t.id}-2`]);
  assert.equal(ernteVon(t.id).anzahl, 2);
});

test('Urkunden und Glocke', () => {
  const z = leer();
  THEMEN.slice(0, 5).forEach((t) => themaFertig(z, t));
  ersetzeZustand(z);
  assert.equal(abzeichen('teil-a').anzahl, 1);
  assert.equal(abzeichen('teil-b').anzahl, 0);
  for (const t of THEMEN.slice(1)) z.abzeichen[`scheune-${t.id}-2`] = heute();
  ersetzeZustand(z);
  assert.equal(abzeichen('glocke').stufen[0].ist, 13);
  z.abzeichen[`scheune-${THEMEN[0].id}-2`] = heute();
  ersetzeZustand(z);
  assert.equal(abzeichen('glocke').anzahl, 1);
});

test('Instrumente: drei Übungen je einmal ganz ohne Fehler', () => {
  const z = leer();
  const [a, b, c] = abzeichen('floete').stufen[0].uebungen.map((u) => u.station.id);
  z.plan.stationen = { [a]: geschafft(8), [b]: geschafft(8), [c]: geschafft(7) };
  ersetzeZustand(z);
  assert.deepEqual([abzeichen('floete').anzahl, abzeichen('floete').stufen[0].ist], [0, 2]);
  z.plan.stationen[c] = geschafft(8);
  ersetzeZustand(z);
  assert.equal(abzeichen('floete').anzahl, 1);
});

test('Übungstage: Pausen, Wochen nacheinander, Festschmuck', () => {
  assert.equal(laengstePause(['2026-12-01', '2026-12-16']), 14);
  assert.equal(laengstePause(['2026-12-01', '2026-12-15']), 13);
  assert.equal(wochenNacheinander([]), 0);
  // Sonntag, dann Montag: zwei Wochen; über den Jahreswechsel; danach eine Woche Lücke
  assert.equal(wochenNacheinander(['2026-12-20', '2026-12-21', '2026-12-31', '2027-01-09', '2027-01-20']), 4);
  assert.equal(wochenNacheinander(['2026-12-21', '2026-12-27']), 1, 'Montag und Sonntag derselben Woche');
  const z = leer();
  z.tage = Array.from({ length: 25 }, (_, i) => vor(i));
  ersetzeZustand(z);
  assert.deepEqual(['laterne', 'wimpelkette', 'erntekrone', 'katze', 'schwalben'].map((id) => abzeichen(id).anzahl), [1, 1, 0, 1, 0]);
});

test('Tiere: Tageszeit und Durchhalten zählen im Moment und bleiben dann', () => {
  ersetzeZustand(leer());
  assert.deepEqual(neueIds({ stunde: 21 }), ['eule-1']);
  assert.equal(neueIds({ stunde: 21 }).length, 0, 'nur einmal neu');
  assert.deepEqual(neueIds({ stunde: 6 }), ['hahn-1']);
  assert.equal(neueIds({ stunde: 12 }).length, 0);
  assert.equal(abzeichen('eule').anzahl, 1);

  // So ruft es js/lernplan/runde.js auf
  const id = THEMEN[0].stationen[0].id;
  const runde = (richtig) => {
    const danebenVorher = stationStand(id).daneben || 0;
    const { geschafft: ok } = ergebnisErfassen({ station: id, richtig, gesamt: 8 });
    return neueIds({ stunde: 12, station: id, geschafft: ok, danebenVorher });
  };
  assert.deepEqual(runde(2), []);
  assert.deepEqual(runde(2), []);
  assert.deepEqual(runde(6).sort(), ['amsel-1', 'esel-1']);
});

test('Fundstücke von früher gelten mit ihrem Datum weiter und sind nicht neu', () => {
  const z = leer();
  z.abzeichen = { 'fund-laterne-1': '2026-12-08', 'fund-tautropfen-1': '2026-12-09', [`fund-thema-${THEMEN[0].id}-1`]: '2026-12-10', 'fund-spaten-1': '2026-12-11' };
  themaFertig(z, THEMEN[0]);
  ersetzeZustand(z);
  assert.deepEqual(neueIds(), ['amsel-1'], 'nur die Amsel ergibt sich erst jetzt');
  assert.equal(abzeichen('eule').stufen[0].datum, '2026-12-08');
  assert.equal(abzeichen('hahn').stufen[0].datum, '2026-12-09');
  assert.equal(ernteVon(THEMEN[0].id).stufen[0].datum, '2026-12-10');
});

test('„Bald so weit“ zeigt höchstens drei Ziele und nie ein Tier', () => {
  const z = leer();
  z.plan.stationen[wegStationen()[0].id] = geschafft();
  z.tage = [vor(1), vor(0)];
  ersetzeZustand(z);
  const ids = naechsteZiele().map((n) => n.abzeichen.id);
  assert.deepEqual(ids, [THEMEN[0].id, 'laterne']);
  assert.ok(station(`${THEMEN[0].id}-gemischt`));
});
