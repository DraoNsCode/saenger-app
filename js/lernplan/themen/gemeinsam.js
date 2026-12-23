// Neuer Lernweg: was mehrere Themen brauchen. Eine Aufgabe besteht nur aus Daten (js/lernplan/arten.js).
import { STIMMEN, midi, notenname, zufall, waehle, mische, gewichtet } from '../../musik.js';
import { abcZeile, abcSatz, toene, raster, gesamt, taktLaenge, schlagLaenge, lies, auftaktVersatz } from '../zeile.js';
import * as B from '../bauen.js';

export { STIMMEN, midi, notenname, zufall, waehle, mische, gewichtet, B, lies, toene, raster, gesamt, taktLaenge, schlagLaenge, auftaktVersatz };

export const schluesselVon = (k) => STIMMEN[k.stimme].schluessel;
// In einer Runde jedes Mal ein anderer Wert der Liste, in gewürfelter Reihenfolge
export function reihum(um, liste) {
  const rest = (um.runde.reihum ??= []);
  if (!rest.length) rest.push(...mische(liste));
  return rest.pop();
}
export const ORDNUNG = ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte', 'achte', 'neunte', 'zehnte', 'elfte', 'zwölfte'];
export const schlaege = (n) => (n === 1 ? 'einen Schlag' : `${{ 2: 'zwei', 3: 'drei', 4: 'vier' }[n] || n} Schläge`);

// ---------- Bilder ----------

// Notenzeile im Schlüssel der Stimme. mehr: takt, vz, umbruch, ende, marke, breite, scale
export function notenbild(k, takte, { takt = null, vz = 0, schluessel = schluesselVon(k), umbruch, ende, strich, ...mehr } = {}) {
  const z = { takte, takt, vz, schluessel, umbruch, ende, strich };
  return { abc: abcZeile(z), zeile: z, ...mehr };
}
// Rhythmus auf der mittleren Linie, ohne Schlüssel
export function rhythmusbild(takte, { takt = null, strich, ...mehr } = {}) {
  const z = { takte: takte.map((t) => t.map((n) => (n.pause ? n : { dia: 34, ...n }))), takt, strich, schluessel: 'none' };
  return { abc: abcZeile(z), zeile: z, ...mehr };
}
export function satzbild(satz, { umbruch, ...mehr } = {}) {
  return { abc: abcSatz({ ...satz, umbruch }), satz: { ...satz, umbruch }, breite: 330, scale: 1.15, ...mehr };
}

// ---------- Klänge ----------

export const spur = (noten, mehr = {}) => ({ noten, v: 0, art: 'klavier', staerke: 0.7, ...mehr });
export function zeilenKlang(takte, { vz = 0, tempo = 88, v = 0, art, staerke, ...mehr } = {}) {
  return { spuren: [spur(toene(takte, vz), { v, ...(art ? { art } : {}), ...(staerke ? { staerke } : {}) })], tempo, ...mehr };
}
// Töne als MIDI-Nummern nacheinander, ohne Bild. dauern: Länge in Vierteln, einzeln oder eine für alle
export function tonfolge(midis, { dauern = 1, tempo = 88, art = 'klavier', staerke = 0.7, ...mehr } = {}) {
  let t = 0;
  const noten = [];
  midis.forEach((m, i) => {
    const d = Array.isArray(dauern) ? dauern[i] : dauern;
    if (m != null) [].concat(m).forEach((x) => noten.push({ t, d, m: x }));
    t += d;
  });
  return { spuren: [{ noten, art, staerke }], tempo, ...mehr };
}
// Rhythmus auf einem Ton, mit Einzählen und leisem Schlag
export const klopfTon = (k) => ({ S: 69, A: 67, T: 60, B: 57 })[k.stimme];
export function rhythmusKlang(k, takte, { tempo = 84, ein = 4, takt = 4, schlag = 1, klicks, ...mehr } = {}) {
  return { spuren: [{ noten: B.klopfspur(takte, klopfTon(k)), art: 'orgel', staerke: 0.6, v: 0 }], tempo, ein, takt, schlag, klicks: klicks ?? Math.ceil(gesamt(takte) / schlag), ...mehr };
}

// ---------- Aufgaben ----------

// Antworten in fester Reihenfolge (Zahlen, Namen) oder gemischt
export const texte = (liste) => liste.map((x) => ({ text: String(x), wert: String(x) }));
export const bildAntworten = (bilder, mehr = {}) => bilder.map((b, i) => ({ wert: String(i), abc: b.abc, zeile: b.zeile, ...mehr }));

// Drei Rhythmusbilder, das erste ist richtig. Gibt die gemischten Antworten und den Wert der Lösung zurück.
// klang(takte): So klingt ein Bild, für „Deine Wahl“ nach einer falschen Antwort (js/lernplan/arten.js)
export function rhythmusWahl(muster, { takt = null, breite = 190, scale = 1.25, klang = null } = {}) {
  const optionen = mische(muster.map((m, i) => ({ ...rhythmusbild(m, { takt }), wert: String(i), breite, scale, ...(klang && { hoeren: klang(m) }) })));
  return { optionen, loesung: '0', spalten: 1 };
}

// Einen Rhythmus klopfen. takte: Notenzeile, bild: was man sieht
export function klopfAufgabe(k, takte, bild, { takt = null, tempo = 80, ohneSchlag = false, hilfe = false, ...mehr } = {}) {
  const schlag = schlagLaenge(takt);
  const zz = takt ? Math.round(taktLaenge(takt) / schlag) : 4; // Zählschläge je Takt
  const versatz = takt ? auftaktVersatz({ takte, takt }) / schlag : 0;
  // Einzählen: ein ganzer Takt, beim Auftakt dazu die Schläge bis zum ersten Ton. Im 6/8-Takt zwei ganze Takte
  const ein = (zz < 3 ? 2 * zz : zz) + Math.floor(versatz + 1e-6);
  const t = hilfe ? Math.round(tempo * 0.82) : tempo;
  // Beginnt der Auftakt auf „und“, kommt der erste Ton nach dem letzten Klick des Einzählens und einem halben Schlag
  const vor = (versatz - Math.floor(versatz + 1e-6)) * schlag;
  const noten = B.klopfspur(takte, klopfTon(k)).map((n) => ({ ...n, t: n.t + vor }));
  const dauer = gesamt(takte) + vor;
  const schlagZahl = Math.ceil(dauer / schlag - 1e-6);
  const grund = { tempo: t, takt: zz, schlag, ein, klicks: ohneSchlag ? 0 : schlagZahl };
  return {
    art: 'klopfen',
    frage: 'Klopf den Rhythmus.',
    bild,
    ziele: noten.map((n) => n.t),
    stellen: noten.map((n) => n.i),
    noten: raster({ takte, takt }).map((n) => ({ beginn: n.t + vor, d: n.d, pause: n.pause })),
    dauer,
    ohneSchlag,
    mitlesen: hilfe,
    klang: { ...grund, spuren: hilfe ? [{ noten, art: 'orgel', staerke: 0.3, v: 0 }] : [] },
    nachher: { ...grund, klicks: schlagZahl, spuren: [{ noten, art: 'orgel', staerke: 0.6, v: 0 }] },
    ...mehr,
  };
}

// ---------- Texte ----------

// So zählt man einen Takt: „1, 2–3, 4“. fett: diese Note hervorheben
export function zaehlung(takt, fett = -1) {
  let pos = 0;
  return takt
    .map((n, i) => {
      const von = B.silbe(pos);
      const bis = Math.ceil(pos + n.d - 1e-6);
      const t = n.d > 1 && Number.isInteger(pos) ? `${von}–${bis}` : von;
      pos += n.d;
      const x = n.pause ? `(${t})` : t;
      return i === fett ? `**${x}**` : x;
    })
    .join(', ');
}

export const gross = (satz) => satz[0].toUpperCase() + satz.slice(1);
export const zahlen = (n) => Array.from({ length: n }, (_, i) => ({ text: String(i + 1), wert: String(i + 1) }));
