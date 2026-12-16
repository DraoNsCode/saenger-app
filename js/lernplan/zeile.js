// Neuer Lernweg (Daniel, 16.12.2026): eine Notenzeile als Daten. Aus denselben Daten entstehen Notenbild und Klang,
// damit nie etwas anders klingt, als es dasteht.
//
// Note:  { d, dia, vorz?, bogen?, auf?, zu?, silbe?, oben?, unten?, deko? }   Pause: { d, pause: true, ganz? }
//   d      Dauer in Vierteln (1 = Viertel, 0.5 = Achtel, 0.25 = Sechzehntel, 1/3 = Achtel einer Triole)
//   dia    Tonhöhe ohne Vorzeichen, diatonisch gezählt wie in js/musik.js
//   vorz   Vorzeichen direkt vor der Note: 1 Kreuz, -1 Be, 0 Auflösungszeichen
//   bogen  Haltebogen zur nächsten Note. auf/zu: Anfang und Ende eines Bindebogens
//   ganz   ganze Pause für den ganzen Takt
//   mit    weitere Töne am selben Hals [dia …], für zwei Noten übereinander
// Zeile: { takte: [[Note …] …], takt: '4/4' | null, schluessel, vz, umbruch, ende }
//   vz     Vorzeichen am Anfang: 2 = zwei Kreuze, -1 = ein Be
import { midi, abcTon, notenname } from '../musik.js';

const KREUZE = [3, 0, 4, 1, 5, 2, 6]; // f c g d a e h
const BES = [6, 2, 5, 1, 4, 0, 3]; // h e a d g c f
export const TONART = { '-4': 'Ab', '-3': 'Eb', '-2': 'Bb', '-1': 'F', 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E' };
const stufe = (dia) => ((dia % 7) + 7) % 7;

// Stufe des Grundtons (c = 0) zu den Vorzeichen, in Dur oder Moll
export function grundStufe(vz, moll = false) {
  const dur = { '-4': 5, '-3': 2, '-2': 6, '-1': 3, 0: 0, 1: 4, 2: 1, 3: 5, 4: 2 }[vz];
  return moll ? (dur + 5) % 7 : dur;
}

// Verändert das Vorzeichen am Anfang der Zeile diese Note? 1, -1 oder 0
export function alteration(dia, vz) {
  if (vz > 0 && KREUZE.slice(0, vz).includes(stufe(dia))) return 1;
  if (vz < 0 && BES.slice(0, -vz).includes(stufe(dia))) return -1;
  return 0;
}

// Name mit Vorzeichen: fis, b, es, as …
export function tonname(dia, alt = 0) {
  const n = notenname(dia);
  if (alt === 1) return n + 'is';
  if (alt === -1) return { h: 'b', e: 'es', a: 'as' }[n] || n + 'es';
  return n;
}

// Auf Achtundvierzigstel gerundet: So gehen drei Triolenachtel genau in einen Schlag
const runde = (x) => Math.round(x * 48) / 48;
const triole = (d) => Math.abs(d * 3 - Math.round(d * 3)) < 1e-6 && Math.abs(d * 4 - Math.round(d * 4)) > 1e-6;

export function dauer(takt) {
  return runde(takt.reduce((s, n) => s + n.d, 0));
}

// Länge eines Takts in Vierteln: '6/8' -> 3
export function taktLaenge(takt) {
  const [z, n] = takt.split('/').map(Number);
  return (z * 4) / n;
}

// Ein Zählschlag in Vierteln: im 6/8-Takt drei Achtel, sonst eine Viertel (2/2: eine Halbe)
export function schlagLaenge(takt) {
  if (!takt) return 1;
  const [z, n] = takt.split('/').map(Number);
  if (n === 8 && z % 3 === 0) return 1.5;
  if (n === 4 && z % 3 === 0 && z > 3) return 3;
  return 4 / n;
}

function noteAbc(n) {
  const laenge = triole(n.d) ? Math.round(n.d * 6) : Math.round(n.d * 4);
  const l = laenge === 1 ? '' : String(laenge);
  const vor = (n.oben ? `"^${n.oben}"` : '') + (n.unten ? `"_${n.unten}"` : '') + (n.deko || '');
  if (n.pause) return vor + 'z' + (n.ganz ? '16' : l);
  const zeichen = n.vorz === 1 ? '^' : n.vorz === -1 ? '_' : n.vorz === 0 ? '=' : '';
  return (n.auf ? '(' : '') + vor + (n.mit ? `[${zeichen}${[n.dia, ...n.mit].map(abcTon).join('')}]` : zeichen + abcTon(n.dia)) + l + (n.bogen ? '-' : '') + (n.zu ? ')' : '');
}

// Noten eines Takts; kurze Noten im selben Schlag bekommen einen gemeinsamen Balken
function taktAbc(takt, schlag, versatz = 0) {
  let pos = versatz;
  let text = '';
  let vorher = null;
  let offen = 0; // wie viele Noten der Triole noch kommen
  takt.forEach((n) => {
    const tri = triole(n.d);
    const gleich = vorher && Math.floor(vorher.pos / schlag + 1e-6) === Math.floor(pos / schlag + 1e-6);
    const balken = gleich && !vorher.n.pause && !n.pause && vorher.n.d < 1 && n.d < 1;
    let davor = '';
    if (tri && !offen) {
      davor = '(3';
      offen = 3;
    }
    text += (text && !balken ? ' ' : '') + davor + noteAbc(n);
    if (offen) offen--;
    vorher = { n, pos };
    pos = runde(pos + n.d);
  });
  return text;
}

function silbenZeile(takte) {
  const teile = takte
    .flat()
    .filter((n) => !n.pause)
    // Ein festes Leerzeichen am Wortende, sonst kleben kurze Wörter unter engen Noten aneinander
    .map((n) => (!n.silbe ? '*' : n.silbe.endsWith('-') ? n.silbe : n.silbe + '~'));
  let text = '';
  teile.forEach((s) => (text += (text && !text.endsWith('-') ? ' ' : '') + s));
  return 'w: ' + text;
}

// Versatz des ersten Takts: Ein Auftakt füllt den Takt von hinten
function versatz(z, i) {
  if (i > 0 || !z.takt) return 0;
  const fehlt = taktLaenge(z.takt) - dauer(z.takte[0]);
  return fehlt > 1e-6 ? runde(fehlt) : 0;
}

function zeilenAbc(z) {
  const schlag = schlagLaenge(z.takt);
  const takte = z.takte.map((t, i) => taktAbc(t, schlag, versatz(z, i)));
  const mitText = z.takte.flat().some((n) => n.silbe);
  const gruppen = [];
  if (!z.umbruch) gruppen.push([0, takte.length]);
  else {
    // Ein Auftakt gehört zur ersten Zeile dazu
    let a = 0;
    let b = z.umbruch + (versatz(z, 0) ? 1 : 0);
    while (a < takte.length) {
      gruppen.push([a, Math.min(b, takte.length)]);
      a = b;
      b += z.umbruch;
    }
  }
  const trenner = z.strich === false ? '  ' : ' | ';
  return gruppen.map(([a, b]) => ({
    noten: takte.slice(a, b).join(trenner) + (b === takte.length ? ` ${z.ende ?? '|]'}` : ' |'),
    silben: mitText ? silbenZeile(z.takte.slice(a, b)) : null,
  }));
}

export function abcZeile(z) {
  const zeilen = zeilenAbc(z).map((x) => x.noten + (x.silben ? '\n' + x.silben : ''));
  return `X:1\n${z.takt ? `M:${z.takt}` : 'M:none'}\nL:1/16\nK:${TONART[z.vz || 0]} clef=${z.schluessel}\n${zeilen.join('\n')}`;
}

// Vier Stimmen auf zwei Systemen wie im Chorbuch. satz: { S, A, T, B (Takte), takt, vz, umbruch }
export const ROLLEN = ['S', 'A', 'T', 'B'];
export function abcSatz(satz) {
  const je = ROLLEN.map((r) => zeilenAbc({ ...satz, takte: satz[r] }));
  const systeme = je[0].map((_, i) => ROLLEN.map((r, v) => `[V:${r}] ${je[v][i].noten}`).join('\n'));
  return (
    `X:1\n${satz.takt ? `M:${satz.takt}` : 'M:none'}\nL:1/16\n%%score {(S A) | (T B)}\n` +
    `V:S clef=treble\nV:A clef=treble\nV:T clef=bass\nV:B clef=bass\nK:${TONART[satz.vz || 0]}\n${systeme.join('\n')}`
  );
}

// Was klingt: [{ t, d, m, i, dia, alt }] in Vierteln ab der ersten Note. i: wievielte Note oder Pause im Bild.
// Gebundene Noten klingen als ein Ton.
export function toene(takte, vz = 0) {
  const liste = [];
  let t = 0;
  let i = 0;
  let gebunden = false;
  for (const takt of takte) {
    const gilt = new Map();
    for (const n of takt) {
      if (!n.pause) {
        if (n.vorz != null) gilt.set(n.dia, n.vorz);
        const alt = gilt.get(n.dia) ?? alteration(n.dia, vz);
        const letzte = liste[liste.length - 1];
        if (gebunden && letzte && letzte.dia === n.dia) {
          letzte.d = runde(letzte.d + n.d);
          letzte.bis = i;
        } else liste.push({ t: runde(t), d: n.d, m: midi(n.dia) + alt, i, dia: n.dia, alt });
        (n.mit || []).forEach((dia) => liste.push({ t: runde(t), d: n.d, m: midi(dia) + alteration(dia, vz), i, dia, alt: alteration(dia, vz) }));
        gebunden = !!n.bogen;
      } else gebunden = false;
      t = runde(t + n.d);
      i++;
    }
  }
  return liste;
}

// Beginn jeder gezeichneten Note und Pause: [{ i, t, d, pause, takt, schlag }] (schlag: Zählzeit ab 0 im Takt, in Vierteln)
export function raster(z) {
  const liste = [];
  let t = 0;
  let i = 0;
  z.takte.forEach((takt, ti) => {
    let pos = versatz(z, ti);
    takt.forEach((n) => {
      liste.push({ i: i++, t: runde(t), d: n.d, pause: !!n.pause, takt: ti, pos: runde(pos), n });
      t = runde(t + n.d);
      pos = runde(pos + n.d);
    });
  });
  return liste;
}

// Wie viele Viertel fehlen vor der ersten Note bis zum Taktanfang? (Auftakt)
export function auftaktVersatz(z) {
  return versatz(z, 0);
}

export function gesamt(takte) {
  return runde(takte.reduce((s, t) => s + dauer(t), 0));
}

// Noten aus Text, so wie ABC mit einer Viertel als Einheit: 'C D E2 | z2 F G | A3/2 G/ F-'
const STUFEN = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
export function lies(text) {
  return text
    .split('|')
    .map((teil) => teil.trim())
    .filter(Boolean)
    .map((teil) =>
      teil.split(/\s+/).map((wort) => {
        const m = /^(\()?([\^_=])?([A-Ga-gz])([,']*)(\d*)(?:(\/)(\d*))?(-)?(\))?$/.exec(wort);
        if (!m) throw new Error(`Note nicht lesbar: ${wort}`);
        const [, auf, vorz, buchstabe, oktave, zaehler, strich, nenner, bogen, zu] = m;
        const d = (zaehler ? Number(zaehler) : 1) / (strich ? Number(nenner || 2) : 1);
        if (buchstabe === 'z') return { d, pause: true };
        let dia = STUFEN[buchstabe.toUpperCase()] + (buchstabe === buchstabe.toUpperCase() ? 28 : 35);
        for (const o of oktave) dia += o === ',' ? -7 : 7;
        const n = { d, dia };
        if (vorz) n.vorz = { '^': 1, _: -1, '=': 0 }[vorz];
        if (auf) n.auf = true;
        if (zu) n.zu = true;
        if (bogen) n.bogen = true;
        return n;
      })
    );
}

// Alle Noten um Schritte verschieben (für die Lage der eigenen Stimme oder eine andere Tonart)
export function verschiebe(takte, schritte) {
  return takte.map((t) => t.map((n) => (n.pause ? { ...n } : { ...n, dia: n.dia + schritte })));
}
