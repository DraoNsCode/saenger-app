// Prüft liste.json gegen den Lernweg (js/lernplan/plan.js) und schreibt die Tabelle in GARTEN-PLAN.md.
//   node garten/bau/liste.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { THEMEN, pflichtStationen, freieZu } from '../../js/lernplan/plan.js';

const hier = new URL('.', import.meta.url);
export const liste = JSON.parse(readFileSync(new URL('liste.json', hier), 'utf8'));
const ZAHL = ['', 'eine', 'zwei', 'drei', 'vier'];
const TEIL = { 2: /halbe|eine Seite|ein Kübel mehr|Riesenkürbis|Orangenbaum|weitere große Gruppe/, 3: /Drittel|Schwarm|weitere große Gruppe/, 4: /Viertel/ };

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
      if (n > 1 ? !s.frei.startsWith('Je Übung') && !s.frei.includes('je Übung') : /je Übung/i.test(s.frei)) fehler.push(`${s.id}: ${n} freiwillige, Text: ${s.frei}`);
      if (n > 1 && !TEIL[n].test(s.frei)) fehler.push(`${s.id}: Teilung passt nicht zu ${n} Übungen: ${s.frei}`);
    }
  }
  return fehler;
}

// Freiwillige einer Station als Text, mit Hinweis auf die, die erst später erscheinen
export function freiText(st) {
  const f = freieZu(st);
  const spaet = f.filter((x) => x.ab).map((x) => THEMEN.findIndex((t) => t.id === x.ab) + 1);
  return { n: f.length, titel: f.map((x) => x.titel), spaet };
}

export function tabelle() {
  const z = [];
  for (const [i, b] of liste.bereiche.entries()) {
    const t = THEMEN[i];
    z.push(`### ${i + 1}. ${b.name} (Thema „${t.titel}“)`, '', `${b.bild} Boden: ${b.bodenname} (\`${b.boden}\`). Form ${b.form}.`, '', `**Am Anfang:** ${b.anfang}`, '', '| Station | Was | Nach der Pflicht | Durch Freiwilliges |', '|---|---|---|---|');
    for (const s of b.stationen) {
      const st = pflichtStationen(t).find((x) => x.id === s.id);
      const f = freiText(st);
      z.push(`| ${st.titel} | ${s.was} | ${s.pflicht} | ${ZAHL[f.n]} Übung${f.n > 1 ? 'en' : ''}${f.spaet.length ? `, eine davon erst ab Thema ${f.spaet[0]}` : ''}: ${s.frei} |`);
    }
    z.push(`| Alles gemischt | ${b.abschluss.was} | vorher: ${b.abschluss.vorher} Danach: ${b.abschluss.nachher} | – |`, '');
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
