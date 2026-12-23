// Thema 6: Achtel
import { zufall, waehle, mische, B, notenbild, rhythmusbild, rhythmusKlang, rhythmusWahl, zeilenKlang, klopfAufgabe, gesamt, texte, zaehlung } from './gemeinsam.js';
import { melodieAuf } from './takt.js';

const { r } = B;

// Ein Schlag als Baustein: V Viertel, A zwei Achtel, P Viertelpause, N Achtel nach einer kurzen Pause, K kurze Note
// und kurze Pause. H ist eine Halbe und braucht zwei Schläge.
export const ZELLEN = { V: [1], A: [0.5, 0.5], P: [-1], N: [-0.5, 0.5], K: [0.5, -0.5], H: [2], L: [1.5, 0.5], G: [4], D: [3] };
export const takt = (wort) => r(...wort.split('').flatMap((z) => ZELLEN[z]));
export const laenge = (wort) => wort.split('').reduce((s, z) => s + ZELLEN[z].reduce((a, x) => a + Math.abs(x), 0), 0);
// Auf welchem Schlag (ab 1) jeder Baustein beginnt
export const beginn = (wort) => wort.split('').map((_, i) => laenge(wort.slice(0, i)) + 1);
export const verdreht = (wort) => [...new Set(Array.from({ length: 40 }, () => mische(wort.split('')).join('')))];

const einsaetze = (t) => B.klopfspur([t]).map((n) => n.t).join();

// ---------- Eins und zwei und ----------

const ZEITEN = (n) => Array.from({ length: n * 2 }, (_, i) => i / 2);

function farbigeNote(k, wort, i, { tipp = null, optionen = null, n = 4 } = {}) {
  const noten = melodieAuf(k, [takt(wort)]);
  const pos = noten[0].slice(0, i).reduce((s, x) => s + x.d, 0);
  const wert = B.silbe(pos);
  const pause = noten[0].some((x) => x.pause);
  return {
    frage: 'Wo beginnt die farbige Note?',
    tipp,
    bild: notenbild(k, noten, { takt: `${n}/4`, breite: 250, scale: 1.45, marke: [i] }),
    optionen: texte((optionen || ZEITEN(n)).map(B.silbe)),
    spalten: optionen || n === 4 ? 4 : 3,
    loesung: wert,
    naheliegend: [pos - 0.5, pos + 0.5, pos + 1].map(B.silbe),
    warum: `So zählst du: ${zaehlung(noten[0], i)}.${pause ? ' In Klammern stehen die Pausen.' : ''} Fett ist die farbige Note.`,
    nachher: zeilenKlang(noten, { tempo: 72, ein: n, takt: n, klicks: gesamt(noten) }),
    antwort: wert,
    kennung: wort + i,
  };
}
const ACHTEL = { 4: ['AVVV', 'AAVV', 'AVH', 'AAH'], 3: ['AVV', 'AAV'] };
function einsUnd(k) {
  const n = waehle([4, 4, 4, 3]);
  const wort = waehle(verdreht(waehle(ACHTEL[n])));
  const t = takt(wort);
  // Öfter eine Note auf „und“ als eine auf dem Schlag
  let pos = 0;
  const plaetze = t.map((x) => [(pos += x.d) - x.d]).flat();
  const aufUnd = plaetze.map((_, i) => i).filter((i) => plaetze[i] % 1);
  const aufSchlag = plaetze.map((_, i) => i).filter((i) => i > 1 && !(plaetze[i] % 1));
  const i = waehle(Math.random() < 0.55 || !aufSchlag.length ? aufUnd : aufSchlag);
  return farbigeNote(k, wort, i, { n, tipp: 'Zwei Achtel mit Balken teilen sich einen Schlag: Die erste bekommt die Zahl, die zweite das „und“. Eine Viertel bekommt nur eine Zahl.' });
}
function einsUndPausen(k) {
  for (;;) {
    const wort = waehle(verdreht(waehle(['NVVV', 'KVVV', 'NAVV', 'KAVV', 'NVH', 'KNVV', 'PNAV'])));
    const t = takt(wort);
    const ab = t.findIndex((x) => x.pause);
    const moeglich = t.map((_, i) => i).filter((i) => i > ab && !t[i].pause);
    if (moeglich.length) return farbigeNote(k, wort, waehle(moeglich));
  }
}
// Nach einer langen Note ist die nächste farbig
function naechsterTon(k) {
  const [vorne, lang] = waehle([[[], 1.5], [[1], 1.5], [[0.5, 0.5], 1.5], [[], 2], [[], 'bogen'], [[1], 'bogen'], [[], 2.5]]);
  const start = vorne.reduce((s, x) => s + x, 0);
  const dauer = lang === 'bogen' ? 1.5 : lang;
  const wert = start + dauer;
  const langeNoten = lang === 'bogen' ? [{ d: 1, bogen: true }, { d: 0.5 }] : lang === 2.5 ? [{ d: 2, bogen: true }, { d: 0.5 }] : r(lang);
  const rest = 4 - wert;
  const hinten = [...(rest % 1 ? [0.5] : []), ...({ 0: [], 1: [1], 2: waehle([[1, 1], [2]]) }[Math.floor(rest)])];
  const t = [...r(...vorne), ...langeNoten, ...r(...hinten)];
  const noten = melodieAuf(k, [t]);
  const i = vorne.length + langeNoten.length;
  const zeiten = [start + 1, start + 1.5, start + 2, start + 2.5].filter((x) => x < 4);
  return {
    frage: 'Wo beginnt die farbige Note?',
    hinweis: 'Zähl die lange Note davor genau ab.',
    bild: notenbild(k, noten, { takt: '4/4', breite: 250, scale: 1.45, marke: [i] }),
    optionen: texte(zeiten.map(B.silbe)),
    spalten: zeiten.length,
    loesung: B.silbe(wert),
    warum: `Die lange Note beginnt auf der ${B.silbe(start)} und dauert ${{ 1.5: 'anderthalb', 2: 'zwei', 2.5: 'zweieinhalb' }[dauer]} Schläge. Die farbige kommt also auf „${B.silbe(wert)}“.`,
    nachher: zeilenKlang(noten, { tempo: 72, ein: 4, takt: 4, klicks: 4 }),
    antwort: B.silbe(wert),
    kennung: JSON.stringify(t) + hinten,
  };
}

// ---------- Welcher Rhythmus mit Achteln? ----------

const aufzaehlen = (l) => (l.length === 1 ? String(l[0]) : `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}`);
// worte: [richtig, falsch, falsch]
export function rhythmusAus(k, worte, { tempo = 80, warum, tipp = null, breite = 220 } = {}) {
  const takte = worte.map((w) => [takt(w)]);
  const klang = rhythmusKlang(k, takte[0], { tempo });
  return {
    frage: 'Welchen Rhythmus hast du gehört?',
    tipp,
    klang,
    ...rhythmusWahl(takte, { breite, klang: (t) => rhythmusKlang(k, t, { tempo }) }),
    warum,
    nachher: klang,
    kennung: worte.join(),
    antwort: worte[0],
  };
}
function rhythmusAchtel(k, um) {
  const satz = verdreht(waehle(um.nr < 4 ? ['AVVV', 'AVH'] : ['AAVV', 'AVH', 'AAVV']));
  const worte = mische(satz).slice(0, 3);
  const wo = beginn(worte[0]).filter((_, i) => worte[0][i] === 'A');
  return rhythmusAus(k, worte, {
    tipp: 'Klopf die Schläge leise mit. Auf welchem Schlag kommen zwei schnelle Töne?',
    warum: `Die schnellen Töne kamen auf Schlag ${aufzaehlen(wo)}.`,
  });
}
function rhythmusAchtelpausen(k) {
  for (;;) {
    const satz = mische(verdreht(waehle(['NVVV', 'NAVV', 'NPVV', 'KNVV', 'NAPV', 'KAPV'])));
    const worte = B.verschiedene(3, () => waehle(satz), (w) => einsaetze(takt(w)));
    if (worte.length < 3) continue;
    const w = worte[0];
    const b = beginn(w);
    const sagen = { N: 'kam zuerst eine kurze Pause und dann der Ton', K: 'kam ein kurzer Ton und dann eine kurze Pause', P: 'war Pause' };
    const teile = w.split('').map((z, i) => (sagen[z] ? `Auf Schlag ${b[i]} ${sagen[z]}.` : null)).filter(Boolean);
    return rhythmusAus(k, worte, { warum: teile.join(' '), tempo: 76 });
  }
}

// Ein Schlag klingt anders, als er dasteht
function andererSchlag(k, um) {
  const zwei = um.nr >= 3;
  const worte = Array.from({ length: zwei ? 2 : 1 }, () => waehle(verdreht(waehle(['AVVV', 'AAVV', 'AAVV', 'AAAV']))));
  const alle = worte.join('');
  const s = zufall(1, alle.length - 1);
  const gehoert = alle.slice(0, s) + (alle[s] === 'V' ? 'A' : 'V') + alle.slice(s + 1);
  const takte = worte.map(takt);
  const gruppen = [];
  let i = 0;
  for (const z of alle) {
    gruppen.push(ZELLEN[z].map(() => i++));
  }
  const t2 = [takt(gehoert)];
  const ohneBild = rhythmusKlang(k, t2, { tempo: 76 });
  ohneBild.spuren = ohneBild.spuren.map((x) => ({ ...x, v: null }));
  const wo = zwei ? `im ${s < 4 ? 'ersten' : 'zweiten'} Takt auf Schlag ${(s % 4) + 1}` : `auf Schlag ${s + 1}`;
  return {
    art: 'noten',
    frage: 'Welcher Schlag klang anders, als er dasteht?',
    hinweis: 'Tipp auf die Note. Zwei Achtel mit Balken gehören zusammen.',
    bild: rhythmusbild(takte, { takt: '4/4', breite: zwei ? 310 : 240, scale: 1.3 }),
    klang: ohneBild,
    klangAnders: true,
    gruppen,
    ziel: [gruppen[s][0]],
    warum: `Es war ${wo}: Du hast ${alle[s] === 'V' ? 'zwei schnelle Töne gehört, da steht aber nur einer' : 'nur einen Ton gehört, da stehen aber zwei Achtel'}. Jetzt hörst du, wie es dasteht.`,
    gut: 'Jetzt hörst du, wie es dasteht.',
    nachher: rhythmusKlang(k, takte, { tempo: 76 }),
    kennung: alle + s,
    antwort: String(s % 4),
  };
}

// ---------- Klopfen ----------

const TAKTE = {
  4: ['AVVV', 'VAVV', 'VVAV', 'AAVV', 'VAAV', 'AVAV', 'HAV', 'AVH', 'VAH'],
  3: ['AVV', 'VAV', 'AAV', 'VAA', 'HV'],
};
const TAKTE_PAUSE = {
  4: ['VNVV', 'VVNV', 'NVVV', 'KVAV', 'VAKV', 'VNAV', 'AVNV', 'PNVV'],
  3: ['VNV', 'NVV', 'AKV', 'NAV', 'VKV'],
};
function schlussTakt(n, fehlt) {
  const passend = {
    4: { 0: ['AVH', 'VVH', 'HH', 'VAH'], 1: ['D', 'VH', 'AH'] },
    3: { 0: ['D', 'HV', 'AH'], 1: ['H'] },
  };
  return waehle(passend[n][fehlt]);
}
function achtelKlopfen(k, um, { pausen = false, ohneSchlag = false } = {}) {
  const n = waehle([4, 4, 3]);
  const mitAuftakt = um.nr > 0 && Math.random() < 0.4;
  const auftakt = mitAuftakt ? [waehle(['V', 'A'])] : [];
  const mitte = Array.from({ length: n === 3 ? 2 : 1 }, (_, i) => waehle(pausen && i === 0 ? TAKTE_PAUSE[n] : TAKTE[n]));
  const takte = [...auftakt, ...mitte, schlussTakt(n, mitAuftakt ? 1 : 0)].map(takt);
  return klopfAufgabe(k, takte, rhythmusbild(takte, { takt: `${n}/4`, breite: 320, scale: 1.2 }), {
    takt: `${n}/4`,
    tempo: 76,
    ohneSchlag,
    hilfe: um.hilfe,
    hinweis: mitAuftakt ? `Mit Auftakt: Dein erster Ton kommt auf der ${n}.` : null,
    tipp: 'Die App spielt den Rhythmus jetzt leise und langsamer mit. Sprich dazu: 1 und 2 und.',
    kennung: JSON.stringify(takte),
  });
}

const zaehltext = (worte) => worte.map(takt);

export default {
  id: 'achtel',
  teil: 'B',
  titel: 'Achtel',
  ziel: 'Du liest und klopfst Rhythmen mit Vierteln und Achteln.',
  stationen: [
    {
      id: 'eins-und',
      titel: 'Eins und zwei und',
      was: 'Eine Note ist farbig. Beginnt sie auf einem Schlag oder auf einem „und“?',
      wissen: [
        (k) => {
          const t = zaehltext(['VAVA']);
          ['1', '2', 'und', '3', '4', 'und'].forEach((x, i) => (t[0][i].unten = x));
          return {
            text: 'Zwei **Achtel** dauern zusammen einen Schlag. Man zählt „1 **und** 2 **und**“: Die zweite Achtel kommt auf „und“.',
            bild: rhythmusbild(t, { breite: 280, scale: 1.4 }),
            hoeren: [{ text: 'Anhören', klang: rhythmusKlang(k, t, { tempo: 72 }) }],
          };
        },
        {
          text: 'Mehrere Achtel haben oft einen gemeinsamen **Balken**. Eine einzelne hat ein **Fähnchen**.',
          bild: rhythmusbild([[{ d: 0.5 }, { d: 0.5 }], [{ d: 0.5 }]], { breite: 100, scale: 1.9, strich: false, unter: 'Links zwei Achtel mit Balken, rechts eine einzelne mit Fähnchen' }),
        },
      ],
      neu: einsUnd,
      frei: [
        {
          id: 'achtelpausen',
          titel: 'Mit Achtelpausen',
          was: 'Auch die kurze Pause hat ihren Platz beim Zählen.',
          wissen: [
            (k) => {
              const t = zaehltext(['VNVV']);
              ['1', '(2)', 'und', '3', '4'].forEach((x, i) => (t[0][i].unten = x));
              return {
                text: 'Das kleine Zeichen mit dem Häkchen ist die **Achtelpause**. Sie dauert einen halben Schlag. Hier ist Pause auf der 2, der nächste Ton kommt auf „2 und“.',
                bild: rhythmusbild(t, { breite: 270, scale: 1.4 }),
                hoeren: [{ text: 'Anhören', klang: rhythmusKlang(k, t, { tempo: 72 }) }],
              };
            },
          ],
          neu: einsUndPausen,
        },
        { id: 'naechster-ton', titel: 'Wann kommt der nächste Ton?', was: 'Nach einer langen Note ist die nächste farbig. Auf welchem Schlag oder „und“ beginnt sie?', ab: 'punkt-bogen', neu: naechsterTon },
      ],
    },
    {
      id: 'rhythmus-achtel',
      titel: 'Welcher Rhythmus mit Achteln?',
      was: 'Du hörst einen Rhythmus mit Achteln und wählst das passende Bild.',
      neu: rhythmusAchtel,
      frei: [
        { id: 'rhythmus-achtelpausen', titel: 'Mit Achtelpausen', was: 'Die Pause trifft einen Schlag oder ein „und“.', neu: rhythmusAchtelpausen },
        { id: 'anderer-schlag', titel: 'Welcher Schlag klang anders?', was: 'Du siehst nur ein Notenbild. An einem Schlag hörst du etwas anderes, den tippst du an.', neu: andererSchlag },
      ],
    },
    {
      id: 'achtel-klopfen',
      titel: 'Achtel klopfen',
      was: 'Du siehst den Rhythmus und klopfst ihn zum Schlag.',
      tippen: true,
      neu: (k, um) => achtelKlopfen(k, um),
      frei: [
        { id: 'achtel-klopfen-pausen', titel: 'Mit Pausen', was: 'Auch kurze Achtelpausen. In der Pause nicht klopfen, aber weiterzählen.', tippen: true, neu: (k, um) => achtelKlopfen(k, um, { pausen: true }) },
        { id: 'achtel-klopfen-still', titel: 'Ohne hörbaren Schlag', was: 'Nach dem Einzählen hältst du den Schlag selbst.', tippen: true, neu: (k, um) => achtelKlopfen(k, um, { ohneSchlag: true }) },
      ],
    },
  ],
};
