// Bekannte Lieder für Beispiele und Aufgaben im Lernweg (Daniel, 23.12.2026: „Bei Beispielen generell nach Möglichkeit
// Lieder einbauen“). Welche Lieder, hat Claude gewählt. Melodien und Texte sind gemeinfrei, keine Sätze aus dem Chorbuch.
// Die Melodien sind am 23.12.2026 mit den Notentexten der Wikipedia verglichen.
//
//   noten    in C-Dur, geschrieben wie in zeile.js (lies). Ein kürzerer erster Takt ist der Auftakt
//   text     Silben unter den Noten, _ heißt: noch ein Ton auf derselben Silbe. Darf kürzer sein als die Noten
//   akkorde  je voller Takt ein Akkord (wie in B.begleitung) oder eine Liste, wenn er im Takt wechselt
import { midi, mische } from '../musik.js';
import { lies, dauer, taktLaenge, verschiebe } from './zeile.js';
import { STIMMEN } from '../musik.js';
import * as B from './bauen.js';

const ROH = {
  // Drei Schläge
  'grosser-gott': { titel: 'Großer Gott, wir loben dich', takt: '3/4', tempo: 112, noten: 'C2 C | C B, C | D E D | C3 | E2 E | E D C | G F E | E D z', akkorde: [0, 0, 4, 0, 0, 0, 0, 4], text: 'Gro- ßer | Gott, _ wir | lo- _ ben | dich;' },
  'grosser-gott-2': { titel: 'Großer Gott, wir loben dich', takt: '3/4', tempo: 112, noten: 'E2 E | E D C | G F E | E D z', akkorde: [0, 0, 0, 4], text: 'Herr, wir | prei- _ sen | dei- _ ne | Stär- ke.' },
  'lobe-den-herren': { titel: 'Lobe den Herren', takt: '3/4', tempo: 120, noten: 'C C G | E3/2 D/ C | B, A, G, | A, B, C | D3 | C3', akkorde: [0, 0, 4, 3, 4, 0] },
  'amazing-grace': { titel: 'Amazing Grace', takt: '3/4', tempo: 96, noten: 'G, | C2 E/ C/ | E2 D | C2 A, | G,2', akkorde: [0, 0, 3, 0] },
  'kommt-ein-vogel': { titel: 'Kommt ein Vogel geflogen', takt: '3/4', tempo: 120, noten: 'E/ F/ | G E E | E D D/ E/ | F D D/ A/ | G2 E/ F/ | G E E | E D D/ E/ | F B, B, | C2', akkorde: [0, 4, 4, 0, 0, 4, 4, 0], text: 'Kommt ein | Vo- gel ge- | flo- gen,' },
  'gedanken-frei': { titel: 'Die Gedanken sind frei', takt: '3/4', tempo: 120, noten: 'G,/ G,/ | C C E/ C/ | G,2 G, | F, D, G, | E, C,', akkorde: [0, 0, 4, 0], text: 'Die Ge- | dan- ken sind _ | frei,' },
  kuckuck: { titel: 'Kuckuck, Kuckuck, ruft’s aus dem Wald', takt: '3/4', tempo: 132, noten: 'G E z | G E z | D C D | C3 | D D E | F2 D | E E F | G2 E', akkorde: [0, 0, 4, 0, 4, 4, 0, 0], text: 'Kuk- kuck, | Kuk- kuck,' },
  sternlein: { titel: 'Weißt du, wie viel Sternlein stehen', takt: '3/4', tempo: 100, noten: 'C/ D/ | E E F/ D/ | A/ G/ G E/ G/ | G/ F/ F G/ F/ | E2', akkorde: [0, 0, 4, 0], text: 'Weißt du, | wie viel Stern- lein | ste- _ hen' },
  'macht-hoch': { titel: 'Macht hoch die Tür', takt: '3/4', tempo: 126, noten: 'E | G2 F | E2 D | C D E | D2 G | F2 F | E2 E | D C D | C2', akkorde: [0, 0, 0, 4, 4, 0, 4, 0], text: 'Macht | hoch die | Tür,' },
  geburtstag: { titel: 'Zum Geburtstag viel Glück', takt: '3/4', tempo: 108, noten: 'G,3/4 G,/4 | A, G, C | B,2 G,3/4 G,/4 | A, G, D | C2', akkorde: [0, 4, 4, 0] },

  // Vier Schläge
  'bruder-jakob': { titel: 'Bruder Jakob', takt: '4/4', tempo: 116, noten: 'C D E C | C D E C | E F G2 | E F G2', akkorde: [0, 0, 0, 0], text: 'Bru- der Ja- kob, | Bru- der Ja- kob,' },
  'alle-jahre-wieder': { titel: 'Alle Jahre wieder', takt: '4/4', tempo: 112, noten: 'G3/2 A/ G F | E2 D2 | C D/ E/ F E | D3 z', akkorde: [0, [0, 4], 0, 4], text: 'Al- le Jah- re | wie- der' },
  'haenschen-klein': { titel: 'Hänschen klein', takt: '4/4', tempo: 124, noten: 'G E E2 | F D D2 | C D E F | G G G2', akkorde: [0, 4, 0, 0], text: 'Häns- chen klein | ging al- lein' },
  entchen: { titel: 'Alle meine Entchen', takt: '4/4', tempo: 124, noten: 'C D E F | G2 G2 | A A A A | G4', akkorde: [0, 0, 3, 0], text: 'Al- le mei- ne | Ent- chen' },
  weihnachtsmann: { titel: 'Morgen kommt der Weihnachtsmann', takt: '4/4', tempo: 120, noten: 'C C G G | A A G2 | F F E E | D2 C2', akkorde: [0, [3, 0], [3, 0], [4, 0]], text: 'Mor- gen kommt der | Weih- nachts- mann,' },
  'freude-schoener': { titel: 'Freude, schöner Götterfunken', takt: '4/4', tempo: 124, noten: 'E E F G | G F E D | C C D E | E3/2 D/ D2', akkorde: [0, 4, 0, [0, 4]], text: 'Freu- de, schö- ner | Göt- ter- fun- ken,' },
  'tochter-zion': { titel: 'Tochter Zion, freue dich', takt: '4/4', tempo: 116, noten: 'G2 E3/2 F/ | G2 C2 | D/ E/ F/ G/ F E | D4', akkorde: [0, 0, 4, 4], text: 'Toch- ter _ | Zi- on,' },
  'der-mond': { titel: 'Der Mond ist aufgegangen', takt: '4/4', tempo: 100, noten: 'C | D C F E | D2 C E | E E A G | F2 E', akkorde: [[4, 0, 3, 0], [4, 0], [0, 0, 3, 0], [4, 4, 0, 0]], text: 'Der | Mond ist auf- ge- | gan- gen,' },
  fuchs: { titel: 'Fuchs, du hast die Gans gestohlen', takt: '4/4', tempo: 124, noten: 'C D E F | G G G G | A F c A | G4', akkorde: [0, 0, 3, 0], text: 'Fuchs, du hast die | Gans ge- stoh- len,' },
  'vom-himmel-hoch': { titel: 'Vom Himmel hoch', takt: '4/4', tempo: 108, noten: 'c | B A B G | A B c c | c G G E | G F E', akkorde: [4, [3, 4, 0, 0], 0, [4, 4, 0, 0]], text: 'Vom | Him- mel hoch, da | komm ich her,' },
  kinderlein: { titel: 'Ihr Kinderlein, kommet', takt: '4/4', tempo: 116, noten: 'G | G2 E G | G2 E G | F2 D F | E2 z', akkorde: [0, 0, 4, 0], text: 'Ihr | Kin- der- lein, | kom- met,' },
  'ein-ros': { titel: 'Es ist ein Ros entsprungen', takt: '4/4', tempo: 100, noten: 'G2 | G G A G | G2 E2', akkorde: [0, 0], text: 'Es | ist ein Ros ent- | sprun-' },

  // Zwei Schläge zu je drei Achteln
  'stille-nacht': { titel: 'Stille Nacht, heilige Nacht', takt: '6/8', tempo: 78, noten: 'G3/4 A/4 G/ E3/2 | G3/4 A/4 G/ E3/2 | d d/ B3/2 | c c/ G3/2', akkorde: [0, 0, 4, 0] },
  'leise-rieselt': { titel: 'Leise rieselt der Schnee', takt: '6/8', tempo: 84, noten: 'E E/ D/ E/ D/ | C3 | C A,/ C/ B,/ A,/ | G,3', akkorde: [0, 0, 3, 0] },
};

function mitText(takte, text) {
  if (!text) return takte;
  const zeilen = text.split('|').map((t) => t.trim().split(/\s+/));
  return takte.map((takt, ti) => {
    const silben = [...(zeilen[ti] || [])];
    return takt.map((n) => (n.pause || !silben.length ? n : { ...n, silbe: silben.shift() }));
  });
}

export const LIEDER = Object.fromEntries(
  Object.entries(ROH).map(([id, x]) => {
    const takte = mitText(lies(x.noten), x.text);
    const voll = taktLaenge(x.takt);
    const erster = dauer(takte[0]);
    return [id, { ...x, id, takte, voll, auftakt: erster < voll ? erster : 0 }];
  })
);
export const lied = (id) => LIEDER[id];
export const alsTitel = (l) => `„${l.titel}“`;

// Für „Dreier oder Vierer?“. „Stille Nacht“ gehört nicht dazu: 6/8 und langsames 3/4 kann man nicht sicher hören
export const DREIER = ['grosser-gott', 'lobe-den-herren', 'amazing-grace', 'kommt-ein-vogel', 'gedanken-frei', 'kuckuck', 'sternlein', 'macht-hoch', 'geburtstag'].map(lied);
export const VIERER = ['bruder-jakob', 'alle-jahre-wieder', 'haenschen-klein', 'entchen', 'weihnachtsmann', 'freude-schoener', 'tochter-zion', 'der-mond', 'fuchs', 'vom-himmel-hoch', 'kinderlein'].map(lied);
export const WIEGEND = ['stille-nacht', 'leise-rieselt'].map(lied);
export const MIT_BOEGEN = ['grosser-gott', 'grosser-gott-2', 'tochter-zion', 'sternlein'].map(lied);

// ---------- Noten ----------

// Die ersten Takte eines Lieds. Der letzte ist um den Auftakt kürzer, wie im Notenblatt.
// text: Silben mitnehmen, boegen: Bindebogen, wo eine Silbe mehrere Töne hat
export function anfang(l, zahl, { text = false, boegen = false } = {}) {
  const takte = l.takte.slice(0, zahl + (l.auftakt ? 1 : 0)).map((t) => t.map((n) => ({ ...n })));
  if (l.auftakt && dauer(takte.at(-1)) === l.voll) {
    const kurz = [];
    let rest = l.voll - l.auftakt;
    for (const n of takte.at(-1)) {
      if (rest <= 0) break;
      kurz.push({ ...n, d: Math.min(n.d, rest) });
      rest -= n.d;
    }
    takte[takte.length - 1] = kurz;
  }
  if (boegen)
    takte.forEach((t) =>
      t.forEach((n, i) => {
        if (n.silbe !== '_') return;
        if (t[i - 1].silbe !== '_') t[i - 1].auf = true;
        if (t[i + 1]?.silbe !== '_') n.zu = true;
      })
    );
  takte.flat().forEach((n) => (!text || n.silbe === '_') && delete n.silbe);
  return takte;
}

// Nur Viertel, Halbe und längere Noten: So kann ein Lied schon vor dem Thema „Achtel“ im Bild stehen
export const ohneAchtel = (takte) => takte.flat().every((n) => Number.isInteger(n.d));

// In die Lage der Stimme setzen, ohne Vorzeichen, also nur um Oktaven. null: liegt für diese Stimme nicht gut
export function inLage(k, takte) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  const dias = takte.flat().filter((n) => !n.pause).map((n) => n.dia);
  const zuviel = (s) => Math.max(0, a - (Math.min(...dias) + s), Math.max(...dias) + s - b);
  const s = [-14, -7, 0, 7].sort((x, y) => zuviel(x) - zuviel(y))[0];
  return zuviel(s) <= 1 ? verschiebe(takte, s) : null;
}

// ---------- Auswahl ----------

// Ein Teil der Aufgaben einer Runde ist ein bekanntes Lied, die übrigen sind gewürfelt (null). Kein Lied kommt zweimal.
// Für dieselbe Aufgabe immer dasselbe Ergebnis, denn js/auswahl.js würfelt jede Aufgabe viele Male.
export function liedFuer(um, liste, anteil = 0.5) {
  const zahl = Math.min(liste.length, Math.ceil(um.anzahl * anteil));
  um.runde.lieder ??= mische([...mische(liste).slice(0, zahl), ...Array(Math.max(0, um.anzahl - zahl)).fill(null)]);
  return um.runde.lieder[um.nr] ?? null;
}

// ---------- Klang ----------

// Ein Lied zum Zuhören, in der Lage der Stimme. ohneBass: nur die Melodie, die 1 ist betont.
// leer: vorher Pause bis zum Taktanfang, damit Klicks und Auftakt zusammenpassen
export function liedKlang(k, l, { ohneBass = false, leer = false, tempo = l.tempo } = {}) {
  const hoehe = (n) => midi(n.dia) - midi(28); // Halbtöne über dem Grundton
  const alle = l.takte.flat().filter((n) => !n.pause).map(hoehe);
  const mitte = { S: 68, A: 65, T: 56, B: 52 }[k.stimme];
  const grund = Math.round(mitte - (Math.min(...alle) + Math.max(...alle)) / 2);
  const vor = leer && l.auftakt ? l.voll - l.auftakt : 0;
  const noten = [];
  let t = vor;
  l.takte.forEach((takt, ti) =>
    takt.forEach((n, i) => {
      const eins = i === 0 && !(ti === 0 && l.auftakt);
      if (!n.pause) noten.push({ t, d: n.d, m: grund + hoehe(n), s: eins ? 1 : ohneBass ? 0.5 : 0.7 });
      t += n.d;
    })
  );
  const spuren = [{ noten, staerke: 0.75 }];
  if (!ohneBass) {
    let tief = grund;
    while (tief > { S: 66, A: 66, T: 54, B: 50 }[k.stimme]) tief -= 12;
    const ab = vor + l.auftakt;
    B.begleitung(l.akkorde, l.voll, tief).forEach((s) => spuren.push({ ...s, noten: s.noten.filter((n) => n.t + ab < t - 1e-6).map((n) => ({ ...n, t: n.t + ab })) }));
  }
  return { spuren, tempo };
}
export const taktZahl = (l) => l.akkorde.length;
