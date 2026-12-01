// Macht aus einer MusicXML-Datei die Klangfassung eines Liedes für „Chorlieder üben“ (Stufe 2) und zeigt eine Übersicht.
// Die Noten sind privat (ENTSCHEIDUNGEN.md, 26.11.2026): MusicXML und Klangfassung gehören nicht ins Repository,
// sondern in die Tabelle „lieder_klang“ im Supabase-Projekt der Sänger-App.
//
//   node werkzeug/klangfassung.mjs LIED.musicxml                 Übersicht: Stimmen, Takte, Ablauf, Tonumfang
//   node werkzeug/klangfassung.mjs LIED.musicxml --json          Klangfassung als JSON
//   node werkzeug/klangfassung.mjs LIED.musicxml --sql "R 28" [--quelle "…"] [--geprueft]
//                                                                SQL zum Eintragen (z. B. im SQL-Editor von Supabase)
// Zusätzlich bei allen Aufrufen:
//   --tempo "1:66,15:84"     Tempo (Viertel pro Minute) ab Takt, wenn die Noten nur Worte wie „Adagio“ haben
//   --ablauf "2-23,24-40,50-75"   Reihenfolge beim Singen von Hand (z. B. bei D.S. al Coda, das die MusicXML
//                            nicht enthält, oder um Vorspiel-Pausen wegzulassen). Takte gezählt ab 1 in der Reihenfolge
//                            der Noten (ein Auftakt ist Takt 1).
import { readFileSync } from 'node:fs';
import { klangfassung } from '../js/lieder/musicxml.js';

const [datei, ...rest] = process.argv.slice(2);
if (!datei) {
  console.error('Aufruf: node werkzeug/klangfassung.mjs LIED.musicxml [--tempo T:BPM,…] [--ablauf VON-BIS,…] [--json | --sql "KENNUNG" [--quelle TEXT] [--geprueft]]');
  process.exit(1);
}
const option = (name) => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] ?? true : null;
};

const kf = klangfassung(readFileSync(datei, 'utf8'));
if (option('--tempo')) {
  kf.tempo = String(option('--tempo'))
    .split(',')
    .map((t) => t.split(':').map(Number))
    .map(([takt, bpm]) => {
      if (!(takt >= 1 && takt <= kf.takte.length && bpm > 20 && bpm < 300)) throw new Error(`Tempoangabe „${takt}:${bpm}“ passt nicht`);
      return [takt - 1, 0, bpm];
    });
}
// Taktnummern wie im Buch, z. B. wenn Mehrtaktpausen als ein Takt gelesen wurden: --nummern "2=6,46=56"
// (Takt 2 heißt 6, die folgenden zählen weiter bis zur nächsten Angabe)
if (option('--nummern')) {
  const marken = new Map(String(option('--nummern')).split(',').map((p) => p.split('=').map(Number)));
  let n = null;
  kf.takte.forEach((t, i) => {
    if (marken.has(i + 1)) n = marken.get(i + 1);
    if (n != null) t.n = String(n++);
  });
}
if (option('--ablauf')) {
  kf.ablauf = String(option('--ablauf'))
    .split(',')
    .flatMap((teil) => {
      const [von, bis = von] = teil.split('-').map(Number);
      if (!(von >= 1 && bis >= von && bis <= kf.takte.length)) throw new Error(`Ablauf „${teil}“ passt nicht zu ${kf.takte.length} Takten`);
      return Array.from({ length: bis - von + 1 }, (_, i) => von - 1 + i);
    });
}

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
