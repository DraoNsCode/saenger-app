// Noten-PDF in der Lied-Seite (Daniel, 08.12.2026: Noten in derselben Ansicht ansehen und anhören, nicht als Link;
// mit PDF.js, ENTSCHEIDUNGEN.md). PDF.js liegt in vendor/pdfjs und wird erst auf der Lied-Seite geladen.
// Seiten einzeln (Daniel, 08.12.2026): Es ist immer nur eine Seite zu sehen, zur nächsten wischt man seitlich
// oder tippt auf die Pfeile.
// Claudes Wahl: Jede Seite wird als Bild gezeichnet und der weiße Rand abgeschnitten (auf dem Handy werden die Noten
// so größer). Wo der Bildschirm hoch genug ist (Tablet, PC), passt die ganze Seite auf den Bildschirm. „Kleiner“ und
// „Größer“ zeichnen neu; ist eine Seite breiter als der Bildschirm, schiebt man sie seitlich und blättert am Rand weiter.
// Kleiner geht es nur, solange die Noten mindestens MIN_BREITE Punkte breit bleiben.
// Mitlaufender Takt (Daniel, 08.12.2026, ENTSCHEIDUNGEN.md): Der Takt, der gerade klingt, ist hellgrün hinterlegt.
// Wechselt das Abspielen auf eine andere Seite, zeigt die Ansicht diese Seite; dazwischen blättert man frei.
// Antippen eines Takts startet dort. Die Lage der Takte steht in der Klangfassung (takte[].r, js/lieder/plan.js).
import { h } from '../ui.js';
import { hatLage, taktAn } from './plan.js';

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
const MIN_EINGEPASST = 360; // so schmal darf eine Seite werden, damit sie ganz auf den Bildschirm passt
const MAX_PIXEL = 12e6; // je Seite: größere Flächen zeichnen manche Handys nicht
const PROBE = 360; // Breite der kleinen Probe-Zeichnung, an der der Rand erkannt wird
const RAND_X = 1.5; // so viele PDF-Punkte ragt die Markierung seitlich über den Takt hinaus
const RAND_Y = 6; // und oben und unten über die Notenlinien (Hälse, Hilfslinien)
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

// Höhe der Seite (ohne Rand) im Verhältnis zur Breite
function hochkant(s) {
  const v = s.seite.getViewport({ scale: 1 });
  return ((s.rahmen.y1 - s.rahmen.y0) * v.height) / ((s.rahmen.x1 - s.rahmen.x0) * v.width);
}

// Die Noten eines Liedes. untenFrei() und obenFrei(): wie viel am Bildschirm verdeckt ist (Abspielleiste, stehender Kopf).
// Ergebnis: { el, takte(kf, beiAntippen), markiere(taktindex | null), stelle([taktindex]), aufraeumen }
export function notenAnsicht(url, { titel = 'Noten', untenFrei = () => 0, obenFrei = () => 0 } = {}) {
  const blaetter = h('div', { class: 'lied-blaetter', tabindex: '0', 'aria-label': 'Notenseiten. Zum Blättern seitlich wischen.' });
  const status = h('p', { class: 'lied-noten-status' }, 'Noten werden geladen …');
  const kleiner = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Noten kleiner' }, '−');
  const groesser = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Noten größer' }, '+');
  const steuerung = h('div', { class: 'lied-groesse', hidden: true }, h('span', { class: 'lied-groesse-text', 'aria-hidden': 'true' }, 'Größe'), kleiner, groesser);
  const zurueck = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Vorige Seite' }, '‹');
  const vor = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Nächste Seite' }, '›');
  const seitenText = h('span', { class: 'lied-seiten-text', 'aria-live': 'polite' });
  const blaettern = h('div', { class: 'lied-seiten', hidden: true }, zurueck, seitenText, vor);
  // Blättern und Größe in einer Zeile über den Noten (10.12.2026, Claudes Wahl), damit die Noten weiter oben beginnen
  const el = h(
    'section',
    { class: 'lied-noten', 'aria-label': titel },
    h('div', { class: 'lied-noten-kopf' }, h('h2', { class: 'sr' }, 'Noten'), blaettern, steuerung),
    blaetter,
    status
  );

  let ladeAufgabe = null;
  let pdf = null;
  let seiten = []; // { seite, rahmen, blatt, bild, canvas, aufgabe }
  let lauf = 0; // jede neue Zeichnung macht die alte ungültig
  let breite = 0; // Breite, für die zuletzt gezeichnet wurde
  let basis = 0; // Breite einer Seite bei Größe 1
  let hoehe = 0; // Fensterhöhe, für die basis berechnet wurde
  let aktuell = 0; // sichtbare Seite
  let weg = false;
  let spaeter = null;
  let ruhig = null;

  // Breite bei Größe 1: die volle Breite, außer die ganze Seite passt auf den Bildschirm und bleibt dabei groß genug.
  // Auf dem Handy hochkant immer die volle Breite (dort ist die Breite knapper als die Höhe).
  const basisBreite = () => {
    const b = blaetter.clientWidth;
    if (!seiten.length || window.innerWidth < 700) return b;
    const oben = blaetter.getBoundingClientRect().top - el.getBoundingClientRect().top;
    const frei = window.innerHeight - oben - untenFrei() - 16;
    const passt = frei / Math.max(...seiten.map(hochkant));
    return passt >= MIN_EINGEPASST ? Math.min(b, Math.floor(passt)) : b;
  };

  const zeigeKnoepfe = () => {
    const i = GROESSEN.indexOf(groesse);
    kleiner.disabled = i <= 0 || (GROESSEN[i - 1] < 1 && (basis || blaetter.clientWidth) * GROESSEN[i - 1] < MIN_BREITE);
    groesser.disabled = groesse >= GROESSEN[GROESSEN.length - 1];
  };
  const zeigeSeite = () => {
    seitenText.textContent = `Seite ${aktuell + 1} von ${seiten.length}`;
    zurueck.disabled = aktuell <= 0;
    vor.disabled = aktuell >= seiten.length - 1;
  };

  const fehler = () => {
    if (weg) return;
    steuerung.hidden = true;
    blaettern.hidden = true;
    blaetter.hidden = true;
    status.hidden = false;
    status.replaceChildren(
      'Die Noten lassen sich hier nicht anzeigen. ',
      h('a', { href: url, target: '_blank', rel: 'noopener' }, 'Noten als PDF öffnen')
    );
  };

  // Blättern: mit den Pfeilen, den Pfeiltasten oder durch Wischen (Einrasten per CSS, scroll-snap)
  const geheZuSeite = (i) => {
    if (i < 0 || i >= seiten.length) return;
    blaetter.scrollTo({ left: i * blaetter.clientWidth, behavior: 'smooth' });
  };
  zurueck.onclick = () => geheZuSeite(aktuell - 1);
  vor.onclick = () => geheZuSeite(aktuell + 1);
  blaetter.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    geheZuSeite(aktuell + (e.key === 'ArrowRight' ? 1 : -1));
  });
  let ruhigeSeite = 0;
  blaetter.addEventListener(
    'scroll',
    () => {
      const i = Math.min(seiten.length - 1, Math.max(0, Math.round(blaetter.scrollLeft / Math.max(1, blaetter.clientWidth))));
      if (i !== aktuell) {
        aktuell = i;
        zeigeSeite();
      }
      // Neue Seite und ihr Anfang liegt über dem Bildschirm: nach oben, damit man sie von Anfang an liest
      clearTimeout(ruhig);
      ruhig = setTimeout(() => {
        if (aktuell === ruhigeSeite) return;
        ruhigeSeite = aktuell;
        const dy = blaetter.getBoundingClientRect().top - obenFrei() - 8;
        if (dy < 0) window.scrollBy({ top: dy, behavior: 'smooth' });
      }, 160);
    },
    { passive: true }
  );

  // ---------- Mitlaufender Takt ----------
  // Die Markierung liegt als Ebene über dem Bild der Seite, in Prozent, damit sie beim Vergrößern mitwächst.
  let lage = null; // Klangfassung mit takte[].r
  let beiAntippen = null;
  let markiert = null; // Taktindex, der gerade klingt
  let abspielSeite = null; // Seite (ab 0), auf der das Abspielen zuletzt war
  let marken = [];
  let geuebt = []; // Takte der Stelle, die man gerade übt (23.12.2026): ocker hinterlegt, unter der grünen Markierung
  let stellenMarken = [];

  // Rahmen in PDF-Punkten -> Lage auf dem Bild der Seite (ohne weißen Rand) in Prozent
  const anteile = (s, [, x0, y0, x1, y1]) => {
    const v = s.seite.getViewport({ scale: 1 });
    const bx = s.rahmen.x0 * v.width;
    const bw = (s.rahmen.x1 - s.rahmen.x0) * v.width;
    const by = s.rahmen.y0 * v.height;
    const bh = (s.rahmen.y1 - s.rahmen.y0) * v.height;
    const p = (w) => Math.min(100, Math.max(0, w * 100));
    const l = p((x0 - RAND_X - bx) / bw);
    const r = p((x1 + RAND_X - bx) / bw);
    const o = p((y0 - RAND_Y - by) / bh);
    const u = p((y1 + RAND_Y - by) / bh);
    return { left: `${l}%`, top: `${o}%`, width: `${r - l}%`, height: `${u - o}%` };
  };
  const lege = (ti, klasse) =>
    (lage?.takte[ti]?.r || []).flatMap((r) => {
      const s = seiten[r[0] - 1];
      if (!s) return [];
      const m = h('div', { class: klasse, 'aria-hidden': 'true' });
      Object.assign(m.style, anteile(s, r));
      s.bild.appendChild(m);
      return [m];
    });
  const zeigeMarke = () => {
    for (const m of marken) m.remove();
    marken = markiert != null ? lege(markiert, 'lied-takt') : [];
  };
  const zeigeStelle = () => {
    for (const m of stellenMarken) m.remove();
    stellenMarken = geuebt.flatMap((ti) => lege(ti, 'lied-geuebt'));
  };
  const seiteVon = (ti) => (lage?.takte[ti]?.r?.[0]?.[0] ?? 0) - 1;

  // Zum Takt, der gerade klingt: seine Seite zeigen, bei vergrößerten Noten seitlich hinschieben und senkrecht nur,
  // wenn er außerhalb des Bildschirms liegt (unten verdeckt die Abspielleiste einen Teil)
  const zurStelle = () => {
    const i = seiteVon(markiert);
    const m = marken[0];
    if (!m || !seiten[i]?.canvas) return;
    if (i !== aktuell) {
      ruhigeSeite = i; // nicht zusätzlich an den Anfang der Seite springen
      geheZuSeite(i);
    }
    const blatt = seiten[i].blatt;
    const r = m.getBoundingClientRect();
    const links = r.left - blatt.getBoundingClientRect().left;
    if (links < 0 || links + r.width > blatt.clientWidth) blatt.scrollTo({ left: blatt.scrollLeft + links - 16, behavior: 'smooth' });
    const unten = window.innerHeight - untenFrei() - 8;
    const oben = obenFrei() + 8;
    if (r.top >= oben && r.bottom <= unten) return;
    // Passt der Takt zusammen mit dem Anfang der Seite auf den Bildschirm, den Anfang zeigen, sonst etwas Luft über dem
    // Takt lassen (dort steht oft Liedtext)
    const seiteOben = blaetter.getBoundingClientRect().top;
    const dy = r.bottom - seiteOben + oben + 8 <= unten ? seiteOben - oben : r.top - oben - Math.min(72, (unten - oben) * 0.2);
    window.scrollBy({ top: dy, behavior: 'smooth' });
  };

  // Ein Takt klingt (null: keiner mehr). Nur wenn das Abspielen auf eine andere Seite kommt, geht die Ansicht mit.
  const markiere = (ti) => {
    markiert = ti ?? null;
    if (!lage) return;
    zeigeMarke();
    if (markiert == null) {
      abspielSeite = null;
      return;
    }
    const i = seiteVon(markiert);
    if (i !== abspielSeite && seiten[i]?.canvas) {
      abspielSeite = i;
      zurStelle();
    }
  };

  // Antippen: der Takt an dieser Stelle der Seite
  const antippen = (s, i, e) => {
    if (!lage || !beiAntippen || !s.canvas) return;
    const b = s.canvas.getBoundingClientRect();
    const v = s.seite.getViewport({ scale: 1 });
    const x = (s.rahmen.x0 + ((e.clientX - b.left) / b.width) * (s.rahmen.x1 - s.rahmen.x0)) * v.width;
    const y = (s.rahmen.y0 + ((e.clientY - b.top) / b.height) * (s.rahmen.y1 - s.rahmen.y0)) * v.height;
    const ti = taktAn(lage, i + 1, x, y);
    if (ti >= 0) beiAntippen(ti);
  };

  // Alle Seiten in der aktuellen Breite und Größe zeichnen. Ein neues Bild ersetzt das alte erst, wenn es fertig ist.
  async function zeichneAlle() {
    const nr = ++lauf;
    breite = blaetter.clientWidth;
    if (!breite) return;
    blaetter.scrollLeft = aktuell * breite; // nach einer anderen Breite auf derselben Seite bleiben
    basis = basisBreite();
    hoehe = window.innerHeight;
    // Zu schmal geworden (etwa nach dem Drehen): so klein, wie es noch geht
    while (groesse < 1 && basis * groesse < MIN_BREITE) groesse = GROESSEN[GROESSEN.indexOf(groesse) + 1];
    zeigeKnoepfe();
    const css = Math.floor(basis * groesse);
    for (const s of seiten) {
      if (s.aufgabe) s.aufgabe.cancel();
      s.aufgabe = null;
    }
    // die sichtbare Seite zuerst
    const reihe = seiten.map((s, i) => [s, i]).sort((a, b) => (a[1] === aktuell ? -1 : b[1] === aktuell ? 1 : a[1] - b[1]));
    for (const [s, i] of reihe) {
      if (nr !== lauf || weg) return;
      const v1 = s.seite.getViewport({ scale: 1 });
      const rb = (s.rahmen.x1 - s.rahmen.x0) * v1.width;
      const massstab = css / rb;
      const hoch = hochkant(s) * css;
      const dichte = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(MAX_PIXEL / (css * hoch)));
      const m = massstab * dichte;
      const v = s.seite.getViewport({ scale: m, offsetX: -s.rahmen.x0 * v1.width * m, offsetY: -s.rahmen.y0 * v1.height * m });
      const c = h('canvas', { role: 'img', 'aria-label': seiten.length > 1 ? `Noten, Seite ${i + 1} von ${seiten.length}` : 'Noten' });
      c.width = Math.round(css * dichte);
      c.height = Math.round(hoch * dichte);
      c.style.width = `${css}px`;
      c.style.height = `${Math.round(hoch)}px`;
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
      else s.bild.prepend(c);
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
    for (const s of seiten) {
      if (!s.canvas) continue;
      const quer = s.blatt.scrollLeft + s.blatt.clientWidth / 2;
      s.canvas.style.width = `${parseFloat(s.canvas.style.width) * faktor}px`;
      s.canvas.style.height = `${parseFloat(s.canvas.style.height) * faktor}px`;
      s.blatt.scrollLeft = quer * faktor - s.blatt.clientWidth / 2;
    }
    const nachher = blaetter.getBoundingClientRect();
    window.scrollBy(0, nachher.top + anteil * nachher.height - mitte);
    neuZeichnen(250);
  };
  kleiner.onclick = () => aendereGroesse(-1);
  groesser.onclick = () => aendereGroesse(1);
  zeigeKnoepfe();

  // Andere Breite oder Höhe (Handy gedreht, Fenster verändert): neu zeichnen, wenn sich die Größe der Seiten ändert.
  // Kleine Höhenänderungen (Adressleiste fährt beim Scrollen ein und aus) zählen nicht.
  const pruefeGroesse = () => {
    if (!pdf || !seiten.length) return;
    const breiter = Math.abs(blaetter.clientWidth - breite) > 2;
    const hoeher = Math.abs(window.innerHeight - hoehe) > 120 && Math.abs(basisBreite() - basis) > 2;
    if (breiter || hoeher) neuZeichnen(150);
  };
  const beobachter = new ResizeObserver(pruefeGroesse);
  beobachter.observe(blaetter);
  window.addEventListener('resize', pruefeGroesse);

  (async () => {
    const pdfjs = await ladePdfjs();
    if (weg) return;
    ladeAufgabe = pdfjs.getDocument({ url, wasmUrl: `${ORDNER}wasm/`, isEvalSupported: false, enableXfa: false });
    pdf = await ladeAufgabe.promise;
    for (let n = 1; n <= pdf.numPages; n++) {
      const seite = await pdf.getPage(n);
      if (weg) return;
      const bild = h('div', { class: 'lied-bild' });
      const blatt = h('div', { class: 'lied-blatt' }, bild);
      blaetter.appendChild(blatt);
      const s = { seite, rahmen: await rahmenVon(seite), blatt, bild, canvas: null, aufgabe: null };
      bild.addEventListener('click', (e) => antippen(s, n - 1, e));
      seiten.push(s);
    }
    if (weg) return;
    blaettern.hidden = seiten.length < 2;
    zeigeSeite();
    zeigeMarke();
    zeigeStelle();
    await zeichneAlle();
    if (weg) return;
    status.hidden = true;
    steuerung.hidden = false;
    if (markiert != null) markiere(markiert); // das Abspielen lief schon, bevor die Noten da waren
  })().catch(fehler);

  return {
    el,
    // Lage der Takte (nur wenn jeder Takt eine hat) und was beim Antippen eines Takts geschieht
    takte: (kf, beim) => {
      if (!hatLage(kf)) return;
      lage = kf;
      beiAntippen = beim;
      blaetter.classList.add('antippbar');
      zeigeMarke();
      zeigeStelle();
    },
    markiere,
    stelle: (takte) => {
      geuebt = takte;
      zeigeStelle();
    },
    aufraeumen: () => {
      weg = true;
      clearTimeout(spaeter);
      clearTimeout(ruhig);
      beobachter.disconnect();
      window.removeEventListener('resize', pruefeGroesse);
      for (const s of seiten) if (s.aufgabe) s.aufgabe.cancel();
      if (ladeAufgabe) ladeAufgabe.destroy();
      seiten = [];
    },
  };
}
