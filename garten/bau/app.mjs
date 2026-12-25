// Schreibt js/garten-daten.js für die App (23.12.2026): node garten/bau/app.mjs
// Quellen: Lernweg (js/lernplan/plan.js), Namen und Bodenfarben (liste.json), Ebenen (teile/<ordner>/plan.json),
// Überlappung (verbinden.py), Plätze und Farben der Stationen (stationen.py), Nebel (nebel.py), Mitte des Gewachsenen (mitte.py, nach
// geänderten Ebenen zuerst laufen lassen). Nach jeder Änderung an einem Bild neu laufen lassen:
// Die Prüfsumme in der Adresse sorgt dafür, dass der Browser das neue Bild lädt.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { THEMEN, pflichtStationen, freieZu, wegStationen } from '../../js/lernplan/plan.js';

const hier = new URL('.', import.meta.url);
const lies = (name) => readFileSync(new URL(name, hier), 'utf8');
const liste = JSON.parse(lies('liste.json'));
const mitten = JSON.parse(lies('mitten.json')); // wo das Gewachsene in seiner Ebene liegt (mitte.py)
const HOCH = 1856;
const NAHT = 3; // so viele Bildpunkte rücken die Bereiche zusätzlich zusammen, sonst blitzt zwischen ihnen der Grund durch

const ordner = Object.fromEntries([...lies('gesamt.py').match(/^ORDNER = \{(.*)\}/m)[1].matchAll(/(\d+): "(\w+)"/g)].map((m) => [m[1], m[2]]));
const ueber = Object.fromEntries([...lies('verbinden.py').matchAll(/"(\w+)": dict\(ueber=(\d+)/g)].map((m) => [m[1], +m[2]]));
const plaetze = Object.fromEntries([...lies('stationen.py').matchAll(/^ "(\w+)": (\[\(.*\)\])[,}]/gm)].map((m) => [m[1], JSON.parse(m[2].replaceAll('(', '[').replaceAll(')', ']'))]));
const toene = Object.fromEntries([...lies('stationen.py').matchAll(/^ "(\w+)": \("(#\w{6})", "(#\w{6})"\)/gm)].map((m) => [m[1], [m[2], m[3]]]));

function bild(pfad) {
  const summe = createHash('md5').update(readFileSync(new URL(`teile/${pfad}`, hier))).digest('hex').slice(0, 8);
  return `${pfad}?v=${summe}`;
}

// Pflichtebenen heißen eins, zwei, drei, vier in der Reihenfolge des Weges; im Heckengarten nach der Form.
const REIHE = { hecken: ['kugel', 'kegel', 'spirale'] };
const ZAHLEN = ['eins', 'zwei', 'drei', 'vier'];

// wann: Id der Station, „bereich“ (alles in diesem Thema geschafft), „weg“ (der ganze Weg) oder „ganz“ (auch alles Freiwillige)
function wann(e, o, t) {
  if (!t) return e.art === 'pflicht' ? 'weg' : 'ganz';
  if (e.art === 'alles') return 'bereich';
  if (e.art === 'freiwillig') return pflichtStationen(t).flatMap(freieZu)[+e.name.replace('klein', '') - 1].id;
  const n = (REIHE[o] ?? ZAHLEN).indexOf(e.name);
  return n < 0 ? `${t.id}-gemischt` : pflichtStationen(t)[n].id;
}

const bereiche = [];
let y = 0;
for (let n = THEMEN.length + 1; n >= 1; n--) {
  const o = ordner[n];
  const t = THEMEN[n - 1] ?? null;
  const angabe = t ? liste.bereiche[n - 1] : liste.kapelle;
  if (y) y -= ueber[o] + NAHT;
  const plan = JSON.parse(lies(`teile/${o}/plan.json`));
  if (t && plaetze[o].length !== wegStationen(t).length) throw new Error(`${o}: ${plaetze[o].length} Plätze für ${wegStationen(t).length} Stationen`);
  bereiche.unshift({
    thema: t?.id ?? null,
    name: angabe.name,
    farbe: angabe.boden,
    ton: t ? toene[o] : null, // Zeichen der Stationen: Rahmen der aktuellen Übung, Füllung
    y,
    grund: bild(`${o}/grund.webp`),
    oben: t ? bild(`${o}/oben.webp`) : null, // Mauer oder Hecke mit durchsichtigem Hintergrund, liegt vor dem nächsten Bereich
    ebenen: plan.ebenen.map((e) => ({ wann: wann(e, o, t), bild: bild(`${o}/${e.name}.webp`), lage: [e.x, e.y, e.b, e.h], ding: mitten[`${o}/${e.name}`] })),
    stationen: t ? wegStationen(t).map((s, i) => ({ id: s.id, x: plaetze[o][i][0], y: plaetze[o][i][1] })) : [],
  });
  y += HOCH;
}
const nebel = ['decke', 'rand', 'schwaden'].map((n) => `${n}: '${bild(`nebel/${n}.webp`)}'`).join(', ');

const zeile = (b) => `  { thema: ${JSON.stringify(b.thema)}, name: ${JSON.stringify(b.name)}, farbe: '${b.farbe}', ton: ${b.ton ? `['${b.ton.join("', '")}']` : null}, y: ${b.y},\n    grund: '${b.grund}', oben: ${b.oben ? `'${b.oben}'` : null},\n    ebenen: [\n${b.ebenen.map((e) => `      { wann: '${e.wann}', bild: '${e.bild}', lage: [${e.lage.join(', ')}], ding: [${e.ding.join(', ')}] },`).join('\n')}\n    ],\n    stationen: [${b.stationen.map((s) => `{ id: '${s.id}', x: ${s.x}, y: ${s.y} }`).join(', ')}] },`;
writeFileSync(new URL('../../js/garten-daten.js', hier), `// Erzeugt von garten/bau/app.mjs, nicht von Hand ändern.
// Alle Maße in Bildpunkten bei ${1024} Breite. y: Oberkante des Bereichs im ganzen Garten, darin zählen lage [x, y, Breite, Höhe] und stationen.
// Reihenfolge wie der Weg: zuerst die Obstwiese (unten), zuletzt die Kapelle (oben). wann: siehe js/garten.js. ding: das Gewachsene selbst ohne die mitgemalte Wiese, für js/garten-bild.js (dazu, wo nötig, Achse, Sicht und Grenze, siehe garten/bau/mitte.py).
export const ORT = 'garten/bau/teile/';
export const BREITE = 1024;
export const HOEHE = ${y};
export const BEREICH_HOCH = ${HOCH};
export const OBEN_HOCH = 200; // Höhe des Streifens an der Oberkante (oben)
export const OBEN_DECKT = 196; // darüber zeigt er die Grenze, darunter der Grund
export const NEBEL = { ${nebel} };
export const BEREICHE = [
${bereiche.map(zeile).join('\n')}
];
`);
console.log(bereiche.length, 'Bereiche,', bereiche.flatMap((b) => b.ebenen).length, 'Ebenen,', bereiche.flatMap((b) => b.stationen).length, 'Stationen, Höhe', y);
