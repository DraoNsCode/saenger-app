// Thema 13: Deine Stimme im Chor
import { STIMMEN, zufall, waehle, mische, B, notenbild, satzbild, tonfolge, zahlen, taktLaenge } from './gemeinsam.js';
import { tonname, alteration, toene } from '../zeile.js';
import { halbtoene } from './ziffern.js';
import { ROLLEN } from './chorblatt.js';

const name = (x) => STIMMEN[x].name;
const der = (x) => `der ${name(x)}`;
const Der = (x) => `Der ${name(x)}`;

// ---------- Den Ton behalten ----------

// Andere Musik in einer anderen Tonart. lang: mehr Töne und größere Sprünge
function ablenkung(ton, lang) {
  const grund = ton + waehle([-6, -4, -1, 1, 3, 6]);
  const n = lang ? 12 : 6;
  const g = B.melodie(n, { tief: -3, hoch: 5, start: [0, 2, 4], ende: [0, 1, 2, 4], spruenge: lang ? 2.5 : 1, weit: lang ? 5 : 2 });
  // Für den Bass nicht zu tief, für den Sopran nicht zu hoch
  const lage = g.map((x) => grund + halbtoene(x));
  const hoch = Math.min(...lage) < 40 ? 12 : Math.max(...lage) > 81 ? -12 : 0;
  const noten = g.map((x, i) => ({ t: i * 0.5, d: 0.5, m: grund + hoch + halbtoene(x) }));
  const akkorde = Array.from({ length: n / 3 }, () => waehle([0, 3, 4])).flatMap((s, i) => [0, 2, 4].map((x) => ({ t: i * 1.5, d: 1.4, m: B.hoerbar(grund - 12 + halbtoene(s + x)) })));
  return { tempo: lang ? 92 : 84, spuren: [{ noten, staerke: 0.6 }, { noten: akkorde, staerke: 0.2, art: 'orgel' }] };
}
const einTon = (m, d = 2) => tonfolge([m], { dauern: d, tempo: 76, art: 'orgel', staerke: 0.5 });
function tonBehalten(k, { lang = false, weite = [2, 3] } = {}) {
  const grund = B.grundMidi(k, 7) + 3;
  const diff = waehle([0, 0, 1, 1, -1, -1]) * waehle(weite);
  const klang = { folge: [{ klang: einTon(grund), pause: 0.5 }, { klang: ablenkung(grund, lang), pause: 0.7 }, { klang: einTon(grund + diff, 2.5) }] };
  const wert = diff === 0 ? 'gleich' : diff > 0 ? 'hoeher' : 'tiefer';
  return {
    frage: 'Ist der letzte Ton noch dein Ton?',
    hinweis: 'Merk dir den ersten Ton. Dann kommt andere Musik, danach wieder ein einzelner Ton.',
    tipp: 'Summ deinen Ton gleich nach dem Anfang leise mit und halt ihn fest, auch wenn die andere Musik spielt.',
    klang,
    optionen: [
      { text: 'Ja, es ist mein Ton', wert: 'gleich' },
      { text: 'Nein, er ist höher', wert: 'hoeher' },
      { text: 'Nein, er ist tiefer', wert: 'tiefer' },
    ],
    spalten: 1,
    loesung: wert,
    warum: `${diff === 0 ? 'Es war genau dein Ton' : `Er war ${{ 1: 'einen Halbton', 2: 'einen Ganzton', 3: 'eine kleine Terz' }[Math.abs(diff)]} ${diff > 0 ? 'höher' : 'tiefer'}`}. Du hörst beide noch einmal direkt nacheinander.`,
    nachher: { folge: [{ klang: einTon(grund, 1.5), pause: 0.15 }, { klang: einTon(grund + diff, 2) }] },
    kennung: `${grund}:${diff}`,
    antwort: wert,
  };
}
function tonSummen(k) {
  const grund = B.grundMidi(k, 7) + 3;
  return {
    art: 'singen',
    frage: 'Summ deinen Ton.',
    hinweis: 'Du hörst deinen Ton, dann andere Musik. Danach summst du deinen Ton.',
    klang: { folge: [{ klang: einTon(grund), pause: 0.5 }, { klang: ablenkung(grund, Math.random() < 0.5) }] },
    nachher: einTon(grund, 3),
    kennung: String(grund),
  };
}

// ---------- Woher kommt mein Ton? ----------

// Alle Stellen in den eigenen Sätzen, an denen eine Stimme einsetzen könnte
const speicher = {};
function stellen(stimme, art) {
  const s = `${stimme}:${art}`;
  if (speicher[s]) return speicher[s];
  const liste = [];
  for (const roh of B.SAETZE)
    for (const schritte of [0, 1, -1, 2, -2]) {
      const satz = B.transponiere(roh, schritte);
      if (!B.liegtGut(satz)) continue;
      const L = taktLaenge(satz.takt);
      const klingt = Object.fromEntries(ROLLEN.map((x) => [x, toene(satz[x], satz.vz)]));
      for (const n of klingt[stimme]) {
        if (n.t < 2) continue;
        const b = Math.floor(n.t / L + 1e-6);
        const p = n.t - b * L;
        const von = b > 0 && p < 2 ? b - 1 : b;
        if (n.t - von * L < 2) continue;
        const davor = Object.fromEntries(ROLLEN.filter((x) => x !== stimme).map((x) => [x, klingt[x].find((y) => y.t < n.t - 1e-6 && y.t + y.d >= n.t - 1e-6)]));
        const weite = (x) => (((davor[x].dia - n.dia) % 7) + 7) % 7;
        const gleich = Object.keys(davor).filter((x) => weite(x) === 0);
        const neben = Object.keys(davor).filter((x) => [1, 6].includes(weite(x)));
        const wer = art === 'gleich' ? (gleich.length === 1 ? gleich[0] : null) : gleich.length === 0 && neben.length === 1 && Math.abs(davor[neben[0]].dia - n.dia) === 1 ? neben[0] : null;
        if (wer) liste.push({ satz, von, b, p, L, note: n, davor, wer });
      }
    }
  speicher[s] = liste;
  return liste;
}
const PAUSE = { 0: [], 1: [-1], 2: [-2], 3: [-2, -1] };
function woher(k, { namen = true, art = 'gleich' } = {}) {
  const alle = stellen(k.stimme, art);
  const wer = waehle([...new Set(alle.map((x) => x.wer))]);
  const { satz, von, b, p, L, note, davor } = waehle(alle.filter((x) => x.wer === wer));
  const v = ROLLEN.indexOf(k.stimme);
  const teil = { takt: satz.takt, vz: satz.vz };
  for (const x of ROLLEN) teil[x] = satz[x].slice(von, b + 1).map((t) => t.map((n) => ({ ...n })));
  // Vor dem Einsatz hat die eigene Stimme Pause
  let t = 0;
  const rest = satz[k.stimme][b].filter((n) => {
    const ok = t >= p - 1e-6;
    t += n.d;
    return ok;
  });
  const eigene = [...Array.from({ length: b - von }, () => [{ d: L, pause: true, ganz: true }]), [...B.r(...PAUSE[p]), ...rest.map((n) => ({ ...n }))]];
  teil[k.stimme] = eigene;
  const stelle = eigene.flat().findIndex((n) => !n.pause);
  const heisst = (n) => tonname(n.dia, alteration(n.dia, satz.vz));
  const eigenerName = heisst(note);
  if (namen) {
    const beschrifte = (x, n, text) => (n[x === 'S' || x === 'T' ? 'oben' : 'unten'] = text);
    beschrifte(k.stimme, eigene.flat()[stelle], eigenerName);
    const T = note.t - von * L;
    for (const x of Object.keys(davor)) {
      let pos = 0;
      for (const n of teil[x].flat()) {
        if (pos < T - 1e-6 && pos + n.d >= T - 1e-6) beschrifte(x, n, heisst(n));
        pos += n.d;
      }
    }
  }
  const quelle = davor[wer];
  const oktave = art === 'gleich' && quelle.dia !== note.dia;
  return {
    frage: art === 'gleich' ? 'Wer singt deinen Ton direkt davor?' : 'Wer singt direkt davor einen Ton neben deinem?',
    hinweis: `Du singst ${name(k.stimme)}. Dein erster Ton ist farbig.`,
    tipp: 'Schau auf die Noten kurz vor deinem Einsatz. Bei welcher steht derselbe Name wie bei deiner?',
    bild: satzbild(teil, { breite: b > von ? 330 : 260, scale: b > von ? 1.2 : 1.35, marke: [[v, stelle]] }),
    optionen: ROLLEN.filter((x) => x !== k.stimme).map((x) => ({ text: name(x), wert: x })),
    spalten: 3,
    loesung: wer,
    warum:
      art === 'gleich'
        ? `${Der(wer)}: Seine letzte Note vor deinem Einsatz ist auch ein ${eigenerName}${oktave ? `, eine Oktave ${quelle.dia > note.dia ? 'höher' : 'tiefer'}` : ''}.`
        : `${Der(wer)} singt davor ein ${heisst(quelle)}. Dein ${eigenerName} liegt direkt ${note.dia > quelle.dia ? 'darüber' : 'darunter'}.`,
    nachher: { tempo: 72, spuren: B.satzSpuren(teil, { eigene: k.stimme }).map((s, i) => (i === ROLLEN.indexOf(wer) ? { ...s, staerke: 0.5 } : s)) },
    kennung: JSON.stringify([note, satz.S, satz.vz]),
    antwort: wer,
  };
}

// ---------- Hörst du deine Stimme? ----------

// Vier Akkorde hintereinander aus einem Satz: was auf jedem der vier Schläge klingt
function vierAkkorde() {
  const satz = B.transponiere(waehle(B.SAETZE.filter((s) => s.takt === '4/4')), waehle([0, 0, 1, -1]));
  const ab = waehle([0, 4, 8]);
  const akkorde = Object.fromEntries(
    ROLLEN.map((x) => {
      const l = toene(satz[x], 0);
      return [x, [0, 1, 2, 3].map((i) => l.find((n) => n.t <= ab + i + 1e-6 && n.t + n.d > ab + i + 1e-6).dia)];
    })
  );
  return { vz: satz.vz, akkorde };
}
// An einer Stelle singt eine Stimme einen anderen Ton
function veraendere(akkorde, x, weiten) {
  for (let versuch = 0; versuch < 60; versuch++) {
    const j = zufall(0, 3);
    const alt = akkorde[x][j];
    const neu = alt + waehle(weiten) * waehle([1, -1]);
    const [a, b] = STIMMEN[x].bereich;
    if (neu < a || neu > b) continue;
    if (ROLLEN.some((y) => y !== x && akkorde[y][j] === neu)) continue;
    if (neu === akkorde[x][j - 1] && neu === akkorde[x][j + 1]) continue;
    return { j, alt, neu };
  }
  return null;
}
const ORDNUNG = ['ersten', 'zweiten', 'dritten', 'vierten'];
function stimmeHoeren(k, { laut = true, jede = false } = {}) {
  let a;
  let wer;
  let w;
  do {
    a = vierAkkorde();
    wer = jede ? waehle(ROLLEN) : k.stimme;
    w = veraendere(a.akkorde, wer, jede ? [2, 3] : [2, 2, 3]);
  } while (!w);
  const { vz, akkorde } = a;
  const takte = (x, mit) => [akkorde[x].map((dia, j) => ({ d: 1, dia: mit && x === wer && j === w.j ? w.neu : dia }))];
  const spuren = (mit) =>
    ROLLEN.map((x, v) => ({
      noten: toene(takte(x, mit), vz).map((n) => ({ ...n, d: 0.95 })),
      v: jede ? v : x === k.stimme ? 0 : null,
      art: !jede && laut && x === k.stimme ? 'klavier' : 'orgel',
      staerke: !jede && laut ? (x === k.stimme ? 0.9 : 0.16) : 0.3,
    }));
  const tempo = 66;
  const allein = (mit) => ({ tempo, spuren: spuren(mit).filter((_, i) => ROLLEN[i] === wer).map((s) => ({ ...s, art: 'klavier', staerke: 0.8 })) });
  const heisst = (dia) => tonname(dia, alteration(dia, vz));
  const gemeinsam = {
    klang: { folge: [{ klang: { tempo, spuren: spuren(false) }, pause: 1 }, { klang: { tempo, spuren: spuren(true) } }] },
    klangAnders: true,
    nachher: { folge: [{ klang: allein(false), pause: 0.6 }, { klang: allein(true) }] },
    kennung: JSON.stringify([akkorde, wer, w]),
  };
  if (jede) {
    const satz = { takt: '4/4', vz, ...Object.fromEntries(ROLLEN.map((x) => [x, takte(x, false)])) };
    return {
      ...gemeinsam,
      frage: 'Welche Stimme sang beim zweiten Mal einen anderen Ton?',
      hinweis: 'Beim ersten Mal klingt es so, wie es dasteht.',
      bild: satzbild(satz, { breite: 230, scale: 1.3 }),
      optionen: ROLLEN.map((x) => ({ text: name(x), wert: x })),
      loesung: wer,
      warum: `Es war ${der(wer)}, beim ${ORDNUNG[w.j]} Akkord. Du hörst nur diese Stimme, erst richtig, dann verändert.`,
      antwort: wer,
    };
  }
  const bild = notenbild(k, takte(k.stimme, false), { vz, takt: '4/4', breite: 230, scale: 1.5 });
  return {
    ...gemeinsam,
    frage: 'Bei welchem Akkord klang deine Stimme beim zweiten Mal anders?',
    hinweis: 'Im Bild steht deine Stimme. Beim ersten Mal klingt sie so, wie sie dasteht.',
    tipp: 'Lies beim zweiten Mal mit und achte nur auf deine Stimme. Geht sie irgendwo hinauf, wo die Noten hinuntergehen?',
    bild,
    optionen: zahlen(4),
    spalten: 4,
    loesung: String(w.j + 1),
    warum: `Beim ${ORDNUNG[w.j]} Akkord: zuerst ${heisst(w.alt)}, beim zweiten Mal ${heisst(w.neu)}. Du hörst nur deine Stimme, erst richtig, dann verändert.`,
    antwort: String(w.j),
  };
}

// ---------- Spannung oder Ruhe? ----------

// Abstand in Halbtönen: wie sich die Spannung löst und warum sie entsteht
const GESPANNT = {
  1: { loest: [-2, 1], grund: 'Seine Töne liegen nur einen Halbton auseinander' },
  2: { loest: [-1, 2], grund: 'Seine Töne liegen nur einen Schritt auseinander' },
  10: { loest: [0, 9], grund: 'Seine Töne liegen fast eine Oktave auseinander, aber nicht ganz' },
  11: { loest: [0, 9], grund: 'Seine Töne liegen fast eine Oktave auseinander, aber nicht ganz' },
};
const zweiklang = (m, [a, b], d = 2.5) => tonfolge([[m + a, m + b]], { dauern: d, tempo: 76, art: 'orgel', staerke: 0.32 });
function spannung(k, um) {
  const tief = { S: 64, A: 62, T: 55, B: 53 }[k.stimme];
  const s = waehle(um.nr < 4 ? [1, 2, 2, 11] : [1, 2, 10, 11]);
  const r = waehle([3, 4, 7, 8, 9]);
  const m1 = tief + zufall(0, 5);
  const m2 = m1 + waehle([-2, 0, 2]);
  const optionen = mische([{ wert: 'gespannt', klang: zweiklang(m1, [0, s]) }, { wert: 'ruhig', klang: zweiklang(m2, [0, r]) }]);
  const wo = optionen[0].wert === 'gespannt' ? 'Der erste' : 'Der zweite';
  const loesung = { spuren: [{ noten: [...[0, s].map((x) => ({ t: 0, d: 2, m: m1 + x })), ...GESPANNT[s].loest.map((x) => ({ t: 2, d: 3, m: m1 + x }))], art: 'orgel', staerke: 0.32 }], tempo: 76 };
  return {
    frage: 'Welcher Klang ist gespannt?',
    tipp: 'Der ruhige könnte lange so stehen bleiben. Der gespannte klingt, als müsste gleich etwas kommen.',
    optionen,
    loesung: 'gespannt',
    warum: `${wo}: ${GESPANNT[s].grund}. Du hörst ihn noch einmal und danach, wie sich die Spannung löst.`,
    gut: 'Du hörst ihn noch einmal und danach, wie sich die Spannung löst.',
    nachher: loesung,
    kennung: `${s}:${r}:${m1}`,
    antwort: optionen[0].wert,
  };
}
// Ganze Akkorde in Halbtönen über dem Grundton, mit ihrer Auflösung
const VIER_GESPANNT = [
  { a: [0, 7, 12, 17], l: [0, 7, 12, 16] },
  { a: [0, 7, 14, 19], l: [0, 7, 12, 16] },
  { a: [-5, 5, 11, 14], l: [0, 4, 12, 16] },
  { a: [-5, 2, 5, 11], l: [0, 4, 4, 12] },
  { a: [0, 7, 11, 16], l: [0, 7, 12, 16] },
  { a: [2, 8, 11, 17], l: [0, 7, 12, 16] },
];
const VIER_RUHIG = [[0, 7, 12, 16], [0, 4, 7, 12], [0, 7, 16, 24], [0, 7, 12, 15], [0, 3, 7, 12], [0, 7, 15, 19], [0, 12, 16, 19]];
function spannungVier() {
  const m = zufall(45, 52);
  const gespannt = Math.random() < 0.5;
  const akkord = (toeneAb, t, d) => toeneAb.map((x) => ({ t, d, m: m + x }));
  const w = gespannt ? waehle(VIER_GESPANNT) : { a: waehle(VIER_RUHIG) };
  const klang = { spuren: [{ noten: akkord(w.a, 0, 3.5), art: 'orgel', staerke: 0.24 }], tempo: 76 };
  return {
    frage: 'Klingt der Akkord ruhig oder gespannt?',
    klang,
    optionen: [{ text: 'Ruhig', wert: 'ruhig' }, { text: 'Gespannt', wert: 'gespannt' }],
    loesung: gespannt ? 'gespannt' : 'ruhig',
    warum: gespannt ? 'Er ist gespannt. Du hörst noch einmal den Akkord und danach, wie sich die Spannung löst.' : 'Er ist ruhig: ein Dreiklang, der so stehen bleiben kann.',
    gut: gespannt ? 'Du hörst jetzt, wie sich die Spannung löst.' : null,
    nachher: gespannt ? { spuren: [{ noten: [...akkord(w.a, 0, 2), ...akkord(w.l, 2, 3)], art: 'orgel', staerke: 0.24 }], tempo: 76 } : klang,
    kennung: `${m}:${w.a.join()}`,
    antwort: gespannt ? 'gespannt' : 'ruhig',
  };
}
// Feine Unterschiede: Kommazahlen sind Bruchteile eines Halbtons
function genauGleich(k) {
  const m = { S: 69, A: 67, T: 60, B: 55 }[k.stimme] + zufall(-3, 3);
  const diff = waehle([0, 1, -1]) * waehle([0.35, 0.45]);
  const wert = diff === 0 ? 'gleich' : diff > 0 ? 'hoeher' : 'tiefer';
  const klang = { folge: [{ klang: einTon(m, 1.8), pause: 0.35 }, { klang: einTon(m + diff, 1.8) }] };
  return {
    frage: 'Wie ist der zweite Ton?',
    klang,
    optionen: [{ text: 'Genau gleich', wert: 'gleich' }, { text: 'Etwas höher', wert: 'hoeher' }, { text: 'Etwas tiefer', wert: 'tiefer' }],
    spalten: 1,
    loesung: wert,
    warum: diff === 0 ? 'Beide Töne waren genau gleich. Hör noch einmal hin.' : `Der zweite war etwas ${diff > 0 ? 'höher' : 'tiefer'}, weniger als einen Halbton. Hör noch einmal hin.`,
    nachher: klang,
    kennung: `${m}:${diff}`,
    antwort: wert,
  };
}
const zugleich = (m, diff) => ({ spuren: [{ noten: [{ t: 0, d: 4, m }, { t: 0, d: 4, m: m + diff }], art: 'orgel', staerke: 0.4 }], tempo: 76 });
function ruhigFlatternd(k) {
  const m = { S: 69, A: 67, T: 62, B: 59 }[k.stimme] + zufall(-3, 3);
  const flattert = Math.random() < 0.5;
  const diff = flattert ? waehle([0.18, 0.25, 0.32]) * waehle([1, -1]) : 0;
  return {
    frage: 'Klingt es ruhig oder flattert es?',
    hinweis: 'Zwei Töne erklingen zugleich.',
    klang: zugleich(m, diff),
    optionen: [{ text: 'Ruhig', wert: 'ruhig' }, { text: 'Es flattert', wert: 'flattert' }],
    loesung: flattert ? 'flattert' : 'ruhig',
    warum: flattert ? 'Es flattert: Die zwei Töne liegen knapp nebeneinander. Du hörst es noch einmal, dann genau passend.' : 'Es ist ruhig: Beide Töne sind genau gleich. Du hörst es noch einmal, dann knapp daneben.',
    nachher: { folge: [{ klang: zugleich(m, diff), pause: 0.4 }, { klang: zugleich(m, flattert ? 0 : 0.25) }] },
    kennung: `${m}:${diff}`,
    antwort: flattert ? 'flattert' : 'ruhig',
  };
}

const BEISPIEL = () => B.takte(B.SAETZE[1], 0, 2);

export default {
  id: 'stimme-chor',
  teil: 'C',
  titel: 'Deine Stimme im Chor',
  ziel: 'Du hältst deine Stimme, auch wenn die anderen etwas anderes singen.',
  stationen: [
    {
      id: 'ton-behalten',
      titel: 'Den Ton behalten',
      was: 'Du hörst deinen Ton, dann andere Musik. Ist der Ton danach noch deiner?',
      wissen: [{ text: 'Zwischen dem Angeben des Tons und dem Einsatz vergeht oft etwas Zeit. Damit dein Ton nicht verloren geht, **summ ihn leise** oder sing ihn im Kopf weiter.' }],
      neu: (k) => tonBehalten(k),
      frei: [
        { id: 'laengere-ablenkung', titel: 'Längere Ablenkung', was: 'Dazwischen kommt mehr und fremdere Musik, und der Unterschied ist kleiner.', neu: (k) => ({ ...tonBehalten(k, { lang: true, weite: [1, 1, 2] }), tipp: null }) },
        { id: 'ton-summen', titel: 'Den Ton summen', was: 'Du summst deinen Ton nach der Ablenkung und vergleichst.', aufgaben: 4, neu: tonSummen },
      ],
    },
    {
      id: 'woher-ton',
      titel: 'Woher kommt mein Ton?',
      was: 'Deine Stimme setzt gleich ein. Wer singt kurz davor denselben Ton?',
      wissen: [
        (k) => {
          const a = woher(k);
          const wer = name(a.loesung);
          return {
            text: 'Dein Einsatzton ist oft kurz vorher schon in einer **anderen Stimme** zu hören. Dort kannst du ihn dir holen.',
            bild: { ...a.bild, unter: `Du singst ${name(k.stimme)} und setzt mit der farbigen Note ein. Den Ton singt direkt davor der ${wer}.` },
            hoeren: [{ text: 'Anhören', klang: a.nachher }],
          };
        },
        () => {
          const satz = { takt: null, vz: 0, S: [[{ d: 4, dia: 37 }]], A: [[{ d: 4, dia: 32, unten: 'g' }]], T: [[{ d: 4, dia: 25, oben: 'g' }]], B: [[{ d: 4, dia: 21 }]] };
          return {
            text: 'Männer singen oft denselben Ton wie die Frauen, nur eine **Oktave** tiefer. Auch das hilft dir: Der Ton hat denselben Namen und klingt sehr ähnlich.',
            bild: satzbild(satz, { breite: 170, scale: 1.25, marke: [[1, 0], [2, 0]], unter: 'Hier singen Alt und Tenor ein g.' }),
            hoeren: [{ text: 'Erst Alt, dann Tenor', klang: tonfolge([67, 55], { dauern: 2, tempo: 76 }) }],
          };
        },
      ],
      neu: (k) => woher(k),
      frei: [
        { id: 'woher-ohne-namen', titel: 'Ohne Namen', was: 'Du liest die Töne der anderen Stimmen selbst, auch im anderen Schlüssel.', neu: (k) => ({ ...woher(k, { namen: false }), tipp: null }) },
        { id: 'nachbarton', titel: 'Der Nachbarton', was: 'Dein Ton war vorher nicht da, aber einer direkt daneben. Wer hat ihn gesungen?', neu: (k) => ({ ...woher(k, { art: 'neben' }), tipp: null }) },
      ],
    },
    {
      id: 'stimme-hoeren',
      titel: 'Hörst du deine Stimme?',
      was: 'Vier Akkorde erklingen zweimal. Wo singt deine Stimme beim zweiten Mal anders?',
      wissen: [
        (k) => {
          const satz = BEISPIEL();
          const v = ROLLEN.indexOf(k.stimme);
          return {
            text: 'Meist singt der **Sopran** die Melodie. Die anderen Stimmen machen daraus Akkorde und klingen allein oft ungewohnt.',
            bild: satzbild(satz, { breite: 310, scale: 1.2 }),
            hoeren: [
              { text: 'Alle zusammen', klang: { tempo: 80, spuren: B.satzSpuren(satz) } },
              { text: k.stimme === 'S' ? 'Nur der Alt' : `Nur ${der(k.stimme)}`, klang: { tempo: 80, spuren: B.satzSpuren(satz, { v: true }).filter((_, i) => i === (v || 1)).map((s) => ({ ...s, art: 'klavier', staerke: 0.8 })) } },
            ],
          };
        },
      ],
      neu: (k) => stimmeHoeren(k),
      frei: [
        { id: 'stimme-gleich-laut', titel: 'Alle gleich laut', was: 'Deine Stimme wird nicht mehr hervorgehoben.', neu: (k) => ({ ...stimmeHoeren(k, { laut: false }), tipp: null }) },
        { id: 'welche-stimme', titel: 'Welche Stimme war es?', was: 'Diesmal kann jede der vier Stimmen den anderen Ton singen.', neu: (k) => stimmeHoeren(k, { laut: false, jede: true }) },
      ],
    },
    {
      id: 'spannung',
      titel: 'Spannung oder Ruhe?',
      was: 'Zwei Klänge: Einer ist ruhig, einer gespannt. Welcher ist gespannt?',
      wissen: [
        (k) => {
          const m = { S: 64, A: 62, T: 55, B: 53 }[k.stimme] + 2;
          return {
            text: 'Manchmal entsteht zwischen zwei Stimmen eine **Spannung**. Das ist meist Absicht. Sie löst sich, sobald eine der beiden weitergeht. Sing deine Stimme so, wie sie dasteht.',
            hoeren: [
              { text: 'Ruhig', klang: zweiklang(m, [0, 4]) },
              { text: 'Gespannt', klang: zweiklang(m, [0, 2]) },
              { text: 'Gespannt, dann gelöst', klang: { spuren: [{ noten: [{ t: 0, d: 2, m }, { t: 0, d: 2, m: m + 2 }, { t: 2, d: 3, m: m - 1 }, { t: 2, d: 3, m: m + 2 }], art: 'orgel', staerke: 0.32 }], tempo: 76 } },
            ],
          };
        },
      ],
      neu: spannung,
      frei: [
        { id: 'spannung-vier', titel: 'Mit vier Stimmen', was: 'Jetzt sind es ganze Akkorde: gespannt oder ruhig?', neu: spannungVier },
        { id: 'genau-gleich', titel: 'Genau gleich?', was: 'Zwei fast gleiche Töne nacheinander. Ist der zweite gleich, etwas höher oder etwas tiefer?', neu: genauGleich },
        {
          id: 'ruhig-flatternd',
          titel: 'Ruhig oder flatternd?',
          was: 'Zwei fast gleiche Töne erklingen zugleich. Passen sie genau, ist der Klang ruhig.',
          wissen: [
            (k) => {
              const m = { S: 69, A: 67, T: 62, B: 59 }[k.stimme];
              return {
                text: 'Singen zwei genau denselben Ton, klingt er **ruhig**. Liegen sie knapp daneben, **flattert** der Klang.',
                hoeren: [{ text: 'Ruhig', klang: zugleich(m, 0) }, { text: 'Flatternd', klang: zugleich(m, 0.25) }],
              };
            },
          ],
          neu: ruhigFlatternd,
        },
      ],
    },
  ],
};
