// Schreibt js/scheune-daten.js für die App (23.12.2026): node garten/scheune/app.mjs
// Quelle: scheune.json und teile/ (beides von ebenen.py). Nach jeder Änderung an einem Bild neu laufen lassen:
// Die Prüfsumme in der Adresse sorgt dafür, dass der Browser das neue Bild lädt.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const hier = new URL('.', import.meta.url);
const { b, h, folge, teile } = JSON.parse(readFileSync(new URL('scheune.json', hier), 'utf8'));
const bild = (name) => `${name}.webp?v=${createHash('md5').update(readFileSync(new URL(`teile/${name}.webp`, hier))).digest('hex').slice(0, 8)}`;

// Dinge mit zwei Stufen heißen <id>-1 und <id>-2, die übrigen nur <id>
const zeilen = folge.map((id) => {
  const stufen = (teile[id] ? [id] : [`${id}-1`, `${id}-2`]).map((name) => {
    const t = teile[name];
    return `{ bild: '${bild(name)}', lage: [${[t.x, t.y, t.b, t.h].join(', ')}], ding: [${t.ding.join(', ')}] }`;
  });
  return `  { id: '${id}', stufen: [\n${stufen.map((s) => `    ${s},`).join('\n')}\n  ] },`;
});
writeFileSync(new URL('../../js/scheune-daten.js', hier), `// Erzeugt von garten/scheune/app.mjs, nicht von Hand ändern.
// Alle Maße in Bildpunkten bei ${b} Breite. lage: [x, y, Breite, Höhe] des Bildes samt Schatten, ding: nur der Gegenstand.
// Reihenfolge von hinten nach vorn.
export const ORT = 'garten/scheune/teile/';
export const BREITE = ${b};
export const HOEHE = ${h};
export const RAUM = '${bild('raum')}';
export const DINGE = [
${zeilen.join('\n')}
];
`);
console.log(folge.length, 'Abzeichen,', Object.keys(teile).length, 'Bilder');
