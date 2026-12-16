// Prüft, wie sich der Lernweg öffnet und was eine Runde zählt, ohne Browser. Umfang und Aufgaben: lernplan.test.mjs.
// Start: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Ersatz für den Speicher des Browsers, bevor speicher.js geladen wird
const ablage = new Map();
globalThis.localStorage = {
  getItem: (k) => (ablage.has(k) ? ablage.get(k) : null),
  setItem: (k, v) => ablage.set(k, String(v)),
  removeItem: (k) => ablage.delete(k),
};

const { THEMEN, alleStationen, wegStationen, freieZu, station, danach, aufgabenZahl, noetigeRichtige } = await import('../js/lernplan/plan.js');
const { zustand, aendere, ersetzeZustand, ergebnisErfassen, stationStand, zuruecksetzen, naechsteStation, stationOffen, stationSichtbar, themaGeschafft, themaErreicht, wegFortschritt } =
  await import('../js/speicher.js');

const schaffe = (s) => ergebnisErfassen({ station: s.id, richtig: aufgabenZahl(s), gesamt: aufgabenZahl(s) });

// Entscheidungen (ENTSCHEIDUNGEN.md): Eine Runde gilt ab 6 von 8 richtigen als geschafft (19.11.2026),
// bei Runden mit 4 Aufgaben ab 3 (15.12.2026). Für andere Rundenlängen ist nichts entschieden.
test('Runde: 6 von 8, bei 4 Aufgaben 3, andere Längen gibt es nicht', () => {
  zuruecksetzen();
  const id = alleStationen()[0].id;
  assert.equal(ergebnisErfassen({ station: id, richtig: 5, gesamt: 8 }).geschafft, false);
  assert.equal(ergebnisErfassen({ station: id, richtig: 2, gesamt: 4 }).geschafft, false);
  assert.equal(ergebnisErfassen({ station: id, richtig: 6, gesamt: 8 }).geschafft, true);
  assert.equal(ergebnisErfassen({ station: id, richtig: 3, gesamt: 4 }).geschafft, true);
  assert.throws(() => noetigeRichtige(5));
  for (const s of alleStationen()) assert.ok([8, 4].includes(aufgabenZahl(s)), s.id);
});

test('Die Stationen öffnen sich nacheinander, freiwillige mit ihrer Pflichtstation, Spätblüher erst mit ihrem Thema', () => {
  zuruecksetzen();
  for (const s of wegStationen()) {
    assert.equal(naechsteStation().id, s.id);
    for (const x of wegStationen()) assert.equal(stationOffen(x.id), stationStand(x.id).geschafft || x === s, `${x.id} bei ${s.id}`);
    if (!s.mischung) for (const f of freieZu(s)) assert.equal(stationOffen(f.id), false, f.id);
    schaffe(s);
    if (!s.mischung) for (const f of freieZu(s)) assert.equal(stationOffen(f.id), !f.ab || themaErreicht(f.ab), f.id);
  }
  assert.equal(naechsteStation(), null);
  for (const s of alleStationen()) assert.ok(stationOffen(s.id) && stationSichtbar(s.id), s.id);
  assert.deepEqual(wegFortschritt(), { geschafft: 61, gesamt: 61 });
});

test('Ein Thema ist geschafft mit Pflichtstationen und Abschluss, freiwillige braucht es nicht', () => {
  zuruecksetzen();
  const [t1, t2] = THEMEN;
  const weg = wegStationen(t1);
  weg.slice(0, -1).forEach(schaffe);
  assert.ok(!themaGeschafft(t1.id) && !themaErreicht(t2.id));
  schaffe(weg.at(-1));
  assert.ok(themaGeschafft(t1.id) && themaErreicht(t2.id) && !themaGeschafft(t2.id));
  assert.equal(danach(weg.at(-1)).id, wegStationen(t2)[0].id);
});

test('Zum Ausprobieren alles öffnen: frei, aber nicht geschafft', () => {
  zuruecksetzen();
  aendere((s) => (s.einstellungen.allesOffen = true));
  for (const s of alleStationen()) assert.ok(stationOffen(s.id) && stationSichtbar(s.id), s.id);
  assert.equal(wegFortschritt().geschafft, 0);
  aendere((s) => (s.einstellungen.allesOffen = false));
});

test('Misslungene Runden zählen bis zur Hilfe, geschafft bleibt geschafft, Runden zählen im Thema', () => {
  zuruecksetzen();
  const s = THEMEN[0].stationen[0];
  const runde = (richtig) => ergebnisErfassen({ station: s.id, richtig, gesamt: 8 });
  runde(3);
  runde(4);
  assert.equal(stationStand(s.id).daneben, 2);
  assert.deepEqual(runde(7), { geschafft: true, neu: true });
  assert.deepEqual(runde(2), { geschafft: false, neu: false });
  assert.deepEqual(runde(8), { geschafft: true, neu: false });
  const st = stationStand(s.id);
  assert.ok(st.geschafft && st.beste === 8 && st.versuche === 5 && !st.daneben && !st.wackelt);
  assert.equal(zustand().plan.runden[s.themaId], 2);
  assert.equal(zustand().heute.runden, 2);
  assert.equal(zustand().fehlerfrei, 1);
});

test('Ein Stand von vor dem neuen Lernweg wird geladen, ohne etwas zu öffnen oder zu verlieren', () => {
  ersetzeZustand({ stimme: 'T', stationen: { 'nb-linie': { geschafft: true, beste: 8, gesamt: 8, versuche: 1 } }, tage: ['2026-12-01'], plan: { stationen: {}, gesehen: {} } });
  assert.equal(naechsteStation().id, wegStationen()[0].id);
  assert.deepEqual(zustand().plan.runden, {});
  assert.ok(zustand().stationen['nb-linie'].geschafft, 'die alten Angaben bleiben liegen');
  schaffe(wegStationen()[0]);
  assert.equal(station(naechsteStation().id), danach(wegStationen()[0]));
});
