// Prüft liste.json gegen den Lernweg (js/lernplan/plan.js) und schreibt die Tabelle in GARTEN-PLAN.md.
//   node garten/bau/liste.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { THEMEN, pflichtStationen, freieZu } from '../../js/lernplan/plan.js';

const hier = new URL('.', import.meta.url);
export const liste = JSON.parse(readFileSync(new URL('liste.json', hier), 'utf8'));

export function pruefe() {
  const fehler = [];
  if (liste.bereiche.map((b) => b.thema).join() !== THEMEN.map((t) => t.id).join()) fehler.push('Themen oder Reihenfolge stimmen nicht');
  for (const [i, b] of liste.bereiche.entries()) {
    const soll = pflichtStationen(THEMEN[i]);
    if (soll.map((s) => s.id).join() !== b.stationen.map((s) => s.id).join()) fehler.push(`${b.thema}: Stationen stimmen nicht`);
    if (b.klein?.length !== 2) fehler.push(`${b.thema}: Es sollen zwei kleine Bilder sein`);
    for (const k of b.klein ?? []) if (!existsSync(new URL(`teile/${k.bild}.webp`, hier))) fehler.push(`${b.thema}: teile/${k.bild}.webp fehlt`);
    const zahl = soll.reduce((n, s) => n + freieZu(s).length, 0);
    if (b.gemalt && b.gemalt.length !== zahl) fehler.push(`${b.thema}: ${b.gemalt.length} gemalte kleine Dinge für ${zahl} freiwillige Übungen`);
    if (!b.gross) fehler.push(`${b.thema}: Was kommt, wenn alles geschafft ist?`);
  }
  return fehler;
}

// Je Station des Bereichs i: ihre freiwilligen Übungen mit dem kleinen Bild. Ist der Bereich gemalt, steht jedes Ding einzeln
// in „gemalt“ (klein1, klein2 … in teile/), sonst wechseln sich zwei Vorschläge ab. spaet: ab welchem Thema die Übung erscheint, sonst null
export function kleine(i) {
  let n = 0;
  return pflichtStationen(THEMEN[i]).map((st) => freieZu(st).map((x) => ({ name: liste.bereiche[i].gemalt?.[n] ?? liste.bereiche[i].klein[n % 2].name, nummer: ++n, titel: x.titel, spaet: x.ab ? THEMEN.findIndex((t) => t.id === x.ab) + 1 : null })));
}

export function tabelle() {
  const z = [];
  for (const [i, b] of liste.bereiche.entries()) {
    const t = THEMEN[i];
    z.push(`### ${i + 1}. ${b.name} (Thema „${t.titel}“)`, '', `${b.bild} Boden: ${b.bodenname} (\`${b.boden}\`). Form ${b.form}.`, '', `**Am Anfang:** ${b.anfang}`, '', '| Station | Was | Nach der Pflicht | Freiwillige Übungen |', '|---|---|---|---|');
    const frei = kleine(i);
    for (const [n, s] of b.stationen.entries()) {
      const st = pflichtStationen(t)[n];
      z.push(`| ${st.titel} | ${s.was} | ${s.pflicht} | ${frei[n].map((x) => `${x.titel}: ${x.name}${x.spaet ? ` (ab Thema ${x.spaet})` : ''}`).join('<br>')} |`);
    }
    z.push(`| Alles gemischt | ${b.abschluss.was} | vorher: ${b.abschluss.vorher} Danach: ${b.abschluss.nachher} | – |`, '', b.gemalt ? `**Kleine Bilder (gemalt):** ${b.gemalt.join(', ')}.` : `**Kleine Bilder:** ${b.klein.map((x) => x.name).join(' und ')}, im Wechsel.`, '', `**Alles im Bereich geschafft:** ${b.gross}.`, '');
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
