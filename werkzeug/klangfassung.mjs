// Macht aus einer MusicXML-Datei die Klangfassung eines Liedes für „Chorlieder üben“ (Stufe 2) und zeigt eine Übersicht.
// Die Noten sind privat (ENTSCHEIDUNGEN.md, 26.11.2026): MusicXML und Klangfassung gehören nicht ins Repository,
// sondern in die Tabelle „lieder_klang“ im Supabase-Projekt der Sänger-App.
//
//   node werkzeug/klangfassung.mjs LIED.musicxml                 Übersicht: Stimmen, Takte, Ablauf, Tonumfang
//   node werkzeug/klangfassung.mjs LIED.musicxml --json          Klangfassung als JSON
//   node werkzeug/klangfassung.mjs LIED.musicxml --sql "R 28" [--quelle "…"] [--geprueft]
//                                                                SQL zum Eintragen (z. B. im SQL-Editor von Supabase)
import { readFileSync } from 'node:fs';
import { klangfassung } from '../js/lieder/musicxml.js';

const [datei, ...rest] = process.argv.slice(2);
if (!datei) {
  console.error('Aufruf: node werkzeug/klangfassung.mjs LIED.musicxml [--json | --sql "KENNUNG" [--quelle TEXT] [--geprueft]]');
  process.exit(1);
}
const option = (name) => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] ?? true : null;
};

const kf = klangfassung(readFileSync(datei, 'utf8'));

if (rest.includes('--json')) {
  console.log(JSON.stringify(kf));
} else if (option('--sql')) {
  const kennung = String(option('--sql'));
  if (!/^[A-Z]{1,5} [1-9]\d*$/.test(kennung)) throw new Error(`Kennung „${kennung}“ sieht nicht aus wie „R 28“ oder „ZD 2“.`);
  const quelle = option('--quelle');
  const text = (s) => (s == null || s === true ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
  const json = JSON.stringify(kf);
  if (json.includes('$kf$')) throw new Error('Unerwarteter Inhalt');
  console.log(
    `insert into public.lieder_klang (kennung, daten, geprueft, quelle) values (${text(kennung)}, $kf$${json}$kf$::jsonb, ${rest.includes('--geprueft')}, ${text(quelle)})\n` +
      `on conflict (kennung) do update set daten = excluded.daten, geprueft = excluded.geprueft, quelle = excluded.quelle, geaendert_am = now();`
  );
} else {
  const NAMEN = 'C Cis D Es E F Fis G As A B H'.split(' ');
  const ton = (m) => `${NAMEN[m % 12]}${Math.floor(m / 12) - 1}`;
  console.log(`Titel: ${kf.titel || '(ohne)'}`);
  console.log(`Takte: ${kf.takte.length}, gesungen: ${kf.ablauf.length} (${kf.ablauf.map((i) => kf.takte[i].n).join(' ')})`);
  console.log(`Tempo: ${kf.tempo.map(([t, ab, bpm]) => `Takt ${kf.takte[t].n}${ab ? `+${ab}` : ''}: ${bpm}`).join(', ') || 'keine Angabe'}`);
  console.log(`Taktarten: ${[...new Set(kf.takte.map((t) => `${t.z}/${t.t}`))].join(', ')}`);
  for (const l of kf.linien) {
    const tonhoehen = l.noten.map((n) => n[3]);
    const takte = new Set(l.noten.map((n) => n[0]));
    console.log(`  ${l.rolle.padEnd(7)} ${l.name.padEnd(14)} ${String(l.noten.length).padStart(4)} Noten in ${takte.size} Takten, ${ton(Math.min(...tonhoehen))} bis ${ton(Math.max(...tonhoehen))}`);
  }
  console.log(`Größe der Klangfassung: ${(JSON.stringify(kf).length / 1024).toFixed(1)} KB`);
}
