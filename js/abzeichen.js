// Abzeichen als Fundstücke in der Gartenscheune (Baustein F).
// Aussehen von Daniel gewählt (ENTSCHEIDUNGEN.md, „Abzeichen, Wahl“, 01.12.2026): jedes Abzeichen ein gemaltes Fundstück
// auf einem Regal, auch für interessante Errungenschaften, nicht nur für Stufen. Welche Fundstücke es wofür gibt, ist
// Claudes Wahl (ENTSCHEIDUNGEN.md, „Selbstständig weiter“, 07.12.2026). Bronze, Silber und Gold nach Leicht, Mittel und
// Schwer sind damit abgelöst.
//
// - Regal „Aus dem Garten“: je Etappe ein Fundstück aus ihrem Bereich, in bis zu drei Stufen (das Fundstück steht dann
//   zwei- oder dreimal da): Etappe geschafft, alle freiwilligen Stationen der Etappe, 30 geschaffte Runden im Thema.
//   Am Ziel die Glocke der Kapelle.
// - Regal „Besonderes“: Errungenschaften wie die erste Station, Runden ohne Fehler, Übungstage, Üben am Abend.
//
// Gespeichert wird jede erreichte Stufe in zustand().abzeichen als „fund-<fundstück>-<stufe>“ mit Datum. Was sich aus dem
// Fortschritt berechnen lässt, zählt auch rückwirkend. Was nur im Moment gilt (Uhrzeit, Runde unter „Themen“, ein
// angehörtes Lied), wird beim Ereignis eingetragen.
import { THEMEN, verfuegbar, noetigeStationen } from './lernweg.js';
import { zustand, aendere, rundenImThema, etappeGeschafft, heute } from './speicher.js';

export const BILDER = 'garten/fundstuecke/';
export const RUNDEN_IM_THEMA = 30;

// Je Etappe ein Fundstück aus ihrem Gartenbereich (garten/garten.json)
const AUS_DEM_GARTEN = {
  notenbild: { bild: 'honig', name: 'Honig', satz: 'Ein Glas Honig aus der Obstwiese.' },
  'schlag-takt': { bild: 'kuerbis', name: 'Kürbis', satz: 'Ein Kürbis aus dem Gemüsegarten.' },
  notennamen: { bild: 'kraeuterbund', name: 'Kräuterbund', satz: 'Ein Bund Salbei und Thymian aus dem Kräutergarten.' },
  achtel: { bild: 'kirschkorb', name: 'Kirschen', satz: 'Ein Korb Kirschen aus dem Kirsch- und Beerengarten.' },
  ziffern: { bild: 'sonnenblume', name: 'Sonnenblume', satz: 'Eine Sonnenblume von den Terrassen.' },
  zeichen: { bild: 'sonnenuhr', name: 'Sonnenuhr', satz: 'Die kleine Sonnenuhr aus der Mitte des Heckenlabyrinths.' },
  intervalle: { bild: 'seerose', name: 'Seerose', satz: 'Eine Seerose aus dem Teich.' },
  punktierung: { bild: 'rosen', name: 'Rosen', satz: 'Ein Strauß Rosen aus dem Laubengang.' },
  zusammenklang: { bild: 'lilie', name: 'Lilie', satz: 'Eine weiße Lilie aus dem Kreuzgang.' },
  tonarten: { bild: 'farn', name: 'Farn', satz: 'Ein Farnwedel aus dem Schattengarten.' },
  'rhythmus-fein': { bild: 'traubensaft', name: 'Traubensaft', satz: 'Eine Flasche Traubensaft aus dem Weinberg.' },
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

// Das Regal „Besonderes“. e ist das Ereignis am Ende einer Runde (oder leer): { stunde, stationId, themaId, geschafft, ausThemen }
function besonderes(z, e) {
  const st = Object.values(z.stationen);
  const abschluss = THEMEN.flatMap((t) => (t.stationen || []).filter((s) => s.mischung));
  const heuteRunden = z.heute && z.heute.tag === heute() ? z.heute.runden : 0;
  // Seit 07.12.2026 hat auch eine Runde im Reiter „Themen“ eine Station; sie kommt mit ausThemen (js/runde.js)
  const ausThemen = !!(e.geschafft && e.themaId && e.ausThemen && etappeGeschafft(e.themaId));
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
    { id: 'gartenschere', name: 'Gartenschere', stufen: [jaNein('Für eine geschaffte Runde unter „Themen“ in einem Thema, dessen Etappe du schon geschafft hast.', ausThemen)] },
    {
      id: 'schluessel',
      name: 'Schlüssel',
      stufen: [jaNein('Für einen Abschluss einer Etappe, den du beim ersten Versuch geschafft hast.', abschluss.some((s) => z.stationen[s.id]?.geschafft && z.stationen[s.id].versuche === 1))],
    },
    { id: 'teekanne', name: 'Teekanne', stufen: [stufe('Für fünfmal „Einsingen zu Hause“ unter „Singen“. Es zählt jedes Mal, das du beginnst.', Math.min(z.ueben?.ablauf?.einsingen || 0, 5), 5)] },
    { id: 'herbstzeitlose', name: 'Herbstzeitlose', stufen: [jaNein('Für dein Wiederkommen nach einer Pause von zwei Wochen oder mehr.', laengstePause(z.tage) >= PAUSE)] },
    { id: 'gesangbuch', name: 'Gesangbuch', stufen: [jaNein('Für dein erstes Chorlied, das du unter „Lieder“ bis zum Ende angehört hast.', e.lied)] },
  ];
}

// Das Regal „Aus dem Garten“
function ausDemGarten(z) {
  const liste = THEMEN.map((t, i) => {
    const f = AUS_DEM_GARTEN[t.id];
    if (!f || !verfuegbar(t)) return null;
    const noetige = noetigeStationen(t);
    // Spätblüher zählen erst, wenn ihre Etappe erreicht ist (vorher sieht man sie nicht)
    const erreicht = (id) => THEMEN.slice(0, THEMEN.findIndex((x) => x.id === id)).every((x) => noetigeStationen(x).every((n) => z.stationen[n.id]?.geschafft));
    const freiwillige = t.stationen.filter((s) => s.freiwillig && (!s.abThema || erreicht(s.abThema)));
    const r = rundenImThema(t.id);
    const runden = Object.values(r).reduce((a, b) => a + b, 0);
    const zahl = (l) => l.filter((s) => z.stationen[s.id]?.geschafft).length;
    const stufen = [stufe(`Für die geschaffte Etappe ${i + 1}: ${t.titel}.`, zahl(noetige), noetige.length)];
    if (freiwillige.length) stufen.push(stufe('Für alle freiwilligen Stationen dieser Etappe, jede geschafft.', zahl(freiwillige), freiwillige.length));
    stufen.push(stufe(`Für ${RUNDEN_IM_THEMA} geschaffte Runden in diesem Thema, im Garten und unter „Themen“ zusammen.`, Math.min(runden, RUNDEN_IM_THEMA), RUNDEN_IM_THEMA));
    return { id: f.bild, bild: f.bild, name: f.name, satz: f.satz, themaId: t.id, etappe: i + 1, stufen };
  }).filter(Boolean);
  const alleGeschafft = THEMEN.every((t) => verfuegbar(t) && etappeGeschafft(t.id));
  liste.push({ id: 'glocke', bild: 'glocke', name: 'Glocke', satz: 'Die Glocke der Kapelle. Sie läutet, wenn jemand ankommt.', stufen: [jaNein('Für den ganzen Weg bis zur Kapelle: alle Etappen geschafft.', alleGeschafft)] });
  return liste;
}

// Alle Fundstücke mit ihrem Stand. Je Stufe: erreicht (gespeichert oder gerade erfüllt) und das Datum.
export function alleFunde(ereignis = {}) {
  const z = zustand();
  const regale = [
    { id: 'garten', titel: 'Aus dem Garten', text: 'Für jede Etappe ein Fundstück aus ihrem Bereich. Du kannst jedes bis zu dreimal bekommen, dann steht es dreimal im Regal: einmal für die geschaffte Etappe, einmal für alle ihre freiwilligen Stationen und einmal für 30 geschaffte Runden in dieser Etappe.', funde: ausDemGarten(z) },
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

// Das Fundstück der Etappe eines Themas (für die Themenliste)
export function fundDerEtappe(themaId) {
  return alleFunde()[0].funde.find((f) => f.themaId === themaId) || null;
}
