// Thema 9: Halbton, Kreuz und Be. Ab hier stehen Vorzeichen im Bild, sobald ein Ton sie braucht.
import { STIMMEN, midi, notenname, zufall, waehle, mische, B, notenbild, zeilenKlang, tonfolge, texte, lies } from './gemeinsam.js';
import { tonname, alteration, toene } from '../zeile.js';
import { ziffer, halbtoene } from './ziffern.js';

const ANZAHL = ['keine', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];
const weisseTaste = (m) => [0, 2, 4, 5, 7, 9, 11].includes(((m % 12) + 12) % 12);
// Ausschnitt der Klaviatur um zwei Töne, außen weiße Tasten
function ausschnitt(a, b) {
  let von = Math.min(a, b) - 3;
  let bis = Math.max(a, b) + 3;
  while (!weisseTaste(von)) von--;
  while (!weisseTaste(bis)) bis++;
  return { von, bis };
}

// ---------- Ganzton oder Halbton? ----------

const schritt = (a, b) => tonfolge([a, b], { dauern: [1, 2], tempo: 72 });
const NACHBARN = 'Die beiden Tasten liegen direkt nebeneinander.';

function kleinererSchritt(k, um) {
  const start = B.grundMidi(k, 3) + 1;
  const richtung = um.nr < 4 ? 1 : waehle([1, -1]);
  const optionen = mische([
    { wert: 'halb', klang: schritt(start, start + richtung) },
    { wert: 'ganz', klang: schritt(start, start + 2 * richtung) },
  ]);
  const wo = optionen[0].wert === 'halb' ? 'Der erste' : 'Der zweite';
  return {
    frage: 'Welcher Schritt ist kleiner?',
    hinweis: 'Beide beginnen mit demselben Ton.',
    tipp: 'Der kleinere klingt enger, als würde sich der Ton nur ein bisschen anlehnen. Hör beide mehrmals nacheinander.',
    optionen,
    loesung: 'halb',
    warum: `${wo} ist kleiner, ein Halbton. ${NACHBARN}`,
    gut: `Ein Halbton: ${NACHBARN}`,
    nachher: schritt(start, start + richtung),
    nachherKlavier: { namen: true, ...ausschnitt(start, start + richtung), an: [start, start + richtung] },
    kennung: `${start}:${richtung}`,
    antwort: String(optionen.findIndex((o) => o.wert === 'halb')),
  };
}
function einSchritt(k) {
  const halb = Math.random() < 0.5;
  const start = B.grundMidi(k, 3) + 1;
  const ziel = start + (halb ? 1 : 2) * waehle([1, -1]);
  return {
    frage: 'Ganzton oder Halbton?',
    klang: schritt(start, ziel),
    optionen: [
      { text: 'Ganzton', wert: 'ganz', hoeren: schritt(start, start + 2 * Math.sign(ziel - start)) },
      { text: 'Halbton', wert: 'halb', hoeren: schritt(start, start + Math.sign(ziel - start)) },
    ],
    loesung: halb ? 'halb' : 'ganz',
    warum: halb ? `Es war ein Halbton. ${NACHBARN}` : 'Es war ein Ganzton. Zwischen den beiden Tasten liegt noch eine.',
    nachher: schritt(start, ziel),
    nachherKlavier: { namen: true, ...ausschnitt(start, ziel), an: [start, ziel] },
    kennung: `${start}:${ziel}`,
    antwort: halb ? 'halb' : 'ganz',
  };
}
// Vier Töne der Tonleiter hintereinander. Nur Ausschnitte, in denen genau ein Halbton liegt
function woHalbton(k) {
  const anfang = waehle([0, 1, 2, 4, 5, 6]);
  const stufen = [0, 1, 2, 3].map((x) => anfang + x);
  const i = stufen.findIndex((x, j) => j < 3 && halbtoene(stufen[j + 1]) - halbtoene(x) === 1);
  const auf = Math.random() < 0.6;
  const grund = B.grundMidi(k, 9) - (anfang > 3 ? 7 : 0);
  const reihe = auf ? stufen : [...stufen].reverse();
  const wo = auf ? i : 2 - i;
  const m = reihe.map((x) => grund + halbtoene(x));
  const wort = ['Zwischen dem ersten und zweiten Ton', 'Zwischen dem zweiten und dritten Ton', 'Zwischen dem dritten und vierten Ton'];
  return {
    frage: 'Wo war der kleine Schritt?',
    hinweis: 'Du hörst vier Töne der Tonleiter nacheinander.',
    klang: tonfolge(m, { dauern: [1, 1, 1, 2], tempo: 76 }),
    optionen: wort.map((t, j) => ({ text: t, wert: String(j) })),
    spalten: 1,
    loesung: String(wo),
    warum: `Das waren die Töne ${reihe.map(ziffer).join(' ')}. Der Halbton liegt zwischen ${ziffer(reihe[wo])} und ${ziffer(reihe[wo + 1])}. Du hörst nur diesen Schritt.`,
    gut: `Zwischen ${ziffer(reihe[wo])} und ${ziffer(reihe[wo + 1])}.`,
    nachher: schritt(m[wo], m[wo + 1]),
    kennung: m.join(),
    antwort: String(wo),
  };
}

// ---------- Wie heißt die Note jetzt? ----------

// Gebräuchliche Namen, nach Stufe ab c
const KREUZNAMEN = [0, 1, 3, 4, 5]; // cis dis fis gis ais
const BENAMEN = [1, 2, 4, 5, 6]; // des es ges as b
const stufe = (dia) => ((dia % 7) + 7) % 7;
const ZEICHEN = { 1: 'Kreuz', '-1': 'Be', 0: 'Auflösungszeichen' };

function veraendert(k, zeichen) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (;;) {
    const vorz = waehle(zeichen);
    const dia = zufall(a, b);
    if ((vorz === 1 ? KREUZNAMEN : BENAMEN).includes(stufe(dia))) return { dia, vorz };
  }
}
function namenWahl(dia, vorz) {
  const s = stufe(dia);
  const liste = [notenname(dia)];
  if (KREUZNAMEN.includes(s)) liste.push(tonname(dia, 1));
  if (BENAMEN.includes(s)) liste.push(tonname(dia, -1));
  const nah = [dia + 1, dia - 1].flatMap((d) => [notenname(d), ...((vorz === 1 ? KREUZNAMEN : BENAMEN).includes(stufe(d)) ? [tonname(d, vorz || 1)] : [])]);
  for (const x of mische(nah)) if (liste.length < 4 && !liste.includes(x)) liste.push(x);
  return liste;
}
function noteJetzt(k) {
  const { dia, vorz } = veraendert(k, [1, -1]);
  const name = notenname(dia);
  const neu = tonname(dia, vorz);
  const takte = [[{ d: 4, dia, vorz }]];
  const ausnahme = { es: ' Bei e und a hängt man nur ein s an.', as: ' Bei e und a hängt man nur ein s an.', b: ' Das ist eine Ausnahme: nicht „hes“, sondern b.' }[neu] || '';
  return {
    frage: 'Wie heißt die Note?',
    tipp: 'Lies zuerst den Namen ohne Zeichen. Bei einem Kreuz hängst du „is“ an, bei einem Be „es“. Ausnahmen: es, as und b.',
    bild: notenbild(k, takte, { breite: 130, scale: 1.9 }),
    optionen: mische(texte(namenWahl(dia, vorz))),
    loesung: neu,
    naheliegend: [name, tonname(dia, -vorz)],
    warum: `Ein ${name} mit ${ZEICHEN[vorz]} heißt ${neu}.${ausnahme} Du hörst erst ${name}, dann ${neu}.`,
    gut: `Du hörst erst ${name}, dann ${neu}.`,
    nachher: schritt(midi(dia), midi(dia) + vorz),
    antwort: neu,
    kennung: `${dia}:${vorz}`,
  };
}
// Zwei Noten auf derselben Höhe: erst mit Vorzeichen, dann aufgelöst. Oder ein Vorzeichen am Anfang der Zeile.
function aufloesung(k) {
  const fall = waehle(['nachher', 'nachher', 'zeile', 'zeile', 'ohne']);
  if (fall === 'ohne') {
    // Das Vorzeichen am Anfang gilt, es steht kein Auflösungszeichen da
    const vz = waehle([1, -1, 2, -2]);
    const dia = waehle(Array.from({ length: 12 }, (_, i) => STIMMEN[k.stimme].bereich[0] + i).filter((d) => d <= STIMMEN[k.stimme].bereich[1] && alteration(d, vz)));
    const alt = alteration(dia, vz);
    const takte = [[{ d: 4, dia }]];
    return {
      frage: 'Wie heißt die Note?',
      bild: notenbild(k, takte, { vz, breite: 150, scale: 1.8 }),
      optionen: mische(texte(namenWahl(dia, alt))),
      loesung: tonname(dia, alt),
      warum: `Am Anfang der Zeile steht ein ${ZEICHEN[alt]} für das ${notenname(dia)}, und nichts löst es auf. Die Note heißt ${tonname(dia, alt)}.`,
      nachher: zeilenKlang(takte, { vz }),
      kennung: `o${dia}:${vz}`,
      antwort: 'ohne',
    };
  }
  if (fall === 'zeile') {
    const vz = waehle([1, -1, 2, -2]);
    const dia = waehle(Array.from({ length: 12 }, (_, i) => STIMMEN[k.stimme].bereich[0] + i).filter((d) => d <= STIMMEN[k.stimme].bereich[1] && alteration(d, vz)));
    const alt = alteration(dia, vz);
    const takte = [[{ d: 4, dia, vorz: 0 }]];
    return {
      frage: 'Wie heißt die Note?',
      bild: notenbild(k, takte, { vz, breite: 160, scale: 1.8 }),
      optionen: mische(texte(namenWahl(dia, alt))),
      loesung: notenname(dia),
      warum: `Am Anfang der Zeile steht ein ${ZEICHEN[alt]} für das ${notenname(dia)}. Das Auflösungszeichen hebt es auf: Die Note heißt wieder ${notenname(dia)}.`,
      nachher: zeilenKlang(takte, { vz }),
      kennung: `z${dia}:${vz}`,
      antwort: 'zeile',
    };
  }
  const { dia, vorz } = veraendert(k, [1, -1]);
  const takte = [[{ d: 2, dia, vorz }, { d: 2, dia, vorz: 0 }]];
  const zweite = Math.random() < 0.7;
  return {
    frage: 'Wie heißt die farbige Note?',
    bild: notenbild(k, takte, { breite: 190, scale: 1.7, marke: [zweite ? 1 : 0] }),
    optionen: mische(texte(namenWahl(dia, vorz))),
    loesung: zweite ? notenname(dia) : tonname(dia, vorz),
    warum: zweite ? `Das Auflösungszeichen hebt das ${ZEICHEN[vorz]} auf. Die Note heißt wieder ${notenname(dia)}.` : `Vor der farbigen Note steht ein ${ZEICHEN[vorz]}: Sie heißt ${tonname(dia, vorz)}.`,
    nachher: zeilenKlang(takte, { tempo: 72 }),
    kennung: `n${dia}:${vorz}:${zweite}`,
    antwort: zweite ? 'zweite' : 'erste',
  };
}

// Kurze Wendungen, in denen das Vorzeichen deutlich zu hören ist: Text in C-Notation, Stelle, Zeichen
const WENDUNGEN = [
  ['G F G2', 1, 1], ['D C D2', 1, 1], ['A G A2', 1, 1], ['E D E2', 1, 1], ['A B A2', 1, -1], ['D E D2', 1, -1], ['G A G2', 1, -1],
  ['A G F2', 2, 1], ['G A B2', 2, -1], ['C D E2', 2, -1], ['D E F G', 2, 1], ['G F E D', 2, -1], ['E F G2', 1, 1], ['A B c2', 1, -1],
];
function mitOhneKreuz(k) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (;;) {
    const [text, i, vorz] = waehle(WENDUNGEN);
    const roh = lies(text)[0];
    const lage = [-21, -14, -7, 0, 7].filter((o) => roh.every((n) => n.dia + o >= a && n.dia + o <= b));
    if (!lage.length) continue;
    const o = waehle(lage);
    const ohne = [roh.map((n) => ({ ...n, dia: n.dia + o }))];
    const mit = [ohne[0].map((n, j) => (j === i ? { ...n, vorz } : { ...n }))];
    const ist = Math.random() < 0.5;
    const klang = zeilenKlang(ist ? mit : ohne, { tempo: 80 });
    const anderer = zeilenKlang(ist ? ohne : mit, { tempo: 80 });
    const n = ohne[0][i];
    return {
      frage: 'Welches Bild hast du gehört?',
      hinweis: `Die Bilder unterscheiden sich nur durch ein ${ZEICHEN[vorz]}.`,
      klang,
      optionen: [
        { ...notenbild(k, ohne), wert: 'ohne', breite: 200, scale: 1.35 },
        { ...notenbild(k, mit), wert: 'mit', breite: 200, scale: 1.35 },
      ],
      spalten: 1,
      loesung: ist ? 'mit' : 'ohne',
      warum: `${ist ? `Mit ${ZEICHEN[vorz]}` : `Ohne ${ZEICHEN[vorz]}`}: Geklungen hat ein ${tonname(n.dia, ist ? vorz : 0)}. Du hörst zuerst das richtige Bild, dann das andere.`,
      gut: 'Du hörst noch einmal beide, zuerst das richtige.',
      nachher: { folge: [{ klang, pause: 0.8 }, { klang: anderer, ohneBild: true }] },
      kennung: `${text}:${o}:${ist}`,
      antwort: ist ? 'mit' : 'ohne',
    };
  }
}

// ---------- Welche Noten ändern sich? ----------

const ZU_VZ = { 1: 'fis', 2: 'fis und cis', 3: 'fis, cis und gis', '-1': 'b', '-2': 'b und es', '-3': 'b, es und as' };
const AUS = { 1: 'f', 2: 'f und jedes c', 3: 'f, jedes c und jedes g', '-1': 'h', '-2': 'h und jedes e', '-3': 'h, jedes e und jedes a' };
function welcheNoten(k, vz) {
  const eins = Math.abs(vz) === 1;
  const anzahl = waehle(eins ? [1, 2, 2, 3] : [2, 3, 3, 4]);
  for (;;) {
    const grund = B.grundton(k, { hoch: 7, tief: -1 });
    const n = 8;
    const g = B.melodie(n, { tief: -2, hoch: 7, ende: [0, 2, 4], start: [0, 2, 4, 5], spruenge: 1.2, weit: 3 }).map((x) => x + grund);
    const [a, b] = STIMMEN[k.stimme].bereich;
    if (g.some((x) => x < a || x > b)) continue;
    const ziel = g.map((_, i) => i).filter((i) => alteration(g[i], vz));
    if (ziel.length !== anzahl) continue;
    if (Math.abs(vz) > 1 && new Set(ziel.map((i) => stufe(g[i]))).size < 2) continue;
    const takte = [g.slice(0, 4), g.slice(4)].map((t) => t.map((dia) => ({ d: 1, dia })));
    return {
      art: 'noten',
      mehrere: true,
      frage: eins ? `Tipp auf alle Noten, die ${vz > 0 ? 'das Kreuz' : 'das Be'} verändert.` : 'Tipp auf alle Noten, die sich durch die Vorzeichen ändern.',
      hinweis: ziel.length === 1 ? 'Es ist eine Note.' : `Es sind ${ANZAHL[ziel.length]} Noten.`,
      tipp: eins ? `${vz > 0 ? 'Das Kreuz' : 'Das Be'} am Anfang steht ${vz > 0 ? 'auf dem f' : 'auf dem h'}. Such jedes ${vz > 0 ? 'f' : 'h'} in der Zeile.` : null,
      bild: notenbild(k, takte, { vz, takt: '4/4', breite: 310, scale: 1.3 }),
      ziel,
      moeglich: g.map((_, i) => i),
      warum: `Jedes ${AUS[vz]} in der Zeile ändert sich. Daraus ${eins ? 'wird' : 'werden'} ${ZU_VZ[vz]}.`,
      nachher: zeilenKlang(takte, { vz, tempo: 100 }),
      kennung: `${vz}:${g.join()}`,
      antwort: `${vz}:${ziel.length}`,
    };
  }
}
function giltNoch(k) {
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (;;) {
    const { dia, vorz } = veraendert(k, [1, 1, -1]);
    const n = 8;
    const start = dia + waehle([-2, -1, 0, 1, 2]);
    const g = [start];
    while (g.length < n) g.push(g[g.length - 1] + waehle([1, -1, 1, -1, 2, -2]));
    if (g.some((x) => x < a || x > b || (x !== dia && stufe(x) === stufe(dia)))) continue;
    const orte = g.map((_, i) => i).filter((i) => g[i] === dia);
    const imErsten = orte.filter((i) => i < 4);
    // Das Zeichen steht im ersten Takt, derselbe Ton kommt im zweiten Takt noch einmal vor
    if (!imErsten.length || !orte.some((i) => i > 3) || orte.length < 3 || imErsten[0] > 2) continue;
    const mit = imErsten.length > 2 && Math.random() < 0.5 ? imErsten[1] : imErsten[0];
    const takte = [g.slice(0, 4), g.slice(4)].map((t, ti) => t.map((x, j) => ({ d: 1, dia: x, ...(ti === 0 && j === mit ? { vorz } : {}) })));
    const ziel = toene(takte).filter((x) => x.alt).map((x) => x.i);
    const neu = tonname(dia, vorz);
    return {
      art: 'noten',
      mehrere: true,
      frage: `Welche Noten klingen als ${neu}?`,
      hinweis: 'Es können auch mehrere sein.',
      bild: notenbild(k, takte, { takt: '4/4', breite: 310, scale: 1.3 }),
      ziel,
      moeglich: g.map((_, i) => i),
      warum: `Das ${ZEICHEN[vorz]} gilt für diesen Ton ab seiner Stelle bis zum nächsten Taktstrich. ${ziel.length === 1 ? 'Danach kommt im selben Takt keine Note mehr auf dieser Höhe.' : 'Danach heißt er wieder ' + notenname(dia) + '.'}`,
      nachher: zeilenKlang(takte, { tempo: 96 }),
      kennung: `${vorz}:${g.join()}`,
      antwort: String(ziel.length),
    };
  }
}

export default {
  id: 'kreuz-be',
  teil: 'B',
  titel: 'Halbton, Kreuz und Be',
  ziel: 'Du hörst den kleinsten Schritt und weißt, was Kreuz und Be bewirken.',
  stationen: [
    {
      id: 'ganzton-halbton',
      titel: 'Ganzton oder Halbton?',
      was: 'Du hörst zwei Schritte nacheinander. Welcher ist kleiner?',
      wissen: [
        {
          text: 'Nicht alle Schritte sind gleich groß. Der kleinste heißt **Halbton**: Auf dem Klavier ist es der Weg zur direkt benachbarten Taste, egal ob schwarz oder weiß.',
          klavier: { von: 60, bis: 71, an: [64, 65] },
          hoeren: [{ text: 'Halbton, von e nach f', klang: schritt(64, 65) }],
        },
        {
          text: 'Zwei Halbtöne sind ein **Ganzton**. Dazwischen liegt noch eine Taste.',
          klavier: { von: 60, bis: 71, an: [60, 62] },
          hoeren: [{ text: 'Ganzton, von c nach d', klang: schritt(60, 62) }],
        },
        (k) => {
          const c = B.grundton(k, { hoch: 7 });
          const takte = [Array.from({ length: 8 }, (_, i) => ({ d: 1, dia: c + i, unten: String(ziffer(i)) }))];
          return {
            text: 'In der Tonleiter, die du schon kennst, sind die Schritte **3–4** und **7–1** Halbtöne, alle anderen Ganztöne.',
            bild: notenbild(k, takte, { breite: 290, scale: 1.3, marke: [2, 3, 6, 7] }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 96 }) }],
          };
        },
      ],
      neu: kleinererSchritt,
      frei: [
        { id: 'ein-schritt-hoeren', titel: 'Nur ein Schritt', was: 'Du hörst einen einzigen Schritt: Ganzton oder Halbton?', neu: einSchritt },
        { id: 'wo-halbton', titel: 'Wo war der kleine Schritt?', was: 'Vier Töne aus der Tonleiter. Zwischen welchen beiden lag der Halbton?', neu: woHalbton },
      ],
    },
    {
      id: 'note-jetzt',
      titel: 'Wie heißt die Note jetzt?',
      was: 'Du siehst eine Note mit Kreuz oder Be und nennst ihren neuen Namen.',
      wissen: [
        (k) => {
          const f = { treble: 31, bass: 24 }[STIMMEN[k.stimme].schluessel];
          const takte = [[{ d: 2, dia: f, unten: 'f' }, { d: 2, dia: f, vorz: 1, unten: 'fis' }]];
          return {
            text: 'Ein **Kreuz** macht den Ton einen Halbton höher. Man hängt „is“ an: Aus f wird **fis**, aus c wird **cis**.',
            bild: notenbild(k, takte, { breite: 190, scale: 1.7 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 72 }) }],
          };
        },
        (k) => {
          const h = { treble: 34, bass: 27 }[STIMMEN[k.stimme].schluessel];
          const takte = [[{ d: 2, dia: h, unten: 'h' }, { d: 2, dia: h, vorz: -1, unten: 'b' }]];
          return {
            text: 'Ein **Be** macht ihn einen Halbton tiefer: Aus d wird **des**, aus e wird **es**, aus a wird **as**, aus h wird **b**. Kreuz und Be heißen zusammen **Vorzeichen**.',
            bild: notenbild(k, takte, { breite: 190, scale: 1.7 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 72 }) }],
          };
        },
      ],
      neu: noteJetzt,
      frei: [
        {
          id: 'aufloesung',
          titel: 'Mit Auflösungszeichen',
          was: 'Ein drittes Zeichen kommt dazu.',
          wissen: [
            (k) => {
              const f = { treble: 31, bass: 24 }[STIMMEN[k.stimme].schluessel];
              const takte = [[{ d: 2, dia: f, vorz: 1, unten: 'fis' }, { d: 2, dia: f, vorz: 0, unten: 'f' }]];
              return {
                text: 'Das **Auflösungszeichen** hebt ein Vorzeichen wieder auf. Hier wird aus fis wieder f.',
                bild: notenbild(k, takte, { breite: 190, scale: 1.7 }),
                hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { tempo: 72 }) }],
              };
            },
            (k) => ({
              text: 'Vorzeichen können auch ganz am Anfang der Zeile stehen. Dann gelten sie für die ganze Zeile. Ein Auflösungszeichen hebt sie nur bis zum nächsten Taktstrich auf.',
              bild: notenbild(k, [[{ d: 4, dia: { treble: 31, bass: 24 }[STIMMEN[k.stimme].schluessel], unten: 'fis' }]], { vz: 1, breite: 150, scale: 1.7 }),
            }),
          ],
          neu: aufloesung,
        },
        { id: 'mit-ohne-kreuz', titel: 'Mit oder ohne Vorzeichen?', was: 'Eine kurze Stelle erklingt. Zwei Bilder unterscheiden sich nur durch ein Vorzeichen.', neu: mitOhneKreuz },
      ],
    },
    {
      id: 'welche-noten',
      titel: 'Welche Noten ändern sich?',
      was: 'Am Anfang der Zeile steht ein Vorzeichen. Du tippst alle Noten an, für die es gilt.',
      wissen: [
        (k) => {
          const f = { treble: 31, bass: 24 }[STIMMEN[k.stimme].schluessel];
          const takte = [[{ d: 1, dia: f + 1 }, { d: 1, dia: f }, { d: 1, dia: f + 1 }, { d: 1, dia: f + 2 }], [{ d: 1, dia: f + 1 }, { d: 1, dia: f }, { d: 2, dia: f + 1 }]];
          return {
            text: 'Vorzeichen **am Anfang der Zeile** gelten für alle Noten dieses Namens, egal wie hoch oder tief sie stehen. Hier steht das Kreuz auf dem f. Jedes f wird zum fis.',
            bild: notenbild(k, takte, { vz: 1, takt: '4/4', breite: 290, scale: 1.35, marke: [1, 5] }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte, { vz: 1 }) }],
          };
        },
      ],
      neu: (k) => welcheNoten(k, waehle([1, 1, -1])),
      frei: [
        { id: 'mehrere-vorzeichen', titel: 'Mehrere Vorzeichen', was: 'Am Anfang der Zeile stehen zwei oder drei.', neu: (k) => ({ ...welcheNoten(k, waehle([2, -2, 2, -2, 3, -3])), tipp: null }) },
        {
          id: 'gilt-noch',
          titel: 'Gilt es hier noch?',
          was: 'Ein Vorzeichen steht mitten im Takt. Welche Noten danach betrifft es?',
          wissen: [
            (k) => {
              const f = { treble: 31, bass: 24 }[STIMMEN[k.stimme].schluessel];
              const takte = [[{ d: 1, dia: f, vorz: 1, unten: 'fis' }, { d: 1, dia: f + 1 }, { d: 1, dia: f, unten: 'fis' }, { d: 1, dia: f + 1 }], [{ d: 2, dia: f, unten: 'f' }, { d: 2, dia: f - 1 }]];
              return {
                text: 'Steht ein Vorzeichen **direkt vor einer Note**, gilt es nur bis zum nächsten **Taktstrich**. So lange gilt es auch für spätere Noten auf derselben Höhe.',
                bild: notenbild(k, takte, { takt: '4/4', breite: 290, scale: 1.35 }),
                hoeren: [{ text: 'Anhören', klang: zeilenKlang(takte) }],
              };
            },
          ],
          neu: giltNoch,
        },
      ],
    },
  ],
};
