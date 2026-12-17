// Prüft liste.json gegen den Lernweg (js/lernplan/plan.js) und schreibt die Tabelle in GARTEN-PLAN.md.
//   node garten/bau/liste.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { THEMEN, pflichtStationen, freieZu } from '../../js/lernplan/plan.js';

const hier = new URL('.', import.meta.url);
export const liste = JSON.parse(readFileSync(new URL('liste.json', hier), 'utf8'));

export function pruefe() {
  const fehler = [];
  if (liste.bereiche.map((b) => b.thema).join() !== THEMEN.map((t) => t.id).join()) fehler.push('Themen oder Reihenfolge stimmen nicht');
  for (const [i, b] of liste.bereiche.entries()) {
    const soll = pflichtStationen(THEMEN[i]);
    if (soll.map((s) => s.id).join() !== b.stationen.map((s) => s.id).join()) fehler.push(`${b.thema}: Stationen stimmen nicht`);
    for (const s of b.stationen) {
      const st = soll.find((x) => x.id === s.id);
      if (!st) continue;
      const n = freieZu(st).length;
      if (s.tiere.length !== n) fehler.push(`${s.id}: ${n} freiwillige, aber ${s.tiere.length} Tiere`);
      if (new Set(s.tiere).size !== s.tiere.length) fehler.push(`${s.id}: dasselbe Tier zweimal`);
    }
    if (!b.gross) fehler.push(`${b.thema}: Was kommt, wenn alles geschafft ist?`);
  }
  return fehler;
}

// Freiwillige einer Station mit ihrem Tier. spaet: ab welchem Thema sie erscheint, sonst null
export function tiere(st, s) {
  return freieZu(st).map((x, i) => ({ tier: s.tiere[i], titel: x.titel, spaet: x.ab ? THEMEN.findIndex((t) => t.id === x.ab) + 1 : null }));
}

export function tabelle() {
  const z = [];
  for (const [i, b] of liste.bereiche.entries()) {
    const t = THEMEN[i];
    z.push(`### ${i + 1}. ${b.name} (Thema „${t.titel}“)`, '', `${b.bild} Boden: ${b.bodenname} (\`${b.boden}\`). Form ${b.form}.`, '', `**Am Anfang:** ${b.anfang}`, '', '| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |', '|---|---|---|---|');
    for (const s of b.stationen) {
      const st = pflichtStationen(t).find((x) => x.id === s.id);
      z.push(`| ${st.titel} | ${s.was} | ${s.pflicht} | ${tiere(st, s).map((x) => `${x.titel}: ${x.tier}${x.spaet ? ` (ab Thema ${x.spaet})` : ''}`).join('<br>')} |`);
    }
    z.push(`| Alles gemischt | ${b.abschluss.was} | vorher: ${b.abschluss.vorher} Danach: ${b.abschluss.nachher} | – |`, '', `**Alles im Bereich geschafft:** ${b.gross}.`, '');
  }
  const k = liste.kapelle;
  z.push(`### Ziel: ${k.name}`, '', `${k.bild} **Am Anfang:** ${k.anfang} **Pflicht:** ${k.pflicht} **Freiwillig:** ${k.frei}`);
  return z.join('\n');
}

if (process.argv[1]?.endsWith('liste.mjs')) {
  const fehler = pruefe();
  if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
  const datei = new URL('../../GARTEN-PLAN.md', hier);
  const md = readFileSync(datei, 'utf8').replace(/\r\n/g, '\n');
  const [a, e] = ['<!-- Liste: Anfang (aus garten/bau/liste.json) -->', '<!-- Liste: Ende -->'];
  if (!md.includes(a) || !md.includes(e)) throw new Error('Marken fehlen in GARTEN-PLAN.md');
  writeFileSync(datei, md.slice(0, md.indexOf(a) + a.length) + '\n' + tabelle() + '\n' + md.slice(md.indexOf(e)));
  const b = liste.bereiche;
  console.log('Liste stimmt:', b.length, 'Bereiche,', b.reduce((n, x) => n + x.stationen.length, 0), 'Pflichtstationen,', THEMEN.flatMap(pflichtStationen).reduce((n, s) => n + freieZu(s).length, 0), 'freiwillige');
}
