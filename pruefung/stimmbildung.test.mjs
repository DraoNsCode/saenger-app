// Prüft den Übe-Teil „Besser singen“ ohne Browser: Daten, Noten, Begleitung je Stimme, Abläufe,
// und dass inhalt/stimmbildung.md zu js/ueben/stimmbildung.js passt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { THEMEN, GRUPPEN, BEGLEITUNG, UEBUNGEN, ERKLAERUNGEN, RAT, ABLAEUFE } from '../js/ueben/stimmbildung.js';
import { setzeAbcjs, notenAus, plane, tonumfang, dauer, abcFuerStimme } from '../js/ueben/spieler.js';
import { STIMMEN, midi } from '../js/musik.js';
import { stimmbildungMarkdown } from './stimmbildung-md.mjs';
import { ablaufAuswahl, minuten } from '../js/views/ueben.js';

// abcjs aus vendor/ laden (die Datei ist für den Browser gebaut)
const quelle = readFileSync(new URL('../vendor/abcjs-basic-min.js', import.meta.url), 'utf8');
const modul = { exports: {} };
new Function('module', 'exports', quelle)(modul, modul.exports);
const ABCJS = modul.exports;
setzeAbcjs(ABCJS);

const ARTEN = new Set(['keine', 'klicks', 'ton', 'muster', 'halteton', 'gegen', 'anfangston']);
const themen = new Set(THEMEN.map((t) => t.id));

test('inhalt/stimmbildung.md ist aus js/ueben/stimmbildung.js erzeugt (sonst: node pruefung/stimmbildung-md.mjs)', () => {
  // Zeilenenden angleichen: unter Windows checkt Git die Datei mit CRLF aus
  const datei = readFileSync(new URL('../inhalt/stimmbildung.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(datei, stimmbildungMarkdown());
});

test('Übungsliste nach ENTSCHEIDUNGEN.md: die 18 vom 27.11.2026 mit Lippenflattern und Strohhalm, dazu drei vom 23.12.2026', () => {
  assert.equal(UEBUNGEN.length, 21);
  for (const id of ['lange-zeile', 'gegenstimme', 'im-kopf']) assert.ok(UEBUNGEN.find((u) => u.id === id), id);
  assert.ok(UEBUNGEN.find((u) => u.id === 'flattern'));
  assert.ok(UEBUNGEN.find((u) => u.id === 'strohhalm'));
  assert.equal(new Set(UEBUNGEN.map((u) => u.id)).size, 21, 'ids doppelt');
});

for (const u of UEBUNGEN) {
  test(`${u.id}: Aufbau`, () => {
    assert.ok(themen.has(u.thema), 'Thema fehlt');
    for (const f of ['titel', 'kurz', 'quelle', 'wozu', 'gelingt', 'fehler', 'hilft']) assert.ok(u[f], `${f} fehlt`);
    assert.ok(u.schritte?.length >= 2, 'zu wenige Schritte');
    assert.ok(ARTEN.has(u.begleitung.art), 'Begleitung unbekannt');
    for (const v of u.varianten || []) {
      assert.ok(v.name && v.text, 'Variante ohne Name oder Text');
      if (v.begleitung) assert.ok(ARTEN.has(v.begleitung.art), `Begleitung von „${v.name}“ unbekannt`);
    }
  });

  const faelle = [{ name: 'Grundübung', b: u.begleitung, abc: u.abc }];
  for (const v of u.varianten || []) faelle.push({ name: v.name, b: v.begleitung || u.begleitung, abc: v.abc || (v.begleitung && !v.abc ? null : u.abc) });

  for (const f of faelle) {
    test(`${u.id}, ${f.name}: Noten und Begleitung`, () => {
      if (['muster', 'halteton', 'gegen'].includes(f.b.art)) assert.ok(f.abc, 'Muster ohne Noten');
      if (f.abc) {
        const tune = ABCJS.parseOnly(f.abc)[0];
        assert.deepEqual(tune.warnings || [], [], 'abcjs meldet Fehler');
        const n = notenAus(f.abc);
        assert.ok(n.stimmen[0].some((x) => x.midi != null), 'keine Töne');
        if (['halteton', 'gegen'].includes(f.b.art)) {
          assert.equal(n.stimmen.length, 2, 'braucht zwei Stimmen');
          const lang = (l) => l.reduce((summe, x) => summe + x.schlaege, 0);
          assert.equal(lang(n.stimmen[0]), lang(n.stimmen[1]), 'Stimmen verschieden lang');
        }
        if (f.b.stumm) assert.ok(f.b.stumm[1] < n.stimmen[0].length - 1, 'nach der Stille kommt kein Ton mehr');
      }
      for (const stimme of Object.keys(STIMMEN)) {
        if (f.b.art === 'keine' || f.b.art === 'klicks') continue;
        const p = plane(f.b, stimme, f.abc ? notenAus(f.abc).stimmen[0].find((x) => x.midi != null).midi : 65);
        assert.ok(p.length > 0, 'kein Durchgang');
        if (f.b.art === 'muster') assert.ok(p[0].zuhoeren && !p[1].zuhoeren, 'erster Durchgang zum Zuhören fehlt');
        if (f.b.tonarten && f.b.tonarten[1] >= f.b.tonarten[0] && f.b.art !== 'anfangston') {
          const gesungen = p.filter((x) => !x.zuhoeren);
          assert.equal(gesungen[0].verschiebung, gesungen[gesungen.length - 1].verschiebung, 'endet nicht am Anfang');
        }
        // Tonraum: höchstens drei Halbtöne über oder unter dem, was die Stimme im Laienchor meist singt
        if (f.b.art !== 'anfangston' && !(f.b.tonarten && f.b.tonarten[1] < f.b.tonarten[0])) {
          const { tief, hoch } = tonumfang(f.b, f.abc, stimme);
          const [lo, hi] = STIMMEN[stimme].bereich.map(midi);
          assert.ok(hoch <= hi + 3, `${stimme}: zu hoch (${hoch} > ${hi + 3})`);
          assert.ok(tief >= lo - 3, `${stimme}: zu tief (${tief} < ${lo - 3})`);
        }
      }
    });
  }
}

test('Erklärungen verweisen auf vorhandene Übungen', () => {
  assert.equal(ERKLAERUNGEN.length, 7);
  for (const e of ERKLAERUNGEN) {
    assert.ok(e.titel && e.kurz && e.absaetze.length, e.id);
    for (const id of e.passtZu || []) assert.ok(UEBUNGEN.find((u) => u.id === id), `${e.id}: ${id} fehlt`);
  }
});

test('Abläufe: alle Schritte vorhanden, Strohhalm nur mit Einstellung', () => {
  assert.deepEqual(ABLAEUFE.map((a) => a.id), ['einsingen', 'nachher']);
  for (const a of ABLAEUFE) {
    for (const s of a.schritte) {
      for (const w of s.wahl) {
        const u = UEBUNGEN.find((x) => x.id === w.uebung);
        assert.ok(u, `${a.id}: ${w.uebung} fehlt`);
        if (w.variante != null) assert.ok(u.varianten[w.variante], `${a.id}: Variante ${w.variante} von ${w.uebung} fehlt`);
      }
    }
    for (let n = 0; n < 6; n++) {
      assert.equal(ablaufAuswahl(a, n).length, a.schritte.length);
    }
  }
  assert.equal(ablaufAuswahl(ABLAEUFE[0], 0).length, 5);
  // Die Frage nach dem Strohhalm ist weg, die Übung bleibt in beiden Abläufen (Daniel, 10.12.2026)
  assert.ok(ablaufAuswahl(ABLAEUFE[0], 2).some((s) => s.uebung === 'strohhalm'), 'Strohhalm kommt beim Einsingen reihum nie vor');
  assert.ok(ablaufAuswahl(ABLAEUFE[1], 0).some((s) => s.uebung === 'strohhalm'), 'Strohhalm fehlt nach dem Singen');
});

test('Keine Übung läuft länger als fünf Minuten, das Einsingen kurz höchstens neun, ausführlich höchstens dreizehn', () => {
  for (const stimme of Object.keys(STIMMEN)) {
    for (const u of UEBUNGEN) for (const v of [null, ...(u.varianten || [])]) {
      const m = minuten(u, v, stimme);
      assert.ok(m > 0.5 && m <= 5, `${stimme}, ${u.id}, ${v?.name || 'Grundübung'}: ${m.toFixed(1)} Minuten`);
    }
    for (let n = 0; n < 6; n++) for (const [kurz, grenze] of [[true, 9], [false, 13]]) {
      const summe = ablaufAuswahl(ABLAEUFE[0], n, kurz).reduce((s, x) => { const u = UEBUNGEN.find((y) => y.id === x.uebung); return s + minuten(u, u.varianten?.[x.variante], stimme); }, 0);
      assert.ok(summe <= grenze, `${stimme}, Durchgang ${n}: ${summe.toFixed(1)} Minuten`);
    }
  }
  assert.equal(dauer({ art: 'klicks', tempo: 60 }, null, 'S'), null);
  assert.equal(ablaufAuswahl(ABLAEUFE[0], 0, true).length, 3);
});

test('Die Gruppen der Liste enthalten jedes Thema genau einmal, jede Art mit Klang hat ihre Zeile über „Start“', () => {
  assert.deepEqual(GRUPPEN.flatMap((g) => g.themen).sort(), THEMEN.map((t) => t.id).sort());
  for (const art of ARTEN) if (art !== 'keine') assert.ok(BEGLEITUNG[art]?.bereit, art);
});

test('„Wo hakt es?“ verweist auf vorhandene Übungen, Varianten und Erklärungen', () => {
  assert.equal(new Set(RAT.map((r) => r.id)).size, RAT.length);
  for (const r of RAT) {
    assert.ok(r.titel && r.woran && r.hilft.length >= 2 && r.ueben.length >= 2 && r.lesen.length, r.id);
    for (const ziel of r.ueben) {
      const [id, n] = ziel.split('~');
      const u = UEBUNGEN.find((x) => x.id === id);
      assert.ok(u && (n == null || u.varianten[+n]), `${r.id}: ${ziel} fehlt`);
    }
    for (const id of r.lesen) assert.ok(ERKLAERUNGEN.find((e) => e.id === id), `${r.id}: ${id} fehlt`);
  }
});

test('Zweistimmige Übung: Männer lesen beide Stimmen im Bassschlüssel', () => {
  const u = UEBUNGEN.find((x) => x.id === 'gegenstimme');
  assert.equal(abcFuerStimme(u.abc, 'B', 'gegen').match(/clef=bass/g).length, 2);
  assert.equal(abcFuerStimme(u.abc, 'A', 'gegen').match(/clef=treble/g).length, 2);
});
