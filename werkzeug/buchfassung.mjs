// Macht aus Rohfassungen des Buchlesers (Noten-Tool, Werkzeug/buchleser.py: liest das Chorliederbuch ohne Handarbeit
// aus den Vektordaten des PDFs) Klangfassungen für „Chorlieder üben“ und das SQL zum Eintragen.
// Die Noten sind privat (ENTSCHEIDUNGEN.md, 26.11.2026): Roh- und Klangfassungen gehören nicht ins Repository.
//
//   node werkzeug/buchfassung.mjs ROH.json                       Übersicht
//   node werkzeug/buchfassung.mjs ROH.json --json                Klangfassung als JSON
//   node werkzeug/buchfassung.mjs --sql AUSGABE.sql KENNUNG=ROH.json …   SQL für viele Lieder (eine Datei je ~1,5 MB:
//                                                                AUSGABE-1.sql, AUSGABE-2.sql …). Vorhandene Lieder
//                                                                bleiben unberührt (von Hand geprüfte, Tempo-Angaben).
//   node werkzeug/buchfassung.mjs --liste AUSGABE.json KENNUNG=ROH.json …  dasselbe als JSON-Liste [{kennung, daten, quelle}]
//                                                                (zum Hochladen, wenn das SQL zu groß für den Editor ist)
//   node werkzeug/buchfassung.mjs --lage AUSGABE.json KENNUNG=ROH.json …   nur die Lage der Takte im Noten-PDF zum Nachtragen
//                                                                in vorhandene Klangfassungen: [{kennung, struktur, r}]. struktur
//                                                                („n/l/z/t,…“) muss zur gespeicherten Fassung passen.
// Die Rohfassung: { takte: [{n, l, z, t, vorwaerts, rueckwaerts, volta, voltaEnde, sprung, seite, rahmen}], linien: {S: [[takt,
// pos, dauer, midi, bogen]], A, T, B, 'S~' (zweite Stimme derselben Zeile), Solo, Klavier1, Z0 …}, fehler, geprueft, von }
// rahmen (seit 08.12.2026): Lage des Takts im Buch, [[Buchseite, x0, y0, x1, y1]] in PDF-Punkten von oben links; von: erste
// Buchseite des Liedes. Daraus wird takte[].r mit der Seite im Noten-PDF des Liedes (das PDF des Liedes ist ein Auszug des Buchs).
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ablauf } from '../js/lieder/musicxml.js';

const NAMEN = { S: 'Sopran', A: 'Alt', T: 'Tenor', B: 'Bass', klavier: 'Klavier', solo: 'Solo', andere: 'Weitere Stimme' };
const REIHE = ['solo', 'S', 'A', 'T', 'B', 'andere', 'klavier'];

function rolleVon(schluessel) {
  const basis = schluessel.replace(/~$/, '');
  if (/^[SATB]$/.test(basis)) return basis;
  if (/^Solo/.test(basis)) return 'solo';
  if (/^Klavier/.test(basis)) return 'klavier';
  return 'andere';
}

// Ein Takt, den ein Zeilenwechsel oder ein Abschnittsstrich in zwei Teile trennt (z. B. 3 + 1 Viertel), ist im Buch
// ein Takt: zusammenlegen und neu durchzählen
function teileZusammen(roh) {
  const takte = roh.takte.map((t) => ({ ...t }));
  const linien = Object.fromEntries(Object.entries(roh.linien).map(([k, v]) => [k, v.map((n) => [...n])]));
  const voll = (t) => (t.z * 4) / t.t;
  for (let i = 1; i + 1 < takte.length; i++) {
    const a = takte[i];
    const b = takte[i + 1];
    if (!(a.l < voll(a) && b.l < voll(a) && Math.abs(a.l + b.l - voll(a)) < 1e-6)) continue;
    if (a.rueckwaerts || b.vorwaerts || a.volta || b.volta || i + 1 === takte.length - 1) continue;
    for (const noten of Object.values(linien))
      for (const n of noten) {
        if (n[0] === i + 1) {
          n[0] = i;
          n[1] += a.l;
        } else if (n[0] > i + 1) n[0] -= 1;
      }
    a.l = voll(a);
    a.rueckwaerts = b.rueckwaerts;
    if (a.rahmen || b.rahmen) a.rahmen = [...(a.rahmen || []), ...(b.rahmen || [])];
    a.sprung = { ...(a.sprung || {}), ...(b.sprung || {}) };
    takte.splice(i + 1, 1);
  }
  let n = 0;
  takte.forEach((t, i) => (t.n = i === 0 && t.l < voll(t) ? '0' : String(++n)));
  return { ...roh, takte, linien };
}

// Lage im Noten-PDF des Liedes: [Seite ab 1, x0, y0, x1, y1]
const lage = (rahmen, von) => rahmen.map(([s, x0, y0, x1, y1]) => [s - von + 1, x0, y0, x1, y1]);

export function buchfassung(rohEingang, titel = '') {
  const roh = teileZusammen(rohEingang);
  const von = roh.von ?? Math.min(...roh.takte.map((t) => t.seite));
  // Zweite Stimme einer Zeile mit nur wenigen Noten (kurz geteilt): gehört zur ersten
  const roheLinien = Object.fromEntries(Object.entries(roh.linien).map(([k, v]) => [k, [...v]]));
  for (const k of Object.keys(roheLinien)) {
    if (k.endsWith('~') && roheLinien[k].length < 12 && roheLinien[k.slice(0, -1)]) {
      roheLinien[k.slice(0, -1)].push(...roheLinien[k]);
      roheLinien[k] = [];
    }
  }
  const gruppen = new Map();
  for (const [schluessel, noten] of Object.entries(roheLinien)) {
    if (!noten.length) continue;
    if (rolleVon(schluessel) === 'andere' && noten.length < 12) continue; // Bruchstücke ohne erkennbare Stimme
    // Ausreißer um mehr als eine Oktave neben der Stimmlage (falsch gelesener Schlüssel oder Hilfslinie): oktavieren
    const lage = [...noten].map((n) => n[3]).sort((a, b) => a - b)[Math.floor(noten.length / 2)];
    for (const n of noten) {
      while (n[3] - lage > 14) n[3] -= 12;
      while (lage - n[3] > 14) n[3] += 12;
    }
    const rolle = rolleVon(schluessel);
    if (!gruppen.has(rolle)) gruppen.set(rolle, []);
    gruppen.get(rolle).push({ schluessel, noten });
  }
  const linien = [];
  for (const rolle of REIHE) {
    const g = gruppen.get(rolle);
    if (!g) continue;
    if (rolle === 'klavier') {
      // Begleitung als eine Linie
      const noten = g.flatMap((l) => l.noten).map((n) => [...n]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || b[3] - a[3]);
      linien.push({ rolle, name: NAMEN.klavier, noten });
      continue;
    }
    g.sort((a, b) => a.schluessel.localeCompare(b.schluessel));
    g.forEach((l, i) => {
      const name = g.length > 1 ? `${NAMEN[rolle]} ${i + 1}` : NAMEN[rolle];
      linien.push({ rolle, name, noten: [...l.noten].sort((a, b) => a[0] - b[0] || a[1] - b[1] || b[3] - a[3]) });
    });
  }
  const takte = roh.takte.map((t) => ({ ...t, sprung: t.sprung || {}, rueckwaerts: t.rueckwaerts || 0 }));
  return {
    v: 1,
    titel,
    takte: roh.takte.map((t) => ({ n: String(t.n), l: t.l, z: t.z, t: t.t, ...(t.rahmen?.length ? { r: lage(t.rahmen, von) } : {}) })),
    ablauf: ablauf(takte),
    tempo: [],
    linien,
  };
}

// Takte einer Klangfassung als Text, um beim Nachtragen der Lage zu prüfen, ob die gespeicherte Fassung dieselben Takte hat
export const struktur = (kf) => kf.takte.map((t) => `${t.n}/${t.l}/${t.z}/${t.t}`).join(',');

function quelleVon(roh) {
  const seiten = [...new Set(roh.takte.map((t) => t.seite))];
  const s = seiten.length > 1 ? `S. ${seiten[0]}-${seiten.at(-1)}` : `S. ${seiten[0]}`;
  const repariert = roh.fehler ? `; ${roh.fehler} von ${roh.geprueft} Stimm-Takten nach den anderen Stimmen ausgerichtet` : '';
  const heute = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  return `Chorliederbuch 1 (Inhalt.pdf) ${s}, automatisch aus dem PDF gelesen (Buchleser), ${heute}${repariert}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.error('Aufruf: node werkzeug/buchfassung.mjs ROH.json [--json] | --sql AUSGABE.sql KENNUNG=ROH.json …');
      process.exit(1);
  }
  if (args[0] === '--lage') {
    const liste = [];
    for (const paar of args.slice(2)) {
      const [kennung, datei] = paar.split('=');
      const kf = buchfassung(JSON.parse(readFileSync(datei, 'utf8')));
      if (!kf.takte.length || !kf.takte.every((t) => t.r)) {
        console.error(`${kennung}: keine Lage für alle Takte, übersprungen`);
        continue;
      }
      liste.push({ kennung, struktur: struktur(kf), r: kf.takte.map((t) => t.r) });
    }
    writeFileSync(args[1], JSON.stringify(liste));
    console.log(`${liste.length} Lieder in ${args[1]}`);
  } else if (args[0] === '--sql' || args[0] === '--liste') {
    const ziel = args[1].replace(/\.(sql|json)$/, '');
    const liste = [];
    const teile = [];
    let akt = '';
    for (const paar of args.slice(2)) {
      const [kennung, datei] = paar.split('=');
      if (!/^[A-Z]{1,5} [1-9]\d*$/.test(kennung)) throw new Error(`Kennung „${kennung}“ sieht nicht aus wie „D 14“.`);
      const roh = JSON.parse(readFileSync(datei, 'utf8'));
      const kf = buchfassung(roh);
      if (!kf.linien.length || !kf.ablauf.length) {
        console.error(`${kennung}: keine Noten, übersprungen`);
        continue;
      }
      liste.push({ kennung, daten: kf, quelle: quelleVon(roh) });
      const json = JSON.stringify(kf);
      if (json.includes('$kf$')) throw new Error('Unerwarteter Inhalt');
      const zeile =
        `insert into public.lieder_klang (kennung, daten, geprueft, quelle) values ('${kennung}', $kf$${json}$kf$::jsonb, false, '${quelleVon(roh).replace(/'/g, "''")}')\n` +
        `on conflict (kennung) do nothing;\n`;
      if (akt.length + zeile.length > 1_500_000) {
        teile.push(akt);
        akt = '';
      }
      akt += zeile;
    }
    if (akt) teile.push(akt);
    if (args[0] === '--liste') {
      writeFileSync(`${ziel}.json`, JSON.stringify(liste));
      console.log(`${liste.length} Lieder in ${ziel}.json`);
      process.exit(0);
    }
    teile.forEach((t, i) => writeFileSync(`${ziel}-${i + 1}.sql`, t));
    console.log(`${teile.length} Datei(en): ${teile.map((_, i) => `${ziel}-${i + 1}.sql`).join(', ')}`);
  } else {
    const roh = JSON.parse(readFileSync(args[0], 'utf8'));
    const kf = buchfassung(roh);
    if (args.includes('--json')) console.log(JSON.stringify(kf));
    else {
      const N = 'C Cis D Es E F Fis G As A B H'.split(' ');
      const ton = (m) => `${N[m % 12]}${Math.floor(m / 12) - 1}`;
      console.log(`Takte: ${kf.takte.length}, gesungen: ${kf.ablauf.length}`);
      console.log(`Quelle: ${quelleVon(roh)}`);
      for (const l of kf.linien) {
        const h = l.noten.map((n) => n[3]);
        console.log(`  ${l.rolle.padEnd(7)} ${l.name.padEnd(16)} ${String(l.noten.length).padStart(4)} Noten, ${ton(Math.min(...h))} bis ${ton(Math.max(...h))}`);
      }
    }
  }
}
