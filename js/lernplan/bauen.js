// Neuer Lernweg: Melodien, Rhythmen, Akkorde und vierstimmige Sätze für die Aufgaben.
import { STIMMEN, zufall, waehle, mische, gewichtet } from '../musik.js';
import { lies, verschiebe, grundStufe, toene, gesamt, dauer } from './zeile.js';

export { zufall, waehle, mische, gewichtet };

const stufe = (x) => ((x % 7) + 7) % 7;

export const DUR = [0, 2, 4, 5, 7, 9, 11, 12];
export const MOLL = [0, 2, 3, 5, 7, 8, 10, 12];

export function stimmInfo(k) {
  const st = STIMMEN[k.stimme];
  return { ...st, rolle: k.stimme, v: 'SATB'.indexOf(k.stimme) };
}

// Grundton in der Lage der Stimme (diatonisch gezählt). Von dort sollen tief bis hoch (in Schritten) gut liegen.
export function grundton(k, { vz = 0, moll = false, tief = 0, hoch = 4 } = {}) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  const s = grundStufe(vz, moll);
  for (let luft = 0; luft < 12; luft++) {
    const passend = [];
    for (let d = a - 7; d <= b; d++) if (stufe(d) === s && d + tief >= a - luft && d + hoch <= b + luft) passend.push(d);
    if (passend.length) return waehle(passend);
  }
  throw new Error('Kein Grundton gefunden');
}

// Grundton als MIDI-Nummer für reine Höraufgaben, in der Lage der Stimme
export function grundMidi(k, hoch = 7) {
  const [a, b] = { S: [60, 77], A: [57, 74], T: [48, 65], B: [43, 60] }[k.stimme];
  return zufall(a, b - hoch);
}

// Eine singbare Melodie als Stufen ab dem Grundton (0 = 1, 2 = 3, -3 = tiefe 5).
// spruenge: wie oft gesprungen wird (0 = nur Schritte), weit: größter Sprung in Schritten, gleich: Tonwiederholungen
export function melodie(n, { tief = 0, hoch = 5, start = [0, 2, 4], ende = [0], spruenge = 1, weit = 2, gleich = 0.6, mit = null } = {}) {
  for (let versuch = 0; versuch < 400; versuch++) {
    const g = [waehle(start.filter((x) => x >= tief && x <= hoch))];
    let ok = true;
    while (g.length < n && ok) {
      const x = g[g.length - 1];
      const vor = g.length > 1 ? x - g[g.length - 2] : 0;
      const wege = [[1, 4], [-1, 4], [0, vor === 0 && g.length > 1 ? gleich / 3 : gleich]];
      for (let w = 2; w <= weit; w++) {
        const gewicht = spruenge * [0, 0, 1.6, 0.7, 0.6, 0.3][Math.min(w, 5)];
        wege.push([w, gewicht], [-w, gewicht]);
      }
      const moeglich = wege.filter(([s, gew]) => {
        const y = x + s;
        if (!gew || y < tief || y > hoch) return false;
        const a = Math.abs(s);
        // Große Sprünge zwischen 1, 3 und 5, Quarten auch zur 4 oder 2. Zur 7 wird nicht gesprungen
        if (a >= 3 && ![stufe(x), stufe(y)].every((z) => [0, 2, 4].includes(z) || (a === 3 && z !== 6))) return false;
        if (Math.abs(vor) >= 3) return Math.sign(s) !== Math.sign(vor) && a <= 2; // nach einem Sprung zurück
        if (Math.abs(vor) === 2 && a >= 2) return Math.sign(s) !== Math.sign(vor) || a === 2 && [0, 2, 4].includes(stufe(y));
        return true;
      });
      if (!moeglich.length) ok = false;
      else {
        // mit: [x, y] dieser Schritt soll genau einmal vorkommen
        if (mit && x === mit[0]) moeglich.forEach((w) => w[0] === mit[1] - x && (w[1] = g.some((y, i) => y === x && g[i + 1] === mit[1]) ? 0.01 : 12));
        g.push(x + gewichtet(moeglich));
      }
    }
    if (!ok || !ende.includes(g[n - 1])) continue;
    if (n > 2 && Math.abs(g[n - 1] - g[n - 2]) > (spruenge ? 4 : 1)) continue;
    if (n >= 5 && new Set(g).size < 3) continue;
    return g;
  }
  throw new Error('Keine Melodie gefunden');
}

// Rhythmus (Takte aus { d, pause?, bogen? }) und Tonhöhen zusammensetzen. Gebundene Noten behalten ihre Höhe.
export function singe(rhythmus, dias) {
  let i = 0;
  let halte = null;
  return rhythmus.map((takt) =>
    takt.map((n) => {
      if (n.pause) return { ...n };
      const dia = halte ?? dias[i++];
      halte = n.bogen ? dia : null;
      return { ...n, dia };
    })
  );
}

// Wie viele Tonhöhen ein Rhythmus braucht (gebundene Noten zählen einmal)
export function anzahlToene(rhythmus) {
  let zahl = 0;
  let halte = false;
  rhythmus.flat().forEach((n) => {
    if (n.pause) return;
    if (!halte) zahl++;
    halte = !!n.bogen;
  });
  return zahl;
}

export const r = (...werte) => werte.map((d) => (d < 0 ? { d: -d, pause: true } : { d }));

// Ein Takt aus Vierteln, Halben und punktierten Halben
export function taktLang(schlaege, { pausen = 0, mind = 1 } = {}) {
  const muster =
    schlaege === 4
      ? [[1, 1, 2], [2, 1, 1], [2, 2], [1, 1, 1, 1], [3, 1], [1, 2, 1], [1, 3]]
      : [[1, 1, 1], [2, 1], [1, 2]];
  const m = waehle(muster.filter((x) => x.length >= mind));
  const takt = m.map((d) => ({ d }));
  mische(takt.map((_, i) => i).slice(1).filter((i) => takt[i].d <= 2))
    .slice(0, pausen)
    .forEach((i) => (takt[i].pause = true));
  return takt;
}

// Rhythmus auf einem Ton als Klangspur
export function klopfspur(rhythmus, m = 67) {
  let t = 0;
  const noten = [];
  let i = 0;
  let halte = false;
  rhythmus.flat().forEach((n) => {
    if (!n.pause) {
      if (halte && noten.length) {
        noten[noten.length - 1].d += n.d;
        noten[noten.length - 1].bis = i;
      } else noten.push({ t, d: n.d, m, i });
      halte = !!n.bogen;
    } else halte = false;
    t = Math.round((t + n.d) * 48) / 48;
    i++;
  });
  return noten;
}

// Eine Melodie mit schlichter Begleitung: je Takt ein Akkord, tiefer Ton auf der 1, danach leise Akkorde.
// Für „Dreier oder Vierer?“ und zum Mitklopfen. stufen: Akkord je Takt (0 = auf der 1, 3 = auf der 4, 4 = auf der 5),
// oder eine Liste, wenn der Akkord im Takt wechselt. Der tiefe Ton kommt trotzdem nur auf der 1.
// Unter dem tiefen e ist auf einem Handy kaum noch etwas zu hören: solche Basstöne so viele Oktaven höher wie nötig
export const hoerbar = (m) => (m < 40 ? hoerbar(m + 12) : m);

export function begleitung(stufen, schlaege, grund, { nurBass = false, laut = 1, schlag = 1 } = {}) {
  const bass = [];
  const akkorde = [];
  const leiter = (g) => DUR[stufe(g)] + 12 * Math.floor(g / 7);
  const tief = grund - 12;
  stufen.forEach((s, takt) => {
    const t = takt * schlaege * schlag;
    const auf = (i) => {
      const x = Array.isArray(s) ? s[Math.floor((i * s.length) / schlaege)] : s;
      return x >= 4 ? x - 7 : x;
    };
    bass.push({ t, d: schlag * 0.95, m: hoerbar(tief + leiter(auf(0))), s: laut });
    if (nurBass) return;
    for (let i = 1; i < schlaege; i++) [0, 2, 4].forEach((x) => akkorde.push({ t: t + i * schlag, d: schlag * 0.5, m: hoerbar(grund + leiter(auf(i) + x)) }));
  });
  return [
    { noten: bass, staerke: 0.8 },
    { noten: akkorde, staerke: 0.16 },
  ];
}

export const FOLGEN = [[0, 3, 4, 0], [0, 4, 4, 0], [0, 5, 3, 4], [0, 3, 0, 4], [0, 0, 3, 4], [0, 5, 4, 0]];

// Melodie zu Akkorden: Auf der 1 steht ein Akkordton, dazwischen Schritte
export function melodieZu(stufen, rhythmus, { hoch = 8, tief = 0 } = {}) {
  let x = waehle([2, 4]);
  const g = [];
  rhythmus.forEach((takt, ti) => {
    const akk = [0, 2, 4].map((a) => stufe(stufen[ti] + a));
    takt.forEach((n, i) => {
      if (i === 0) {
        const nah = [];
        for (let y = tief; y <= hoch; y++) if (akk.includes(stufe(y))) nah.push([y, 1 / (0.4 + Math.abs(y - x) ** 1.6)]);
        x = gewichtet(nah);
      } else {
        const y = x + waehle([1, -1, 1, -1, 0]);
        x = Math.min(hoch, Math.max(tief, y));
      }
      g.push(x);
    });
  });
  return g;
}

// Eigene vierstimmige Sätze (Claude, 16.12.2026), rechnerisch gesetzt: keine Parallelen von Quinten und Oktaven,
// jede Stimme in ihrem Tonraum (js/musik.js). Keine Sätze aus dem Chorbuch.
const ROH = [
  { takt: '4/4', S: 'c c d e | d c B2 | c d e f | e d c2', A: 'E2 G2 | G E G2 | G2 G A | G2 G2', T: 'G, A, B, C | B, C D2 | E D C2 | C D E2', B: 'C, A,, G,, C, | G, A, G,2 | C, B,, C, F, | C, B,, C,2' },
  { takt: '4/4', S: 'e f g e | d e d2 | c d e c | d B c2', A: 'G A c2 | G2 G2 | E G G F | F D E2', T: 'C2 C2 | D C B,2 | A, B, G, A, | A, G, G,2', B: 'C, F, E, A,, | B,, C, G,,2 | A,, G,, C, F, | D, G,, C,2' },
  { takt: '4/4', S: 'g g a g | f e d2 | e f e d | c B c2', A: 'c2 c2 | A G G2 | G A G2 | E G G2', T: 'E2 C2 | C2 B,2 | C2 C B, | C D E2', B: 'C,2 F, E, | F, C, G,,2 | C, F, C, G, | A, G, C,2' },
  { takt: '4/4', S: 'c B A G | A B c2 | e d c A | B d c2', A: 'E D F E | F D E2 | G2 E F | D2 E2', T: 'G,2 C2 | C G, G,2 | G, B, C2 | G, B, G,2', B: 'C, G, F, C, | F, G, C,2 | C, G, A, F, | G,2 C,2' },
  { takt: '4/4', S: 'G c c B | c d e2 | f e d c | d B c2', A: 'E F E G | G2 G2 | A G G E | F D E2', T: 'C2 C D | E D C2 | C2 B, A, | A, G, G,2', B: 'C, A,, A, G, | C, B,, C,2 | F, C, G,, A,, | D, G,, C,2' },
  { takt: '4/4', S: 'e e d c | B c d2 | e g f e | d d c2', A: 'G A D F | D E G2 | G2 A G | F D E2', T: 'C2 G, A, | G,2 B,2 | C E C2 | A, B, G,2', B: 'C, A,, B,, F,, | G,, C, G,,2 | C,2 F, C, | D, G,, C,2' },
  { takt: '4/4', S: 'A c B A | G A B2 | c d e d | c B c2', A: 'E F D F | E F D2 | C G G D | F D E2', T: 'C A, G, C | C2 G,2 | E, G, G,2 | A, G, G,2', B: 'A, F, G, F, | C, F, G,,2 | A,, B,, C, B,, | F,, G,, C,2' },
  { takt: '4/4', S: 'c A B c | d e d2 | g f e d | c B c2', A: 'E F D E | G E G2 | G A G2 | E G G2', T: 'C2 G,2 | G, C D2 | E C C B, | C D E2', B: 'A, F, G, C, | B,, A,, B,,2 | C, F, C, G, | A, G, C,2' },
  { takt: '4/4', S: 'e c d B | c2 A2 | B c d e | d2 c2', A: 'G A A G | E2 F2 | D C G2 | G2 E2', T: 'C E F D | C2 C2 | G, E, G,2 | G,2 G,2', B: 'C, A, D, G, | A,2 F,2 | G,, A,, B,, C, | B,,2 C,2' },
  { takt: '4/4', S: 'c2 d e | f e d2 | e d c B | c4', A: 'G2 G2 | A G G2 | G2 E G | G4', T: 'E2 D C | C2 B,2 | C B, C D | E4', B: 'C,2 B,, C, | F, C, G,,2 | C, G, A, G, | C,4' },
  { takt: '3/4', S: 'c2 d | e2 c | d c B | c3', A: 'G2 G | G2 A | F2 G | G3', T: 'E2 D | C2 C | A, C D | E3', B: 'C,2 B,, | C,2 A,, | D, A, G, | C,3' },
  { takt: '3/4', S: 'e2 e | f e d | e c B | c3', A: 'G2 A | F G G | G F D | E3', T: 'C2 C | C2 B, | C A, G, | G,3', B: 'C,2 A,, | A,, C, G,, | C, F,, G,, | C,3' },
  { takt: '3/4', S: 'g2 f | e2 d | c d B | c3', A: 'G2 A | G2 G | E F D | E3', T: 'E2 C | C2 B, | A,2 G, | G,3', B: 'C,2 F, | C,2 G,, | A,, D, G,, | C,3' },
  { takt: '3/4', S: 'c B c | d2 d | e d c | B2 c', A: 'G2 E | F2 G | G2 A | G2 G', T: 'E D C | A,2 B, | C D F | D2 E', B: 'C, G, A, | D,2 G,, | C, B,, F, | G,2 C,' },
];
export const SAETZE = ROH.map((s) => ({ takt: s.takt, vz: 0, S: lies(s.S), A: lies(s.A), T: lies(s.T), B: lies(s.B) }));

// Satz in eine andere Tonart setzen: Schritte und die passenden Vorzeichen
const LAGEN = { 0: 0, 1: 2, '-1': -2, 2: -3, '-2': 3 };
export function transponiere(satz, schritte) {
  const neu = { takt: satz.takt, vz: LAGEN[schritte] };
  for (const x of 'SATB') neu[x] = verschiebe(satz[x], schritte);
  return neu;
}
export function liegtGut(satz) {
  return ['S', 'A', 'T', 'B'].every((x) => {
    const [a, b] = STIMMEN[x].bereich;
    return satz[x].flat().every((n) => n.pause || (n.dia >= a - 1 && n.dia <= b + 1));
  });
}

// Nur einige Takte eines Satzes
export function takte(satz, von, bis) {
  const neu = { ...satz };
  for (const x of 'SATB') neu[x] = satz[x].slice(von, bis);
  return neu;
}

// Klangspuren eines Satzes. eigene: diese Stimme hervorheben (als Klavier, die anderen leise wie eine Orgel)
export function satzSpuren(satz, { eigene = null, ohne = null, v = true } = {}) {
  return ['S', 'A', 'T', 'B'].map((x, i) => ({
    noten: toene(satz[x], satz.vz),
    v: v ? i : null,
    art: eigene === x ? 'klavier' : 'orgel',
    staerke: ohne === x ? 0 : eigene == null ? 0.3 : eigene === x ? 0.85 : 0.16,
  }));
}

// Töne bis zu einem Zeitpunkt (in Vierteln); was darüber hinausklingt, hört dort auf
export function bis(noten, t) {
  return noten.filter((n) => n.t < t - 1e-6).map((n) => ({ ...n, d: Math.min(n.d, t - n.t) }));
}
export function ab(noten, t) {
  return noten.filter((n) => n.t >= t - 1e-6).map((n) => ({ ...n, t: n.t - t }));
}

// Verschiedene Möglichkeiten würfeln, bis genug da sind
export function verschiedene(anzahl, erzeuge, schluessel = JSON.stringify, schon = []) {
  const liste = [];
  const gesehen = new Set(schon.map(schluessel));
  for (let i = 0; i < 500 && liste.length < anzahl; i++) {
    const x = erzeuge();
    const s = schluessel(x);
    if (gesehen.has(s)) continue;
    gesehen.add(s);
    liste.push(x);
  }
  return liste;
}

// „1“, „1 und“ … zu einem Beginn in Vierteln ab Taktanfang
export function silbe(pos) {
  return Number.isInteger(pos) ? String(pos + 1) : `${Math.floor(pos) + 1} und`;
}

export { gesamt, dauer };
