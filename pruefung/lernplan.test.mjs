// Prüft den Lernweg (js/lernplan/) ohne Browser: Umfang laut Daniels Entscheidung vom 16.12.2026, und für jede
// Station, Stimme und Hilfestufe viele gewürfelte Aufgaben.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const speicher = {};
globalThis.localStorage = {
  getItem: (k) => speicher[k] ?? null,
  setItem: (k, v) => (speicher[k] = String(v)),
  removeItem: (k) => delete speicher[k],
};

const { THEMEN, alleStationen, thema, pflichtStationen, freieZu, aufgabenZahl, danach } = await import('../js/lernplan/plan.js');
const { aufgabenPlan, aufgabenGeber, wissenKarten } = await import('../js/lernplan/runde.js');
const { toene, raster, taktLaenge, dauer, alteration } = await import('../js/lernplan/zeile.js');
const { schlagUrteil, klopfUrteil, einsatzUrteil, halteUrteil } = await import('../js/lernplan/klopfen.js');
const { TEMPO, CHARAKTER } = await import('../js/lernplan/themen/italienisch.js');
const { STIMMEN } = await import('../js/musik.js');

const ROLLEN = ['S', 'A', 'T', 'B'];
const mitVorzeichen = THEMEN.findIndex((t) => t.id === 'kreuz-be');
const themaNr = (s) => THEMEN.findIndex((t) => t.id === s.themaId);
// Diese Stationen zeigen mit Absicht auch den anderen Schlüssel
const OHNE_DATEN = new Set(['weg-durchs-lied', 'da-capo', 'coda']);
const BEIDE_SCHLUESSEL = new Set(['anderer-schluessel', 'ganzes-system']);

// ---------- Aufbau ----------

test('14 Themen, 48 Pflichtstationen, 93 freiwillige', () => {
  assert.equal(THEMEN.length, 14);
  const alle = alleStationen().filter((s) => !s.mischung);
  assert.equal(alle.filter((s) => !s.freiwillig).length, 48);
  assert.equal(alle.filter((s) => s.freiwillig).length, 93);
});

test('Jede Station hat eigene Kennung, Titel und Beschreibung, jede Pflichtstation mindestens eine freiwillige', () => {
  const alle = alleStationen();
  assert.equal(new Set(alle.map((s) => s.id)).size, alle.length);
  for (const s of alle) assert.ok(s.titel && s.was && s.was.endsWith('.') | s.was.endsWith('?') | s.was.endsWith('“'), `${s.id}: ${s.was}`);
  for (const t of THEMEN) {
    assert.ok(t.ziel && t.titel && ['A', 'B', 'C'].includes(t.teil), t.id);
    for (const s of pflichtStationen(t)) assert.ok(freieZu(s).length >= 1, s.id);
  }
});

test('Spätblüher erscheinen erst mit einem späteren Thema, es sind fünf', () => {
  const spaet = alleStationen().filter((s) => s.ab);
  assert.equal(spaet.length, 5);
  for (const s of spaet) assert.ok(THEMEN.indexOf(thema(s.ab)) > themaNr(s), s.id);
});

test('Der Weg führt durch alle Pflichtstationen und Abschlüsse', () => {
  let s = THEMEN[0].stationen[0];
  const weg = [s.id];
  while ((s = danach(s))) weg.push(s.id);
  assert.equal(weg.length, 48 + 14);
});

// ---------- Gewürfelte Aufgaben ----------

const klaenge = (k, ohneBild = false) => (!k ? [] : k.folge ? k.folge.flatMap((x) => klaenge(x.klang, ohneBild || x.ohneBild)) : [{ ...k, ohneBild }]);

// Diese Zeichen zeichnet abcjs (im Browser angesehen, 16.12.2026). Unbekannte lässt es still weg, so fehlte bei
// „!staccato!“ der Punkt; richtig ist „.“ vor der Note
const GEZEICHNET = new Set(['pp', 'p', 'mp', 'mf', 'f', 'ff', '<(', '<)', '>(', '>)', 'fermata', 'breath', 'segno', 'coda', 'tenuto', '>']);
// Notenköpfe und Pausen im Notentext zählen, Akkorde als einer
function zaehleAbc(abc) {
  return abc
    .split('\n')
    .filter((z) => !/^([A-Z]:|w:|%%)/.test(z))
    .map((z) => z.replace(/^\[V:.\] /, ''))
    .join(' ')
    .replace(/"[^"]*"|![^!]*!/g, '')
    .replace(/Z(\d+)/g, (_, n) => 'z'.repeat(n)) // mehrere Takte Pause als ein Balken
    .replace(/\[[^\]|]*\]/g, 'c')
    .replace(/\|\]|\[\||:\||\|:/g, '|')
    .match(/[A-Ga-gz]/g).length;
}

function pruefeTakte(takte, takt, wo) {
  if (!takt) return;
  const voll = taktLaenge(takt);
  const l = takte.map(dauer);
  const innen = l.slice(1, -1);
  assert.ok(innen.every((x) => Math.abs(x - voll) < 1e-6), `${wo}: Takt nicht voll ${l}`);
  if (l.length === 1) return assert.ok(Math.abs(l[0] - voll) < 1e-6, `${wo}: ${l}`);
  const auftakt = l[0] < voll - 1e-6;
  if (!auftakt) assert.ok(Math.abs(l[0] - voll) < 1e-6, `${wo}: ${l}`);
  // Der letzte Takt ist voll oder um den Auftakt kürzer
  assert.ok([voll, voll - l[0]].some((x) => Math.abs(x - l.at(-1)) < 1e-6), `${wo}: letzter Takt ${l} in ${takt}`);
}

// Stimmen eines Bilds: [{ takte, schluessel }]
const stimmenIm = (bild) => (bild.satz ? ROLLEN.map((r) => ({ takte: bild.satz[r], schluessel: STIMMEN[r].schluessel })) : bild.zeile ? [{ takte: bild.zeile.takte, schluessel: bild.zeile.schluessel }] : []);

function pruefeBild(bild, k, s, wo, eigenerSchluessel = true) {
  const quelle = bild.satz || bild.zeile;
  for (const [, z] of (bild.abc || '').replace(/"[^"]*"/g, '').matchAll(/!([^!]+)!/g)) assert.ok(GEZEICHNET.has(z), `${wo}: Zeichen „${z}“ wird nicht gezeichnet`);
  // Wiederholungen, Klammern und Sprünge stehen von Hand im Notentext
  if (!quelle) return assert.ok(OHNE_DATEN.has(s.id) && bild.abc, `${wo}: Bild ohne Daten`);
  const st = stimmenIm(bild);
  assert.equal(zaehleAbc(bild.abc), st.reduce((n, x) => n + x.takte.flat().length, 0), `${wo}: Notentext und Daten\n${bild.abc}`);
  for (const x of st) {
    pruefeTakte(x.takte, quelle.takt, wo);
    if (eigenerSchluessel && bild.zeile && x.schluessel !== 'none' && !BEIDE_SCHLUESSEL.has(s.id)) assert.equal(x.schluessel, STIMMEN[k.stimme].schluessel, `${wo}: Schlüssel`);
    if (Math.max(themaNr(s), s.ab ? THEMEN.findIndex((t) => t.id === s.ab) : 0) < mitVorzeichen) {
      assert.ok(!quelle.vz, `${wo}: Vorzeichen vor Thema 9`);
      assert.ok(x.takte.flat().every((n) => n.vorz == null), `${wo}: Vorzeichen vor Thema 9`);
    }
  }
}

// Was leuchtet, klingt auch so, wie es dasteht
function pruefeKlang(klang, bild, wo, mitHoehe) {
  for (const teil of klaenge(klang)) {
    assert.ok(teil.tempo >= 40 && teil.tempo <= 170, `${wo}: Tempo ${teil.tempo}`);
    for (const sp of teil.spuren) {
      for (const n of sp.noten) {
        // Begleitung nie so tief, dass ein Handy sie nicht mehr wiedergibt; Noten im Bild dürfen tiefer liegen
        // Ein Auftakt darf schon beim Einzählen klingen
        assert.ok(n.m >= (n.dia == null ? 40 : 33) && n.m <= 86 && n.d > 0 && n.t >= -(teil.ein || 0) * (teil.schlag || 1), `${wo}: Ton ${JSON.stringify(n)}`);
      }
      if (teil.ohneBild || sp.v == null || !bild) continue;
      const st = stimmenIm(bild)[sp.v];
      if (!st) continue;
      const da = toene(st.takte, (bild.satz || bild.zeile).vz);
      const noten = st.takte.flat();
      for (const n of sp.noten) {
        if (n.i == null) continue;
        assert.ok(noten[n.i] && !noten[n.i].pause, `${wo}: leuchtende Note ${n.i} fehlt im Bild`);
        if (mitHoehe) assert.ok(da.some((x) => x.i === n.i && x.m === n.m), `${wo}: Ton ${n.m} an Stelle ${n.i} steht anders da`);
      }
    }
  }
}

const schlecht = /undefined|NaN|\bnull\b|\[object|  |\.\.|[Rr]eibt sich/;
const textteile = (a) => [a.frage, a.hinweis, a.tipp, a.gut, typeof a.warum === 'function' ? null : a.warum, a.hoerText, ...(a.optionen || []).map((o) => o.text), ...(a.vergleich || []).map((v) => v.text)].filter((x) => x != null);

function pruefeAufgabe(a, k, s, hilfe) {
  const wo = `${s.id} ${k.stimme}${hilfe ? ' mit Hilfe' : ''}`;
  const art = a.art || 'wahl';
  assert.ok(a.frage, `${wo}: Frage fehlt`);
  for (const t of textteile(a)) assert.ok(!schlecht.test(t), `${wo}: „${t}“`);
  if (a.bild) pruefeBild(a.bild, k, s, wo);
  const rhythmus = a.bild?.zeile?.schluessel === 'none';
  if (a.klang) pruefeKlang(a.klang, a.bild, wo, !rhythmus && art !== 'klopfen' && !a.klangAnders);
  if (a.nachher && art !== 'klopfen') pruefeKlang(a.nachher, a.optionen?.some((o) => o.abc) ? null : a.bild, wo, !rhythmus && !a.klangAnders);

  if (art === 'wahl') {
    assert.ok(a.optionen.length >= 2 && a.optionen.length <= 8, `${wo}: ${a.optionen.length} Antworten`);
    assert.equal(a.optionen.filter((o) => o.wert === a.loesung).length, 1, `${wo}: Lösung „${a.loesung}“ steht nicht genau einmal da`);
    const gesicht = a.optionen.map((o) => o.abc || (o.text && !o.klang ? o.text : JSON.stringify(o.klang)));
    assert.equal(new Set(gesicht).size, gesicht.length, `${wo}: gleiche Antworten`);
    for (const o of a.optionen) {
      if (o.abc) pruefeBild(o, k, s, wo);
      if (o.klang) pruefeKlang(o.klang, null, wo, false);
      if (o.hoeren) pruefeKlang(o.hoeren, o.abc ? o : null, wo, !!o.abc && o.zeile?.schluessel !== 'none');
    }
    // „Deine Wahl“ nach einer falschen Antwort: jede Antwort klingt anders
    const klaenge = a.optionen.filter((o) => o.hoeren).map((o) => JSON.stringify(o.hoeren.spuren.map((sp) => sp.noten.map((n) => [n.t, n.d, n.m]))));
    assert.ok(!klaenge.length || klaenge.length === a.optionen.length, `${wo}: „Deine Wahl“ fehlt bei einer Antwort`);
    assert.equal(new Set(klaenge).size, klaenge.length, `${wo}: zwei Antworten klingen gleich`);
    assert.ok(a.warum, `${wo}: Erklärung nach falscher Antwort fehlt`);
    if (hilfe && !s.freiwillig) assert.ok(a.optionen.length <= 3, `${wo}: mit Hilfe ${a.optionen.length} Antworten`);
  }
  if (art === 'noten') {
    assert.ok(a.ziel.length, `${wo}: kein Ziel`);
    const stimmen = stimmenIm(a.bild);
    for (const z of [...a.ziel, ...(a.moeglich || []), ...(a.nur || [])]) {
      const [v, i] = Array.isArray(z) ? z : [a.v || 0, z];
      assert.ok(stimmen[v].takte.flat()[i] && !stimmen[v].takte.flat()[i].pause, `${wo}: Ziel ${v}:${i} ist keine Note`);
    }
    if (!a.mehrere) assert.equal(a.ziel.length, 1, `${wo}: mehrere Ziele`);
    assert.ok(a.warum, wo);
  }
  if (art === 'beschriften') for (const x of a.stellen) assert.ok(a.werte.includes(x.wert), `${wo}: ${x.wert}`);
  if (art === 'taste') assert.ok(a.ziel.length && a.ziel.every((m) => m >= a.tasten.von && m <= a.tasten.bis), wo);
  if (art === 'singen') assert.ok(a.klang && a.nachher, wo);
  if (art === 'klopfen') {
    const da = raster(a.bild.zeile);
    assert.equal(a.ziele.length, a.stellen.length, wo);
    assert.ok(a.klang.ein >= 2, `${wo}: ohne Einzählen`);
    const vor = a.ziele[0] - da[a.stellen[0]].t;
    a.stellen.forEach((i, n) => {
      assert.ok(!da[i].pause, `${wo}: klopft auf eine Pause`);
      assert.ok(Math.abs(a.ziele[n] - vor - da[i].t) < 1e-6, `${wo}: Ziel ${n} stimmt nicht`);
    });
  }
}

const RUNDEN = 2;
for (const t of THEMEN)
  test(`Aufgaben: ${t.titel}`, () => {
    for (const s of t.stationen)
      for (const stimme of ROLLEN)
        for (const hilfe of s.freiwillig ? [false] : [false, true]) {
          const k = { stimme };
          for (let r = 0; r < (s.mischung ? 1 : RUNDEN); r++) {
            const plan = aufgabenPlan(s);
            if (!s.mischung) assert.equal(plan.length, aufgabenZahl(s));
            const gib = aufgabenGeber(plan, k, hilfe);
            for (const station of plan) {
              const a = gib(station);
              pruefeAufgabe(a, k, station, hilfe);
              if (hilfe) assert.ok(a.tipp, `${station.id}: Tipp fehlt`);
              else assert.ok(!a.tipp, `${station.id}: Tipp ohne Hilfe`);
            }
          }
        }
  });

test('In einer Runde kommt dieselbe Aufgabe nicht zweimal hintereinander', () => {
  for (const s of alleStationen().filter((x) => !x.mischung && !x.tippen && !x.reihe))
    for (const stimme of ROLLEN) {
      const plan = aufgabenPlan(s);
      const gib = aufgabenGeber(plan, { stimme }, false);
      const k = plan.map((x) => gib(x).kennung);
      for (let i = 1; i < k.length; i++) assert.ok(k[i] == null || k[i] !== k[i - 1], `${s.id} ${stimme}: ${k[i]}`);
    }
});

test('Die richtige Antwort steht nicht immer an derselben Stelle', () => {
  for (const s of alleStationen().filter((x) => !x.mischung && !x.tippen && !x.reihe)) {
    const plan = aufgabenPlan(s);
    const orte = new Set();
    for (let r = 0; r < 2; r++) {
      const gib = aufgabenGeber(plan, { stimme: 'A' }, false);
      for (const x of plan) {
        const a = gib(x);
        if ((a.art || 'wahl') !== 'wahl') orte.add('-').add('--');
        else orte.add(a.optionen.findIndex((o) => o.wert === a.loesung));
      }
    }
    assert.ok(orte.size >= 2, `${s.id}: Lösung immer an Stelle ${[...orte]}`);
  }
});

// ---------- Erklärungen ----------

test('Erklärkarten: je Stimme lesbar, Bild und Klang passen zusammen', () => {
  for (const s of alleStationen())
    for (const stimme of ROLLEN)
      for (const w of wissenKarten(s, { stimme })) {
        const wo = `Erklärung ${s.id} ${stimme}`;
        const text = [].concat(w.text).join(' ');
        assert.ok(text.length > 20 && !schlecht.test(text), `${wo}: ${text}`);
        assert.equal((text.match(/\*\*/g) || []).length % 2, 0, `${wo}: Fettung`);
        if (w.bild) pruefeBild(w.bild, { stimme }, s, wo, false);
        for (const h of w.hoeren || []) pruefeKlang(h.klang, w.bild, wo, false);
      }
});

test('Vor jeder ersten Pflichtstation eines Themas steht eine Erklärung', () => {
  for (const t of THEMEN) assert.ok(t.stationen[0].wissen?.length, t.id);
});

// ---------- Urteile beim Tippen ----------

test('Im Schlag bleiben: gleichmäßig zählt, auch etwas daneben; schneller werden nicht', () => {
  const s = 0.7;
  const opt = { s, anzahl: 12, still: [4, 8] };
  const gleich = (f, v = 0) => Array.from({ length: 12 }, (_, i) => i * s * f + v);
  assert.ok(schlagUrteil(gleich(1), opt).richtig);
  assert.ok(schlagUrteil(gleich(1, 0.08), opt).richtig);
  assert.match(schlagUrteil(gleich(0.93), opt).text, /schneller/);
  assert.match(schlagUrteil(gleich(1.07), opt).text, /langsamer/);
  assert.ok(!schlagUrteil(gleich(1).slice(0, 4), opt).richtig);
  assert.ok(!schlagUrteil([], opt).richtig);
  assert.ok(schlagUrteil(gleich(1).slice(0, 8), { s, anzahl: 8, still: null }).richtig);
});

test('„Im Schlag bleiben“: in einer Runde jedes Mal ein anderes Tempo (Daniel, 17.12.2026)', () => {
  for (const id of ['im-schlag', 'acht-still', 'schlag-langsam'])
    for (const hilfe of [false, true]) {
      const s = alleStationen().find((x) => x.id === id);
      const gib = aufgabenGeber(aufgabenPlan(s), { stimme: 'A' }, hilfe);
      const tempi = aufgabenPlan(s).map((x) => gib(x).klang.tempo).sort((a, b) => a - b);
      assert.equal(tempi.length, 4);
      for (let i = 1; i < 4; i++) assert.ok(tempi[i] / tempi[i - 1] >= 1.1, `${id}: ${tempi}`);
    }
});

test('Italienische Wörter: Die richtige Antwort ist eindeutig', () => {
  const tempo = alleStationen().find((x) => x.id === 'tempo-woerter');
  const wort = new Map(TEMPO.map((t, i) => [t.wort, i]));
  for (let i = 1; i < TEMPO.length; i++) assert.ok(TEMPO[i].tempo / TEMPO[i - 1].tempo >= 1.2);
  for (let r = 0; r < 40; r++) {
    const plan = aufgabenPlan(tempo);
    const gib = aufgabenGeber(plan, { stimme: 'T' }, false);
    for (const x of plan) {
      const a = gib(x);
      // Beim Hören und Lesen liegt keine falsche Antwort direkt neben der richtigen
      if (a.klang || a.bild) for (const o of a.optionen) assert.ok(o.wert === a.loesung || Math.abs(wort.get(o.wert) - wort.get(a.loesung)) >= 2, `${a.loesung}: ${o.wert}`);
      if (a.klang) assert.equal(a.klang.tempo, TEMPO[wort.get(a.loesung)].tempo);
    }
  }
  for (const c of CHARAKTER) {
    for (const n of [...c.nah, ...(c.anders || [])]) assert.ok(CHARAKTER.some((x) => x.wort === n), n);
    for (const n of c.nah) assert.ok(CHARAKTER.find((x) => x.wort === n).nah.includes(c.wort), `${c.wort} und ${n}`);
    if (c.klang) assert.ok(c.anders.length && c.anders.every((n) => CHARAKTER.find((x) => x.wort === n).klang && !c.nah.includes(n)), c.wort);
  }
});

test('Klopfen, Einsatz und Halten', () => {
  assert.ok(klopfUrteil({ anzahl: 8, extra: 0, getippt: 8 }, { n: 8 }).richtig);
  assert.ok(!klopfUrteil({ anzahl: 3, extra: 0, getippt: 3 }, { n: 8 }).richtig);
  assert.ok(einsatzUrteil(0.1, { wo: 'der 3' }).richtig);
  assert.match(einsatzUrteil(-1, { wo: 'der 3' }).text, /einen Schlag zu früh/);
  assert.ok(!einsatzUrteil(null, { wo: 'der 3' }).richtig);
  const toene = [{ t: 0, d: 2 }, { t: 2, d: 1 }];
  assert.ok(halteUrteil([[0, 1.9], [2, 3]], toene, 1).richtig);
  assert.match(halteUrteil([[0, 1], [2, 3]], toene, 1).text, /zu früh losgelassen/);
});

// alteration wird oben über toene benutzt; hier nur ein Anker für die Namen der Vorzeichen
test('Ein Kreuz am Anfang gilt für f, ein Be für h', () => {
  assert.equal(alteration(31, 1), 1);
  assert.equal(alteration(34, -1), -1);
  assert.equal(alteration(34, 1), 0);
});
