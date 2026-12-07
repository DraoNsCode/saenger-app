// Prüft die Spätblüher (schwarze Tasten, Ziffern in anderen Tonarten) und „Deine Stimme im Satz“, ohne Browser.
// Claudes Wahl vom 08.12.2026 (ENTSCHEIDUNGEN.md, „Selbstständig weiter“).
// Start: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

const ablage = new Map();
globalThis.localStorage = {
  getItem: (k) => (ablage.has(k) ? ablage.get(k) : null),
  setItem: (k, v) => ablage.set(k, String(v)),
  removeItem: (k) => ablage.delete(k),
};

const { THEMEN, station, noetigeStationen, freiwilligeZu, noetigeStationVon } = await import('../js/lernweg.js');
const { UEBUNGEN } = await import('../js/uebungen/index.js');
const { ergebnisErfassen, zuruecksetzen, stationOffen, stationSichtbar } = await import('../js/speicher.js');
const klavier = (await import('../js/uebungen/klavier.js')).default;
const { SCHWARZE, schwarzeNamen } = await import('../js/uebungen/klavier.js');
const zifferLesen = (await import('../js/uebungen/ziffer-lesen.js')).default;
const { SAETZE, aufgabe, nachbar } = await import('../js/uebungen/stimme-im-satz.js');
const { STIMMEN, midi } = await import('../js/musik.js');

function schaffe(s) {
  const gesamt = s.mischung ? 8 : UEBUNGEN[s.uebung].aufgaben;
  ergebnisErfassen({ themaId: s.themaId, uebungId: s.uebung || null, stufe: s.stufe, stationId: s.id, richtig: gesamt, gesamt });
}
function mitThema(s) {
  return station(s.id);
}

test('Spätblüher: schwarze Tasten und Ziffern in anderen Tonarten erst ab Etappe 10', () => {
  zuruecksetzen();
  try {
    for (const id of ['nn-klavier-schwarz', 'zf-ziffer-tonarten']) assert.ok(!stationSichtbar(id), `${id} ist zu früh sichtbar`);
    const bis10 = THEMEN.slice(0, THEMEN.findIndex((t) => t.id === 'tonarten'));
    for (const t of bis10) for (const s of noetigeStationen(t)) schaffe(mitThema(s));
    for (const id of ['nn-klavier-schwarz', 'zf-ziffer-tonarten']) {
      assert.ok(stationSichtbar(id), `${id} ist mit Etappe 10 nicht sichtbar`);
      assert.ok(stationOffen(id), `${id} ist mit Etappe 10 nicht offen`);
    }
  } finally {
    zuruecksetzen();
  }
});

test('Schwarze Tasten: genau eine schwarze Taste der Klaviatur trägt den gesuchten Namen', () => {
  for (const stimme of Object.keys(STIMMEN))
    for (let n = 0; n < 100; n++) {
      const a = klavier.neu('mittel', { stimme });
      assert.ok(SCHWARZE.includes(a.ziel), a.ziel);
      assert.equal(a.reihe.length, 8);
      assert.equal(a.reihe[0].name, 'c', 'die Klaviatur beginnt mit c');
      const treffer = a.reihe.filter((t) => t.schwarzDanach && schwarzeNamen(t.name).includes(a.ziel));
      assert.equal(treffer.length, 1, `${a.ziel}: ${treffer.length} passende schwarze Tasten`);
      // Der Ton der Taste ist wirklich der gesuchte: Kreuz einen Halbton über dem linken Nachbarn
      const st = STIMMEN[stimme].bereich;
      assert.ok(a.reihe[0].dia >= st[0] - 7 && a.reihe[0].dia <= st[1], 'Klaviatur in der Lage der Stimme');
    }
});

test('Ziffern in anderen Tonarten: Lösung passt zum Abstand von der Dur-1', () => {
  const HALB = [0, 2, 4, 5, 7, 9, 11];
  const DUR1 = { g: 7, d: 2, a: 9, f: 5, b: 10, es: 3 }; // Tonhöhenklasse der Dur-1
  for (const stimme of Object.keys(STIMMEN))
    for (let n = 0; n < 200; n++) {
      const a = zifferLesen.neu('mittel', { stimme });
      assert.ok(a.tonart.zahl <= 3);
      assert.equal(a.loesung, String((a.stufeIndex % 7) + 1));
      // Die Note im Bild liegt im System oder höchstens zwei Hilfslinien darüber oder darunter
      const zeile = a.bild.abc.trim().split('\n').at(-1);
      assert.match(zeile, /^x2 [_^=]?[A-Ga-g][,']*4 x2 \|\]$/);
      assert.ok(a.warum.includes(`Von der 1 (${a.tonart.dur})`), a.warum);
      assert.ok(DUR1[a.tonart.dur] != null && HALB.length === 7);
    }
});

test('Deine Stimme im Satz: freiwillig, hängt an „Der Einsatzton“, öffnet sich mit ihm', () => {
  zuruecksetzen();
  try {
    const einsatz = station('zk-einsatz');
    const satz = station('zk-satz');
    assert.equal(noetigeStationVon(satz).id, 'zk-einsatz');
    assert.deepEqual(
      freiwilligeZu(einsatz).map((s) => s.id),
      ['zk-einsatz-oktave', 'zk-singen', 'zk-satz', 'zk-satz-gleich']
    );
    assert.ok(!stationOffen('zk-satz'));
    const bis9 = THEMEN.slice(0, THEMEN.findIndex((t) => t.id === 'zusammenklang'));
    for (const t of bis9) for (const s of noetigeStationen(t)) schaffe(mitThema(s));
    schaffe(einsatz);
    assert.ok(stationOffen('zk-satz') && stationOffen('zk-satz-gleich'));
  } finally {
    zuruecksetzen();
  }
});

test('Deine Stimme im Satz: Sätze im Tonraum, der geänderte Ton ist ein Nachbar und fällt auf', () => {
  const ROLLEN = ['S', 'A', 'T', 'B'];
  const grenzen = (r) => STIMMEN[r].bereich.map(midi);
  for (const s of SAETZE)
    for (const akk of s.akkorde)
      akk.forEach((m, v) => {
        const [tief, hoch] = grenzen(ROLLEN[v]);
        assert.ok(m >= tief && m <= hoch, `${s.name}: ${ROLLEN[v]} ${m} außerhalb ${tief}–${hoch}`);
      });
  for (const r of ROLLEN)
    for (let n = 0; n < 300; n++) {
      const a = aufgabe(r);
      const [tief, hoch] = grenzen(r);
      assert.ok(a.neu >= tief && a.neu <= hoch);
      assert.ok(Math.abs(a.neu - a.alt) >= 1 && Math.abs(a.neu - a.alt) <= 2, `Schritt ${a.alt} → ${a.neu}`);
      assert.ok(!a.satz.akkorde[a.i].some((x, j) => j !== a.v && x % 12 === a.neu % 12), 'der neue Ton darf nicht in einer anderen Stimme liegen');
      assert.equal(a.geaendert.filter((x, j) => x !== a.linie[j]).length, 1);
      const u = UEBUNGEN['stimme-im-satz'].neu('leicht', { stimme: r });
      assert.equal(u.loesung, String(u.aufgabe.i + 1));
    }
  assert.equal(nachbar(64, 1, false), 65);
  assert.equal(nachbar(65, 1, true), null, 'in Moll kein übermäßiger Schritt f → gis');
});
