// Thema 11: Schnelle Noten und 6/8-Takt
import { waehle, mische, zufall, B, notenbild, rhythmusbild, rhythmusKlang, rhythmusWahl, zeilenKlang, klopfAufgabe, gesamt, schlagLaenge, taktLaenge } from './gemeinsam.js';
import { wiegend, lied, alsTitel, liedFuer, repertoireSpuren } from '../lieder.js';

const { r } = B;

// Bausteine je Schlag: A zwei Achtel, S vier Sechzehntel, T Triole, P Achtel mit Punkt und Sechzehntel, V Viertel, H Halbe
const ZELLEN = { A: [0.5, 0.5], S: [0.25, 0.25, 0.25, 0.25], T: [1 / 3, 1 / 3, 1 / 3], P: [0.75, 0.25], V: [1], H: [2], K: [0.5, 0.25, 0.25] };
const takt = (wort) => r(...wort.split('').flatMap((z) => ZELLEN[z]));

// ---------- Zwei, drei oder vier? ----------

const MENGE = { 2: 'Zwei: Achtel', 3: 'Drei: Triole', 4: 'Vier: Sechzehntel' };
const ZELLE_ZU = { 1: 'V', 2: 'A', 3: 'T', 4: 'S' };

function zweiDreiVier(k) {
  const n = waehle([2, 3, 4]);
  const klang = rhythmusKlang(k, [takt(ZELLE_ZU[n].repeat(4))], { tempo: waehle([56, 60, 64]), laut: true });
  return {
    frage: 'Wie viele Töne kommen auf einen Schlag?',
    tipp: 'Sprich zu jedem Schlag ein Wort mit. Passt „Ap-fel“, „A-na-nas“ oder „Scho-ko-la-de“?',
    klang,
    optionen: [2, 3, 4].map((x) => ({ text: MENGE[x], wert: String(x) })),
    spalten: 1,
    loesung: String(n),
    warum: `Es waren ${{ 2: 'zwei gleich lange Töne je Schlag, also Achtel', 3: 'drei gleich lange Töne je Schlag, also Triolen', 4: 'vier gleich lange Töne je Schlag, also Sechzehntel' }[n]}.`,
    nachher: klang,
    kennung: `${n}:${klang.tempo}`,
    antwort: String(n),
  };
}
function wechselImTakt(k) {
  const [grund, neu] = waehle([[1, 2], [1, 3], [2, 4], [2, 3], [1, 4], [2, 4]]);
  const s = zufall(1, 3);
  const wort = [0, 1, 2, 3].map((i) => ZELLE_ZU[i === s ? neu : grund]).join('');
  const klang = rhythmusKlang(k, [takt(wort)], { tempo: 60, laut: true });
  const wie = { 2: 'zwei', 3: 'drei', 4: 'vier' };
  return {
    frage: 'Auf welchem Schlag kommen mehr Töne?',
    hinweis: 'Zähl mit: 1, 2, 3, 4.',
    klang,
    optionen: [1, 2, 3].map((i) => ({ text: String(i + 1), wert: String(i) })),
    spalten: 3,
    loesung: String(s),
    warum: `Auf der ${s + 1} waren es ${wie[neu]} Töne${grund === 1 ? ', sonst nur einer' : ', sonst nur zwei'}.`,
    gut: `Auf der ${s + 1} waren es ${wie[neu]} Töne.`,
    nachher: klang,
    kennung: wort,
    antwort: String(s),
  };
}

// ---------- Lang, kurz ----------

// Zwei Schläge haben je zwei Töne, gleich lang (A) oder punktiert (P). Die Bilder unterscheiden sich nur darin.
function langKurz(k, um) {
  const form = waehle(um.nr < 4 ? ['xxVV', 'xVxV'] : ['xxVV', 'xVxV', 'VxxV', 'xxxV']);
  const n = form.split('x').length - 1;
  const alle = Array.from({ length: 2 ** n }, (_, i) => {
    let j = 0;
    return form.replace(/x/g, () => ((i >> j++) & 1 ? 'P' : 'A'));
  });
  const richtig = waehle(alle.filter((w) => w.includes('P')));
  const worte = [richtig, ...mische(alle.filter((w) => w !== richtig)).slice(0, 2)];
  const klang = rhythmusKlang(k, [takt(richtig)], { tempo: 58 });
  const auf = (z) => richtig.split('').map((x, i) => (x === z ? i + 1 : 0)).filter(Boolean);
  const aufzaehlung = (l) => (l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`);
  return {
    frage: 'Welchen Rhythmus hast du gehört?',
    tipp: 'Zwei gleich lange Töne klingen wie Gehen, lang und kurz klingt wie Hüpfen. Auf welchem Schlag wird gehüpft?',
    klang,
    ...rhythmusWahl(worte.map((w) => [takt(w)]), { breite: 230, klang: (t) => rhythmusKlang(k, t, { tempo: 58 }) }),
    warum: `Lang, kurz kam auf Schlag ${aufzaehlung(auf('P'))}.${auf('A').length ? ` Auf Schlag ${aufzaehlung(auf('A'))} waren die zwei Töne gleich lang.` : ''}`,
    nachher: klang,
    kennung: worte.join(),
    antwort: richtig,
  };
}

// Wörter geben den Rhythmus vor
const WORTE = { V: [['Brot'], ['Milch'], ['Tee'], ['Käs']], A: [['Ap-', 'fel'], ['Nu-', 'deln'], ['Sup-', 'pe'], ['Ku-', 'chen']], S: [['Scho-', 'ko-', 'la-', 'de'], ['Ma-', 'ka-', 'ro-', 'ni'], ['Ap-', 'fel-', 'ku-', 'chen'], ['But-', 'ter-', 'bre-', 'zel']], H: [['Brei'], ['Reis']] };
const WORTFOLGEN = ['ASVV', 'SAVV', 'VSAV', 'SVAV', 'ASAV', 'VASV', 'SSVV', 'AASV'];
function schnellKlopfen(k, um) {
  const wort = waehle(um.hilfe ? WORTFOLGEN.slice(0, 4) : WORTFOLGEN);
  const schon = new Set();
  const takte = [takt(wort)];
  let i = 0;
  wort.split('').forEach((z) => {
    const w = waehle(WORTE[z].filter((x) => !schon.has(x)));
    schon.add(w);
    w.forEach((s) => (takte[0][i++].silbe = s));
  });
  return klopfAufgabe(k, takte, rhythmusbild(takte, { takt: '4/4', breite: 330, scale: 1.25 }), {
    takt: '4/4',
    tempo: 56,
    hilfe: um.hilfe,
    toleranz: 0.13,
    frage: 'Sprich die Wörter und klopf dazu.',
    hinweis: 'Jedes Wort dauert genau einen Schlag. Eine Silbe, ein Klopfen.',
    kennung: wort,
  });
}
// Synkopen: Ein Ton beginnt zwischen zwei Schlägen und klingt über den nächsten hinweg
const SYNKOPEN = [r(0.5, 1, 0.5, 1, 1), r(0.5, 1, 0.5, 2), r(1, 0.5, 1, 0.5, 1), r(1, 1, 0.5, 1, 0.5), r(0.5, 1, 0.5, 0.5, 0.5, 1)];
function gegenDenSchlag(k, um) {
  const takte = [waehle(SYNKOPEN), waehle([r(2, 2), r(1, 1, 2), r(4), r(1, 1, 1, -1)])];
  return klopfAufgabe(k, takte, rhythmusbild(takte, { takt: '4/4', breite: 320, scale: 1.3 }), { takt: '4/4', tempo: 72, hilfe: um.hilfe, kennung: JSON.stringify(takte) });
}

// ---------- Wo fällt der Schlag hin? ----------

// Je Taktart, was in einen Schlag passt
const JE_SCHLAG = {
  '6/8': [[0.5, 0.5, 0.5], [1, 0.5], [1.5], [1, 0.5]],
  '9/8': [[0.5, 0.5, 0.5], [1, 0.5], [1.5], [1, 0.5]],
  '12/8': [[0.5, 0.5, 0.5], [1, 0.5], [1.5]],
  '6/4': [[1, 1, 1], [2, 1], [3]],
  '2/2': [[1, 1], [2], [1.5, 0.5], [1, 0.5, 0.5]],
};
const WERT = { 1.5: 'drei Achtel', 3: 'drei Viertel', 2: 'eine Halbe' };
const ZAHLWORT = ['', 'einen', 'zwei', 'drei', 'vier'];

// Takte aus Schlägen. lang: im ersten oder zweiten Takt klingt eine Note über einen Schlag hinweg
function schlagTakte(art, { zahl = 1, lang = false } = {}) {
  const je = schlagLaenge(art);
  const n = Math.round(taktLaenge(art) / je);
  for (;;) {
    const takte = Array.from({ length: zahl }, () => Array.from({ length: n }, () => waehle(JE_SCHLAG[art])).flat());
    if (lang) takte[zufall(0, zahl - 1)] = waehle([[3], [0.5, 0.5, 1, 0.5, 0.5], [3]]);
    const flach = takte.flat();
    if (flach.length <= n || flach.length > 9) continue;
    let t = 0;
    const ziel = [];
    flach.forEach((d, i) => {
      if (Math.abs(t / je - Math.round(t / je)) < 1e-6) ziel.push(i);
      t += d;
    });
    if (ziel.length === flach.length) continue;
    return { takte: takte.map((x) => r(...x)), ziel, n, je };
  }
}
function melodieZuTakten(k, takte) {
  const t = B.grundton(k, { hoch: 4 });
  const g = B.melodie(B.anzahlToene(takte), { hoch: 4, ende: [0, 2, 4], spruenge: 0.8 });
  return B.singe(takte, g.map((x) => x + t));
}
function schlagFinden(k, art, { zahl = 1, lang = false, sagen = true } = {}) {
  const { takte, ziel, n, je } = schlagTakte(art, { zahl, lang });
  const noten = melodieZuTakten(k, takte);
  const tempo = { 1.5: 84, 3: 150, 2: 112 }[je];
  return {
    art: 'noten',
    mehrere: true,
    frage: lang ? 'Welche Noten beginnen genau auf einem Schlag?' : `Auf welche Noten fällt ein Schlag?`,
    hinweis: sagen ? `Zwei Schläge je Takt. ${lang ? 'Über eine Note geht ein Schlag hinweg.' : 'Es sind zwei Noten.'}` : 'Schau zuerst auf die Taktangabe.',
    tipp: `Zähl Achtel ab: ${WERT[je]} sind ein Schlag. Eine Viertel zählt wie zwei Achtel.`,
    bild: notenbild(k, noten, { takt: art, breite: zahl > 1 || n > 2 ? 320 : 250, scale: zahl > 1 || n > 2 ? 1.3 : 1.5 }),
    ziel,
    moeglich: noten.flat().map((_, i) => i),
    warum: `Der Takt hat ${ZAHLWORT[n]} Schläge, jeder dauert ${WERT[je]}.${lang ? ' In der langen Note klingt ein Schlag nur weiter.' : ''} Grün sind die Noten, die auf einem Schlag beginnen.`,
    nachher: zeilenKlang(noten, { tempo, ein: n, takt: n, schlag: je, klicks: Math.round(gesamt(noten) / je), laut: true }),
    kennung: art + JSON.stringify(noten),
    antwort: `${art}:${ziel.join()}`,
  };
}

// ---------- Die zwei Schläge tippen ----------

const WIEGEN = [[1, 0.5, 1, 0.5], [1.5, 1, 0.5], [0.5, 0.5, 0.5, 1.5], [1, 0.5, 0.5, 0.5, 0.5], [1.5, 1.5], [1, 0.5, 1.5]];
// Ein Auftakt klingt schon beim Einzählen, der erste Schlag zum Tippen bleibt die 1
const wiegeLied = (k, l) => repertoireSpuren(k, l, { schlaege: [0, 0.5, 1, 1.5, 2, 2.5], tief: [0, 1.5] });
// l: ein Lied im 6/8-Takt statt einer gewürfelten Melodie
function zweiSchlaege(k, um, l = liedFuer(um, wiegend())) {
  const aufgabe = (spuren, tempo) => ({
    art: 'schlag',
    frage: 'Tipp die zwei Schläge in jedem Takt.',
    tipp: 'Zähl leise: EINS-und-und ZWEI-und-und. Tipp nur bei eins und zwei. Die Fläche zählt mit.',
    zaehlen: um.hilfe,
    pulsieren: um.hilfe,
    startText: 'Antippen, dann zählt die App ein',
    anzahl: 8,
    klang: { tempo, ein: 4, takt: 2, schlag: 1.5, spuren },
    kennung: JSON.stringify(spuren[0].noten),
  });
  if (l?.repertoire) return aufgabe(wiegeLied(k, l), l.tempo);
  const folge = l ? l.akkorde : waehle(B.FOLGEN);
  const rhythmus = l ? l.takte : [0, 1, 2].map(() => r(...waehle(WIEGEN))).concat([r(3)]);
  // Die Lieder gehen bis zur tiefen 5 hinunter, deshalb liegen sie für den Bass nicht noch tiefer
  const grund = { S: 60, A: 60, T: 48, B: 48 }[k.stimme] + waehle([0, 2, 5]) - (k.stimme === 'B' && !l ? 5 : 0);
  const g = l ? l.takte.flat().map((n) => n.dia - 28) : B.melodieZu(folge, rhythmus);
  if (!l) g[g.length - 1] = waehle([0, 2, 4]);
  const leiter = (x) => grund + B.DUR[((x % 7) + 7) % 7] + 12 * Math.floor(x / 7);
  let t = 0;
  let i = 0;
  const melodie = rhythmus.flat().map((x) => {
    const n = { t, d: x.d, m: leiter(g[i++]), s: t % 1.5 === 0 ? 1 : 0.7 };
    t += x.d;
    return n;
  });
  // Tiefer Ton auf Schlag 1, leiser auf Schlag 2, dazwischen leise die Achtel: So wiegt der Takt
  const bass = [];
  const achtel = [];
  folge.forEach((s, ti) => {
    const b = s >= 4 ? s - 7 : s;
    const tief = (x) => grund - 12 + B.DUR[((x % 7) + 7) % 7] + 12 * Math.floor(x / 7);
    bass.push({ t: ti * 3, d: 1.4, m: B.hoerbar(tief(b)), s: 1 }, { t: ti * 3 + 1.5, d: 1.4, m: B.hoerbar(tief(b + 4) > grund ? tief(b) : tief(b + 4)), s: 0.7 });
    for (const [versatz, stufe] of [[0.5, 2], [1, 4], [2, 2], [2.5, 4]]) achtel.push({ t: ti * 3 + versatz, d: 0.45, m: tief(b + stufe) + 12 });
  });
  const spuren = [{ noten: melodie, staerke: 0.75 }, { noten: bass, staerke: 0.7 }, { noten: achtel, staerke: 0.18 }];
  return aufgabe(spuren, l ? l.tempo : um.hilfe ? 84 : waehle([87, 93, 99]));
}
function sechsachtelKlopfen(k, um) {
  const takte = [r(...waehle(WIEGEN.filter((x) => x.length > 2))), r(...waehle([[1.5, 1.5], [3], [1, 0.5, 1.5], [1.5, 1, -0.5]]))];
  const noten = melodieZuTakten(k, takte);
  const a = klopfAufgabe(k, noten, notenbild(k, noten, { takt: '6/8', breite: 310, scale: 1.35 }), { takt: '6/8', tempo: 78, hilfe: um.hilfe, hinweis: 'Die App zählt zwei Takte ein: 1 2, 1 2.', kennung: JSON.stringify(takte) });
  a.nachher = { ...a.nachher, spuren: zeilenKlang(noten).spuren };
  return a;
}

const einzeln = (k, z, text, unter) => ({
  text,
  bild: rhythmusbild([takt(z), takt('V')], { breite: { S: 180, T: 125, P: 105 }[z], scale: 1.7, strich: false, unter }),
  hoeren: [{ text: 'Anhören', klang: { ...rhythmusKlang(k, [takt(`${z}V${z}V`)], { tempo: 60, laut: true }), spuren: rhythmusKlang(k, [takt(`${z}V${z}V`)]).spuren.map((s) => ({ ...s, v: null })) } }],
});

// Erklärkarte zu einer Taktart: ein Takt mit den Schlägen darunter. zeichen: andere Schreibweise der Taktangabe
function taktKarte(k, art, text, dauern, zeichen = null) {
  const g = B.grundton(k, { hoch: 4 });
  const je = schlagLaenge(art);
  let t = 0;
  const takte = [
    dauern.map((d, i) => {
      const n = { d, dia: g + [0, 1, 2, 4, 3, 2][i] };
      if (t % je === 0) n.unten = String(t / je + 1);
      t += d;
      return n;
    }),
  ];
  const bild = notenbild(k, takte, { takt: art, breite: 260, scale: 1.4 });
  if (zeichen) bild.abc = bild.abc.replace(`M:${art}`, `M:${zeichen}`);
  const n = Math.round(t / je);
  return { text, bild, hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: { 1.5: 84, 3: 150, 2: 112 }[je], ein: n, takt: n, schlag: je, klicks: n, laut: true }) }] };
}

export default {
  id: 'schnell',
  teil: 'C',
  titel: 'Schnelle Noten und 6/8-Takt',
  ziel: 'Du erkennst schnelle Noten und fühlst den 6/8-Takt.',
  stationen: [
    {
      id: 'zwei-drei-vier',
      titel: 'Zwei, drei oder vier?',
      was: 'Der Schlag läuft, dazu kommen Töne. Wie viele kommen auf einen Schlag?',
      wissen: [
        (k) => einzeln(k, 'S', 'Vier **Sechzehntel** dauern zusammen einen Schlag. Sie haben zwei Balken.', 'Links vier Sechzehntel, rechts eine Viertel'),
        (k) => einzeln(k, 'T', 'Eine **Triole** teilt den Schlag in drei gleiche Teile. Man erkennt sie an der kleinen 3.', 'Links eine Triole, rechts eine Viertel'),
      ],
      neu: zweiDreiVier,
      frei: [{ id: 'wechsel-im-takt', titel: 'Wechsel im Takt', was: 'Auf welchem Schlag kommen plötzlich mehr Töne?', neu: wechselImTakt }],
    },
    {
      id: 'lang-kurz',
      titel: 'Lang, kurz',
      was: 'Ein Rhythmus mit punktierten Achteln erklingt. Welches Bild passt?',
      wissen: [
        (k) => einzeln(k, 'P', 'Eine **Achtel mit Punkt** und eine **Sechzehntel** ergeben zusammen einen Schlag: lang, kurz. Das kommt in fast jedem zweiten eurer Lieder vor.', 'Die kurze Note hat einen zweiten, kleinen Balken.'),
      ],
      neu: langKurz,
      frei: [
        { id: 'schnell-klopfen', titel: 'Schnelle Noten klopfen', was: 'Unter dem Rhythmus stehen Wörter. Du sprichst sie und klopfst dazu.', tippen: true, neu: schnellKlopfen },
        {
          id: 'gegen-den-schlag',
          titel: 'Gegen den Schlag',
          was: 'Manche Töne beginnen zwischen zwei Schlägen. Du klopfst so einen Rhythmus.',
          tippen: true,
          wissen: [
            (k) => {
              const t = [r(0.5, 1, 0.5, 1, 1)];
              ['1', 'und', '2 und', '3', '4'].forEach((x, i) => (t[0][i].unten = x));
              return {
                text: 'Manche Töne beginnen zwischen zwei Schlägen und klingen über den nächsten hinweg. Das heißt **Synkope**. Hier beginnt die zweite Note auf „1 und“ und klingt über die 2 hinweg.',
                bild: rhythmusbild(t, { breite: 280, scale: 1.4 }),
                hoeren: [{ text: 'Anhören', klang: rhythmusKlang(k, t, { tempo: 72, laut: true }) }],
              };
            },
          ],
          neu: gegenDenSchlag,
        },
      ],
    },
    {
      id: 'schlag-sechsachtel',
      titel: 'Wo fällt der Schlag hin?',
      was: 'In einem 6/8-Takt tippst du auf die Noten, bei denen die zwei Schläge liegen.',
      wissen: [
        (k) => {
          const g = B.grundton(k, { hoch: 4 });
          const takte = [[0, 1, 2, 4, 3, 2].map((x, i) => ({ d: 0.5, dia: g + x, unten: i % 3 ? undefined : String(i / 3 + 1) }))];
          return {
            text: 'Beim **6/8-Takt** zählt die 6 die Achtel. Sie bilden zwei Dreiergruppen. Meist zählt man deshalb nur **zwei Schläge**, und jeder dauert drei Achtel.',
            bild: notenbild(k, takte, { takt: '6/8', breite: 260, scale: 1.5 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 84, ein: 2, takt: 2, schlag: 1.5, klicks: 2, laut: true }) }],
          };
        },
        (k) => {
          const g = B.grundton(k, { hoch: 4 });
          const takte = [[{ d: 1, dia: g, unten: '1' }, { d: 0.5, dia: g + 1 }, { d: 1.5, dia: g + 2, unten: '2' }]];
          return {
            text: 'Drei Achtel sind so lang wie **Viertel und Achtel** zusammen oder wie eine **Viertel mit Punkt**.',
            bild: notenbild(k, takte, { takt: '6/8', breite: 230, scale: 1.5 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 84, ein: 2, takt: 2, schlag: 1.5, klicks: 2, laut: true }) }],
          };
        },
        { text: ['Ist ein Lied im 6/8-Takt sehr langsam, zählt man alle sechs Achtel.', 'Ob ein Lied im 3/4- oder im 6/8-Takt steht, kann man nicht immer hören. Schau auf die **Taktangabe**.'] },
      ],
      neu: (k) => schlagFinden(k, '6/8'),
      frei: [
        { id: 'sechsachtel-lang', titel: 'Mit langen Noten', was: 'Zwei Takte, und ein Schlag fällt mitten in eine lange Note.', neu: (k) => ({ ...schlagFinden(k, '6/8', { zahl: 2, lang: true }), tipp: null }) },
        {
          id: 'andere-taktarten',
          titel: 'Andere Taktarten',
          was: '6/4, 9/8, 12/8 und 2/2.',
          wissen: [
            (k) => taktKarte(k, '9/8', '**9/8** und **12/8** gehen wie 6/8: Drei Achtel sind ein Schlag. Ein 9/8-Takt hat also drei Schläge, ein 12/8-Takt vier.', [0.5, 0.5, 0.5, 1, 0.5, 1.5]),
            (k) => taktKarte(k, '6/4', 'Beim **6/4-Takt** dauert ein Schlag drei Viertel. Das sind zwei Schläge im Takt.', [1, 1, 1, 2, 1]),
            (k) => taktKarte(k, '2/2', 'Beim **2/2-Takt** dauert ein Schlag eine Halbe. Das sind auch zwei Schläge im Takt. Oft steht dafür ein durchgestrichenes C.', [1, 1, 2], 'C|'),
          ],
          neu: (k) => ({ ...schlagFinden(k, waehle(['9/8', '12/8', '6/4', '2/2']), { sagen: false }), tipp: null }),
        },
      ],
    },
    {
      id: 'zwei-schlaege',
      titel: 'Die zwei Schläge tippen',
      was: 'Eine Melodie im 6/8-Takt läuft, und du tippst zwei Schläge je Takt.',
      tippen: true,
      wissen: [
        (k) => {
          const l = lied('D 89', 'stille-nacht');
          return {
            text: 'Im 6/8-Takt **wiegt** die Musik hin und her. Wieg beim Hören mit: nach links bei der 1, nach rechts bei der 2. Beim Tippen zählst du nur diese zwei.',
            hoeren: [{ text: `${alsTitel(l)} anhören`, klang: { ...zweiSchlaege(k, { hilfe: false }, l).klang, ein: 0, klicks: 8, laut: true } }],
          };
        },
      ],
      neu: (k, um) => zweiSchlaege(k, um),
      frei: [{ id: 'sechsachtel-klopfen', titel: 'Den Rhythmus klopfen', was: 'Nicht nur die zwei Schläge, sondern jede Note der Melodie.', tippen: true, neu: sechsachtelKlopfen }],
    },
  ],
};
