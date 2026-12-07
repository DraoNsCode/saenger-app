// Der ganze Garten aus garten/garten.json: Bereiche laden und einzeln zeichnen (Baustein B, Phase 4).
// Vorschlag von Claude, 07.12.2026. Genutzt von der App (js/views/garten.js) und den Probeseiten in geruest/.
//
// Jeder Bereich wird als eigenes Bild gezeichnet (ein riesiges Bild für den ganzen Garten wäre auf dem iPhone zu groß).
// Der obere Bereich liegt mit seinem unteren Rand über dem darunter und blendet dort aus (uebergang). Fehlt ein Bereich
// noch, steht das Probebild aus seinem Steckbrief da (platzhalter), mit den Stationen auf einer Linie in der Mitte.
import { ladeBuehne, zeichneBuehne } from './buehne.js';

const lade = (src) => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => nein(new Error(src)); i.src = src; });

export const BREITE = 1024;
export const HOEHE = 1536;

// basis: Pfad zur Wurzel des Repositorys, etwa '' in der App oder '../' in geruest/
export async function ladeGarten(basis) {
  return (await (await fetch(basis + 'garten/garten.json')).json()).bereiche;
}

// Lädt Bilder und Daten eines Bereichs. stationen: die nötigen Stationen seiner Etappe (für Platzhalter).
export async function ladeBereich(basis, meta, stationen = []) {
  if (meta.ordner) return ladeBuehne(basis + 'garten/buehne/' + meta.ordner + '/', basis + 'garten/teile/');
  const bild = await lade(basis + 'garten/entwurf/steckbrief/' + meta.platzhalter + '-voll.webp');
  const n = stationen.length;
  const orte = stationen.map((id, i) => ({ id, x: BREITE / 2, y: HOEHE - 260 - (i * (HOEHE - 560)) / Math.max(1, n - 1), w: 120 }));
  return { platzhalter: true, bild, daten: { groesse: [BREITE, HOEHE], stationen, beete: [] }, orte };
}

// Unregelmäßige Kante der Blende: drei Sinuswellen, zwischen -1 und 1
const welle = (i) => Math.sin((i / 173) * 2 * Math.PI + 1.3) * 0.5 + Math.sin((i / 71) * 2 * Math.PI + 0.4) * 0.3 + Math.sin((i / 29) * 2 * Math.PI + 2.1) * 0.2;

// Zeichnet einen Bereich in der Breite breite (CSS-Pixel), mit ausgeblendetem unterem Rand, wenn er über einem anderen liegt.
export function zeichneBereich(bu, geschafft, meta, breite, dpr) {
  const W = Math.round(breite * dpr), H = Math.round((breite * HOEHE / BREITE) * dpr);
  let bild;
  if (bu.platzhalter) {
    bild = document.createElement('canvas'); bild.width = W; bild.height = H;
    bild.getContext('2d').drawImage(bu.bild, 0, 0, W, H);
  } else {
    bild = zeichneBuehne(bu, geschafft, { breite, dpr, steine: true });
  }
  const u = meta.uebergang;
  if (u && u.ueber) {
    const f = W / BREITE, x = bild.getContext('2d');
    const hoch = Math.round(u.ueber * f), band = x.getImageData(0, H - hoch, W, hoch), d = band.data;
    const glatt = (a) => a * a * (3 - 2 * a);
    const [von, bis] = u.blende;
    const versatz = Array.from({ length: W }, (_, i) => (u.welle || 0) * welle(i / f));
    for (let t = 0; t < hoch; t++) {
      const tt = t / f;
      for (let i = 0; i < W; i++) d[(t * W + i) * 4 + 3] *= glatt(1 - Math.min(1, Math.max(0, (tt - von - versatz[i]) / (bis - von))));
    }
    x.putImageData(band, 0, H - hoch);
  }
  return bild;
}
