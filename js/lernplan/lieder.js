// Lieder für Beispiele und Aufgaben im Lernweg (Daniel, 23.12.2026): zuerst die aus dem Repertoire des Chors
// (repertoire.js, Noten privat), dazu einige allgemein bekannte Kirchenlieder. Die stehen hier. Melodien und Texte sind
// gemeinfrei, welche Lieder, hat Claude gewählt. Verglichen am 23.12.2026 mit den Notentexten der Wikipedia.
// Ist das Repertoire noch nicht geladen, kommen nur sie vor.
//
//   noten    in C-Dur, geschrieben wie in zeile.js (lies). Ein kürzerer erster Takt ist der Auftakt
//   text     Silben unter den Noten, _ heißt: noch ein Ton auf derselben Silbe. Darf kürzer sein als die Noten
//   akkorde  je voller Takt ein Akkord (wie in B.begleitung) oder eine Liste, wenn er im Takt wechselt
import { midi, mische, zufall } from '../musik.js';
import { lies, dauer, taktLaenge, verschiebe } from './zeile.js';
import { STIMMEN } from '../musik.js';
import * as B from './bauen.js';
import { repertoireLied, repertoireLieder } from './repertoire.js';

const ROH = {
  // Drei Schläge
  'grosser-gott': { titel: 'Großer Gott, wir loben dich', takt: '3/4', tempo: 112, noten: 'C2 C | C B, C | D E D | C3 | E2 E | E D C | G F E | E D z', akkorde: [0, 0, 4, 0, 0, 0, 0, 4], text: 'Gro- ßer | Gott, _ wir | lo- _ ben | dich;' },
  'grosser-gott-2': { titel: 'Großer Gott, wir loben dich', takt: '3/4', tempo: 112, noten: 'E2 E | E D C | G F E | E D z', akkorde: [0, 0, 0, 4], text: 'Herr, wir | prei- _ sen | dei- _ ne | Stär- ke.' },
  'lobe-den-herren': { titel: 'Lobe den Herren', takt: '3/4', tempo: 120, noten: 'C C G | E3/2 D/ C | B, A, G, | A, B, C | D3 | C3', akkorde: [0, 0, 4, 3, 4, 0] },
  'amazing-grace': { titel: 'Amazing Grace', takt: '3/4', tempo: 96, noten: 'G, | C2 E/ C/ | E2 D | C2 A, | G,2', akkorde: [0, 0, 3, 0] },
  sternlein: { titel: 'Weißt du, wie viel Sternlein stehen', takt: '3/4', tempo: 100, noten: 'C/ D/ | E E F/ D/ | A/ G/ G E/ G/ | G/ F/ F G/ F/ | E2', akkorde: [0, 0, 4, 0], text: 'Weißt du, | wie viel Stern- lein | ste- _ hen' },
  'macht-hoch': { titel: 'Macht hoch die Tür', takt: '3/4', tempo: 126, noten: 'E | G2 F | E2 D | C D E | D2 G | F2 F | E2 E | D C D | C2', akkorde: [0, 0, 0, 4, 4, 0, 4, 0], text: 'Macht | hoch die | Tür,' },

  // Vier Schläge
  'alle-jahre-wieder': { titel: 'Alle Jahre wieder', takt: '4/4', tempo: 112, noten: 'G3/2 A/ G F | E2 D2 | C D/ E/ F E | D3 z', akkorde: [0, [0, 4], 0, 4], text: 'Al- le Jah- re | wie- der' },
  'freude-schoener': { titel: 'Freude, schöner Götterfunken', takt: '4/4', tempo: 124, noten: 'E E F G | G F E D | C C D E | E3/2 D/ D2', akkorde: [0, 4, 0, [0, 4]], text: 'Freu- de, schö- ner | Göt- ter- fun- ken,' },
  'tochter-zion': { titel: 'Tochter Zion, freue dich', takt: '4/4', tempo: 116, noten: 'G2 E3/2 F/ | G2 C2 | D/ E/ F/ G/ F E | D4', akkorde: [0, 0, 4, 4], text: 'Toch- ter _ | Zi- on,' },
  'der-mond': { titel: 'Der Mond ist aufgegangen', takt: '4/4', tempo: 100, noten: 'C | D C F E | D2 C E | E E A G | F2 E', akkorde: [[4, 0, 3, 0], [4, 0], [0, 0, 3, 0], [4, 4, 0, 0]], text: 'Der | Mond ist auf- ge- | gan- gen,' },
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
// Ein Lied aus dem Repertoire („D 23“) oder ein allgemein bekanntes. sonst: allgemein bekannter Ersatz, solange das
// Repertoire nicht geladen ist oder das Lied dort nicht passt (zum Beispiel, weil sich die Klangfassung geändert hat)
export function lied(id, sonst = null, passt = () => true) {
  const l = repertoireLied(id) || LIEDER[id];
  return l && (!sonst || passt(l)) ? l : LIEDER[sonst];
}
export const alsTitel = (l) => `„${l.titel}“`;

// Alle Lieder in einer Taktart, das Repertoire zuerst. Nicht als feste Liste, denn das Repertoire kommt erst nach der Anmeldung.
// Für „Dreier oder Vierer?“ gehören 6/8, 6/4 und 2/2 nicht dazu: 6/8 und langsames 3/4 kann man nicht sicher hören
const NUR_BEISPIEL = ['grosser-gott-2', 'ein-ros', 'R 22', 'D 23 Schluss'];
export const alleLieder = () => [...repertoireLieder(), ...Object.values(LIEDER)];
const imTakt = (takt) => alleLieder().filter((l) => l.takt === takt && !NUR_BEISPIEL.includes(l.id));
export const dreier = () => imTakt('3/4');
export const vierer = () => imTakt('4/4');
export const wiegend = () => imTakt('6/8');
export const MIT_BOEGEN = ['grosser-gott', 'grosser-gott-2', 'tochter-zion', 'sternlein'].map((id) => LIEDER[id]);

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
  const noten = takte.flat();
  if (noten.some((n) => ![0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4].includes(n.d) || (!n.pause && n.dia == null))) return null; // nicht einfach zu zeigen
  const dias = noten.filter((n) => !n.pause).map((n) => n.dia);
  const zuviel = (s) => Math.max(0, a - (Math.min(...dias) + s), Math.max(...dias) + s - b);
  const s = [-14, -7, 0, 7].sort((x, y) => zuviel(x) - zuviel(y))[0];
  return zuviel(s) <= 1 ? verschiebe(takte, s) : null;
}

// Ein Liedanfang für die Erklärungen, unter jeder Note der Schlag, auf dem sie beginnt.
// wahl: [[Kennung, Takte, Schläge] …], es gilt das erste Lied, das da ist und dazu passt
export function gezaehlt(k, wahl) {
  for (const [id, zahl, schlaege] of wahl) {
    const l = lied(id);
    const takte = l && inLage(k, anfang(l, zahl));
    if (!takte || takte.flat().length !== schlaege.length) continue;
    takte.flat().forEach((n, i) => (n.unten = schlaege[i]));
    return { l, takte };
  }
  return null;
}

// ---------- Auswahl ----------

// Gemischt, das Repertoire vorn, die allgemein bekannten dahinter. Von diesen steht eines unter den ersten sechs
export function mischeLieder(liste) {
  const eigene = mische(liste.filter((l) => l.repertoire));
  const andere = mische(liste.filter((l) => !l.repertoire));
  if (eigene.length > 4 && andere.length) eigene.splice(zufall(0, 5), 0, andere.pop());
  return [...eigene, ...andere];
}

// Ein Teil der Aufgaben einer Runde ist ein Lied, die übrigen sind gewürfelt (null). Kein Lied kommt zweimal.
// Für dieselbe Aufgabe immer dasselbe Ergebnis, denn js/auswahl.js würfelt jede Aufgabe viele Male.
export function liedFuer(um, liste, anteil = 0.5) {
  const zahl = Math.min(liste.length, Math.ceil(um.anzahl * anteil));
  um.runde.lieder ??= mische([...mischeLieder(liste).slice(0, zahl), ...Array(Math.max(0, um.anzahl - zahl)).fill(null)]);
  return um.runde.lieder[um.nr] ?? null;
}

// ---------- Klang ----------

// Der Ton einer Stimme, der zu einem Zeitpunkt klingt
const klingt = (noten, t) => noten.find(([ab, d]) => ab <= t + 0.01 && ab + d > t + 0.01)?.[2];

// Ein Lied aus dem Repertoire: Der Sopran ist die Melodie, der Bass gibt den tiefen Ton auf der 1, Alt und Tenor klingen
// auf den übrigen Schlägen leise dazu. In der Tonart des Chorbuchs, für Männer eine Oktave tiefer.
// schlaege: Zeitpunkte im Takt in Vierteln, tief: davon die mit einem tiefen Ton
export function repertoireSpuren(k, l, { schlaege = Array.from({ length: l.voll }, (_, i) => i), tief = [0], leise = 0.7 } = {}) {
  const oktave = 'TB'.includes(k.stimme) ? -12 : 0;
  const schwer = (t) => tief.some((x) => Math.abs((((t - x) % l.voll) + l.voll) % l.voll) < 0.01);
  const melodie = l.stimmen.S.map(([t, d, m]) => ({ t, d, m: m + oktave, s: schwer(t) ? 1 : leise }));
  const bass = [];
  const akkorde = [];
  const ende = l.voll * l.zahl - l.auftakt;
  for (let takt = 0; takt < l.zahl; takt++)
    for (const x of schlaege) {
      const t = takt * l.voll + x;
      if (t >= ende - 0.01) continue;
      const da = 'BTAS'.split('').map((r) => klingt(l.stimmen[r], t));
      if (tief.includes(x)) {
        const oben = (klingt(l.stimmen.S, t) ?? l.stimmen.S[0][2]) + oktave;
        let m = da.find((y) => y != null) ?? oben;
        while (m > oben - 5) m -= 12;
        bass.push({ t, d: Math.min(tief[1] || 1, ende - t) * 0.95, m: B.hoerbar(m), s: x ? 0.7 : 1 });
      } else for (const m of new Set(da.slice(1, 3).filter((y) => y != null))) akkorde.push({ t, d: 0.5, m: B.hoerbar(m) });
    }
  return [
    { noten: melodie, staerke: 0.75 },
    { noten: bass, staerke: 0.8 },
    { noten: akkorde, staerke: 0.2 },
  ];
}

// Ein Lied zum Zuhören, in der Lage der Stimme. ohneBass: nur die Melodie, die 1 ist betont.
// leer: vorher Pause bis zum Taktanfang, damit Klicks und Auftakt zusammenpassen
export function liedKlang(k, l, { ohneBass = false, leer = false, tempo = l.tempo } = {}) {
  const vor = leer && l.auftakt ? l.voll - l.auftakt : 0;
  if (l.repertoire) {
    const spuren = repertoireSpuren(k, l, { leise: ohneBass ? 0.5 : 0.7 }).slice(0, ohneBass ? 1 : 3);
    return { spuren: spuren.map((s) => ({ ...s, noten: s.noten.map((n) => ({ ...n, t: n.t + l.auftakt + vor })) })), tempo };
  }
  const hoehe = (n) => midi(n.dia) - midi(28); // Halbtöne über dem Grundton
  const alle = l.takte.flat().filter((n) => !n.pause).map(hoehe);
  const mitte = { S: 68, A: 65, T: 56, B: 52 }[k.stimme];
  const grund = Math.round(mitte - (Math.min(...alle) + Math.max(...alle)) / 2);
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
export const taktZahl = (l) => l.zahl ?? l.akkorde.length;
