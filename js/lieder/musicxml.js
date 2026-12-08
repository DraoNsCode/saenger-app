// Chorlieder anhören (Baustein D, Stufe 2): liest MusicXML und macht daraus die Klangfassung eines Liedes.
// Läuft im Browser und in Node, ohne Bibliothek (Claudes Wahl, 28.11.2026; wie die Begleitung in „Besser singen“,
// die ihren Klang auch selbst erzeugt). Benutzt von werkzeug/klangfassung.mjs, das die Klangfassung hochlädt.
//
// Klangfassung (Version 1), alle Längen in Vierteln:
//   titel
//   takte:  [{ n: Taktnummer als Text, l: Länge, z: Zähler, t: Nenner }]  in der Reihenfolge der Noten
//           optional r: [[Seite ab 1, x0, y0, x1, y1]]  Lage im Einzel-PDF in Punkten von oben links, über alle
//           Systeme der Zeile; zwei Einträge, wenn der Takt umbrochen ist. Trägt werkzeug/buchfassung.mjs --lage ein,
//           nicht dieser Leser (seit 08.12.2026, für den mitlaufenden Takt in js/lieder/noten.js).
//   ablauf: Taktindizes in der Reihenfolge, in der gesungen wird (Wiederholungen, Klammern, D.C., D.S. aufgelöst)
//   tempo:  [[Taktindex, Position im Takt, Viertel pro Minute]]
//   linien: [{ rolle: 'S'|'A'|'T'|'B'|'klavier'|'solo'|'andere', name, noten: [[Taktindex, Position, Dauer, MIDI, Bogen]] }]
//           Bogen = 1: Haltebogen zur nächsten gleichen Note.

const HALB = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ENTITAETEN = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function entschluesseln(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (g, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITAETEN[e] ?? g;
  });
}

// Kleiner XML-Leser: { name, attr, kinder, text }. Reicht für MusicXML (keine DTD-Teilmengen, keine Namensräume nötig).
export function xmlBaum(text) {
  const wurzel = { name: '#', attr: {}, kinder: [], text: '' };
  const stapel = [wurzel];
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<![^>]*>|<(\/?)([A-Za-z_][\w.:-]*)((?:\s+[\w.:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(text))) {
    const oben = stapel[stapel.length - 1];
    if (m[1] !== undefined) oben.text += m[1];
    else if (m[3]) {
      if (m[2] === '/') {
        // bis zum passenden Anfang zurück, falls etwas nicht geschlossen wurde
        let i = stapel.length - 1;
        while (i > 0 && stapel[i].name !== m[3]) i--;
        if (i > 0) stapel.length = i;
      } else {
        const attr = {};
        for (const a of m[4].matchAll(/([\w.:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attr[a[1]] = entschluesseln(a[2] ?? a[3]);
        const el = { name: m[3], attr, kinder: [], text: '' };
        oben.kinder.push(el);
        if (!m[5]) stapel.push(el);
      }
    } else if (m[6]) oben.text += entschluesseln(m[6]);
  }
  return wurzel;
}

const kind = (el, name) => el?.kinder.find((k) => k.name === name) || null;
const alleKinder = (el, name) => (el ? el.kinder.filter((k) => k.name === name) : []);
const wert = (el, name) => {
  const k = kind(el, name);
  return k ? k.text.trim() : '';
};
const zahl = (s, sonst = 0) => {
  const x = parseFloat(s);
  return Number.isFinite(x) ? x : sonst;
};
const rund = (x) => Math.round(x * 10000) / 10000;

function voltaNummern(s) {
  return (String(s).match(/\d+/g) || ['1']).map(Number);
}

// Liest die Noten Teil für Teil: Takte, Tempi, Sprünge und je Stimme (Teil, System, Stimme) die Noten.
export function leseNoten(text) {
  const doc = xmlBaum(text);
  const partitur = kind(doc, 'score-partwise');
  if (!partitur) throw new Error('Keine MusicXML-Datei (score-partwise) gefunden.');
  const titel = wert(kind(partitur, 'work'), 'work-title') || wert(partitur, 'movement-title') || '';
  const teile = alleKinder(kind(partitur, 'part-list'), 'score-part').map((sp) => ({
    id: sp.attr.id,
    name: [wert(sp, 'part-name'), wert(sp, 'part-abbreviation'), wert(kind(sp, 'score-instrument'), 'instrument-name')].filter(Boolean).join(' '),
  }));

  const takte = [];
  const tempi = [];
  const linien = new Map();

  alleKinder(partitur, 'part').forEach((teil, ti) => {
    let teilungen = 1;
    let transposition = 0;
    let zaehler = 4;
    let nenner = 4;
    const schluessel = {};
    alleKinder(teil, 'measure').forEach((mel, mi) => {
      const takt =
        takte[mi] ||
        (takte[mi] = { n: mel.attr.number ?? String(mi + 1), auftakt: mel.attr.implicit === 'yes', laenge: 0, z: 4, t: 4, vorwaerts: false, rueckwaerts: 0, volta: null, voltaEnde: false, sprung: {} });
      let pos = 0;
      let max = 0;
      let akkordStart = 0;
      const klang = (s) => {
        if (!s) return;
        if (ti === 0 && s.attr.tempo && zahl(s.attr.tempo) > 0) tempi.push([mi, rund(pos), zahl(s.attr.tempo)]);
        for (const art of ['dacapo', 'dalsegno', 'fine', 'tocoda', 'coda', 'segno']) if (s.attr[art]) takt.sprung[art] = s.attr[art];
      };
      for (const el of mel.kinder) {
        if (el.name === 'attributes') {
          if (kind(el, 'divisions')) teilungen = zahl(wert(el, 'divisions'), 1) || 1;
          const zeit = kind(el, 'time');
          if (zeit && kind(zeit, 'beats')) {
            zaehler = zahl(wert(zeit, 'beats').split('+').reduce((a, b) => a + zahl(b), 0), 4) || 4;
            nenner = zahl(wert(zeit, 'beat-type'), 4) || 4;
          }
          for (const s of alleKinder(el, 'clef')) schluessel[s.attr.number || '1'] = { zeichen: wert(s, 'sign'), oktave: zahl(wert(s, 'clef-octave-change')) };
          const tr = kind(el, 'transpose');
          if (tr) transposition = zahl(wert(tr, 'chromatic')) + 12 * zahl(wert(tr, 'octave-change'));
        } else if (el.name === 'backup') {
          pos -= zahl(wert(el, 'duration')) / teilungen;
        } else if (el.name === 'forward') {
          pos += zahl(wert(el, 'duration')) / teilungen;
          max = Math.max(max, pos);
        } else if (el.name === 'note') {
          if (kind(el, 'grace') || kind(el, 'cue')) continue;
          const dauer = zahl(wert(el, 'duration')) / teilungen;
          const akkord = !!kind(el, 'chord');
          const ab = akkord ? akkordStart : pos;
          if (!akkord) {
            akkordStart = pos;
            pos += dauer;
          }
          max = Math.max(max, ab + dauer);
          const system = wert(el, 'staff') || '1';
          const stimme = wert(el, 'voice') || '1';
          const schl = `${teil.attr.id}|${system}|${stimme}`;
          let linie = linien.get(schl);
          if (!linie) {
            linie = { schluessel: schl, teil: ti, system: Number(system), stimme: Number(stimme) || 1, zeichen: null, schluesselZahl: new Map(), noten: [], belegt: new Set() };
            linien.set(schl, linie);
          }
          linie.belegt.add(mi);
          const ton = kind(el, 'pitch');
          if (kind(el, 'rest') || !ton || dauer <= 0) continue;
          // Schlüssel, der bei den gesungenen Noten gilt (ein System kann ausgeblendet im anderen Schlüssel beginnen)
          const s = schluessel[system] || { zeichen: 'G', oktave: 0 };
          const sk = `${s.zeichen}|${s.oktave}`;
          linie.schluesselZahl.set(sk, (linie.schluesselZahl.get(sk) || 0) + 1);
          const midi = Math.round((zahl(wert(ton, 'octave')) + 1) * 12 + (HALB[wert(ton, 'step')] ?? 0) + zahl(wert(ton, 'alter')) + transposition);
          const boegen = alleKinder(el, 'tie').map((b) => b.attr.type);
          linie.noten.push({ takt: mi, ab: rund(ab), dauer: rund(dauer), midi, bogen: boegen.includes('start'), akkord });
        } else if (el.name === 'direction') {
          klang(kind(el, 'sound'));
        } else if (el.name === 'sound') {
          klang(el);
        } else if (el.name === 'barline' && ti === 0) {
          const w = kind(el, 'repeat');
          if (w?.attr.direction === 'forward') takt.vorwaerts = true;
          if (w?.attr.direction === 'backward') takt.rueckwaerts = Math.max(2, zahl(w.attr.times, 2));
          const e = kind(el, 'ending');
          if (e) {
            if (e.attr.type === 'start') takt.volta = { nummern: voltaNummern(e.attr.number), start: true };
            if (e.attr.type === 'stop' || e.attr.type === 'discontinue') takt.voltaEnde = { nummern: voltaNummern(e.attr.number) };
          }
          klang(kind(el, 'sound'));
        }
      }
      takt.z = zaehler;
      takt.t = nenner;
      takt.laenge = Math.max(takt.laenge, rund(max));
    });
  });

  // Leere Takte: Länge aus der Taktart
  for (const t of takte) if (!t.laenge) t.laenge = rund((t.z * 4) / t.t);
  // Klammern über mehrere Takte
  let offen = null;
  for (const t of takte) {
    if (t.volta?.start) offen = t.volta.nummern;
    if (offen) t.volta = { nummern: offen };
    if (t.voltaEnde) offen = null;
  }
  const mitNoten = [...linien.values()].filter((l) => l.noten.length);
  for (const l of mitNoten) {
    const [haeufigster] = [...l.schluesselZahl.entries()].sort((a, b) => b[1] - a[1])[0];
    const [zeichen, oktave] = haeufigster.split('|');
    l.zeichen = { zeichen, oktave: Number(oktave) };
  }
  return { titel, teile, takte, tempi, linien: mitNoten };
}

// Reihenfolge der Takte beim Singen. Wiederholungen mit Klammern, D.C. und D.S. (mit Fine und Coda).
// Nach einem D.C. oder D.S. wird nicht noch einmal wiederholt, und von Klammern gilt die letzte (üblich im Chor).
export function ablauf(takte) {
  const folge = [];
  const letzteVolta = takte.map((t, i) => {
    if (!t.volta) return false;
    // letzte Klammer einer Gruppe: danach folgt keine Klammer mit höherer Nummer
    const hoechste = Math.max(...t.volta.nummern);
    for (let j = i + 1; j < takte.length && takte[j].volta; j++) if (Math.max(...takte[j].volta.nummern) > hoechste) return false;
    return true;
  });
  let i = 0;
  let start = 0;
  let durchgang = 1;
  let zurueck = false;
  let nachSprung = false;
  let gesprungen = false;
  const gezaehlt = new Map();
  let schutz = 0;
  while (i < takte.length && schutz++ < 5000) {
    const t = takte[i];
    if (t.vorwaerts && !zurueck) {
      start = i;
      durchgang = 1;
    }
    zurueck = false;
    if (t.volta && !(nachSprung ? letzteVolta[i] : t.volta.nummern.includes(durchgang))) {
      i++;
      continue;
    }
    folge.push(i);
    if (nachSprung && t.sprung.fine) break;
    if (nachSprung && t.sprung.tocoda) {
      const ziel = takte.findIndex((x, j) => j > i && x.sprung.coda);
      if (ziel >= 0) {
        i = ziel;
        continue;
      }
    }
    if (t.rueckwaerts && !nachSprung) {
      const schon = gezaehlt.get(i) ?? 1;
      if (schon < t.rueckwaerts) {
        gezaehlt.set(i, schon + 1);
        durchgang++;
        i = start;
        zurueck = true;
        continue;
      }
      gezaehlt.delete(i);
      start = i + 1;
      durchgang = 1;
    } else if (t.voltaEnde && !t.rueckwaerts && durchgang > 1) {
      // letzte Klammer ist gesungen: der nächste Abschnitt beginnt
      start = i + 1;
      durchgang = 1;
    }
    if (!gesprungen && (t.sprung.dacapo || t.sprung.dalsegno)) {
      gesprungen = true;
      nachSprung = true;
      i = t.sprung.dacapo ? 0 : Math.max(0, takte.findIndex((x) => x.sprung.segno));
      continue;
    }
    i++;
  }
  return folge;
}

// Wer singt welche Linie? Zuerst nach dem Namen des Teils („S. A.“, „Sopran“, „Männer“, „Klavier“),
// sonst nach dem Schlüssel: Violinschlüssel Frauen (Sopran, dann Alt), Bassschlüssel Männer (Tenor, dann Bass).
const WOERTER = [
  [/^(s|sop|sopr|sopran|soprano|sopranos)$/, ['S']],
  [/^(a|alt|alto|altos)$/, ['A']],
  [/^(t|ten|tenor|tenore|tenors)$/, ['T']],
  [/^(b|bs|bass|basso|basses|bariton|baritone|bar)$/, ['B']],
  [/^(frauen|damen|frauenstimmen|women|sa)$/, ['S', 'A']],
  [/^(männer|maenner|herren|männerstimmen|men|tb)$/, ['T', 'B']],
];

function rollenAusName(name) {
  const n = name.toLowerCase();
  if (/klavier|piano|orgel|organ|begleitung|keyboard|cembalo|gitarre|guitar/.test(n)) return 'klavier';
  if (/solo/.test(n)) return 'solo';
  const rollen = [];
  for (const wort of n.split(/[^a-zäöüß]+/).filter(Boolean)) {
    for (const [re, r] of WOERTER) if (re.test(wort)) rollen.push(...r.filter((x) => !rollen.includes(x)));
  }
  return rollen.length ? rollen : null;
}

const NAMEN = { S: 'Sopran', A: 'Alt', T: 'Tenor', B: 'Bass', klavier: 'Klavier', solo: 'Solo', andere: 'Weitere Stimme' };

export function rollen(teile, linien) {
  const ergebnis = [];
  const frei = [];
  teile.forEach((teil, ti) => {
    const eigene = linien.filter((l) => l.teil === ti).sort((a, b) => a.system - b.system || a.stimme - b.stimme);
    if (!eigene.length) return;
    const ausName = rollenAusName(teil.name);
    if (ausName === 'klavier' || ausName === 'solo') {
      eigene.forEach((l) => ergebnis.push({ rolle: ausName, name: ausName === 'solo' ? teil.name.trim() || NAMEN.solo : NAMEN.klavier, quellen: [l], art: 'ganz' }));
      return;
    }
    if (ausName) zuordnen(ausName, eigene, ergebnis);
    else frei.push(...eigene);
  });
  // Ohne Namen: nach dem Schlüssel, je Teil (System) Frauen oder Männer
  const gruppen = new Map();
  for (const l of frei) {
    const z = l.zeichen || { zeichen: 'G', oktave: 0 };
    const art = z.zeichen === 'F' ? 'M' : z.zeichen === 'G' && z.oktave === -1 ? 'T' : 'F';
    const schl = `${l.teil}|${l.system}`;
    if (!gruppen.has(schl)) gruppen.set(schl, { art, linien: [] });
    gruppen.get(schl).linien.push(l);
  }
  const vergeben = new Set(ergebnis.map((e) => e.rolle));
  for (const g of gruppen.values()) {
    let kandidaten = g.art === 'M' ? ['T', 'B'] : g.art === 'T' ? ['T'] : ['S', 'A'];
    if (g.linien.length === 1 && kandidaten.length === 2) {
      // eine Linie im System: mit Akkorden zwei Stimmen, sonst die erste noch freie Stimme
      const mitAkkorden = g.linien[0].noten.some((n) => n.akkord);
      if (!mitAkkorden) kandidaten = [kandidaten.find((r) => !vergeben.has(r)) || kandidaten[0]];
    }
    kandidaten.forEach((r) => vergeben.add(r));
    zuordnen(kandidaten, g.linien, ergebnis);
  }
  return ergebnis;
}

// Rollen auf die Linien eines Systems verteilen. Zwei Rollen, eine Linie mit Akkorden: oben die erste, unten die zweite.
// Zwei Rollen, zwei Linien: Stimme 1 die erste, Stimme 2 die zweite; in Takten ohne Stimme 2 teilt Stimme 1 sich auf.
function zuordnen(liste, linien, ergebnis) {
  if (liste.length === 1) {
    linien.forEach((l) => ergebnis.push({ rolle: liste[0], name: NAMEN[liste[0]], quellen: [l], art: 'ganz' }));
    return;
  }
  if (liste.length === 2 && linien.length <= 2) {
    const [oben, unten] = linien;
    ergebnis.push({ rolle: liste[0], name: NAMEN[liste[0]], quellen: [oben], art: 'oben', partner: unten || null });
    ergebnis.push({ rolle: liste[1], name: NAMEN[liste[1]], quellen: unten ? [unten, oben] : [oben], art: 'unten', partner: unten || null });
    return;
  }
  // mehr Linien als Rollen oder umgekehrt: der Reihe nach, übrige als weitere Stimmen
  linien.forEach((l, i) => {
    const r = liste[i] ?? 'andere';
    ergebnis.push({ rolle: r, name: NAMEN[r], quellen: [l], art: 'ganz' });
  });
}

// Noten einer Rolle aus ihren Linien
function notenDerRolle(e) {
  const [haupt] = e.quellen;
  if (e.art === 'ganz') return haupt.noten;
  // Takte, in denen die zweite Linie vorkommt, gehören ihr; in den anderen teilt sich die erste Linie
  const zweite = e.partner;
  const geteilt = (takt) => !zweite || !zweite.belegt.has(takt);
  const quelle = e.art === 'oben' ? haupt : zweite;
  const eigene = quelle ? quelle.noten.filter((n) => !geteilt(n.takt)) : [];
  const erste = e.art === 'oben' ? haupt : e.quellen[1] || haupt;
  // Akkorde der ersten Linie: obere Note für „oben“, untere für „unten“, Einzelnoten für beide
  const gruppen = new Map();
  for (const n of erste.noten) {
    if (!geteilt(n.takt)) continue;
    const k = `${n.takt}|${n.ab}`;
    if (!gruppen.has(k)) gruppen.set(k, []);
    gruppen.get(k).push(n);
  }
  const aufgeteilt = [];
  for (const g of gruppen.values()) {
    g.sort((a, b) => b.midi - a.midi);
    aufgeteilt.push(e.art === 'oben' ? g[0] : g[g.length - 1]);
  }
  return [...eigene, ...aufgeteilt].sort((a, b) => a.takt - b.takt || a.ab - b.ab || b.midi - a.midi);
}

export function klangfassung(text) {
  const roh = leseNoten(text);
  const zuordnung = rollen(roh.teile, roh.linien);
  // Gleiche Rolle mehrmals (geteilte Stimme): durchnummerieren
  const zaehler = {};
  for (const e of zuordnung) zaehler[e.rolle] = (zaehler[e.rolle] || 0) + 1;
  const schon = {};
  const linien = zuordnung.map((e) => {
    schon[e.rolle] = (schon[e.rolle] || 0) + 1;
    const name = zaehler[e.rolle] > 1 && e.rolle !== 'klavier' ? `${e.name} ${schon[e.rolle]}` : e.name;
    return { rolle: e.rolle, name, noten: notenDerRolle(e).map((n) => [n.takt, n.ab, n.dauer, n.midi, n.bogen ? 1 : 0]) };
  });
  return {
    v: 1,
    titel: roh.titel,
    takte: roh.takte.map((t) => ({ n: t.auftakt && /^0?$/.test(t.n) ? '0' : t.n, l: t.laenge, z: t.z, t: t.t })),
    ablauf: ablauf(roh.takte),
    tempo: roh.tempi,
    linien,
  };
}
