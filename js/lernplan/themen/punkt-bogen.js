// Thema 8: Punkt und Bogen
import { STIMMEN, waehle, mische, zufall, B, notenbild, rhythmusbild, rhythmusKlang, rhythmusWahl, zeilenKlang, klopfAufgabe, schlaege, gross, zahlen } from './gemeinsam.js';
import { takt, laenge, beginn, verdreht, rhythmusAus } from './achtel.js';
import { melodieAuf } from './takt.js';
import { MIT_BOEGEN, lied, alsTitel, anfang, gezaehlt, inLage, liedFuer } from '../lieder.js';

const { r } = B;

// ---------- Gerade oder punktiert? ----------

// L ist eine Viertel mit Punkt und eine Achtel (Bausteine in achtel.js). Alle Bilder einer Gruppe haben gleich viele Noten.
const GRUPPEN = [
  ['LVV', 'VLV', 'VVL', 'VVVV'],
  ['LAV', 'LVA', 'ALV', 'VLA', 'AVL', 'VAL', 'AVVV', 'VAVV'],
];
function geradePunktiert(k, um) {
  const gruppe = waehle(um.nr < 4 ? [GRUPPEN[0]] : GRUPPEN);
  const richtig = waehle(Math.random() < 0.8 ? gruppe.filter((w) => w.includes('L')) : gruppe);
  const worte = [richtig, ...mische(gruppe.filter((w) => w !== richtig)).slice(0, 2)];
  const i = richtig.indexOf('L');
  const b = i < 0 ? 0 : beginn(richtig)[i];
  return rhythmusAus(k, worte, {
    tempo: 76,
    tipp: 'Hör auf eine lange und gleich danach eine sehr kurze Note. Kommen sie am Anfang, in der Mitte oder am Schluss?',
    warum: i < 0 ? 'Hier war keine Note länger mit Punkt. Hör noch einmal hin: Alles liegt gleichmäßig auf dem Schlag.' : `Die lange Note mit Punkt begann auf Schlag ${b}, die kurze danach kam auf „${b + 1} und“.`,
  });
}

// Drei Bilder mit denselben Noten, nur der Bogen sitzt anders
function mitHaltebogen(k) {
  const n = waehle([4, 4, 3]);
  const worte = n === 4 ? ['VVH', 'AVH', 'VAH', 'VVVV', 'AVVV', 'HVV'] : ['VVV', 'AVV', 'VAV', 'HV', 'VH'];
  const basis = [takt(waehle(worte)), takt(waehle(worte))];
  const flach = basis.flat();
  const strich = basis[0].length - 1;
  const stellen = flach.map((_, i) => i).filter((i) => i < flach.length - 1);
  const mitBogen = (i) => basis.map((t, ti) => t.map((x, j) => (i != null && (ti ? strich + 1 : 0) + j === i ? { ...x, bogen: true } : { ...x })));
  const andere = mische(stellen.filter((i) => i !== strich));
  const wahl = [strich, null, ...andere.slice(0, 2)];
  const richtig = waehle([strich, strich, null, andere[0]]);
  const muster = [richtig, ...mische(wahl.filter((x) => x !== richtig)).slice(0, 2)].map(mitBogen);
  const klang = rhythmusKlang(k, muster[0], { tempo: 80, ein: n, takt: n });
  const dauer = richtig == null ? 0 : flach[richtig].d + flach[richtig + 1].d;
  return {
    frage: 'Welchen Rhythmus hast du gehört?',
    hinweis: 'Die Noten sind überall gleich. Nur der Bogen sitzt anders oder fehlt.',
    klang,
    ...rhythmusWahl(muster, { takt: `${n}/4`, breite: 280, klang: (t) => rhythmusKlang(k, t, { tempo: 80, ein: n, takt: n }) }),
    warum:
      richtig == null
        ? 'Hier hast du jede Note neu gehört. Es gibt keinen Haltebogen.'
        : `${richtig === strich ? 'Am Taktstrich' : 'Beim Bogen'} kam kein neuer Ton: Die zwei Noten werden zu einem langen Ton${Number.isInteger(dauer) ? ` von ${dauer} Schlägen` : ''}.`.replace('von 1 Schlägen', 'von einem Schlag'),
    nachher: klang,
    kennung: JSON.stringify(muster),
    antwort: richtig == null ? 'ohne' : richtig === strich ? 'strich' : 'takt',
  };
}

// ---------- Klopfen ----------

const PUNKTIERT = { 4: ['LVV', 'LL', 'VLV', 'LH', 'LAV', 'VVL', 'LVA', 'HL'], 3: ['LV', 'VL', 'LV', 'LA'] };
const SCHLUSS = { 4: ['HH', 'VVH', 'D', 'G', 'LH'], 3: ['D', 'HV'] };
function punktiertKlopfen(k, um, { ohneSchlag = false } = {}) {
  const n = waehle([4, 4, 3]);
  const vorne = Array.from({ length: n === 3 ? 2 : 1 }, (_, i) => waehle(i === 0 ? PUNKTIERT[n] : [...PUNKTIERT[n], 'VVV', 'HV']));
  const takte = [...vorne, waehle(SCHLUSS[n].filter((w) => laenge(w) === n))].map(takt);
  return klopfAufgabe(k, takte, rhythmusbild(takte, { takt: `${n}/4`, breite: 310, scale: 1.25 }), {
    takt: `${n}/4`,
    tempo: 72,
    ohneSchlag,
    hilfe: um.hilfe,
    tipp: 'Sprich beim Punkt: „lang-und-kurz“. Die kurze Note kommt auf „und“. Die App spielt den Rhythmus jetzt leise mit.',
    kennung: JSON.stringify(takte),
  });
}

// ---------- Halten oder binden? ----------

const RHYTHMEN = [
  [r(1, 1, 2), r(2, 2)],
  [r(2, 1, 1), r(1, 1, 2)],
  [r(1, 1, 1, 1), r(2, 2)],
  [r(2, 2), r(1, 1, 2)],
];
function haltenBinden(k) {
  const halten = Math.random() < 0.5;
  for (;;) {
    const rhythmus = waehle(RHYTHMEN);
    const noten = melodieAuf(k, rhythmus, { gleich: 2 });
    const alle = noten.flat();
    // Der Bogen steht oft am Taktstrich, dort sieht man Haltebögen am häufigsten
    const stellen = alle.map((_, i) => i).filter((i) => i < alle.length - 1 && (alle[i].dia === alle[i + 1].dia) === halten);
    if (!stellen.length) continue;
    const i = stellen.includes(noten[0].length - 1) && Math.random() < 0.6 ? noten[0].length - 1 : waehle(stellen);
    if (halten) alle[i].bogen = true;
    else {
      alle[i].auf = true;
      alle[i + 1].zu = true;
    }
    const dauer = alle[i].d + alle[i + 1].d;
    return {
      frage: 'Was bedeutet der Bogen hier?',
      tipp: 'Schau nur auf die zwei Notenköpfe am Bogen: Stehen sie auf derselben Höhe?',
      bild: notenbild(k, noten, { takt: '4/4', breite: 290, scale: 1.4 }),
      optionen: [
        { text: 'Ein langer Ton', wert: 'halten' },
        { text: 'Zwei Töne auf einer Silbe', wert: 'binden' },
      ],
      spalten: 1,
      loesung: halten ? 'halten' : 'binden',
      warum: halten ? `Beide Noten stehen auf derselben Höhe. Du singst den Ton einmal und hältst ihn ${schlaege(dauer)}.` : 'Die Noten stehen verschieden hoch. Du singst beide Töne auf derselben Silbe, ohne neu anzusetzen.',
      nachher: zeilenKlang(noten),
      kennung: JSON.stringify(noten),
      antwort: halten ? 'halten' : 'binden',
    };
  }
}

// Eigene kurze Texte (Claude, 16.12.2026)
const TEXTE = [
  ['Kommt', 'und', 'singt', 'mit'],
  ['Hell', 'scheint', 'der', 'Mond'],
  ['Leis', 'weht', 'der', 'Wind'],
  ['Al-', 'le', 'sin-', 'gen'],
  ['Still', 'wird', 'es', 'nun'],
  ['Vö-', 'gel', 'zie-', 'hen'],
];
function toeneJeSilbe(k, um) {
  const l = liedFuer(um, MIT_BOEGEN);
  if (l) return silbeImLied(k, l);
  const silben = waehle(TEXTE);
  const ziel = zufall(0, 3);
  const anzahl = waehle([1, 2, 2, 3, 3, 4]);
  // Je Silbe die Länge ihrer Noten; zusammen zwei Takte
  const teile = silben.map((_, i) => (i === ziel ? anzahl : waehle([1, 1, 2, 3])));
  const FORM = { 1: [[2]], 2: [[1, 1], [1.5, 0.5]], 3: [[1, 0.5, 0.5], [0.5, 0.5, 1]], 4: [[0.5, 0.5, 0.5, 0.5]] };
  const formen = teile.map((n) => waehle(FORM[n]));
  const n = teile.reduce((s, x) => s + x, 0);
  const t = B.grundton(k, { hoch: 5 });
  const g = B.melodie(n, { hoch: 5, gleich: 0, spruenge: 0.5, ende: [0, 2, 4] });
  let j = 0;
  const noten = formen.map((f, i) =>
    f.map((d, m) => ({ d, dia: t + g[j++], ...(m === 0 ? { silbe: silben[i] } : {}), ...(f.length > 1 && m === 0 ? { auf: true } : {}), ...(f.length > 1 && m === f.length - 1 ? { zu: true } : {}) }))
  );
  const takte = [[...noten[0], ...noten[1]], [...noten[2], ...noten[3]]];
  return silbenFrage(k, takte, '4/4', silben[ziel], anzahl);
}
// Eine Zeile aus einem bekannten Lied, gefragt ist irgendeine Silbe
function silbeImLied(k, l) {
  const takte = inLage(k, anfang(l, l.id.startsWith('grosser-gott') ? 4 : 2, { text: true, boegen: true }));
  const toene = [];
  takte.flat().forEach((n) => n.pause || (n.silbe ? toene.push([n.silbe, 1]) : toene.at(-1)[1]++));
  // Silben mit Bogen öfter fragen
  const [silbe, anzahl] = waehle([...toene, ...toene.filter((x) => x[1] > 1)]);
  return silbenFrage(k, takte, l.takt, silbe, anzahl);
}
function silbenFrage(k, takte, takt, silbe, anzahl) {
  const wort = silbe.replace(/[-,;.]/g, '');
  return {
    frage: `Wie viele Töne singst du auf „${wort}“?`,
    bild: notenbild(k, takte, { takt, breite: 330, scale: 1.25 }),
    optionen: zahlen(4),
    spalten: 4,
    loesung: String(anzahl),
    warum: anzahl === 1 ? `Über „${wort}“ steht kein Bogen. Es ist nur ein Ton.` : `Der Bogen über „${wort}“ verbindet ${{ 2: 'zwei', 3: 'drei', 4: 'vier' }[anzahl]} Noten. Du singst sie alle auf dieser Silbe.`,
    nachher: zeilenKlang(takte),
    antwort: String(anzahl),
  };
}

export default {
  id: 'punkt-bogen',
  teil: 'B',
  titel: 'Punkt und Bogen',
  ziel: 'Du singst punktierte Rhythmen richtig und verwechselst die beiden Bögen nicht mehr.',
  stationen: [
    {
      id: 'gerade-punktiert',
      titel: 'Gerade oder punktiert?',
      was: 'Du hörst einen Rhythmus und wählst das passende Bild.',
      wissen: [
        {
          text: 'Ein **Punkt** hinter der Note macht sie um die Hälfte länger. Das kennst du von der Halben mit Punkt: zwei Schläge und einer dazu.',
          bild: rhythmusbild([[{ d: 2, unten: '2' }, { d: 3, unten: '3' }], [{ d: 1, unten: '1' }, { d: 1.5, unten: '1½' }]], { breite: 280, scale: 1.4, strich: false, unter: 'Darunter die Zahl der Schläge' }),
        },
        (k) => {
          const { l, takte: t } = gezaehlt(k, [['D 93', 1, ['4', '1', 'und', '3']], ['alle-jahre-wieder', 1, ['1', 'und', '3', '4']]]);
          return {
            text: `Eine **Viertel mit Punkt** dauert anderthalb Schläge. Danach kommt meist eine Achtel, hier auf dem „und“ nach der 2: lang, kurz. So beginnt ${alsTitel(l)}.`,
            bild: notenbild(k, t, { takt: '4/4', breite: 270, scale: 1.5 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(t, { tempo: 80, ein: 4 - l.auftakt, takt: 4, klicks: 4 }) }],
          };
        },
      ],
      neu: geradePunktiert,
      frei: [
        {
          id: 'mit-haltebogen',
          titel: 'Mit Haltebogen',
          was: 'Ein Bogen macht aus zwei Noten einen langen Ton, auch über den Taktstrich hinweg.',
          wissen: [
            (k) => {
              const t = [takt('VVH'), takt('HVV')];
              t[0][2].bogen = true;
              return {
                text: 'Ein Bogen zwischen zwei Noten auf derselben Höhe macht daraus **einen langen Ton**. Er heißt **Haltebogen**. Auf der zweiten Note setzt du nicht neu an.',
                bild: rhythmusbild(t, { takt: '4/4', breite: 290, scale: 1.3 }),
                hoeren: [{ text: 'Anhören', klang: rhythmusKlang(k, t, { tempo: 84 }) }],
              };
            },
          ],
          neu: mitHaltebogen,
        },
      ],
    },
    {
      id: 'punktiert-klopfen',
      titel: 'Punktiert klopfen',
      was: 'Du klopfst den punktierten Rhythmus, während der Schlag weiterläuft.',
      tippen: true,
      wissen: [
        (k) => {
          const t = [takt('LVV')];
          return {
            text: 'Mitten in die lange Note fällt ein Schlag, auf dem du **nicht** klopfst. Spür ihn, zum Beispiel mit dem Fuß. Gleich danach kommt die kurze Note.',
            bild: rhythmusbild(t, { breite: 240, scale: 1.4 }),
            hoeren: [{ text: 'So klingt es', klang: rhythmusKlang(k, t, { tempo: 72, laut: true }) }],
          };
        },
      ],
      neu: (k, um) => punktiertKlopfen(k, um),
      frei: [{ id: 'punktiert-klopfen-still', titel: 'Ohne hörbaren Schlag', was: 'Den Schlag mitten in der langen Note spürst du selbst.', tippen: true, neu: (k, um) => punktiertKlopfen(k, um, { ohneSchlag: true }) }],
    },
    {
      id: 'halten-binden',
      titel: 'Halten oder binden?',
      was: 'Zwei Noten mit Bogen: ein langer Ton oder zwei Töne auf einer Silbe?',
      wissen: [
        (k) => {
          const g = B.grundton(k, { hoch: 4 });
          const t = [[{ d: 1, dia: g + 2 }, { d: 1, dia: g + 3 }, { d: 2, dia: g + 4, bogen: true }], [{ d: 2, dia: g + 4 }, { d: 2, dia: g + 2 }]];
          return {
            text: 'Stehen beide Noten am Bogen **auf derselben Höhe**, ist es ein **Haltebogen**: ein langer Ton.',
            bild: notenbild(k, t, { takt: '4/4', breite: 270, scale: 1.35 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(t) }],
          };
        },
        (k) => {
          const t = inLage(k, anfang(lied('grosser-gott'), 2, { text: true, boegen: true }));
          return {
            text: 'Stehen die Noten **verschieden hoch**, ist es ein **Bindebogen**. Im Lied heißt er meist: eine Silbe auf mehreren Tönen. Hier singst du „Gott“ auf zwei Tönen.',
            bild: notenbild(k, t, { takt: '3/4', breite: 270, scale: 1.45 }),
            hoeren: [{ text: 'Anhören', klang: zeilenKlang(t, { tempo: 104 }) }],
          };
        },
      ],
      neu: haltenBinden,
      frei: [{ id: 'toene-je-silbe', titel: 'Wie viele Töne auf dieser Silbe?', was: 'Eine Zeile mit Text und Bögen. Du zählst die Töne auf einer Silbe.', neu: toeneJeSilbe }],
    },
  ],
};
