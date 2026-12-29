// Prüft „Chorlieder anhören“ ohne Browser: MusicXML lesen, Stimmen zuordnen, Wiederholungen auflösen, Zeitplan.
// Die Noten hier sind ausgedacht. Echte Lieder gehören nicht ins öffentliche Repository (ENTSCHEIDUNGEN.md, 26.11.2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { klangfassung, xmlBaum, ablauf } from '../js/lieder/musicxml.js';
import { plane, stellen, einsatz, hatLage, taktAn, stelleFuer, stelleBei, sprungUm } from '../js/lieder/plan.js';
import { inhaltsRahmen } from '../js/lieder/noten.js';

// Bausteine für MusicXML. Teilung: 2 je Viertel.
const note = (ton, dauer, stimme, { akkord = false, bogen = null, system = null } = {}) => {
  if (ton === 'r') return `<note><rest/><duration>${dauer}</duration><voice>${stimme}</voice></note>`;
  const [, step, alter, oct] = /^([A-G])([#b]?)(\d)$/.exec(ton);
  return (
    `<note>${akkord ? '<chord/>' : ''}<pitch><step>${step}</step>${alter ? `<alter>${alter === '#' ? 1 : -1}</alter>` : ''}<octave>${oct}</octave></pitch>` +
    `<duration>${dauer}</duration>${bogen ? `<tie type="${bogen}"/>` : ''}<voice>${stimme}</voice>${system ? `<staff>${system}</staff>` : ''}</note>`
  );
};
const zurueck = (d) => `<backup><duration>${d}</duration></backup>`;
const takt = (nr, inhalt, { auftakt = false, links = '', rechts = '', attribute = '' } = {}) =>
  `<measure number="${nr}"${auftakt ? ' implicit="yes"' : ''}>${attribute}${links ? `<barline location="left">${links}</barline>` : ''}${inhalt}${rechts ? `<barline location="right">${rechts}</barline>` : ''}</measure>`;
const partitur = (teile, takteJeTeil) =>
  `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "x">` +
  `<score-partwise version="4.0"><work><work-title>Probe &amp; Lied</work-title></work><part-list>` +
  teile.map((n, i) => `<score-part id="P${i + 1}"><part-name>${n}</part-name></score-part>`).join('') +
  `</part-list>` +
  takteJeTeil.map((t, i) => `<part id="P${i + 1}">${t.join('')}</part>`).join('') +
  `</score-partwise>`;

const att = (schluessel) => `<attributes><divisions>2</divisions><time><beats>3</beats><beat-type>4</beat-type></time><clef><sign>${schluessel}</sign></clef></attributes>`;

// Lied 1: 3/4, Auftakt, Wiederholung mit zwei Klammern. Frauen und Männer je in einem System.
// Takt 2: Sopran und Alt als Akkord in Stimme 1 (keine Stimme 2), Takt 3: Haltebogen über den Taktstrich.
const SA = [
  takt('0', att('G') + `<direction><sound tempo="60"/></direction>` + note('G4', 2, 1) + zurueck(2) + note('E4', 2, 2), { auftakt: true }),
  takt('1', note('C5', 6, 1) + zurueck(6) + note('E4', 6, 2), { links: '<repeat direction="forward"/>' }),
  takt('2', note('D5', 6, 1) + note('F4', 6, 1, { akkord: true })),
  takt('3', note('E5', 6, 1, { bogen: 'start' }) + zurueck(6) + note('G4', 6, 2), { links: '<ending number="1" type="start"/>', rechts: '<ending number="1" type="stop"/><repeat direction="backward"/>' }),
  takt('4', note('E5', 6, 1, { bogen: 'stop' }) + zurueck(6) + note('C4', 6, 2), { links: '<ending number="2" type="start"/>', rechts: '<ending number="2" type="discontinue"/>' }),
  takt('5', `<direction><sound tempo="120"/></direction>` + note('C5', 4, 1) + note('r', 2, 1) + zurueck(6) + note('E4', 6, 2)),
];
const TB = [
  takt('0', att('F') + note('C4', 2, 1) + zurueck(2) + note('C3', 2, 2), { auftakt: true }),
  takt('1', note('G3', 6, 1) + zurueck(6) + note('C3', 6, 2)),
  takt('2', note('G3', 6, 1) + zurueck(6) + note('B2', 6, 2)),
  takt('3', note('C4', 6, 1) + zurueck(6) + note('C3', 6, 2)),
  takt('4', note('G3', 6, 1) + zurueck(6) + note('C3', 6, 2)),
  takt('5', note('G3', 6, 1) + zurueck(6) + note('C3', 6, 2)),
];
const LIED1 = partitur(['MusicXML Part', 'MusicXML Part'], [SA, TB]);

test('XML-Leser: Zeichen, Attribute, leere Elemente', () => {
  const b = xmlBaum('<?xml version="1.0"?><!-- Kommentar --><a x="1 &amp; 2"><b/>Text &lt;c&gt;<c y=\'z\'>ö</c></a>');
  const a = b.kinder[0];
  assert.equal(a.name, 'a');
  assert.equal(a.attr.x, '1 & 2');
  assert.deepEqual(a.kinder.map((k) => k.name), ['b', 'c']);
  assert.equal(a.text.trim(), 'Text <c>');
  assert.equal(a.kinder[1].attr.y, 'z');
  assert.equal(a.kinder[1].text, 'ö');
});

test('Stimmen nach dem Schlüssel: Violinschlüssel Sopran und Alt, Bassschlüssel Tenor und Bass', () => {
  const kf = klangfassung(LIED1);
  assert.equal(kf.titel, 'Probe & Lied');
  assert.deepEqual(kf.linien.map((l) => l.rolle), ['S', 'A', 'T', 'B']);
  const S = kf.linien[0].noten;
  const A = kf.linien[1].noten;
  // Takt 2 (Index 2): Akkord in Stimme 1 wird geteilt, oben Sopran (D5 = 74), unten Alt (F4 = 65)
  assert.deepEqual(S.filter((n) => n[0] === 2).map((n) => n[3]), [74]);
  assert.deepEqual(A.filter((n) => n[0] === 2).map((n) => n[3]), [65]);
  // Bassschlüssel
  assert.deepEqual(kf.linien[3].noten.filter((n) => n[0] === 2).map((n) => n[3]), [47]);
});

test('Stimmen nach dem Namen des Teils', () => {
  const kf = klangfassung(partitur(['S. A.', 'Tenor', 'Bass', 'Klavier'], [SA, TB.map((t) => t.replace(/<backup>.*?<\/backup>.*?(?=<barline|<\/measure)/, '')), TB, TB]));
  // Tenor mit einer Linie, Bass mit zwei Linien (geteilte Stimme), Klavier mit zwei
  assert.deepEqual(kf.linien.map((l) => l.rolle), ['S', 'A', 'T', 'B', 'B', 'klavier', 'klavier']);
  assert.deepEqual(kf.linien.map((l) => l.name), ['Sopran', 'Alt', 'Tenor', 'Bass 1', 'Bass 2', 'Klavier', 'Klavier']);
});

test('Ablauf: Wiederholung mit erster und zweiter Klammer', () => {
  const kf = klangfassung(LIED1);
  assert.deepEqual(kf.ablauf, [0, 1, 2, 3, 1, 2, 4, 5]);
  assert.deepEqual(
    stellen(kf).map((s) => s.text),
    ['Auftakt', 'Takt 1', 'Takt 2', 'Takt 3', 'Takt 1 (Wiederholung)', 'Takt 2 (Wiederholung)', 'Takt 4', 'Takt 5']
  );
});

test('Ablauf: D.C. al Fine und D.S. al Coda', () => {
  const t = (sprung = {}, extra = {}) => ({ n: '1', laenge: 3, z: 3, t: 4, vorwaerts: false, rueckwaerts: 0, volta: null, voltaEnde: false, sprung, ...extra });
  // A B(Fine) C(D.C.) -> A B C A B
  assert.deepEqual(ablauf([t(), t({ fine: 'yes' }), t({ dacapo: 'yes' })]), [0, 1, 2, 0, 1]);
  // Wiederholung wird nach D.C. nicht noch einmal genommen; ohne Fine bis zum Ende
  assert.deepEqual(ablauf([t({}, { vorwaerts: true }), t({}, { rueckwaerts: 2 }), t({ dacapo: 'yes' })]), [0, 1, 0, 1, 2, 0, 1, 2]);
  // A(Segno) B(To Coda) C(D.S.) D(Coda) -> A B C A B D
  assert.deepEqual(ablauf([t({ segno: 's' }), t({ tocoda: 'c' }), t({ dalsegno: 's' }), t({ coda: 'c' })]), [0, 1, 2, 0, 1, 3]);
});

test('Zeitplan: Tempo, Haltebogen über die Wiederholung, Ausschnitt', () => {
  const kf = klangfassung(LIED1);
  const p = plane(kf);
  // Tempo 60 bis Takt 5, dort 120: Auftakt 1 s, sechs Takte zu 3 s, Takt 5 mit 1,5 s
  assert.equal(p.takte.length, 8);
  assert.ok(Math.abs(p.ende - (1 + 6 * 3 + 1.5)) < 1e-6, `Ende ${p.ende}`);
  // Sopran in der zweiten Klammer: E5 aus Takt 3 ist beim ersten Mal nicht gebunden weitergeführt (Sprung zurück),
  // in Takt 4 beginnt E5 neu, denn davor steht Takt 2
  const S = p.noten.filter((n) => n.linie === 0);
  assert.deepEqual(S.map((n) => n.midi), [67, 72, 74, 76, 72, 74, 76, 72]);
  // Ausschnitt Takt 1 bis Takt 2 (erstes Mal)
  const a = plane(kf, { von: 1, bis: 2 });
  assert.equal(a.takte[0].zeit, 0);
  assert.ok(Math.abs(a.ende - 6) < 1e-6);
});

test('Haltebogen innerhalb des Ablaufs wird ein Ton', () => {
  const zwei = [
    takt('1', att('G') + note('C5', 6, 1, { bogen: 'start' })),
    takt('2', note('C5', 2, 1, { bogen: 'stop' }) + note('D5', 4, 1)),
  ];
  const p = plane(klangfassung(partitur(['Sopran'], [zwei])));
  assert.equal(p.noten.length, 2);
  // Standardtempo 90: 4 Viertel = 4 * 60 / 90 s
  assert.ok(Math.abs(p.noten[0].dauer - (4 * 60) / 90) < 1e-6);
});

// Einzählen gibt es nicht mehr (Daniel, 08.12.2026)
test('Einsatzton', () => {
  const kf = klangfassung(LIED1);
  const p = plane(kf);
  const e = einsatz(p, [1], [0, 1, 2, 3]);
  assert.deepEqual(e.akkord, [48, 60, 64, 67]);
  assert.equal(e.eigener, 64);
});

test('Ein Taktstrich im MusicXML ohne Noten in Stimme 2: Stimme 1 gilt für beide', () => {
  const einstimmig = [takt('1', att('G') + note('G4', 6, 1)), takt('2', note('A4', 6, 1) + zurueck(6) + note('F4', 6, 2))];
  const kf = klangfassung(partitur(['Frauen'], [einstimmig]));
  assert.deepEqual(kf.linien.map((l) => [l.rolle, l.noten.map((n) => n[3])]), [
    ['S', [67, 69]],
    ['A', [67, 65]],
  ]);
});

// Buchleser-Rohfassung -> Klangfassung (werkzeug/buchfassung.mjs, 08.12.2026)
import { buchfassung, struktur } from '../werkzeug/buchfassung.mjs';

const rohTakt = (l, extra = {}) => ({ n: '1', l, z: 4, t: 4, vorwaerts: false, rueckwaerts: 0, volta: null, sprung: {}, seite: 10, ...extra });

test('Buchfassung: ein durch den Zeilenwechsel geteilter Takt (3 + 1) wird ein Takt, Nummern neu', () => {
  const roh = {
    takte: [rohTakt(1), rohTakt(4), rohTakt(3), rohTakt(1), rohTakt(4), rohTakt(3)],
    linien: { S: [[0, 0, 1, 67, 0], [1, 0, 4, 67, 0], [2, 0, 3, 69, 0], [3, 0, 1, 71, 0], [4, 0, 4, 72, 0], [5, 0, 3, 72, 0]] },
  };
  const kf = buchfassung(roh);
  assert.deepEqual(kf.takte.map((t) => [t.n, t.l]), [['0', 1], ['1', 4], ['2', 4], ['3', 4], ['4', 3]]);
  assert.deepEqual(kf.linien[0].noten[3], [2, 3, 1, 71, 0]);
  assert.deepEqual(kf.ablauf, [0, 1, 2, 3, 4]);
});

test('Buchfassung: weit entfernte Töne bleiben wie gedruckt, kurze zweite Stimme gehört zur ersten', () => {
  const s = Array.from({ length: 20 }, (_, i) => [i, 0, 4, 67, 0]);
  s[5][3] = 83; // weit über der übrigen Lage
  const roh = { takte: Array.from({ length: 20 }, () => rohTakt(4)), linien: { S: s, 'S~': [[3, 0, 4, 64, 0]], Z0: [[1, 0, 4, 40, 0]] } };
  const kf = buchfassung(roh);
  assert.deepEqual(kf.linien.map((l) => [l.rolle, l.name]), [['S', 'Sopran']]);
  assert.equal(kf.linien[0].noten.find((n) => n[0] === 5)[3], 83);
  assert.equal(kf.linien[0].noten.filter((n) => n[0] === 3).length, 2);
});

test('Buchfassung: eine Mehrtaktpause zählt so viele Takte, wie im Buch steht', () => {
  const kf = buchfassung({ takte: [rohTakt(4), rohTakt(4, { mehr: 3 }), rohTakt(4)], linien: { S: [[0, 0, 4, 67, 0], [2, 0, 4, 67, 0]] } });
  assert.deepEqual(kf.takte.map((t) => t.n), ['1', '2', '5']);
});

test('Zeitplan: abgesetzt wird nur vor demselben Ton in derselben Linie', () => {
  const linie = (noten) => ({ rolle: 'S', name: 'x', noten });
  const kf = { takte: [{ n: '1', l: 4, z: 4, t: 4 }], ablauf: [0, 0], tempo: [], linien: [linie([[0, 0, 1, 60, 0], [0, 1, 1, 62, 0], [0, 2, 1, 62, 0], [0, 3, 1, 60, 0]]), linie([[0, 0, 4, 48, 0]])] };
  const wieder = (l) => plane(kf).noten.filter((n) => n.linie === l).map((n) => !!n.wieder);
  assert.deepEqual(wieder(0), [false, true, false, true, false, true, false, false]);
  assert.deepEqual(wieder(1), [true, false]);
});

test('Buchfassung: Rollen aus den Zeilen (Solo, Klavier, geteilte Stimme)', () => {
  const viele = (m) => Array.from({ length: 12 }, (_, i) => [i, 0, 4, m, 0]);
  const roh = { takte: Array.from({ length: 12 }, () => rohTakt(4)), linien: { Solo: viele(60), A: viele(62), 'A~': viele(59), Klavier1: viele(72), Klavier2: viele(48) } };
  const kf = buchfassung(roh);
  assert.deepEqual(kf.linien.map((l) => [l.rolle, l.name]), [['solo', 'Solo'], ['A', 'Alt 1'], ['A', 'Alt 2'], ['klavier', 'Klavier']]);
});

// Noten in der Lied-Seite (08.12.2026): Der weiße Rand wird abgeschnitten, einzelne Flecken zählen nicht.
test('Noten: Rand um den Inhalt, einzelne Flecken zählen nicht', () => {
  const b = 100;
  const hh = 200;
  const bild = new Uint8ClampedArray(b * hh * 4).fill(255);
  const dunkel = (x, y) => bild.fill(0, (y * b + x) * 4, (y * b + x) * 4 + 3);
  for (let y = 40; y < 160; y++) for (let x = 20; x < 80; x++) dunkel(x, y);
  dunkel(2, 2); // ein Fleck in der Ecke
  const r = inhaltsRahmen(bild, b, hh);
  assert.ok(Math.abs(r.x0 - 0.175) < 1e-9 && Math.abs(r.x1 - 0.825) < 1e-9, JSON.stringify(r));
  assert.ok(Math.abs(r.y0 - 0.1875) < 1e-9 && Math.abs(r.y1 - 0.8125) < 1e-9, JSON.stringify(r));
  // Leere Seite: ganze Seite
  assert.deepEqual(inhaltsRahmen(new Uint8ClampedArray(16).fill(255), 2, 2), { x0: 0, y0: 0, x1: 1, y1: 1 });
});

// Mitlaufender Takt (Daniel, 08.12.2026): Lage der Takte im Noten-PDF, Antippen, Wiederholungen
test('Buchfassung: Lage der Takte im Noten-PDF des Liedes, auch für einen über den Zeilenwechsel geteilten Takt', () => {
  const rahmen = (s, x0, x1, y0 = 100) => [[s, x0, y0, x1, y0 + 80]];
  const roh = {
    von: 10,
    takte: [rohTakt(4, { rahmen: rahmen(10, 40, 200) }), rohTakt(3, { rahmen: rahmen(10, 200, 450) }), rohTakt(1, { rahmen: rahmen(11, 40, 90, 60), seite: 11 }), rohTakt(4, { rahmen: rahmen(11, 90, 300, 60), seite: 11 })],
    linien: { S: [[0, 0, 4, 67, 0], [1, 0, 3, 69, 0], [2, 0, 1, 71, 0], [3, 0, 4, 72, 0]] },
  };
  const kf = buchfassung(roh);
  // Buchseite 10 ist Seite 1 im PDF des Liedes; Takt 2 (3 + 1) hat zwei Rahmen auf zwei Seiten
  assert.deepEqual(kf.takte.map((t) => t.r), [[[1, 40, 100, 200, 180]], [[1, 200, 100, 450, 180], [2, 40, 60, 90, 140]], [[2, 90, 60, 300, 140]]]);
  assert.equal(struktur(kf), '1/4/4/4,2/4/4/4,3/4/4/4');
  assert.ok(hatLage(kf));
  // Ohne Rahmen (ältere Rohfassung): keine Lage
  assert.ok(!hatLage(buchfassung({ takte: [rohTakt(4)], linien: { S: [[0, 0, 4, 67, 0]] } })));
  assert.ok(!hatLage({ takte: [] }));
});

test('Antippen: Takt an einem Punkt der Seite, knapp daneben zählt der nächste', () => {
  const kf = { takte: [{ r: [[1, 40, 100, 200, 180]] }, { r: [[1, 200, 100, 450, 180], [2, 40, 60, 90, 140]] }, { r: [[2, 90, 60, 300, 140]] }], ablauf: [0, 1, 2] };
  assert.equal(taktAn(kf, 1, 100, 150), 0);
  assert.equal(taktAn(kf, 1, 300, 150), 1);
  assert.equal(taktAn(kf, 2, 60, 100), 1); // zweiter Teil des geteilten Takts
  assert.equal(taktAn(kf, 2, 150, 150), 2); // Liedtext 10 Punkte unter dem System
  assert.equal(taktAn(kf, 1, 300, 250), -1); // weit unter dem System
  assert.equal(taktAn(kf, 3, 100, 100), -1); // Seite ohne Takte
});

test('Antippen: Stelle im Ablauf bei Wiederholungen', () => {
  const kf = { takte: [{}, {}, {}, {}], ablauf: [0, 1, 0, 1, 2, 3] };
  assert.equal(stelleFuer(kf, 1), 1); // nicht beim Spielen: beim ersten Mal
  assert.equal(stelleFuer(kf, 1, 2), 1); // gleich weit weg: das frühere Mal
  assert.equal(stelleFuer(kf, 1, 3), 3); // in der Wiederholung bleiben
  assert.equal(stelleFuer(kf, 0, 5), 2);
  assert.equal(stelleFuer(kf, 3, 0), 5);
  assert.equal(stelleFuer(kf, 7), -1);
});

test('Player des Geräts: Zeitstrahl und 10 Sekunden vor oder zurück landen am Taktanfang', () => {
  // Fünf Takte zu 3 Sekunden
  const plan = { takte: [0, 3, 6, 9, 12].map((zeit) => ({ zeit, ende: zeit + 3 })) };
  assert.equal(stelleBei(plan, 0), 0);
  assert.equal(stelleBei(plan, 7), 2);
  assert.equal(stelleBei(plan, 99), 4);
  assert.equal(sprungUm(plan, 4, -10), 0);
  assert.equal(sprungUm(plan, 3, -1), 2, 'mindestens einen Takt zurück');
  assert.equal(sprungUm(plan, 1, 1), 2, 'mindestens einen Takt vor');
  assert.equal(sprungUm(plan, 0, -10), 0);
  assert.equal(sprungUm(plan, 4, 10), 4);
  // Übt man eine Stelle, bleibt man darin
  assert.equal(sprungUm(plan, 3, -10, { von: 2, bis: 3 }), 2);
  assert.equal(stelleBei(plan, 99, { von: 2, bis: 3 }), 3);
});
