// Thema 3: Der Takt
import { midi, waehle, mische, B, notenbild, zeilenKlang, gesamt, zaehlung, toene, zahlen } from './gemeinsam.js';
import { alleLieder, dreier, vierer, lied, alsTitel, anfang, gezaehlt, inLage, ohneAchtel, mischeLieder, liedFuer, liedKlang, taktZahl } from '../lieder.js';

const { r } = B;

// ---------- Dreier oder Vierer? ----------

// Auf der 1 oft ein langer Ton, so hört man den Takt
const RHYTHMEN = {
  3: [r(2, 1), r(2, 1), r(1, 1, 1), r(3)],
  4: [r(2, 1, 1), r(2, 2), r(1, 1, 1, 1), r(3, 1), r(2, 1, 1)],
};
const dreiOderVier = (n, mehr) => ({
  frage: 'Wie viele Schläge hat jeder Takt?',
  tipp: 'Klopf bei jedem tiefen Ton auf den Tisch, das ist die 1. Zähl, wie viele Schläge bis zum nächsten tiefen Ton vergehen.',
  optionen: [{ text: 'Drei', wert: '3' }, { text: 'Vier', wert: '4' }],
  loesung: String(n),
  ...mehr,
});
const ZAEHLT = { 3: 'drei: 1 2 3, 1 2 3', 4: 'vier: 1 2 3 4, 1 2 3 4' };
// Von acht Aufgaben sind sechs Lieder, die meisten aus dem Repertoire (Daniel, 23.12.2026). Jede vierte ist ein
// unbekanntes Stück: Da hilft kein Wiedererkennen. In einer Runde kommt kein Lied zweimal.
function dreierVierer(k, um, { nurMelodie = false } = {}) {
  const n = waehle([3, 4]);
  if (um.nr % 4 === 3) return stueck(k, n, { nurMelodie });
  const l = (um.runde.reihen ??= { 3: mischeLieder(dreier()), 4: mischeLieder(vierer()) })[n][um.nr];
  if (!l) return stueck(k, n, { nurMelodie });
  return dreiOderVier(n, {
    klang: liedKlang(k, l, { ohneBass: nurMelodie }),
    warum: `Es waren ${ZAEHLT[n]}. Das Lied heißt ${alsTitel(l)}. Jetzt tickt der Schlag mit, auf der 1 etwas heller.`,
    gut: `${alsTitel(l)}. Jetzt tickt der Schlag mit, auf der 1 etwas heller.`,
    // Der Schlag beginnt auf der 1 davor, ein Auftakt kommt dann an seiner richtigen Stelle
    nachher: { ...liedKlang(k, l, { ohneBass: nurMelodie, leer: true }), klicks: n * (taktZahl(l) + (l.auftakt ? 1 : 0)), laut: true, takt: n },
    kennung: l.id,
  });
}
// Ein gewürfeltes Stück aus vier Takten
function stueck(k, n, { nurMelodie = false } = {}) {
  const folge = waehle(B.FOLGEN);
  const rhythmus = [0, 1, 2].map(() => waehle(RHYTHMEN[n])).concat([r(n)]);
  if (nurMelodie) rhythmus[0] = waehle(RHYTHMEN[n].filter((x) => x[0].d >= 2));
  const g = B.melodieZu(folge, rhythmus);
  g[g.length - 1] = waehle([0, 2, 4]);
  const grund = { S: 60, A: 60, T: 48, B: 48 }[k.stimme] + waehle([0, 2, 5]) - (k.stimme === 'B' ? 5 : 0);
  const leiter = (x) => grund + B.DUR[x % 7] + 12 * Math.floor(x / 7);
  let t = 0;
  let i = 0;
  const melodie = rhythmus.flatMap((takt) =>
    takt.map((x, j) => {
      const note = { t, d: x.d, m: leiter(g[i++]), s: j === 0 ? 1 : nurMelodie ? 0.5 : 0.7 };
      t += x.d;
      return note;
    })
  );
  const klang = { spuren: [{ noten: melodie, staerke: 0.75 }, ...(nurMelodie ? [] : B.begleitung(folge, n, grund))], tempo: waehle([108, 116, 124]) };
  return dreiOderVier(n, {
    klang,
    warum: `Es waren ${ZAEHLT[n]}. Jetzt tickt der Schlag mit, auf der 1 etwas heller.`,
    gut: 'Jetzt tickt der Schlag mit, auf der 1 etwas heller.',
    nachher: { ...klang, klicks: n * 4, laut: true, takt: n },
    kennung: JSON.stringify(melodie),
  });
}

// ---------- Auf welchem Schlag? ----------

export function melodieAuf(k, takte, mehr = {}) {
  const g = B.melodie(B.anzahlToene(takte), { hoch: 4, ende: [0, 2, 4], spruenge: 0.8, ...mehr });
  const t = B.grundton(k, { hoch: mehr.hoch || 4, tief: mehr.tief || 0 });
  return B.singe(takte, g.map((x) => x + t));
}

// Liedanfänge aus zwei vollen Takten, nur mit Vierteln und längeren Noten
const zweiTakte = (k) => [...dreier(), ...vierer()].filter((l) => !l.auftakt && ohneAchtel(anfang(l, 2)) && inLage(k, anfang(l, 2)));
function welcherSchlag(k, { pausen = false, zwei = false, l = null } = {}) {
  const n = l ? l.voll : waehle([4, 4, 3]);
  let takte;
  let i;
  for (;;) {
    takte = l ? anfang(l, 2) : Array.from({ length: zwei ? 2 : 1 }, () => B.taktLang(n, { mind: 2, pausen: pausen ? 1 : 0 }));
    const alle = takte.flat();
    const moeglich = alle.map((_, j) => j).filter((j) => !alle[j].pause && (zwei ? j >= takte[0].length : j > 0));
    if (!moeglich.length) continue;
    i = waehle(moeglich);
    if (!pausen || alle.slice(0, i).some((x) => x.pause)) break;
  }
  const noten = l ? inLage(k, takte) : melodieAuf(k, takte);
  const ti = i < noten[0].length ? 0 : 1;
  const imTakt = i - (ti ? noten[0].length : 0);
  const pos = noten[ti].slice(0, imTakt).reduce((s, x) => s + x.d, 0);
  return {
    frage: 'Auf welchem Schlag beginnt die farbige Note?',
    hinweis: l ? `Die Noten zeigen den Anfang von ${alsTitel(l)}.` : null,
    tipp: 'Zähl von links: Eine Viertel bekommt eine Zahl, eine Halbe zwei, eine Halbe mit Punkt drei. Wo bist du bei der farbigen Note?',
    bild: notenbild(k, noten, { takt: `${n}/4`, breite: zwei ? 280 : 200, scale: zwei ? 1.3 : 1.6, marke: [i] }),
    optionen: zahlen(n),
    spalten: n,
    loesung: String(pos + 1),
    warum: `So zählst du${zwei ? ' in diesem Takt' : ''}: ${zaehlung(noten[ti], imTakt)}.${noten[ti].some((x) => x.pause) ? ' In Klammern stehen die Pausen.' : ''} Die farbige Note beginnt auf der ${pos + 1}.`,
    nachher: zeilenKlang(noten, { tempo: 84, ein: n, takt: n, klicks: gesamt(noten) }),
  };
}

// ---------- Auftakt ----------

// Ein Liedanfang: Auftakt und zwei Takte. Der letzte Takt ist um den Auftakt kürzer.
function liedanfang(k, n, auftakt) {
  const laenge = auftakt.reduce((s, x) => s + x, 0);
  const rest = n - laenge;
  const voll = [waehle(RHYTHMEN[n].slice(0, 3)), rest % 1 ? r(Math.floor(rest), -0.5) : r(rest)];
  const takte = auftakt.length ? [r(...auftakt), ...voll] : voll;
  const m = B.anzahlToene(takte);
  const t = B.grundton(k, { tief: -3, hoch: 4 });
  // Viele Lieder beginnen mit der tiefen 5 und gehen hinauf zur 1
  const anfang = auftakt.map((_, i) => (auftakt.length === 1 ? -3 : [-3, -1][i] ?? -1));
  const g = [...anfang, ...B.melodie(m - auftakt.length, { start: auftakt.length ? [0] : [0, 2, 4], hoch: 4, ende: [0, 2], spruenge: 0.8 })];
  return B.singe(takte, g.map((x) => x + t));
}
// Lieder nach Taktart und Auftakt, zum Beispiel „4:1“: vier Schläge, eine Viertel Auftakt. Achtel nur, wenn schon der
// Auftakt welche hat. Text steht nur unter den allgemein bekannten Liedern
const auftaktArt = (n, werte) => `${n}:${werte.join('+')}`;
function anfaenge(k) {
  const arten = {};
  for (const l of alleLieder()) {
    const takte = anfang(l, 2, { text: true });
    if (!(l.text || l.repertoire) || !['3/4', '4/4'].includes(l.takt) || ['grosser-gott-2', 'D 23 Schluss'].includes(l.id)) continue;
    if (!ohneAchtel(takte) && !(l.auftakt && !ohneAchtel([l.takte[0]]))) continue;
    if (inLage(k, takte)) (arten[auftaktArt(l.voll, l.auftakt ? l.takte[0].map((x) => x.d) : [])] ??= []).push(l);
  }
  return arten;
}
// Jedes Lied hat in der Runde einen Platz, so kommt keines zweimal. Ohne Lied an diesem Platz: null
function liedMitAuftakt(k, um, n, auftakt) {
  const art = auftaktArt(n, auftakt);
  um.runde.anfaenge ??= anfaenge(k);
  const zahl = Math.max(um.anzahl, 8);
  const reihe = ((um.runde.plaetze ??= {})[art] ??= mische([...mischeLieder(um.runde.anfaenge[art] || []), ...Array(zahl).fill(null)].slice(0, zahl)));
  return reihe[um.nr];
}
// Aus den möglichen Auftakten einen würfeln, am liebsten einen, zu dem es ein Lied gibt
function wuerfleAuftakt(k, um, auftakte) {
  let wahl;
  for (let i = 0; i < 4; i++) {
    const n = waehle([3, 4]);
    const auftakt = waehle(auftakte);
    wahl = { n, auftakt, l: liedMitAuftakt(k, um, n, auftakt) };
    if (wahl.l) break;
  }
  return wahl;
}
function auftaktAufgabe(k, { n, auftakt, l }, optionen) {
  const noten = l ? inLage(k, anfang(l, 2, { text: true })) : liedanfang(k, n, auftakt);
  const laenge = auftakt.reduce((s, x) => s + x, 0);
  const beginn = laenge ? n - laenge : 0;
  const wert = B.silbe(beginn);
  // Einzählen bis kurz vor den ersten Ton: drei Schläge genügen, sonst ein ganzer Takt davor.
  // Beginnt es auf „und“, klingt der erste Ton einen halben Schlag nach dem letzten Klick.
  const vor = beginn % 1;
  const bisher = Math.floor(beginn);
  const ein = bisher >= 3 ? bisher : n + bisher;
  const klang = { ...zeilenKlang(noten), tempo: 88, ein, takt: n, klicks: Math.ceil(gesamt(noten) + vor) };
  klang.spuren = klang.spuren.map((s) => ({ ...s, noten: s.noten.map((x) => ({ ...x, t: x.t + vor })) }));
  const davor = {
    0.5: 'steht nur eine Achtel, also ein halber Schlag',
    1: auftakt.length === 1 ? 'steht nur ein Schlag' : 'stehen zwei Achtel, zusammen ein Schlag',
    1.5: 'stehen eine Achtel und eine Viertel, zusammen anderthalb Schläge',
    2: auftakt.length === 1 ? 'steht eine Halbe, also zwei Schläge' : 'stehen zwei Viertel, also zwei Schläge',
  }[laenge];
  return {
    frage: 'Auf welchem Schlag beginnt das Lied?',
    hinweis: l?.repertoire ? `Die Noten zeigen den Anfang von ${alsTitel(l)}.` : null,
    tipp: `Ein Takt hat hier ${n} Schläge. Zähl vom ersten Taktstrich rückwärts: ${Array.from({ length: n }, (_, i) => n - i).join(', ')}.`,
    bild: notenbild(k, noten, { takt: `${n}/4`, breite: 290, scale: 1.3 }),
    optionen,
    spalten: optionen.length,
    loesung: wert,
    warum: laenge === 0 ? 'Schon der erste Takt ist voll. Das Lied beginnt auf der 1.' : `Vor dem ersten Taktstrich ${davor}. Das Lied beginnt auf der **${wert}**.`,
    nachher: klang,
    kennung: JSON.stringify(noten),
    antwort: `${n}:${wert}`,
  };
}

// ---------- Einsatz nach der Pause ----------

const IN_TAKT = ['', ' im zweiten Takt', ' im dritten Takt', ' im vierten Takt', ' im fünften Takt'];
// Vier ganze Takte Pause stehen im Notenblatt als ein Balken mit Zahl
const alsBalken = (abc) => abc.replace(/(z16 \| ){4}/, 'Z4 | ');

// Eine andere Stimme singt, die eigene wartet. ganze: ganze Takte Pause, dazu: Schläge Pause im Takt des Einsatzes
function einsatz(k, um, { ganze, dazu = 0, balken = false }) {
  const n = dazu === 3 || balken ? 4 : waehle([4, 4, 3]);
  const eigene = B.grundton(k, { hoch: 4 }) + waehle([0, 2, 4]);
  const ziel = ganze * n + dazu;
  const pausen = { 0: [], 1: [-1], 2: [-2], 3: [-2, -1] }[dazu];
  const takte = [...Array.from({ length: ganze }, () => [{ d: n, pause: true, ganz: true }]), [...r(...pausen), { d: n - dazu, dia: eigene }]];
  // Frauen hören eine Männerstimme und umgekehrt
  const andere = { stimme: { S: 'T', A: 'T', T: 'A', B: 'A' }[k.stimme] };
  const rhythmus = Array.from({ length: ganze + 1 }, () => waehle(RHYTHMEN[n]));
  const fremd = toene(melodieAuf(andere, rhythmus)).map((x) => ({ t: x.t, d: x.d, m: x.m, s: x.t % n === 0 ? 1 : 0.75 }));
  const bild = notenbild(k, takte, { takt: `${n}/4`, breite: balken ? 240 : 70 + 75 * (ganze + 1), scale: 1.4 });
  if (balken) bild.abc = alsBalken(bild.abc);
  const ende = ziel + n - dazu;
  const klang = { tempo: um.hilfe ? 76 : waehle([84, 92]), ein: n, takt: n, spuren: [{ noten: B.bis(fremd, ziel), staerke: 0.6, art: 'orgel' }] };
  return {
    art: 'einsatz',
    frage: 'Tipp genau dann, wenn du einsetzt.',
    hinweis: 'Im Bild steht deine Stimme. Du hörst eine andere.',
    tipp: 'Die Fläche zählt jetzt mit. Schau vorher nach, auf welcher Zahl dein Ton steht.',
    zaehlen: um.hilfe,
    bild,
    stelle: -1,
    ziel,
    wo: `der ${dazu + 1}${IN_TAKT[ganze]}`,
    klang,
    nachher: {
      ...klang,
      klicks: ende,
      spuren: [
        { noten: B.bis(fremd, ende), staerke: 0.35, art: 'orgel' },
        { noten: [{ t: ziel, d: n - dazu, m: midi(eigene), i: balken ? null : ganze + pausen.length }], v: 0, staerke: 0.9 },
      ],
    },
    nachherText: 'Ganz anhören',
    kennung: JSON.stringify([n, ganze, dazu, eigene, fremd]),
    antwort: `${n}:${ganze}:${dazu}`,
  };
}

export default {
  id: 'takt',
  teil: 'A',
  titel: 'Der Takt',
  ziel: 'Du weißt, auf welchem Schlag ihr gerade seid, und setzt richtig ein.',
  stationen: [
    {
      id: 'dreier-vierer',
      titel: 'Dreier oder Vierer?',
      was: 'Du hörst ein kurzes Stück, oft aus einem eurer Lieder. Hat jeder Takt drei oder vier Schläge?',
      wissen: [
        (k) => ({
          text: ['Mehrere Schläge bilden zusammen einen **Takt**. Der erste Schlag ist der stärkste. Hier erkennst du ihn am tiefen Ton der Begleitung.', 'Zähl mit: **1** 2 3 oder **1** 2 3 4.', 'Manche Lieder fangen kurz vor der 1 an. Beginn dann erst beim ersten tiefen Ton mit der 1.'],
          hoeren: [
            { text: `Dreier: ${alsTitel(lied('grosser-gott'))}`, klang: liedKlang(k, lied('grosser-gott')) },
            { text: `Vierer: ${alsTitel(lied('D 23', 'freude-schoener'))}`, klang: liedKlang(k, lied('D 23', 'freude-schoener')) },
          ],
        }),
      ],
      neu: (k, um) => dreierVierer(k, um),
      frei: [{ id: 'nur-melodie', titel: 'Nur die Melodie', was: 'Ohne die tiefen Töne. Die 1 ist nur noch betont und oft länger.', neu: (k, um) => ({ ...dreierVierer(k, um, { nurMelodie: true }), tipp: null }) }],
    },
    {
      id: 'welcher-schlag',
      titel: 'Auf welchem Schlag?',
      was: 'Eine Note ist farbig. Du zählst ab, auf welchem Schlag sie beginnt.',
      wissen: [
        (k) => {
          const viertel = ['1', '2', '3', '4', '1', '2', '3', '4'];
          const { l, takte } = gezaehlt(k, [['D 23', 2, viertel], ['freude-schoener', 2, viertel]]);
          return {
            text: 'Ein senkrechter Strich trennt die Takte. Nach jedem **Taktstrich** beginnt man wieder bei 1.',
            bild: notenbild(k, takte, { takt: '4/4', breite: 280, scale: 1.3, unter: alsTitel(l) }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 84, ein: 4, takt: 4, klicks: 8 }) }],
          };
        },
        {
          text: 'Am Anfang steht die **Taktangabe**. 4/4 heißt: Ein Takt hat vier Schläge, und die Viertel dauert einen Schlag. Bei 3/4 sind es drei Schläge. Statt 4/4 steht manchmal ein C.',
        },
        (k) => {
          const { takte } = gezaehlt(k, [['grosser-gott', 2, ['1', '3', '1', '2', '3']]]);
          return {
            text: 'Lange Noten brauchen mehrere Schläge. Hier beginnt die Halbe auf der 1 und klingt auch noch auf der 2. Die Viertel danach beginnt auf der **3**.',
            bild: notenbild(k, takte, { takt: '3/4', breite: 270, scale: 1.4, unter: '„Großer Gott, wir loben dich“' }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 84, ein: 3, takt: 3, klicks: 6 }) }],
          };
        },
      ],
      neu: (k) => welcherSchlag(k),
      frei: [
        { id: 'schlag-mit-pausen', titel: 'Mit Pausen', was: 'Auch Pausen brauchen ihren Platz beim Zählen.', neu: (k) => ({ ...welcherSchlag(k, { pausen: true }), tipp: null }) },
        { id: 'schlag-zwei-takte', titel: 'Zwei Takte', was: 'Nach dem Taktstrich geht es wieder mit der 1 los.', neu: (k, um) => ({ ...welcherSchlag(k, { zwei: true, l: liedFuer(um, zweiTakte(k)) }), tipp: null }) },
      ],
    },
    {
      id: 'auftakt',
      titel: 'Der Auftakt',
      was: 'Du siehst einen Liedanfang. Auf welchem Schlag beginnt er?',
      wissen: [
        (k) => {
          const { l, takte } = gezaehlt(k, [['D 90', 2, ['3', '1', '2', '3', '1']], ['der-mond', 2, ['4', '1', '2', '3', '4', '1', '3']]]);
          return {
            text: 'Viele Lieder beginnen nicht auf der 1, sondern kurz davor, mit einem **Auftakt**. So ist es bei gut der Hälfte eurer Lieder.',
            bild: notenbild(k, takte, { takt: l.takt, breite: 290, scale: 1.3, unter: `${alsTitel(l)} beginnt auf der ${l.voll}.` }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 88, ein: l.voll - 1, takt: l.voll, klicks: gesamt(takte) }) }],
          };
        },
        {
          text: 'So findest du, auf welchem Schlag ein Lied beginnt: Zähl vom ersten Taktstrich **rückwärts**. Steht davor nur eine Viertel, ist sie der letzte Schlag im Takt: im 4/4-Takt die 4, im 3/4-Takt die 3.',
        },
      ],
      neu: (k, um) => {
        const x = wuerfleAuftakt(k, um, [[1], [1], []]);
        return auftaktAufgabe(k, x, zahlen(x.n));
      },
      frei: [
        {
          id: 'auftakt-zwei',
          titel: 'Auftakt mit zwei Noten',
          was: 'Das Lied beginnt zwei Schläge vor der 1.',
          neu: (k, um) => {
            const x = wuerfleAuftakt(k, um, [[1, 1], [2], [1], []]);
            return { ...auftaktAufgabe(k, x, zahlen(x.n)), tipp: null };
          },
        },
        {
          id: 'auftakt-achtel',
          titel: 'Auftakt mit Achteln',
          was: 'Das Lied beginnt auf einem „und“ oder mit zwei Achteln.',
          ab: 'achtel',
          neu: (k, um) => {
            const x = wuerfleAuftakt(k, um, [[0.5], [0.5, 0.5], [0.5, 1]]);
            const n = x.n;
            const optionen = [n - 1.5, n - 1, n - 0.5, 0].map((x) => ({ text: B.silbe(x), wert: B.silbe(x) }));
            return { ...auftaktAufgabe(k, x, optionen), tipp: null };
          },
        },
      ],
    },
    {
      id: 'einsatz',
      titel: 'Einsatz nach der Pause',
      was: 'Eine andere Stimme singt. Du zählst mit und tippst, wenn du einsetzt.',
      tippen: true,
      wissen: [
        (k) => ({
          text: ['Steht eine **ganze Pause** allein im Takt, hast du den ganzen Takt Pause, auch im 3/4-Takt.', 'Zähl leise mit, hier 1 2 3 4. Auf der nächsten 1 kommt dein Ton.'],
          bild: notenbild(k, [[{ d: 4, pause: true, ganz: true }], [{ d: 4, dia: B.grundton(k, { hoch: 4 }) + 2, unten: '1' }]], { takt: '4/4', breite: 220, scale: 1.4 }),
        }),
        { text: 'Hast du dich verzählt? Schau zum Dirigenten: Auf der **1** geht seine Hand nach unten.' },
      ],
      neu: (k, um) => einsatz(k, um, { ganze: waehle([1, 1, 2]) }),
      frei: [
        { id: 'einsatz-mitten', titel: 'Einsatz mitten im Takt', was: 'Du setzt nicht auf der 1 ein, sondern zum Beispiel auf der 3.', tippen: true, neu: (k, um) => einsatz(k, um, { ganze: 1, dazu: waehle([1, 2, 2, 3]) }) },
        {
          id: 'einsatz-vier',
          titel: 'Vier Takte Pause',
          was: 'Lange mitzählen. Dafür steht im Notenblatt oft nur ein dicker Balken.',
          tippen: true,
          wissen: [
            (k) => {
              const bild = notenbild(k, [...Array.from({ length: 4 }, () => [{ d: 4, pause: true, ganz: true }]), [{ d: 4, dia: B.grundton(k, { hoch: 4 }) + 2 }]], { takt: '4/4', breite: 240, scale: 1.4 });
              return { text: 'Ein dicker Balken mit einer **4** darüber heißt: vier ganze Takte Pause. Zähl die Takte mit: **1** 2 3 4, **2** 2 3 4, **3** 2 3 4, **4** 2 3 4.', bild: { ...bild, abc: alsBalken(bild.abc) } };
            },
          ],
          neu: (k, um) => einsatz(k, um, { ganze: 4, balken: true }),
        },
      ],
    },
  ],
};
