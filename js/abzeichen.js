// Abzeichen: die Sammlung in der Scheune (23.12.2026, ersetzt die Fundstücke in zwei Regalen).
// Daniel: ein zusammenhängendes Bild, zuerst die Sammlung, und „Die Abzeichen sollen sich nur auf den Übeteil beziehen,
// ansonsten gut“ (ENTSCHEIDUNGEN.md, „Abzeichen neu entwickeln“). Sammlung mit Begründung: ABZEICHEN.md.
//
// Es zählt nur, was unter „Üben“ geschieht. 31 Abzeichen, die 14 der Ernte haben eine zweite Stufe.
// Gespeichert wird jede erreichte Stufe in zustand().abzeichen als „scheune-<id>-<stufe>“ mit Datum. Was sich aus dem
// Fortschritt berechnen lässt, zählt auch rückwirkend. Was nur im Moment gilt (Uhrzeit, reiche Ernte, Esel), trägt die App
// am Ende der Runde ein.
import { THEMEN, TEILE, station } from './lernplan/plan.js';
import { zustand, aendere, heute, stationStand, stationOffen, themaGeschafft, naechsteStation, wegFortschritt } from './speicher.js';

export const REICH_NACH = 28; // Tage zwischen „Geerntet“ und „Reiche Ernte“
const PAUSE = 14;
const WOCHEN = 4;

// Je Thema etwas aus seinem Gartenbereich: [Name, was zuerst da ist, was nach der reichen Ernte da ist]
const ERNTE = {
  'hoch-tief': ['Kirschen', 'Ein Körbchen Kirschen aus der Obstwiese.', 'Ein großer Korb Kirschen und Marmelade aus der Obstwiese.'],
  schlag: ['Geranie', 'Eine kleine Geranie aus dem Klosterhof.', 'Eine große, blühende Geranie aus dem Klosterhof.'],
  takt: ['Kürbis', 'Ein Kürbis aus dem Gemüsegarten.', 'Ein ganzer Stapel Kürbisse aus dem Gemüsegarten.'],
  chorblatt: ['Kräuter', 'Ein Bund Kräuter aus dem Kräutergarten.', 'Viele Bünde aus dem Kräutergarten, zum Trocknen aufgehängt.'],
  notennamen: ['Ähren', 'Ein paar Ähren vom Kornfeld.', 'Eine große Garbe mit Mohn vom Kornfeld.'],
  achtel: ['Honig', 'Ein Glas Honig aus dem Lavendelgarten.', 'Mehrere Gläser Honig und eine Wabe aus dem Lavendelgarten.'],
  ziffern: ['Sonnenblume', 'Eine Sonnenblume von den Terrassen.', 'Eine Milchkanne voller Sonnenblumen von den Terrassen.'],
  'punkt-bogen': ['Rose', 'Eine Rose aus dem Rosengarten.', 'Ein großer Strauß Rosen aus dem Rosengarten.'],
  'kreuz-be': ['Sonnenuhr', 'Eine Sonnenuhr aus dem Heckengarten.', 'Die Sonnenuhr aus dem Heckengarten, jetzt mit Blütenkranz.'],
  spruenge: ['Seerose', 'Eine Seerose aus dem Teich.', 'Eine Schale voller Seerosen aus dem Teich.'],
  schnell: ['Enzian', 'Ein kleiner Enzian aus dem Steingarten.', 'Eine Schale voller Enzian aus dem Steingarten.'],
  dreiklang: ['Lilie', 'Eine Lilie aus dem Kreuzgang.', 'Eine Vase voller Lilien aus dem Kreuzgang.'],
  'stimme-chor': ['Traubensaft', 'Eine Flasche Traubensaft aus dem Weinberg.', 'Flaschen, ein Krug und Trauben aus dem Weinberg.'],
  'neues-lied': ['Farn', 'Ein kleiner Farn aus dem Abendgarten.', 'Ein großer, üppiger Farn aus dem Abendgarten.'],
};

const URKUNDEN = {
  A: 'Du kannst deine Stimme mitlesen, ihre Noten benennen und im Schlag bleiben.',
  B: 'Du hast die Tonleiter, Sprünge und die häufigsten Rhythmen im Ohr.',
  C: 'Du findest deinen Ton, hältst deine Stimme und bereitest ein neues Lied selbst vor.',
};

const INSTRUMENTE = [
  ['floete', 'Flöte', 'Für sicheres Notenlesen.', ['naechster-name', 'notenname', 'ab-dem']],
  ['trommel', 'Trommel', 'Für sicheren Rhythmus.', ['rhythmus-klopfen', 'achtel-klopfen', 'punktiert-klopfen']],
  ['geige', 'Geige', 'Für ein gutes Gehör.', ['rhythmus-hoeren', 'ziffern-hoeren', 'sprung-hoeren']],
  ['akkordeon', 'Akkordeon', 'Für deine eigene Stimme im Chor.', ['einsatzton', 'ton-behalten', 'stimme-hoeren']],
];

const FEST = [
  ['laterne', 'Laterne', 10],
  ['wimpelkette', 'Wimpelkette', 25],
  ['erntekrone', 'Erntekrone', 50],
];

export const GRUPPEN = [
  { id: 'ernte', titel: 'Ernte', text: 'Für jedes geschaffte Thema gibt es etwas aus seinem Gartenbereich. Schaffst du „Alles gemischt“ in diesem Thema noch einmal, frühestens vier Wochen nach der Ernte, wird daraus eine reiche Ernte.' },
  { id: 'urkunden', titel: 'Urkunden', text: 'Der Weg hat drei Teile. Für jeden geschafften Teil hängt eine Urkunde an der Wand.' },
  { id: 'instrumente', titel: 'Instrumente', text: 'Zu jedem Instrument gehören drei Übungen. Schaffst du jede davon irgendwann einmal ganz ohne Fehler, gehört es dir.' },
  { id: 'gaeste', titel: 'Tiere', text: 'Sie kommen von selbst. Wann, das verrät nur ein Hinweis.' },
  { id: 'fest', titel: 'Festschmuck', text: 'Für 10, 25 und 50 Tage, an denen du geübt hast. Die Tage müssen nicht aufeinander folgen. Die Glocke kommt ganz zum Schluss: für alle 14 reichen Ernten.' },
];

// Die bisherigen Fundstücke, die etwas Gleiches belohnt haben: Ihr Datum gilt weiter.
const FRUEHER = { amsel: 'fund-amsel-1', eule: 'fund-laterne-1', hahn: 'fund-tautropfen-1', schwalben: 'fund-herbstzeitlose-1' };
for (const t of THEMEN) FRUEHER[t.id] = `fund-thema-${t.id}-1`;

// Tage als fortlaufende Zahlen (JJJJ-MM-TT), damit sich Abstände rechnen lassen. Tag 0 war ein Donnerstag.
function tagNummer(iso) {
  const [j, m, t] = iso.split('-').map(Number);
  return Math.round(Date.UTC(j, m - 1, t) / 86400000);
}
const tagText = (nummer) => new Date(nummer * 86400000).toISOString().slice(0, 10);
const sortiert = (zahlen) => [...new Set(zahlen)].sort((a, b) => a - b);

// Längste Pause zwischen zwei Übungstagen, in Tagen ohne Üben
export function laengstePause(tage) {
  const n = sortiert(tage.map(tagNummer));
  let pause = 0;
  for (let i = 1; i < n.length; i++) pause = Math.max(pause, n[i] - n[i - 1] - 1);
  return pause;
}

// Meiste Wochen nacheinander (Montag bis Sonntag) mit mindestens einem Übungstag
export function wochenNacheinander(tage) {
  const n = sortiert(tage.map((t) => Math.floor((tagNummer(t) + 3) / 7)));
  let beste = n.length ? 1 : 0;
  let lauf = 1;
  for (let i = 1; i < n.length; i++) {
    lauf = n[i] === n[i - 1] + 1 ? lauf + 1 : 1;
    beste = Math.max(beste, lauf);
  }
  return beste;
}

const ohneFehler = (id) => {
  const s = stationStand(id);
  return s.gesamt > 0 && s.beste >= s.gesamt;
};

const gespeichert = (z, id, nr) => z.abzeichen[`scheune-${id}-${nr}`] || (nr === 1 && z.abzeichen[FRUEHER[id]]) || null;

// Alle Abzeichen mit ihrem Stand, in der Reihenfolge der Gruppen.
// e ist das Ereignis am Ende einer Runde (oder leer): { stunde, station, geschafft, danebenVorher }
// Je Stufe: text (wofür; solange offen, als Aufgabe aus tu), ok (gerade erfüllt), datum, erreicht, dazu wo sinnvoll ist und soll.
export function alleAbzeichen(e = {}) {
  const z = zustand();
  const jetzt = tagNummer(heute());
  const liste = [];
  const dazu = (gruppe, id, name, stufen, mehr = {}) => {
    stufen.forEach((s, i) => {
      s.id = `scheune-${id}-${i + 1}`;
      s.datum = gespeichert(z, id, i + 1);
      s.erreicht = !!s.datum || !!s.ok;
      if (!s.erreicht && s.tu) s.text = s.tu;
    });
    liste.push({ id, gruppe, name, stufen, anzahl: stufen.filter((s) => s.erreicht).length, ...mehr });
  };

  THEMEN.forEach((t, i) => {
    const [name, eins, zwei] = ERNTE[t.id];
    const weg = wegFortschritt(t);
    const gemischt = `${t.id}-gemischt`;
    const seit = gespeichert(z, t.id, 1);
    const ab = seit ? tagNummer(seit) + REICH_NACH : null;
    const reif = ab != null && jetzt >= ab;
    dazu('ernte', t.id, name, [
      { titel: 'Geerntet', bild: eins, text: `Thema ${i + 1} geschafft: ${t.titel}.`, tu: `Schaffe Thema ${i + 1}: ${t.titel}.`, ok: themaGeschafft(t.id), ist: weg.geschafft, soll: weg.gesamt, einheit: 'Stationen' },
      { titel: 'Reiche Ernte', bild: zwei, text: `„Alles gemischt“ in Thema ${i + 1} später noch einmal geschafft.`, tu: `Schaffe „Alles gemischt“ in Thema ${i + 1} noch einmal, frühestens vier Wochen nach der Ernte.`, ok: reif && e.geschafft && e.station === gemischt, ab: ab == null ? null : tagText(ab), reif, uebung: gemischt },
    ], { themaId: t.id });
  });

  for (const teil of TEILE) {
    const themen = THEMEN.filter((t) => t.teil === teil.id);
    const nummern = themen.map((t) => THEMEN.indexOf(t) + 1);
    const ist = themen.filter((t) => themaGeschafft(t.id)).length;
    dazu('urkunden', `teil-${teil.id.toLowerCase()}`, `Urkunde „${teil.titel}“`, [
      { bild: URKUNDEN[teil.id], text: `Themen ${nummern[0]} bis ${nummern.at(-1)} geschafft.`, tu: `Schaffe die Themen ${nummern[0]} bis ${nummern.at(-1)}.`, ok: ist === themen.length, ist, soll: themen.length, einheit: 'Themen' },
    ]);
  }

  for (const [id, name, bild, ids] of INSTRUMENTE) {
    const uebungen = ids.map((u) => ({ station: station(u), ok: ohneFehler(u) }));
    const ist = uebungen.filter((u) => u.ok).length;
    dazu('instrumente', id, name, [{ bild, text: 'Diese drei Übungen je einmal ganz ohne Fehler geschafft.', tu: 'Schaffe diese drei Übungen je einmal ganz ohne Fehler. Das muss nicht am selben Tag sein.', ok: ist === ids.length, ist, soll: ids.length, einheit: 'Übungen', uebungen }]);
  }

  const gast = (id, name, hinweis, text, ok) => dazu('gaeste', id, name, [{ text, ok }], { hinweis });
  gast('amsel', 'Amsel', 'Singt, sobald du angefangen hast.', 'Deine erste Station geschafft.', Object.values(z.plan.stationen).some((s) => s.geschafft));
  gast('eule', 'Eule', 'Kommt erst, wenn es dunkel ist.', 'Eine Runde am Abend geübt, nach 20 Uhr.', e.stunde >= 20 || e.stunde < 4);
  gast('hahn', 'Hahn', 'Ist früh auf den Beinen.', 'Eine Runde am Morgen geübt, vor 8 Uhr.', e.stunde >= 4 && e.stunde < 8);
  gast('katze', 'Katze', 'Kommt, wenn du öfter vorbeischaust.', 'Vier Wochen hintereinander jede Woche geübt.', wochenNacheinander(z.tage) >= WOCHEN);
  gast('esel', 'Esel', 'Gibt nicht so schnell auf.', 'Eine Station geschafft, die vorher mindestens zweimal nicht geklappt hat.', e.geschafft && e.danebenVorher >= 2);
  gast('schwalben', 'Schwalben', 'Kommen immer wieder zurück.', 'Nach einer Pause von zwei Wochen oder mehr wieder geübt.', laengstePause(z.tage) >= PAUSE);

  for (const [id, name, soll] of FEST) dazu('fest', id, name, [{ text: `An ${soll} Tagen geübt.`, tu: `Übe an ${soll} Tagen.`, ok: z.tage.length >= soll, ist: Math.min(z.tage.length, soll), soll, einheit: 'Tagen' }]);
  const reiche = liste.filter((a) => a.gruppe === 'ernte' && a.stufen[1].erreicht).length;
  dazu('fest', 'glocke', 'Glocke', [{ bild: 'Sie läutet zum Erntefest.', text: 'Alle 14 reichen Ernten geschafft.', tu: 'Schaffe alle 14 reichen Ernten.', ok: reiche === THEMEN.length, ist: reiche, soll: THEMEN.length, einheit: 'reichen Ernten' }]);
  return liste;
}

// Neu erreichte Stufen eintragen und zurückgeben: [{ abzeichen, stufe, nr }]
export function neueAbzeichen(ereignis = {}) {
  const z = zustand();
  const neu = alleAbzeichen(ereignis).flatMap((a) => a.stufen.flatMap((stufe, i) => (stufe.erreicht && !z.abzeichen[stufe.id] ? [{ abzeichen: a, stufe, nr: i + 1 }] : [])));
  if (!neu.length) return neu;
  const datum = heute();
  aendere((s) => neu.forEach(({ stufe }) => (s.abzeichen[stufe.id] = stufe.datum || datum)));
  return neu.filter(({ stufe }) => !stufe.datum); // was es schon als Fundstück gab, ist nicht neu
}

// Das Abzeichen eines Themas (für „Themen“)
export const ernteVon = (themaId) => alleAbzeichen().find((a) => a.themaId === themaId) || null;

// Bald so weit: höchstens drei Ziele. Zuerst eine reife zweite Ernte, dann das Thema, an dem man gerade ist, dann, was am
// weitesten ist. Die Tiere bleiben Überraschungen.
export function naechsteZiele(liste = alleAbzeichen()) {
  const reif = liste.filter((a) => a.stufen[1]?.reif && !a.stufen[1].erreicht).map((abzeichen) => ({ abzeichen, stufe: abzeichen.stufen[1] }));
  const hier = naechsteStation()?.themaId;
  const thema = liste.filter((a) => hier && a.themaId === hier && !a.stufen[0].erreicht).map((abzeichen) => ({ abzeichen, stufe: abzeichen.stufen[0] }));
  const fest = liste.filter((a) => a.gruppe === 'fest' && a.id !== 'glocke' && !a.anzahl).slice(0, 1);
  const mehr = [...fest, ...liste.filter((a) => (a.gruppe === 'instrumente' && a.stufen[0].uebungen.some((u) => !u.ok && stationOffen(u.station.id))) || a.gruppe === 'urkunden' || a.id === 'glocke')]
    .filter((a) => !a.anzahl && a.stufen[0].ist > 0 && (a.id !== 'glocke' || a.stufen[0].ist >= THEMEN.length / 2)) // die Glocke erst ab der Hälfte
    .map((abzeichen) => ({ abzeichen, stufe: abzeichen.stufen[0] }))
    .sort((a, b) => b.stufe.ist / b.stufe.soll - a.stufe.ist / a.stufe.soll);
  return [...reif.slice(0, 1), ...thema, ...mehr].slice(0, 3);
}
