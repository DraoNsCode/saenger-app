// Thema 14: Ein neues Lied. Alle Zeilen und Texte sind eigene (Claude, 16.12.2026), nichts stammt aus dem Chorbuch.
import { STIMMEN, midi, waehle, mische, B, notenbild, satzbild, zeilenKlang, tonfolge, klopfAufgabe, texte, zahlen, ORDNUNG, notenname, taktLaenge, gesamt } from './gemeinsam.js';
import { tonname, alteration, dauer } from '../zeile.js';
import { ROLLEN } from './chorblatt.js';
import { INTERVALL } from './spruenge.js';

// Silbe und Dauer in Vierteln (ohne Zahl: eine Viertel)
const ZEILEN = [
  ['3/4', 'Ich | sin-1.5 ge.5 dir | leis2 mein | klei- nes neu-.5 es.5 | Lied2'],
  ['4/4', 'Mor- gen wird1.5 es.5 | hell2 im Tal | Vö-.5 gel.5 sin- gen ü-.5 ber-.5 | all4'],
  ['4/4', 'Der | Wind1.5 geht.5 ü- ber | Berg2 und Tal | und.5 singt.5 ein lei- ses | Lied3'],
  ['3/4', 'Ster-2 ne | leuch-1.5 ten.5 so | hell durch die | Nacht3'],
  ['4/4', 'Komm mit uns und | sing1.5 ein.5 Lied2 | al-.5 le.5 Stim- men klin-.5 gen.5 | mit4'],
  ['3/4', 'Und.5 wir.5 | ge- hen den | Weg1.5 noch.5 ein | Stück2'],
  ['4/4', 'Nun | ruht2 der Wald | und al-.5 le.5 Vö- gel | schwei-1.5 gen.5 still'],
  ['4/4', 'Hell2 klingt der | Chor1.5 und.5 weit hin- | aus2 in die | Welt4'],
  ['4/4', 'Im-.5 mer.5 | wei-1.5 ter.5 geht die | Rei-2 se nun.5 ans.5 | Meer3'],
  ['3/4', 'Früh am.5 Mor-.5 gen | steht2 der | Bau-1.5 er.5 auf | dem Feld2'],
];
const SCHNELL = [
  ['4/4', 'Schnell.5 und.5 im-.25 mer.25 schnel-.25 ler.25 läuft das.5 Rad.5 | hin2 ins Tal'],
  ['4/4', 'Hüpf.75 und.25 spring.75 und.25 tanz mit | mir2 im Kreis'],
  ['4/4', 'Klei-.25 ne.25 Trop-.25 fen.25 fal-.5 len.5 lei- se | ü-.75 ber.25 Haus.5 und.5 Hof2'],
  ['3/4', 'Lau-.5 fe.25 nur.25 ge- schwind | hin-.75 ter.25 dem Wind'],
  ['4/4', 'Heu- te kommt.75 der.25 Früh-.5 ling.5 | in.25 den.25 klei-.25 nen.25 Gar- ten2'],
  ['4/4', 'Bä-.75 cker.25 ba-.5 cken.5 Ku- chen | für.25 die.25 gan-.25 ze.25 Stadt am.5 Mor-.5 gen'],
];
const lies = ([takt, text]) => ({
  takt,
  takte: text.split(' | ').map((t) =>
    t.split(' ').map((w) => {
      const m = /^([^\d.]+?)(\d*\.?\d*)$/.exec(w);
      return { d: m[2] ? Number(m[2]) : 1, silbe: m[1] };
    })
  ),
});
const LIEDER = ZEILEN.map(lies);
const FLINK = SCHNELL.map(lies);

// Eine Zeile mit Melodie in einer Tonart, in der Lage der Stimme
function zeile(k, vorlage, { tonarten = [0, 1, -1, 2, -2], spruenge = 1.4, weit = 5 } = {}) {
  const n = B.anzahlToene(vorlage.takte);
  const auftakt = dauer(vorlage.takte[0]) < taktLaenge(vorlage.takt);
  const anfang = auftakt ? vorlage.takte[0].length : 0;
  const [a, b] = STIMMEN[k.stimme].bereich;
  for (let versuch = 0; versuch < 500; versuch++) {
    // Nicht jede Tonart liegt für jede Stimme gut, deshalb bei jedem Versuch eine neue
    const vz = waehle(tonarten);
    const grund = B.grundton(k, { vz, tief: -3, hoch: 4 });
    // Viele Lieder beginnen im Auftakt mit der tiefen 5 und gehen hinauf zur 1
    const g = [...Array.from({ length: anfang }, (_, i) => (anfang === 1 ? -3 : [-3, -1][i])), ...B.melodie(n - anfang, { tief: -3, hoch: 5, start: anfang ? [0] : [0, 2, 4], ende: [0], spruenge, weit, gleich: 0.8 })].map((x) => x + grund);
    if (g.some((x) => x < a || x > b)) continue;
    return { takt: vorlage.takt, vz, auftakt, g, takte: B.singe(vorlage.takte, g) };
  }
  throw new Error('Keine Melodie für die Zeile gefunden');
}

// ---------- Erst schauen ----------

// Der größte Sprung, wenn es genau einen gibt: Stelle der Note davor
function groessterSprung(noten) {
  const weiten = noten.map((n, i) => (i ? Math.abs(n.dia - noten[i - 1].dia) : 0));
  const max = Math.max(...weiten);
  const orte = weiten.map((w, i) => (w === max ? i : -1)).filter((i) => i >= 0);
  return max >= 3 && orte.length === 1 ? { i: orte[0] - 1, weite: max } : null;
}
// Was man an einer Zeile fragen kann: Vorzeichen, erster Ton ohne Vorzeichen, ein eindeutig größter Sprung
function taugt(noten, vz) {
  const geaendert = noten.map((n, i) => (alteration(n.dia, vz) ? i : -1)).filter((i) => i >= 0);
  const sprung = groessterSprung(noten);
  return geaendert.length >= 1 && geaendert.length <= 4 && sprung && !alteration(noten[0].dia, vz) ? { geaendert, sprung } : null;
}
function neueZeile(k, schon) {
  for (let versuch = 0; versuch < 2000; versuch++) {
    const i = waehle(LIEDER.map((_, j) => j).filter((j) => !schon.includes(j)));
    const z = zeile(k, LIEDER[i], { tonarten: [1, -1, 2, -2] });
    const noten = z.takte.flat();
    const t = taugt(noten, z.vz);
    if (!t) continue;
    schon.push(i);
    return { ...z, ...t, noten, v: 0, bild: notenbild(k, z.takte, { vz: z.vz, takt: z.takt, umbruch: 2, breite: 330, scale: 1.2 }), klang: zeilenKlang(z.takte, { vz: z.vz, tempo: 88 }) };
  }
  throw new Error('Keine Zeile zum Schauen gefunden');
}
// Dieselben Fragen an die eigene Stimme im vierstimmigen Satz, zur Hälfte mit Auftakt
function neuerSatz(k, schon) {
  const v = ROLLEN.indexOf(k.stimme);
  for (let versuch = 0; versuch < 4000; versuch++) {
    const i = waehle(B.SAETZE.map((_, j) => j).filter((j) => !schon.includes(j)));
    const satz = B.transponiere(B.SAETZE[i], waehle([1, -1, 2, -2, 1, -1]));
    if (!B.liegtGut(satz)) continue;
    const kannAuftakt = ROLLEN.every((x) => satz[x].at(-1).at(-1).d >= 2);
    const auftakt = kannAuftakt && Math.random() < 0.6;
    if (auftakt)
      for (const x of ROLLEN) {
        const letzter = satz[x].at(-1);
        satz[x] = [[{ d: 1, dia: satz[x][0][0].dia }], ...satz[x].slice(0, -1), [...letzter.slice(0, -1), { ...letzter.at(-1), d: letzter.at(-1).d - 1 }]];
      }
    const noten = satz[k.stimme].flat();
    const t = taugt(noten, satz.vz);
    if (!t) continue;
    schon.push(i);
    return { takt: satz.takt, vz: satz.vz, auftakt, ...t, noten, v, bild: satzbild(satz, { umbruch: 2 }), klang: { tempo: 80, spuren: B.satzSpuren(satz, { eigene: k.stimme }) } };
  }
  throw new Error('Kein Satz zum Schauen gefunden');
}
const ANZAHL = ['', 'eine Note', 'zwei Noten', 'drei Noten', 'vier Noten'];
function erstSchauen(k, um, erzeuge) {
  const r = um.runde;
  if (um.nr % 4 === 0 || !r.zeile) r.zeile = erzeuge(k, (r.schon ??= []));
  const z = r.zeile;
  const n = taktLaenge(z.takt);
  const chor = z.v > 0 || !!z.bild.satz;
  const worin = chor ? `Schau auf deine Stimme, den ${STIMMEN[k.stimme].name}.` : '';
  // In der gemischten Runde kommen nicht alle vier Fragen vor
  const zaehler = um.anzahl % 4 === 0 ? `Frage ${(um.nr % 4) + 1} von 4 zu ${chor ? 'diesem Lied' : 'dieser Zeile'}. ` : '';
  const grund = { bild: z.bild, hinweis: `${zaehler}${worin}`.trim(), kennung: `${um.nr}` };
  if (um.nr % 4 === 0) {
    const s = z.auftakt ? n : 1; // jeder Auftakt ist hier einen Schlag lang
    return {
      ...grund,
      frage: 'Auf welchem Schlag geht es los?',
      tipp: 'Schau, wie viele Schläge vor dem ersten Taktstrich stehen. Ist der Takt voll, beginnt es auf der 1. Sonst zählst du vom Taktstrich rückwärts.',
      optionen: zahlen(n),
      spalten: n,
      loesung: String(s),
      warum: z.auftakt ? `Vor dem ersten Taktstrich steht nur ein Schlag. Das ist der letzte im Takt, also die ${s}.` : 'Schon der erste Takt ist voll. Es geht auf der 1 los.',
      antwort: String(s),
    };
  }
  if (um.nr % 4 === 1) {
    const dia = z.noten[0].dia;
    const name = notenname(dia);
    const andere = mische([dia + 1, dia - 1, dia + 2, dia - 2].map(notenname)).slice(0, 3);
    return {
      ...grund,
      bild: { ...z.bild, marke: [[z.v, 0]] },
      frage: 'Wie heißt dein erster Ton?',
      tipp: STIMMEN[k.stimme].schluessel === 'treble' ? 'Deine Merknoten: das g auf der zweiten Linie und das c auf der ersten Hilfslinie darunter.' : 'Deine Merknoten: das f auf der vierten Linie und das c auf der ersten Hilfslinie darüber.',
      optionen: mische(texte([name, ...andere])),
      spalten: 4,
      loesung: name,
      warum: `Es ist ein ${name}. Du hörst ihn.`,
      gut: 'Du hörst ihn.',
      nachher: { tempo: 76, spuren: [{ noten: [{ t: 0, d: 2.5, m: midi(dia), i: 0 }], v: z.v, staerke: 0.8 }] },
      antwort: name,
    };
  }
  if (um.nr % 4 === 2) {
    const namen = [...new Set(z.geaendert.map((i) => tonname(z.noten[i].dia, alteration(z.noten[i].dia, z.vz))))];
    return {
      ...grund,
      art: 'noten',
      mehrere: true,
      v: z.v,
      frage: 'Welche Noten ändern sich durch die Vorzeichen?',
      hinweis: `${grund.hinweis} Es ${z.geaendert.length === 1 ? 'ist' : 'sind'} ${ANZAHL[z.geaendert.length]}.`.trim(),
      tipp: { 1: 'Das Kreuz am Anfang gilt für jedes f.', 2: 'Die Kreuze am Anfang gelten für jedes f und jedes c.', '-1': 'Das Be am Anfang gilt für jedes h.', '-2': 'Die Vorzeichen am Anfang gelten für jedes h und jedes e.' }[z.vz],
      ziel: z.geaendert,
      moeglich: z.noten.map((_, i) => i),
      warum: `Grün ${z.geaendert.length === 1 ? 'ist die Note, die sich ändert. Sie heißt' : 'sind die Noten, die sich ändern. Sie heißen'} hier ${namen.join(' und ')}.`,
      antwort: String(z.geaendert.length),
    };
  }
  const { i, weite } = z.sprung;
  return {
    ...grund,
    art: 'noten',
    v: z.v,
    frage: 'Wo ist der größte Sprung?',
    hinweis: `${grund.hinweis} Tipp auf die Note nach dem Sprung.`.trim(),
    tipp: 'Such zwei Noten nebeneinander, zwischen denen viel Platz nach oben oder unten ist.',
    ziel: [i + 1],
    moeglich: z.noten.map((_, j) => j).slice(1),
    warum: `Er geht von der ${ORDNUNG[i] ? ORDNUNG[i] + 'n' : `${i + 1}.`} zur ${ORDNUNG[i + 1] ? ORDNUNG[i + 1] + 'n' : `${i + 2}.`} Note, eine ${INTERVALL[weite]}. Jetzt hörst du ${chor ? 'alle vier Stimmen' : 'die ganze Zeile'}.`,
    gut: `Eine ${INTERVALL[weite]}. Jetzt hörst du ${chor ? 'alle vier Stimmen' : 'die ganze Zeile'}.`,
    nachher: z.klang,
    antwort: String(weite),
  };
}

// ---------- Erst der Rhythmus ----------

function erstRhythmus(k, um, { vorlagen = LIEDER, tempo = 76, ohneSchlag = false } = {}) {
  const schon = (um.runde.schon ??= []);
  if (schon.length >= vorlagen.length) schon.length = 0;
  const i = waehle(vorlagen.map((_, j) => j).filter((j) => !schon.includes(j)));
  schon.push(i);
  const z = zeile(k, vorlagen[i], { spruenge: 0.9, weit: 4 });
  const a = klopfAufgabe(k, z.takte, notenbild(k, z.takte, { vz: z.vz, takt: z.takt, umbruch: z.takte.length > 2 ? 2 : 1, breite: 330, scale: 1.2 }), {
    takt: z.takt,
    tempo,
    ohneSchlag,
    hilfe: um.hilfe,
    frage: 'Sprich den Text und klopf bei jeder Silbe.',
    hinweis: z.auftakt ? `Mit Auftakt: Es geht auf der ${taktLaenge(z.takt)} los.` : null,
    tipp: 'Die App gibt den Rhythmus jetzt leise vor. Schau vorher, wo es schnelle und wo es lange Noten gibt.',
    kennung: JSON.stringify(z.g) + i,
  });
  a.nachher = { ...a.nachher, spuren: zeilenKlang(z.takte, { vz: z.vz }).spuren, klicks: 0 };
  return { ...a, nachherText: 'Die Melodie hören', gleichHoeren: true };
}

// ---------- Still lesen ----------

const RUHIG = [
  [B.r(1, 1, 1, 1), B.r(1, 1, 2)],
  [B.r(2, 1, 1), B.r(1, 1, 2)],
  [B.r(1, 1, 2), B.r(1, 1, 2)],
  [B.r(1.5, 0.5, 1, 1), B.r(1, 1, 2)],
];
// wie: 'letzter' (nur der letzte Ton fehlt), 'haelfte' (der zweite Takt fehlt), 'erster' (nur der erste Ton erklingt)
function stillLesen(k, wie, { singen = false } = {}) {
  const rhythmus = waehle(RUHIG);
  const n = B.anzahlToene(rhythmus);
  const vz = waehle([0, 0, 1, -1, 2, -2]);
  const [a, b] = STIMMEN[k.stimme].bereich;
  let g;
  do {
    const grund = B.grundton(k, { vz, tief: -2, hoch: 5 });
    g = B.melodie(n, { tief: -2, hoch: 5, ende: [0, 1, 2, 4], spruenge: 0.8 }).map((x) => x + grund);
  } while (g.some((x) => x < a || x > b));
  const takte = B.singe(rhythmus, g);
  const ganz = zeilenKlang(takte, { vz, tempo: 80 });
  const alle = ganz.spuren[0].noten;
  const letzte = alle.at(-1);
  const bisWann = { letzter: letzte.t, haelfte: dauer(rhythmus[0]), erster: alle[0].d }[wie];
  const klicken = wie !== 'letzter';
  const teil = { ...ganz, ein: klicken ? 4 : 0, takt: 4, klicks: klicken ? gesamt(takte) : 0, spuren: [{ ...ganz.spuren[0], noten: B.bis(alle, bisWann) }] };
  const bild = notenbild(k, takte, { vz, takt: '4/4', breite: 300, scale: 1.4, marke: [n - 1] });
  const hinweis = {
    letzter: 'Vor der farbigen Note wird es still. Denk dir ihren Ton. Dann spielt die App einen Ton.',
    haelfte: 'Nur der erste Takt erklingt. Lies den zweiten im Kopf weiter. Dann spielt die App den letzten Ton.',
    erster: 'Nur der erste Ton erklingt. Lies die Zeile im Kopf weiter, im Takt der Klicks. Dann spielt die App den letzten Ton.',
  }[wie];
  if (singen)
    return {
      art: 'singen',
      frage: 'Summ den farbigen Ton.',
      hinweis: 'Die Zeile bricht vorher ab. Denk dir den letzten Ton erst im Kopf, dann summ ihn.',
      bild,
      mitBild: true,
      klang: teil,
      nachher: ganz,
      kennung: g.join() + vz,
    };
  const stimmt = Math.random() < 0.5;
  const falsch = letzte.dia + waehle([1, -1, 2, -2]);
  const gehoert = stimmt ? letzte.dia : falsch;
  const ton = midi(gehoert) + alteration(gehoert, vz);
  const heisst = (d) => tonname(d, alteration(d, vz));
  return {
    frage: 'Passt der letzte Ton zur farbigen Note?',
    hinweis,
    tipp: 'Sing die letzte gespielte Note in Gedanken nach. Geht es von dort hinauf oder hinunter, einen Schritt oder weiter?',
    bild,
    klang: { folge: [{ klang: teil, pause: wie === 'letzter' ? 1.9 : 0.8 }, { klang: tonfolge([ton], { dauern: 2.5, tempo: 80 }), ohneBild: true }] },
    klangAnders: !stimmt,
    optionen: [{ text: 'Ja', wert: 'ja' }, { text: 'Nein', wert: 'nein' }],
    loesung: stimmt ? 'ja' : 'nein',
    warum: stimmt ? `Der Ton war richtig, ein ${heisst(letzte.dia)}. Jetzt hörst du die Zeile ganz.` : `Die farbige Note ist ein ${heisst(letzte.dia)}, geklungen hat ein ${heisst(falsch)}. Jetzt hörst du die Zeile ganz.`,
    gut: 'Jetzt hörst du die Zeile ganz.',
    nachher: ganz,
    kennung: `${g.join()}:${vz}:${gehoert}`,
    antwort: stimmt ? 'ja' : 'nein',
  };
}

export default {
  id: 'neues-lied',
  teil: 'C',
  titel: 'Ein neues Lied',
  ziel: 'Du bereitest eine unbekannte Stimme selbst vor.',
  stationen: [
    {
      id: 'erst-schauen',
      titel: 'Erst schauen',
      was: 'Du siehst eine Zeile aus einem neuen Lied und beantwortest vier Fragen dazu.',
      reihe: true, // vier Fragen zur selben Zeile, dann eine neue
      wissen: [
        { text: ['Ein neues Lied lernt man in drei Schritten:', '**Erst schauen**, dann den **Rhythmus**, dann die **Töne**.'] },
        {
          text: ['Schauen heißt vier Fragen:', '**1.** Auf welchem Schlag geht es los?', '**2.** Wie heißt mein erster Ton?', '**3.** Welche Noten ändern sich durch Vorzeichen?', '**4.** Wo ist der größte Sprung?'],
        },
      ],
      neu: (k, um) => erstSchauen(k, um, neueZeile),
      frei: [{ id: 'schauen-chor', titel: 'Mit allen vier Stimmen', was: 'Dieselben Fragen an deine Stimme, jetzt im ganzen Chorblatt.', reihe: true, neu: (k, um) => ({ ...erstSchauen(k, um, neuerSatz), tipp: null }) }],
    },
    {
      id: 'erst-rhythmus',
      titel: 'Erst der Rhythmus',
      was: 'Du siehst eine Zeile, die du noch nie gehört hast. Sprich den Text und klopf bei jeder Silbe.',
      tippen: true,
      wissen: [{ text: 'Für den Rhythmus **sprichst** du den Text und **klopfst** dazu, noch ohne Töne. Danach spielt dir die App die Melodie vor.' }],
      neu: (k, um) => erstRhythmus(k, um),
      frei: [
        { id: 'rhythmus-schnelle-noten', titel: 'Mit schnellen Noten', was: 'Jetzt kommen auch Sechzehntel vor.', tippen: true, neu: (k, um) => erstRhythmus(k, um, { vorlagen: FLINK, tempo: 56 }) },
        { id: 'rhythmus-still', titel: 'Ohne hörbaren Schlag', was: 'Nach dem Einzählen hältst du den Schlag selbst.', tippen: true, neu: (k, um) => erstRhythmus(k, um, { ohneSchlag: true }) },
      ],
    },
    {
      id: 'still-lesen',
      titel: 'Still lesen',
      was: 'Eine Zeile erklingt, aber der letzte Ton fehlt. Du denkst ihn dir dazu.',
      wissen: [
        { text: 'Die Töne stellst du dir erst **im Kopf** vor. Dann singst du.' },
        { text: 'Beim ersten Singen **nicht stehen bleiben**. Wer sich verliert, liest weiter und steigt wieder ein.' },
      ],
      neu: (k) => stillLesen(k, 'letzter'),
      frei: [
        { id: 'zweite-haelfte', titel: 'Die zweite Hälfte fehlt', was: 'Nur der Anfang erklingt, den Rest liest du im Kopf.', neu: (k) => ({ ...stillLesen(k, 'haelfte'), tipp: null }) },
        { id: 'nur-erster-ton', titel: 'Nur der erste Ton', was: 'Danach liest du die ganze Zeile still.', neu: (k) => ({ ...stillLesen(k, 'erster'), tipp: null }) },
        { id: 'letzten-ton-summen', titel: 'Den letzten Ton summen', was: 'Erst denken, dann summen, dann vergleichen.', aufgaben: 4, neu: (k) => stillLesen(k, 'letzter', { singen: true }) },
      ],
    },
  ],
};
