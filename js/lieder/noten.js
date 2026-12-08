// Noten-PDF in der Lied-Seite (Daniel, 08.12.2026: Noten in derselben Ansicht ansehen und anhören, nicht als Link;
// mit PDF.js, ENTSCHEIDUNGEN.md). PDF.js liegt in vendor/pdfjs und wird erst auf der Lied-Seite geladen.
// Claudes Wahl: Jede Seite wird als Bild gezeichnet, der weiße Rand abgeschnitten (auf dem Handy werden die Noten
// so größer) und die Seiten stehen ohne Lücke untereinander. „Kleiner“ und „Größer“ zeichnen neu, breiter als der
// Bildschirm wird seitlich geschoben. Kleiner als die volle Breite geht es nur, solange die Noten mindestens
// MIN_BREITE Punkte breit bleiben (auf breiten Bildschirmen passt so eine ganze Seite).
import { h } from '../ui.js';

const ORDNER = new URL('../../vendor/pdfjs/', import.meta.url).href;
let bibliothek = null;
function ladePdfjs() {
  if (!bibliothek) {
    bibliothek = import(`${ORDNER}pdf.min.js`).then((m) => {
      m.GlobalWorkerOptions.workerSrc = `${ORDNER}pdf.worker.min.js`;
      return m;
    });
    bibliothek.catch(() => (bibliothek = null));
  }
  return bibliothek;
}

export const GROESSEN = [0.5, 0.75, 1, 1.5, 2, 2.5, 3];
const MIN_BREITE = 320;
const MAX_PIXEL = 12e6; // je Seite: größere Flächen zeichnen manche Handys nicht
const PROBE = 360; // Breite der kleinen Probe-Zeichnung, an der der Rand erkannt wird
let groesse = 1; // gilt für alle Lieder, bis die Seite neu geladen wird

// Rahmen des Inhalts als Anteile der Seite (0 bis 1). Eine Zeile oder Spalte zählt, wenn mindestens zwei Punkte
// dunkel sind, damit einzelne Flecken in gescannten Noten den Rand nicht vergrößern.
export function inhaltsRahmen(daten, breite, hoehe) {
  const zeilen = new Uint16Array(hoehe);
  const spalten = new Uint16Array(breite);
  for (let y = 0; y < hoehe; y++) {
    for (let x = 0; x < breite; x++) {
      const i = (y * breite + x) * 4;
      if (daten[i] + daten[i + 1] + daten[i + 2] < 600) {
        zeilen[y]++;
        spalten[x]++;
      }
    }
  }
  const erste = (a) => a.findIndex((n) => n >= 2);
  const letzte = (a) => {
    for (let i = a.length - 1; i >= 0; i--) if (a[i] >= 2) return i;
    return -1;
  };
  const x0 = erste(spalten);
  const y0 = erste(zeilen);
  if (x0 < 0 || y0 < 0) return { x0: 0, y0: 0, x1: 1, y1: 1 };
  const rand = 0.025 * breite; // etwas Luft um die Noten
  return {
    x0: Math.max(0, (x0 - rand) / breite),
    y0: Math.max(0, (y0 - rand) / hoehe),
    x1: Math.min(1, (letzte(spalten) + 1 + rand) / breite),
    y1: Math.min(1, (letzte(zeilen) + 1 + rand) / hoehe),
  };
}

async function rahmenVon(seite) {
  const v = seite.getViewport({ scale: PROBE / seite.getViewport({ scale: 1 }).width });
  const c = document.createElement('canvas');
  c.width = Math.ceil(v.width);
  c.height = Math.ceil(v.height);
  await seite.render({ canvas: c, viewport: v }).promise;
  const bild = c.getContext('2d').getImageData(0, 0, c.width, c.height);
  return inhaltsRahmen(bild.data, c.width, c.height);
}

// Die Noten eines Liedes. Ergebnis: { el, aufraeumen }
export function notenAnsicht(url, { titel = 'Noten' } = {}) {
  const blaetter = h('div', { class: 'lied-blaetter' });
  const status = h('p', { class: 'lied-noten-status' }, 'Noten werden geladen …');
  const kleiner = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Noten kleiner' }, '−');
  const groesser = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Noten größer' }, '+');
  const steuerung = h('div', { class: 'lied-groesse', hidden: true }, h('span', { class: 'lied-groesse-text', 'aria-hidden': 'true' }, 'Größe'), kleiner, groesser);
  const el = h('section', { class: 'lied-noten', 'aria-label': titel }, h('div', { class: 'lied-noten-kopf' }, h('h2', {}, 'Noten'), steuerung), status, blaetter);

  let ladeAufgabe = null;
  let pdf = null;
  let seiten = []; // { seite, rahmen, canvas, aufgabe }
  let lauf = 0; // jede neue Zeichnung macht die alte ungültig
  let breite = 0; // Breite, für die zuletzt gezeichnet wurde
  let weg = false;
  let spaeter = null;

  const zeigeKnoepfe = () => {
    const i = GROESSEN.indexOf(groesse);
    kleiner.disabled = i <= 0 || (GROESSEN[i - 1] < 1 && blaetter.clientWidth * GROESSEN[i - 1] < MIN_BREITE);
    groesser.disabled = groesse >= GROESSEN[GROESSEN.length - 1];
  };

  const fehler = () => {
    if (weg) return;
    steuerung.hidden = true;
    blaetter.hidden = true;
    status.replaceChildren(
      'Die Noten lassen sich hier nicht anzeigen. ',
      h('a', { href: url, target: '_blank', rel: 'noopener' }, 'Noten als PDF öffnen')
    );
  };

  // Alle Seiten in der aktuellen Breite und Größe zeichnen. Ein neues Bild ersetzt das alte erst, wenn es fertig ist.
  async function zeichneAlle() {
    const nr = ++lauf;
    breite = blaetter.clientWidth;
    if (!breite) return;
    // Zu schmal geworden (etwa nach dem Drehen): so klein, wie es noch geht
    while (groesse < 1 && breite * groesse < MIN_BREITE) groesse = GROESSEN[GROESSEN.indexOf(groesse) + 1];
    zeigeKnoepfe();
    const css = Math.floor(breite * groesse);
    for (const s of seiten) {
      if (s.aufgabe) s.aufgabe.cancel();
      s.aufgabe = null;
    }
    for (const [i, s] of seiten.entries()) {
      if (nr !== lauf || weg) return;
      const v1 = s.seite.getViewport({ scale: 1 });
      const rb = (s.rahmen.x1 - s.rahmen.x0) * v1.width;
      const rh = (s.rahmen.y1 - s.rahmen.y0) * v1.height;
      const massstab = css / rb;
      const hoehe = rh * massstab;
      const dichte = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(MAX_PIXEL / (css * hoehe)));
      const m = massstab * dichte;
      const v = s.seite.getViewport({ scale: m, offsetX: -s.rahmen.x0 * v1.width * m, offsetY: -s.rahmen.y0 * v1.height * m });
      const c = h('canvas', { role: 'img', 'aria-label': seiten.length > 1 ? `Noten, Seite ${i + 1} von ${seiten.length}` : 'Noten' });
      c.width = Math.round(css * dichte);
      c.height = Math.round(hoehe * dichte);
      c.style.width = `${css}px`;
      c.style.height = `${Math.round(hoehe)}px`;
      s.aufgabe = s.seite.render({ canvas: c, viewport: v });
      try {
        await s.aufgabe.promise;
      } catch (e) {
        if (e?.name === 'RenderingCancelledException') return;
        throw e;
      }
      s.aufgabe = null;
      if (nr !== lauf || weg) return;
      if (s.canvas) s.canvas.replaceWith(c);
      else blaetter.appendChild(c);
      s.canvas = c;
    }
  }
  const neuZeichnen = (warten = 0) => {
    clearTimeout(spaeter);
    spaeter = setTimeout(() => zeichneAlle().catch(fehler), warten);
  };

  // Größer oder kleiner: sofort strecken (dabei die Stelle in der Mitte des Bildschirms halten), dann scharf neu zeichnen
  const aendereGroesse = (schritt) => {
    const i = GROESSEN.indexOf(groesse) + schritt;
    if (i < 0 || i >= GROESSEN.length) return;
    const faktor = GROESSEN[i] / groesse;
    groesse = GROESSEN[i];
    zeigeKnoepfe();
    const mitte = window.innerHeight / 2;
    const vorher = blaetter.getBoundingClientRect();
    const anteil = Math.min(1, Math.max(0, (mitte - vorher.top) / vorher.height));
    const quer = blaetter.scrollLeft + blaetter.clientWidth / 2;
    for (const s of seiten) {
      if (!s.canvas) continue;
      s.canvas.style.width = `${parseFloat(s.canvas.style.width) * faktor}px`;
      s.canvas.style.height = `${parseFloat(s.canvas.style.height) * faktor}px`;
    }
    const nachher = blaetter.getBoundingClientRect();
    window.scrollBy(0, nachher.top + anteil * nachher.height - mitte);
    blaetter.scrollLeft = quer * faktor - blaetter.clientWidth / 2;
    neuZeichnen(250);
  };
  kleiner.onclick = () => aendereGroesse(-1);
  groesser.onclick = () => aendereGroesse(1);
  zeigeKnoepfe();

  // Andere Breite (Handy gedreht, Fenster verändert): neu zeichnen
  const beobachter = new ResizeObserver(() => {
    if (pdf && Math.abs(blaetter.clientWidth - breite) > 2) neuZeichnen(150);
  });
  beobachter.observe(blaetter);

  (async () => {
    const pdfjs = await ladePdfjs();
    if (weg) return;
    ladeAufgabe = pdfjs.getDocument({ url, wasmUrl: `${ORDNER}wasm/`, isEvalSupported: false, enableXfa: false });
    pdf = await ladeAufgabe.promise;
    for (let n = 1; n <= pdf.numPages; n++) {
      const seite = await pdf.getPage(n);
      if (weg) return;
      seiten.push({ seite, rahmen: await rahmenVon(seite), canvas: null, aufgabe: null });
    }
    if (weg) return;
    await zeichneAlle();
    if (weg) return;
    status.hidden = true;
    steuerung.hidden = false;
  })().catch(fehler);

  return {
    el,
    aufraeumen: () => {
      weg = true;
      clearTimeout(spaeter);
      beobachter.disconnect();
      for (const s of seiten) if (s.aufgabe) s.aufgabe.cancel();
      if (ladeAufgabe) ladeAufgabe.destroy();
      seiten = [];
    },
  };
}
