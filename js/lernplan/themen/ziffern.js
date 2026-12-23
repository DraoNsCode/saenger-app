// Thema 7: Grundton und Ziffern. Vorzeichen kommen erst in Thema 9. Deshalb stehen hier nur Töne im Bild, die auf den
// weißen Tasten genau so klingen, wie es die Ziffer verlangt.
import { STIMMEN, midi, notenname, zufall, waehle, mische, B, notenbild, zeilenKlang, tonfolge, texte, ORDNUNG } from './gemeinsam.js';
import { vierer, lied, alsTitel, anfang, inLage, ohneAchtel, liedFuer } from '../lieder.js';

// Stufe ab dem Grundton (0 = 1, 2 = 3, -3 = tiefe 5) als Ziffer und als Wort
export const ziffer = (x) => (((x % 7) + 7) % 7) + 1;
export const ziffernwort = (x) => (x < 0 ? `tiefe ${ziffer(x)}` : x >= 7 ? `obere ${ziffer(x)}` : String(x + 1));
// Halbtöne über dem Grundton
export const halbtoene = (x, leiter = B.DUR) => leiter[((x % 7) + 7) % 7] + 12 * Math.floor(x / 7);
const passt = (grund, x) => midi(grund + x) - midi(grund) === halbtoene(x);

// Weg von der 1 zu einer Stufe
const weg = (x) => Array.from({ length: Math.abs(x) + 1 }, (_, i) => i * Math.sign(x || 1));

// Das Gerüst 1 3 5 3 1, damit man hört, wo die 1 liegt
export function geruest(grund, { leiter = B.DUR, tempo = 112 } = {}) {
  return tonfolge([0, 2, 4, 2, 0].map((x) => grund + halbtoene(x, leiter)), { dauern: [1, 1, 1, 1, 2], tempo });
}

// ---------- Welche Ziffer? ----------

function welcheZiffer(k) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (;;) {
    const grund = zufall(a, b);
    const x = waehle([1, 2, 2, 3, 4, 4, 5, 6, 7, -1, -2, -3, -3]);
    const ziel = grund + x;
    if (ziel < a || ziel > b || !passt(grund, x)) continue;
    const takte = [[{ d: 2, dia: grund, oben: '1' }, { d: 2, dia: ziel }]];
    const m = midi(grund);
    return {
      frage: 'Welche Ziffer hat die zweite Note?',
      tipp: 'Zähl ab der 1 jede Linie und jeden Zwischenraum. Unter der 1 zählst du rückwärts: 7, 6, 5.',
      bild: notenbild(k, takte, { breite: 160, scale: 1.7 }),
      optionen: texte([1, 2, 3, 4, 5, 6, 7]),
      spalten: 4,
      loesung: String(ziffer(x)),
      naheliegend: [ziffer(x + 1), ziffer(x - 1), ziffer(-x)].map(String),
      warum: `Zähl von der 1 ${x > 0 ? 'hinauf' : 'hinunter'}: ${weg(x).map(ziffer).join(', ')}.`,
      gut: x < 0 ? `Es ist die ${ziffernwort(x)}.` : null,
      nachher: tonfolge(weg(x).map((y) => m + halbtoene(y)), { dauern: weg(x).map((_, i) => (i === Math.abs(x) ? 2 : 0.75)), tempo: 100 }),
      kennung: `${grund}:${x}`,
      antwort: ziffernwort(x),
    };
  }
}

// Melodie ab einem Grundton, deren Töne auf den weißen Tasten zur Leiter passen
function weisseMelodie(k, n, mehr = {}) {
  const tief = mehr.tief ?? -2;
  const hoch = mehr.hoch ?? 5;
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (;;) {
    const grund = zufall(a - 3, b);
    const g = B.melodie(n, { tief, hoch, ende: [0, 2, 4], ...mehr });
    if (g.every((x) => grund + x >= a && grund + x <= b && passt(grund, x)) && grund >= a) return { grund, g };
  }
}
function ziffernZeile(k) {
  const { grund, g } = weisseMelodie(k, 8, { start: [0], spruenge: 0.7 });
  const takte = [g.slice(0, 4), g.slice(4)].map((t) => t.map((x) => ({ d: 1, dia: grund + x })));
  takte[0][0].oben = '1';
  return {
    art: 'beschriften',
    frage: 'Welche Ziffern haben die Noten?',
    hinweis: 'Die farbige ist gerade dran, danach kommt die nächste.',
    bild: notenbild(k, takte, { takt: '4/4', breite: 320, scale: 1.25 }),
    stellen: g.map((x, i) => ({ i, wert: String(ziffer(x)), m: midi(grund + x) })).slice(1),
    werte: ['1', '2', '3', '4', '5', '6', '7'],
    erlaubt: 1, // ein Versehen darf sein
    warum: 'Bei einem Schritt geht es eine Ziffer weiter, bei einem Sprung zählst du die Linien und Zwischenräume dazwischen mit.',
    nachher: zeilenKlang(takte),
    kennung: g.join() + grund,
  };
}

// ---------- Ziffern hören ----------

// leiter: B.DUR oder B.MOLL. Auch Thema 12 benutzt diese Übung.
export function ziffernHoeren(k, stufen, { leiter = B.DUR, optionen = null, spalten = null, tipp = null } = {}) {
  const x = waehle(stufen);
  const grund = B.grundMidi(k, Math.max(7, halbtoene(Math.max(...stufen), leiter)));
  const ton = grund + halbtoene(x, leiter);
  const hinauf = (z) => {
    const hin = weg(z).map((y) => grund + halbtoene(y, leiter));
    return tonfolge(hin, { dauern: hin.map((_, i) => (i === hin.length - 1 ? 2 : 0.8)), tempo: 100 });
  };
  return {
    frage: 'Welche Ziffer hatte der letzte Ton?',
    hinweis: 'Zuerst hörst du 1 3 5 3 1, dann einen einzelnen Ton.',
    tipp,
    klang: { folge: [{ klang: geruest(grund, { leiter }), pause: 0.7 }, { klang: tonfolge([ton], { dauern: 2.5, tempo: 88 }) }] },
    optionen: (optionen || texte(stufen.map((y) => y + 1))).map((o) => ({ ...o, hoeren: hinauf(Number(o.wert) - 1) })),
    spalten: spalten || stufen.length,
    loesung: String(x + 1),
    warum: x === 0 ? 'Es war die 1, der Grundton. Du hörst ihn noch einmal.' : `Es war die ${ziffer(x)}${x === 7 ? ', die obere 1' : ''}. Du hörst jetzt den Weg von der 1 hinauf.`,
    nachher: hinauf(x),
    kennung: `${x}:${grund}`,
    antwort: String(x),
  };
}

// ---------- Stimmt die Melodie? ----------

// weite: um wie viele Schritte der falsche Ton daneben liegt. um: Ein Teil der Zeilen ist der Anfang eines Lieds
function stimmtMelodie(k, { weite = [2, 3], takte: zahl = 2, licht = true, melodie = {}, imSprung = false, um = null } = {}) {
  const taugt = (x, takte) => !x.auftakt && ohneAchtel(takte) && !takte.flat().some((n) => n.pause) && inLage(k, takte);
  const l = um && liedFuer(um, vierer().filter((x) => taugt(x, anfang(x, zahl))));
  const vorlage = l && inLage(k, anfang(l, zahl));
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (;;) {
    const rhythmus = vorlage ? vorlage.map((t) => t.map(({ d }) => ({ d }))) : Array.from({ length: zahl }, (_, i) => (i === zahl - 1 ? waehle([B.r(1, 1, 2), B.r(2, 2)]) : waehle([B.r(1, 1, 1, 1), B.r(1, 1, 2), B.r(2, 1, 1), B.r(1, 1, 1, 1)])));
    const n = B.anzahlToene(rhythmus);
    const grund = B.grundton(k, { hoch: 5 });
    const g = vorlage ? vorlage.flat().map((x) => x.dia) : B.melodie(n, { hoch: 5, ende: [0, 2, 4], spruenge: 0.8, ...melodie }).map((x) => x + grund);
    let stellen = g.map((_, i) => i).slice(1);
    if (imSprung) stellen = stellen.filter((i) => Math.abs(g[i] - g[i - 1]) >= 3);
    if (!stellen.length) continue;
    const i = waehle(stellen);
    const neu = g[i] + waehle(weite) * waehle([1, -1]);
    if (neu < a || neu > b || neu === g[i - 1] || Math.abs(neu - g[i - 1]) > 5) continue;
    const takte = B.singe(rhythmus, g);
    const anders = B.singe(rhythmus, g.map((x, j) => (j === i ? neu : x)));
    const klang = zeilenKlang(anders, { tempo: 92, ein: 4, takt: 4 });
    if (!licht) klang.spuren = klang.spuren.map((s) => ({ ...s, v: null }));
    const text = `Notiert ist ein ${notenname(g[i])}, geklungen hat ein ${notenname(neu)}${Math.abs(neu - g[i]) === 7 ? ' weiter oben' : ''}: Der Ton war zu ${neu > g[i] ? 'hoch' : 'tief'}.`;
    return {
      art: 'noten',
      frage: 'Welche Note klang anders, als sie dasteht?',
      hinweis: l ? `Die Noten zeigen den Anfang von ${alsTitel(l)}.` : null,
      tipp: 'Fahr beim Hören mit dem Finger mit. Geht die Melodie hinauf, obwohl die Noten hinuntergehen, oder umgekehrt?',
      bild: notenbild(k, takte, { takt: '4/4', breite: zahl > 2 ? 330 : 290, scale: zahl > 2 ? 1.25 : 1.35, umbruch: zahl > 2 ? 2 : undefined }),
      klang,
      klangAnders: true,
      ziel: [i],
      moeglich: stellen,
      warum: `Es war die ${ORDNUNG[i] || `${i + 1}.`} Note. ${text} Jetzt hörst du die Zeile richtig.`,
      gut: text,
      nachher: zeilenKlang(takte, { tempo: 92 }),
      kennung: `${g.join()}:${i}:${neu}`,
      antwort: String(i),
    };
  }
}

export default {
  id: 'ziffern',
  teil: 'B',
  titel: 'Grundton und Ziffern',
  ziel: 'Du findest von der 1 aus die anderen Töne, auf dem Blatt und mit dem Ohr.',
  stationen: [
    {
      id: 'welche-ziffer',
      titel: 'Welche Ziffer?',
      was: 'Die 1 ist eingezeichnet. Welche Ziffer hat die andere Note?',
      wissen: [
        (k) => {
          const g = { S: 60, A: 60, T: 48, B: 48 }[k.stimme];
          // Ein Liedschluss auf der 1, einmal ohne den letzten Ton
          const l = lied('D 23 Schluss', 'lobe-den-herren', (x) => x.takte.flat().every((n) => n.pause || n.dia != null));
          const noten = l.takte.flat().filter((n) => !n.pause);
          const folge = (x) => tonfolge(x.map((n) => g + midi(n.dia) - midi(28)), { dauern: x.map((n) => n.d), tempo: 112 });
          return {
            text: ['Jedes Lied hat einen **Grundton**. Bei ihm klingt die Musik angekommen. Er heißt **1**. Diese 1 ist ein Ton, nicht der Schlag 1 beim Zählen.', `Hör ein Stück aus ${alsTitel(l)}, zuerst ohne den letzten Ton.`],
            hoeren: [
              { text: 'Noch nicht angekommen', klang: folge(noten.slice(0, -1)) },
              { text: 'Angekommen', klang: folge(noten) },
            ],
          };
        },
        (k) => {
          const c = B.grundton(k, { hoch: 7 });
          const takte = [Array.from({ length: 8 }, (_, i) => ({ d: 1, dia: c + i, unten: String(ziffer(i)) }))];
          return {
            text: 'Von der 1 aus geht es in Schritten hinauf: **1 2 3 4 5 6 7**, dann kommt wieder die 1. Das ist die **Tonleiter**.',
            bild: notenbild(k, takte, { breite: 290, scale: 1.3 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 108 }) }],
          };
        },
        (k) => {
          const c = B.grundton(k, { tief: -3, hoch: 2 });
          const takte = [[0, -1, -2, -3].map((x) => ({ d: 1, dia: c + x, unten: String(ziffer(x)) }))];
          return {
            text: 'Unter der 1 zählt man rückwärts: **tiefe 7, tiefe 6, tiefe 5**.',
            bild: notenbild(k, takte, { breite: 200, scale: 1.5 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte) }],
          };
        },
        (k) => {
          const [a, b] = STIMMEN[k.stimme].bereich;
          const c = B.grundton(k, { hoch: 4 });
          const g = c + 4 + 4 <= b + 1 ? c + 4 : Math.max(a, c - 3);
          const drei = (x) => [0, 2, 4].map((y) => ({ d: 1, dia: x + y, unten: String(y + 1) }));
          const takte = [drei(c), drei(g)];
          return {
            text: 'Die Ziffern gelten in jedem Lied, egal auf welcher Linie die 1 steht. In den Übungen ist die 1 immer eingezeichnet.',
            bild: notenbild(k, takte, { breite: 260, scale: 1.4 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte) }],
          };
        },
      ],
      neu: welcheZiffer,
      frei: [{ id: 'ziffern-zeile', titel: 'Eine ganze Zeile', was: 'Du gibst allen Noten einer Zeile ihre Ziffer.', aufgaben: 4, neu: ziffernZeile }],
    },
    {
      id: 'ziffern-hoeren',
      titel: 'Ziffern hören',
      was: 'Du hörst 1 3 5 3 1 und dann einen Ton. Welche Ziffer war es?',
      wissen: [
        (k) => {
          const c = B.grundton(k, { hoch: 4 });
          const takte = [[0, 2, 4, 2, 0].map((x) => ({ d: 1, dia: c + x, unten: String(x + 1) }))];
          return {
            text: 'Die **1**, die **3** und die **5** hört man am leichtesten heraus. Mit ihnen fangen wir an. Sing ruhig leise mit: eins, drei, fünf, drei, eins.',
            bild: notenbild(k, takte, { breite: 230, scale: 1.45 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte) }],
          };
        },
      ],
      neu: (k) => ziffernHoeren(k, [0, 2, 4], { tipp: 'Summ den letzten Ton und geh dann im Kopf in Schritten hinunter, bis du auf der 1 ankommst.' }),
      frei: [
        { id: 'ziffern-1-5', titel: 'Von 1 bis 5', was: 'Jetzt können es auch die 2 und die 4 sein.', neu: (k) => ziffernHoeren(k, [0, 1, 2, 3, 4]) },
        {
          id: 'ziffern-alle',
          titel: 'Alle Ziffern',
          was: 'Von der 1 bis zur oberen 1.',
          neu: (k) => ziffernHoeren(k, [0, 1, 2, 3, 4, 5, 6, 7], { spalten: 4, optionen: [0, 1, 2, 3, 4, 5, 6, 7].map((x) => ({ text: x === 7 ? 'obere 1' : String(x + 1), wert: String(x + 1) })) }),
        },
      ],
    },
    {
      id: 'stimmt-melodie',
      titel: 'Stimmt die Melodie?',
      was: 'Du siehst eine Zeile und hörst sie. Ein Ton klingt anders, als er dasteht.',
      neu: (k, um) => stimmtMelodie(k, { um }),
      frei: [
        { id: 'knapp-daneben', titel: 'Knapp daneben', was: 'Der falsche Ton liegt nur einen Schritt neben dem richtigen.', neu: (k, um) => ({ ...stimmtMelodie(k, { weite: [1], um }), tipp: null }) },
        { id: 'laengere-zeile', titel: 'Längere Zeile', was: 'Vier Takte statt zwei. Die Noten leuchten beim Hören nicht mehr mit.', neu: (k, um) => ({ ...stimmtMelodie(k, { takte: 4, licht: false, um }), tipp: null }) },
        {
          id: 'melodie-spruenge',
          titel: 'Mit Sprüngen',
          was: 'Der falsche Ton versteckt sich in einem Sprung.',
          ab: 'spruenge',
          neu: (k) => ({ ...stimmtMelodie(k, { weite: [1, 2], imSprung: true, melodie: { spruenge: 2.2, weit: 5 } }), tipp: null }),
        },
      ],
    },
  ],
};
