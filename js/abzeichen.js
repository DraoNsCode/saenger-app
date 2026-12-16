// Abzeichen als Fundstücke in der Gartenscheune (Baustein F).
// Aussehen von Daniel gewählt (ENTSCHEIDUNGEN.md, „Abzeichen, Wahl“, 01.12.2026): jedes Abzeichen ein gemaltes Fundstück
// auf einem Regal, auch für interessante Errungenschaften, nicht nur für Stufen. Welche Fundstücke es wofür gibt, ist
// Claudes Wahl (ENTSCHEIDUNGEN.md, „Selbstständig weiter“, 07.12.2026). Bronze, Silber und Gold nach Leicht, Mittel und
// Schwer sind damit abgelöst.
//
// - Regal „Aus dem Garten“: je Thema ein Fundstück aus seinem Gartenbereich, in bis zu drei Stufen (das Fundstück steht
//   dann zwei- oder dreimal da): Thema geschafft, alle freiwilligen Stationen des Themas, 30 geschaffte Runden im Thema.
//   Am Ziel die Glocke der Kapelle.
// - Regal „Besonderes“: Errungenschaften wie die erste Station, Runden ohne Fehler, Übungstage, Üben am Abend.
//
// Gespeichert wird jede erreichte Stufe in zustand().abzeichen als „fund-<fundstück>-<stufe>“ mit Datum. Was sich aus dem
// Fortschritt berechnen lässt, zählt auch rückwirkend. Was nur im Moment gilt (Uhrzeit, Runde unter „Themen“, ein
// angehörtes Lied), wird beim Ereignis eingetragen.
import { THEMEN, wegStationen } from './lernplan/plan.js';
import { zustand, aendere, heute, stationGeschafft, stationSichtbar, themaGeschafft, wegFortschritt } from './speicher.js';

export const BILDER = 'garten/fundstuecke/';
export const RUNDEN_IM_THEMA = 30;

// Je Thema ein Fundstück aus seinem Gartenbereich (GARTEN-PLAN.md)
const AUS_DEM_GARTEN = {
  'hoch-tief': { bild: 'kirschkorb', name: 'Kirschen', satz: 'Ein Korb Kirschen aus der Obstwiese.' },
  schlag: { bild: 'blumentopf', name: 'Blumentopf', satz: 'Eine Geranie im Tontopf aus dem Klosterhof.' },
  takt: { bild: 'kuerbis', name: 'Kürbis', satz: 'Ein Kürbis aus dem Gemüsegarten.' },
  chorblatt: { bild: 'kraeuterbund', name: 'Kräuterbund', satz: 'Ein Bund Salbei und Thymian aus dem Kräutergarten.' },
  notennamen: { bild: 'aehren', name: 'Ähren', satz: 'Ein Strauß Ähren und Mohn vom Kornfeld.' },
  achtel: { bild: 'honig', name: 'Honig', satz: 'Ein Glas Honig aus dem Lavendelfeld.' },
  ziffern: { bild: 'sonnenblume', name: 'Sonnenblume', satz: 'Eine Sonnenblume von den Terrassen.' },
  'punkt-bogen': { bild: 'rosen', name: 'Rosen', satz: 'Ein Strauß Rosen aus dem Rosengarten.' },
  'kreuz-be': { bild: 'sonnenuhr', name: 'Sonnenuhr', satz: 'Die kleine Sonnenuhr aus der Mitte des Heckenlabyrinths.' },
  spruenge: { bild: 'seerose', name: 'Seerose', satz: 'Eine Seerose aus dem Teich.' },
  schnell: { bild: 'enzian', name: 'Enzian', satz: 'Ein blauer Enzian aus dem Steingarten am Bach.' },
  dreiklang: { bild: 'lilie', name: 'Lilie', satz: 'Eine weiße Lilie aus dem Kreuzgang.' },
  'stimme-chor': { bild: 'traubensaft', name: 'Traubensaft', satz: 'Eine Flasche Traubensaft aus dem Weinberg.' },
  'neues-lied': { bild: 'farn', name: 'Farn', satz: 'Ein Farnwedel aus dem Abendgarten.' },
};

// Tage als fortlaufende Zahlen (JJJJ-MM-TT), damit sich Abstände rechnen lassen
function tagNummer(iso) {
  const [j, m, t] = iso.split('-').map(Number);
  return Math.round(Date.UTC(j, m - 1, t) / 86400000);
}

// Längste Reihe aufeinanderfolgender Übungstage
export function laengsteReihe(tage) {
  const n = [...new Set(tage.map(tagNummer))].sort((a, b) => a - b);
  let beste = n.length ? 1 : 0;
  let lauf = 1;
  for (let i = 1; i < n.length; i++) {
    lauf = n[i] === n[i - 1] + 1 ? lauf + 1 : 1;
    beste = Math.max(beste, lauf);
  }
  return beste;
}

// Längste Pause zwischen zwei Übungstagen, in Tagen ohne Üben
export function laengstePause(tage) {
  const n = [...new Set(tage.map(tagNummer))].sort((a, b) => a - b);
  let pause = 0;
  for (let i = 1; i < n.length; i++) pause = Math.max(pause, n[i] - n[i - 1] - 1);
  return pause;
}

// Stufe mit Fortschritt (ist von soll) oder als reines Ja/Nein (ist und soll null)
const stufe = (text, ist, soll, ok = ist >= soll) => ({ text, ist, soll, ok });
const jaNein = (text, ok) => ({ text, ist: null, soll: null, ok: !!ok });

const PAUSE = 14;
const RUNDEN_AM_TAG = 10;

// Das Regal „Besonderes“. e ist das Ereignis am Ende einer Runde (oder leer): { stunde, themaId, geschafft, ausThemen }
function besonderes(z, e) {
  const st = Object.values(z.plan.stationen);
  const heuteRunden = z.heute && z.heute.tag === heute() ? z.heute.runden : 0;
  const ausThemen = !!(e.geschafft && e.ausThemen && themaGeschafft(e.themaId));
  return [
    { id: 'amsel', name: 'Amsel', stufen: [jaNein('Für deine erste geschaffte Station.', st.some((s) => s.geschafft))] },
    {
      id: 'kristall',
      name: 'Bergkristall',
      stufen: [1, 10, 50].map((n) => stufe(n === 1 ? 'Für deine erste Runde ganz ohne Fehler.' : `Für ${n} Runden ganz ohne Fehler.`, Math.min(z.fehlerfrei, n), n)),
    },
    {
      id: 'giesskanne',
      name: 'Gießkanne',
      stufen: [7, 30, 100].map((n) => stufe(`Für ${n} Tage mit mindestens einer Runde. Die Tage müssen nicht aufeinander folgen.`, Math.min(z.tage.length, n), n)),
    },
    { id: 'spaten', name: 'Spaten', stufen: [stufe('Für sieben Tage hintereinander mit mindestens einer Runde an jedem Tag.', Math.min(laengsteReihe(z.tage), 7), 7)] },
    { id: 'laterne', name: 'Laterne', stufen: [jaNein('Für eine Runde am Abend, nach 20 Uhr.', e.stunde >= 20 || e.stunde < 4)] },
    { id: 'tautropfen', name: 'Tautropfen', stufen: [jaNein('Für eine Runde am frühen Morgen, vor 8 Uhr.', e.stunde >= 4 && e.stunde < 8)] },
    { id: 'schubkarre', name: 'Schubkarre voller Blumen', stufen: [stufe(`Für ${RUNDEN_AM_TAG} geschaffte Runden an einem Tag.`, Math.min(heuteRunden, RUNDEN_AM_TAG), RUNDEN_AM_TAG)] },
    { id: 'gartenschere', name: 'Gartenschere', stufen: [jaNein('Für eine geschaffte Runde unter „Themen“ in einem Thema, das du auf dem Weg schon geschafft hast.', ausThemen)] },
    {
      id: 'schluessel',
      name: 'Schlüssel',
      stufen: [jaNein('Für „Alles gemischt“ am Ende eines Themas, geschafft beim ersten Versuch.', wegStationen().some((s) => s.mischung && z.plan.stationen[s.id]?.geschafft && z.plan.stationen[s.id].versuche === 1))],
    },
    { id: 'teekanne', name: 'Teekanne', stufen: [stufe('Für fünfmal „Einsingen zu Hause“ unter „Singen“. Es zählt jedes Mal, das du beginnst.', Math.min(z.ueben?.ablauf?.einsingen || 0, 5), 5)] },
    { id: 'herbstzeitlose', name: 'Herbstzeitlose', stufen: [jaNein('Für dein Wiederkommen nach einer Pause von zwei Wochen oder mehr.', laengstePause(z.tage) >= PAUSE)] },
    { id: 'gesangbuch', name: 'Gesangbuch', stufen: [jaNein('Für dein erstes Chorlied, das du unter „Lieder“ bis zum Ende angehört hast.', e.lied)] },
  ];
}

// Das Regal „Aus dem Garten“
function ausDemGarten(z) {
  const liste = THEMEN.map((t, i) => {
    const weg = wegFortschritt(t);
    // Spätblüher zählen erst, wenn man sie sieht
    const freiwillige = t.stationen.filter((s) => s.freiwillig && stationSichtbar(s.id));
    return {
      ...AUS_DEM_GARTEN[t.id],
      id: `thema-${t.id}`,
      themaId: t.id,
      stufen: [
        stufe(`Für das geschaffte Thema ${i + 1}: ${t.titel}.`, weg.geschafft, weg.gesamt),
        stufe('Für alle freiwilligen Stationen dieses Themas.', freiwillige.filter((s) => stationGeschafft(s.id)).length, freiwillige.length),
        stufe(`Für ${RUNDEN_IM_THEMA} geschaffte Runden in diesem Thema, auf dem Weg und unter „Themen“ zusammen.`, Math.min(z.plan.runden[t.id] || 0, RUNDEN_IM_THEMA), RUNDEN_IM_THEMA),
      ],
    };
  });
  liste.push({ id: 'ziel', bild: 'glocke', name: 'Glocke', satz: 'Die Glocke der Kapelle. Sie läutet, wenn jemand ankommt.', stufen: [jaNein('Für den ganzen Weg bis zur Kapelle: alle Themen geschafft.', THEMEN.every((t) => themaGeschafft(t.id)))] });
  return liste;
}

// Alle Fundstücke mit ihrem Stand. Je Stufe: erreicht (gespeichert oder gerade erfüllt) und das Datum.
export function alleFunde(ereignis = {}) {
  const z = zustand();
  const regale = [
    { id: 'garten', titel: 'Aus dem Garten', text: 'Für jedes Thema ein Fundstück. Du kannst jedes bis zu dreimal bekommen, dann steht es dreimal im Regal: einmal für das geschaffte Thema, einmal für alle seine freiwilligen Stationen und einmal für 30 geschaffte Runden darin.', funde: ausDemGarten(z) },
    { id: 'besonderes', titel: 'Besonderes', text: 'Für kleine Erfolge unterwegs.', funde: besonderes(z, ereignis) },
  ];
  for (const r of regale) {
    for (const f of r.funde) {
      f.regal = r.id;
      if (!f.bild) f.bild = f.id;
      f.stufen.forEach((s, i) => {
        s.id = `fund-${f.id}-${i + 1}`;
        s.datum = z.abzeichen[s.id] || null;
        s.erreicht = !!s.datum || s.ok;
      });
      f.anzahl = f.stufen.filter((s) => s.erreicht).length;
    }
  }
  return regale;
}

// Neu erreichte Stufen eintragen und zurückgeben: [{ fund, stufe, nr }]
export function neueFunde(ereignis = {}) {
  const neu = [];
  for (const r of alleFunde(ereignis)) {
    for (const f of r.funde) f.stufen.forEach((s, i) => s.erreicht && !s.datum && neu.push({ fund: f, stufe: s, nr: i + 1 }));
  }
  if (neu.length) {
    const datum = heute();
    aendere((z) => neu.forEach((n) => (z.abzeichen[n.stufe.id] = datum)));
  }
  return neu;
}

// Ereignis außerhalb einer Runde: ein Chorlied wurde angehört (js/views/lieder.js)
export function liedAngehoert() {
  return neueFunde({ lied: true });
}

// Das Fundstück eines Themas (für den Reiter „Themen“)
export function fundDesThemas(themaId) {
  return alleFunde()[0].funde.find((f) => f.themaId === themaId) || null;
}
