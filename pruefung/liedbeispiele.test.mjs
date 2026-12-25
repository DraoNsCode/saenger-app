// Prüft die Lieder im Lernweg (js/lernplan/lieder.js und repertoire.js): Noten, Akkorde, Silben und wie oft sie in einer
// Runde vorkommen. Das Repertoire steht hier mit erfundenen Noten (probelieder.mjs). Ob sie richtig klingen, hört nur ein Mensch.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const speicher = {};
globalThis.localStorage = { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => (speicher[k] = String(v)), removeItem: (k) => delete speicher[k] };

const { LIEDER, dreier, vierer, wiegend, lied, anfang, inLage, ohneAchtel, liedKlang, taktZahl } = await import('../js/lernplan/lieder.js');
const { REPERTOIRE, ausschnitt, alsLied, schneide, setzeRepertoire, repertoireLied } = await import('../js/lernplan/repertoire.js');
const { probeKlang, probeTitel, probeAntworten } = await import('./probelieder.mjs');
const { alleStationen } = await import('../js/lernplan/plan.js');
const { aufgabenPlan, aufgabenGeber } = await import('../js/lernplan/runde.js');
const { wissenKarten } = await import('../js/lernplan/runde.js');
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

test('Repertoire: geteilte Stimme mit Haltebogen, Teilung in der Mitte des 6/8-Takts', () => {
  const e = { id: 'x', takt: '6/8', von: 0, takte: 2, auftakt: 0, dur: 0, tempo: 84 };
  const takt = { n: '1', l: 3, z: 6, t: 8 };
  const S = [[0, 0, 2, 67, 0], [0, 2, 1, 69, 0], [1, 0, 3, 67, 0]];
  // Der Bass singt in Oktaven, nur der obere Ton zählt, auch wenn er in den nächsten Takt gehalten wird
  const B = [[0, 0, 3, 41, 1], [0, 0, 3, 53, 1], [1, 0, 1, 41, 0], [1, 0, 1, 53, 0], [1, 1, 2, 48, 0]];
  const daten = { takte: [takt, takt], linien: [{ rolle: 'S', noten: S }, { rolle: 'B', noten: B }] };
  const stimmen = ausschnitt(e, daten);
  assert.deepEqual(stimmen.B, [[0, 4, 53], [4, 2, 48]]);
  const l = alsLied(e, { titel: 'x', stimmen });
  assert.deepEqual(l.takte.map((t) => t.map((n) => [n.d, !!n.bogen])), [[[1.5, true], [0.5, false], [1, false]], [[3, false]]]);
});

const PROBE = schneide(probeKlang(), probeTitel());
// Jede Prüfung einmal ohne Repertoire (noch nicht geladen) und einmal mit
const beides = (fn) => {
  setzeRepertoire({});
  fn(false);
  setzeRepertoire(PROBE);
  fn(true);
};

test('Repertoire: Jeder Ausschnitt passt zu seinen Angaben, Takte voll', () => {
  assert.equal(new Set(REPERTOIRE.map((e) => e.id)).size, REPERTOIRE.length);
  setzeRepertoire(PROBE);
  for (const e of REPERTOIRE) {
    const l = repertoireLied(e.id);
    assert.ok(l, e.id);
    assert.ok(e.tempo >= 60 && e.tempo <= 140, e.id);
    assert.ok(!('titel' in e), 'Titel stehen nicht im öffentlichen Repository');
    const d = l.takte.map(dauer);
    if (e.auftakt) assert.equal(d.shift(), e.auftakt, e.id);
    assert.equal(d.length, e.takte, e.id);
    assert.ok(d.slice(0, -1).every((x) => x === l.voll) && d.at(-1) === l.voll - e.auftakt, `${e.id}: ${d}`);
  }
});

test('Repertoire: Haltebogen, geteilte Stimme, falsche Taktart', () => {
  const e = { id: 'X', takt: '4/4', von: 0, takte: 2, auftakt: 1, dur: 5, tempo: 90 };
  const takte = [{ z: 4, t: 4, l: 1 }, { z: 4, t: 4, l: 4 }, { z: 4, t: 4, l: 4 }];
  const S = [[0, 0, 1, 60, 0], [1, 0, 2, 65, 0], [1, 2, 2, 67, 1], [2, 0, 1, 67, 0], [2, 1, 1, 69, 0], [2, 1, 1, 65, 0], [2, 2, 1, 66, 0]];
  const l = alsLied(e, { titel: 'Probe', stimmen: ausschnitt(e, { takte, linien: [{ rolle: 'S', noten: S }] }) });
  assert.deepEqual(l.stimmen.S, [[-1, 1, 60], [0, 2, 65], [2, 3, 67], [5, 1, 69], [6, 1, 66]]);
  // f-Dur steht als C-Dur da, ein Ton außerhalb der Tonleiter hat keinen Platz im Bild
  assert.deepEqual(l.takte, [[{ d: 1, dia: 25 }], [{ d: 2, dia: 28 }, { d: 2, dia: 29, bogen: true }], [{ d: 1, dia: 29 }, { d: 1, dia: 30 }, { d: 1, dia: null }]]);
  assert.equal(inLage({ stimme: 'S' }, l.takte), null);
  assert.equal(ausschnitt({ ...e, takt: '3/4' }, { takte, linien: [{ rolle: 'S', noten: S }] }), null);
  assert.equal(ausschnitt(e, undefined), null);
});

test('Lieder: Die Begleitung setzt nur auf der 1 einen tiefen Ton, auch nach einem Auftakt', () => {
  setzeRepertoire(PROBE);
  for (const l of [...dreier(), ...vierer()])
    for (const stimme of ROLLEN)
      for (const leer of [false, true]) {
        const [melodie, bass] = liedKlang({ stimme }, l, { leer }).spuren;
        const eins = bass.noten.map((n) => n.t);
        assert.equal(eins.length, taktZahl(l), l.id);
        if (leer) assert.ok(eins.every((t) => t % l.voll === 0), `${l.id}: ${eins}`);
        assert.equal(eins[0] - melodie.noten[0].t, l.auftakt, l.id);
      }
});

test('„Dreier oder Vierer?“: sechs von acht sind Lieder, die meisten aus dem Repertoire, keines zweimal (Daniel, 23.12.2026)', () => {
  beides((mit) => {
    for (const id of ['dreier-vierer', 'nur-melodie'])
      for (const stimme of ROLLEN)
        for (let r = 0; r < 5; r++) {
          const lieder = runde(id, stimme).map((a) => [a, lied(a.kennung)]).filter(([, l]) => l);
          assert.equal(new Set(lieder.map(([, l]) => l.id)).size, lieder.length);
          if (mit) {
            assert.equal(lieder.length, 6);
            assert.ok(lieder.filter(([, l]) => l.repertoire).length >= 4, lieder.map(([, l]) => l.id).join());
          } else assert.ok(lieder.length >= 4);
          for (const [a, l] of lieder) {
            assert.equal(a.loesung, l.takt[0]);
            assert.ok(!a.frage.includes(l.titel) && !a.hinweis, 'Der Titel steht erst in der Rückmeldung');
          }
        }
  });
});

// Wie viele Lieder in einer Runde vorkommen, ist gewürfelt: mit Repertoire meist fünf bis acht, ohne im Schnitt drei, selten keines.
// Erst über 40 Runden ist die Summe verlässlich. Bei zehn war der Test ohne Fehler etwa in jedem 125. Lauf rot (26.12.2026)
test('„Der Auftakt“: Mit Repertoire kommen in jeder Runde Lieder vor, keines zweimal, nichts zweimal hintereinander', () => {
  const RUNDEN = 40;
  beides((mit) => {
    for (const stimme of ROLLEN) {
      let zahl = 0;
      let eigene = 0;
      for (let r = 0; r < RUNDEN; r++) {
        const aufgaben = runde('auftakt', stimme);
        // Die erfundenen Lieder haben oft dieselben Noten, auch die dürfen nicht nebeneinander stehen
        aufgaben.forEach((a, i) => i && assert.notEqual(a.kennung, aufgaben[i - 1].kennung, `${stimme}: ${a.hinweis}`));
        const alle = aufgaben.map((a) => a.hinweis || a.bild.zeile.takte.flat().map((n) => n.silbe).filter(Boolean).join(' ')).filter(Boolean);
        assert.equal(new Set(alle).size, alle.length, alle.join(' / '));
        if (mit) assert.ok(alle.length >= 1, `${stimme}: Runde ohne Lied`);
        zahl += alle.length;
        eigene += alle.filter((x) => x.startsWith('Die Noten zeigen')).length;
      }
      assert.ok(zahl >= 1.5 * RUNDEN, `${stimme}: nur ${zahl} Lieder in ${RUNDEN} Runden`);
      assert.ok(mit ? eigene >= 4 * RUNDEN : eigene === 0, `${stimme}: ${eigene} aus dem Repertoire`);
    }
  });
});

test('Repertoire: kommt auch in den anderen Übungen und in den Erklärungen vor', () => {
  setzeRepertoire(PROBE);
  const text = (id) => ROLLEN.flatMap((stimme) => runde(id, stimme).map((a) => `${a.hinweis} ${a.gut}`)).join('\n');
  for (const id of ['wo-sind-wir', 'schlag-zwei-takte', 'stimmt-melodie']) assert.ok(text(id).includes('Probelied'), id);
  assert.ok(wiegend().slice(0, 2).every((l) => l.repertoire));
  const karten = (id) => wissenKarten(station(id), { stimme: 'A' }).map((w) => JSON.stringify([w.text, w.bild?.unter, (w.hoeren || []).map((x) => x.text)])).join();
  for (const [id, lieder] of Object.entries({
    'im-schlag': ['D 23'], 'wo-sind-wir': ['D 23'], 'dreier-vierer': ['D 23'], 'welcher-schlag': ['D 23'], auftakt: ['D 90'],
    'welche-ziffer': ['D 23'], 'ziffer-zu-ziffer': ['D 52', 'D 33'], 'zwei-schlaege': ['D 89'],
  }))
    for (const x of lieder) assert.ok(karten(id).includes(lied(x).titel), `${id}: ${x}`);
});

test('Lieder im Bild: liegen für jede Stimme gut, vor dem Thema „Achtel“ ohne kurze Noten', () => {
  for (const l of Object.values(LIEDER).filter((x) => x.text)) for (const stimme of ROLLEN) assert.ok(inLage({ stimme }, anfang(l, 2)), `${l.id} ${stimme}`);
  beides(() => {
    for (const id of ['wo-sind-wir', 'auftakt', 'auftakt-zwei', 'schlag-zwei-takte'])
      for (const stimme of ROLLEN) for (const a of runde(id, stimme)) assert.ok(ohneAchtel(a.bild.zeile.takte), id);
  });
});

test('Repertoire laden: Noten und Titel auf dem Gerät gemerkt, Anmeldung nur einmal erneuert, ohne Anmeldung vergessen', async () => {
  const { ladeRepertoire, vergissRepertoire, kennungVon } = await import('../js/lernplan/repertoire.js');
  const { token } = await import('../js/konto.js');
  const alt = globalThis.fetch;
  const adressen = [];
  globalThis.fetch = async (url) => {
    adressen.push(decodeURIComponent(String(url)));
    await new Promise((ok) => setTimeout(ok, 5));
    const { klang, liste } = probeAntworten();
    const art = String(url);
    const daten = art.includes('/auth/') ? { access_token: 'neu', refresh_token: 'neu', expires_in: 3600, user: { email: 'probe@example.org' } } : art.includes('saenger-lieder') ? liste : art.includes('geprueft') ? [] : klang;
    return { ok: true, status: 200, json: async () => daten };
  };
  try {
    speicher['choristen-app/konto'] = JSON.stringify({ token: 'alt', erneuern: 'alt', bis: 0, email: 'probe@example.org' });
    vergissRepertoire();
    await Promise.all([ladeRepertoire(), token()]);
    assert.equal(adressen.filter((x) => x.includes('/auth/')).length, 1);
    assert.equal(adressen.filter((x) => x.includes('linien')).length, 1);
    for (const e of REPERTOIRE) assert.ok(adressen.find((x) => x.includes('linien')).includes(`"${kennungVon(e)}"`) && repertoireLied(e.id), e.id);
    const zahl = adressen.length;
    // Beim nächsten Start sofort da, ohne neue Abfrage
    setzeRepertoire({});
    await ladeRepertoire();
    assert.ok(repertoireLied('D 23'));
    assert.equal(adressen.length, zahl);
    vergissRepertoire();
    assert.ok(!repertoireLied('D 23') && !speicher['choristen-app/repertoire']);
  } finally {
    globalThis.fetch = alt;
    delete speicher['choristen-app/konto'];
  }
});
