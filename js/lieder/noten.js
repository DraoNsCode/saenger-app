// Noten-PDF in der Lied-Seite (Daniel, 08.12.2026: Noten in derselben Ansicht ansehen und anhören, nicht als Link;
// mit PDF.js, ENTSCHEIDUNGEN.md). PDF.js liegt in vendor/pdfjs und wird erst auf der Lied-Seite geladen.
// Seiten einzeln (Daniel, 08.12.2026): Es ist immer nur eine Seite zu sehen, zur nächsten wischt man seitlich
// oder tippt auf die Pfeile.
// Claudes Wahl: Jede Seite wird als Bild gezeichnet und der weiße Rand abgeschnitten (auf dem Handy werden die Noten
// so größer). Wo der Bildschirm hoch genug ist (Tablet, PC), passt die ganze Seite auf den Bildschirm.
// Oben rechts öffnet „PDF öffnen“ die Noten in einem neuen Fenster (Daniel, 23.12.2026, statt eigenem Vergrößern; dort
// vergrößert das Handy selbst).
// Mitlaufender Takt (Daniel, 08.12.2026, ENTSCHEIDUNGEN.md): Der Takt, der gerade klingt, ist hellgrün hinterlegt.
// Wechselt das Abspielen auf eine andere Seite, zeigt die Ansicht diese Seite; dazwischen blättert man frei.
// Der klingende Takt bleibt im Bild, solange man die Noten nicht selbst weggeschoben hat (23.12.2026, Claudes Wahl).
// Ein Lied beginnt immer auf Seite 1 (Daniel, 26.12.2026): Solange es lädt, zählt nur Blättern von Hand, siehe haelt.
// Antippen eines Takts startet dort. Die Lage der Takte steht in der Klangfassung (takte[].r, js/lieder/plan.js).
import { h, icon } from '../ui.js';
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

const MIN_EINGEPASST = 360; // so schmal darf eine Seite werden, damit sie ganz auf den Bildschirm passt
const MAX_PIXEL = 12e6; // je Seite: größere Flächen zeichnen manche Handys nicht
const PROBE = 360; // Breite der kleinen Probe-Zeichnung, an der der Rand erkannt wird
const RAND_X = 1.5; // so viele PDF-Punkte ragt die Markierung seitlich über den Takt hinaus
const RAND_Y = 6; // und oben und unten über die Notenlinien (Hälse, Hilfslinien)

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
// laden(): das PDF als ArrayBuffer. url: Link für „PDF öffnen“, ohne Internet null, dann öffnet der Link das Gespeicherte.
// Ergebnis: { el, takte(kf, beiAntippen), markiere(taktindex | null), stelle([taktindex]), adresse(url), aufraeumen }
export function notenAnsicht({ url, laden }, { titel = 'Noten', untenFrei = () => 0, obenFrei = () => 0 } = {}) {
  const blaetter = h('div', { class: 'lied-blaetter', tabindex: '0', 'aria-label': 'Notenseiten. Zum Blättern seitlich wischen.' });
  const status = h('p', { class: 'lied-noten-status' }, 'Noten werden geladen …');
  const pdfLink = h('a', { class: 'lied-pdf', href: url, target: '_blank', rel: 'noopener', 'aria-label': 'Noten als PDF öffnen, in einem neuen Fenster' }, icon('oeffnen', 20), 'PDF öffnen');
  const zurueck = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Vorige Seite' }, '‹');
  const vor = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Nächste Seite' }, '›');
  const seitenText = h('span', { class: 'lied-seiten-text', 'aria-live': 'polite' });
  const blaettern = h('div', { class: 'lied-seiten', hidden: true }, zurueck, seitenText, vor);
  // Blättern und „PDF öffnen“ in einer Zeile über den Noten (10.12.2026, Claudes Wahl), damit die Noten weiter oben beginnen
  const el = h(
    'section',
    { class: 'lied-noten', 'aria-label': titel },
    h('div', { class: 'lied-noten-kopf' }, h('h2', { class: 'sr' }, 'Noten'), blaettern, pdfLink),
    blaetter,
    status
  );

  let ladeAufgabe = null;
  let pdf = null;
  let seiten = []; // { seite, rahmen, blatt, bild, canvas, aufgabe }
  let lauf = 0; // jede neue Zeichnung macht die alte ungültig
  let breite = 0; // Breite, für die zuletzt gezeichnet wurde
  let basis = 0; // Breite einer Seite
  let hoehe = 0; // Fensterhöhe, für die basis berechnet wurde
  let aktuell = 0; // sichtbare Seite
  let weg = false;
  let spaeter = null;
  let ruhig = null;
  let ziel = null; // Seite, zu der gerade geblättert wird
  // Solange das Lied lädt, verändert sich der Wischbereich Seite für Seite. Springt der Browser dabei von selbst auf eine
  // andere Seite, geht es zurück. Sobald man die Noten berührt oder die App selbst blättert, gilt das nicht mehr.
  let haelt = true;
  const loslassen = () => (haelt = false);
  for (const art of ['pointerdown', 'touchstart', 'wheel']) blaetter.addEventListener(art, loslassen, { passive: true });

  // Breite einer Seite: die volle Breite, außer die ganze Seite passt auf den Bildschirm und bleibt dabei groß genug.
  // Auf dem Handy hochkant immer die volle Breite (dort ist die Breite knapper als die Höhe).
  const basisBreite = () => {
    const b = blaetter.clientWidth;
    if (!seiten.length || window.innerWidth < 700) return b;
    const oben = blaetter.getBoundingClientRect().top - el.getBoundingClientRect().top;
    const frei = window.innerHeight - oben - untenFrei() - 16;
    const passt = frei / Math.max(...seiten.map(hochkant));
    return passt >= MIN_EINGEPASST ? Math.min(b, Math.floor(passt)) : b;
  };

  const zeigeSeite = () => {
    seitenText.textContent = `Seite ${aktuell + 1} von ${seiten.length}`;
    zurueck.disabled = aktuell <= 0;
    vor.disabled = aktuell >= seiten.length - 1;
  };

  let eigeneAdresse = null; // blob:-Adresse des gespeicherten PDFs
  const fehler = (e) => {
    if (weg) return;
    pdfLink.hidden = true; // der Link steht dann im Hinweis
    blaettern.hidden = true;
    blaetter.hidden = true;
    status.hidden = false;
    if (!pdfLink.getAttribute('href')) {
      status.replaceChildren(e?.art === 'netz' ? 'Für die Noten brauchst du Internet.' : 'Die Noten lassen sich gerade nicht laden.');
      return;
    }
    status.replaceChildren(
      'Die Noten lassen sich hier nicht anzeigen. ',
      h('a', { href: pdfLink.getAttribute('href'), target: '_blank', rel: 'noopener' }, 'Noten als PDF öffnen')
    );
  };

  // Blättern: mit den Pfeilen, den Pfeiltasten oder durch Wischen (Einrasten per CSS, scroll-snap)
  const geheZuSeite = (i) => {
    if (i < 0 || i >= seiten.length) return;
    loslassen();
    ziel = i === aktuell ? null : i;
    blaetter.scrollTo({ left: i * blaetter.clientWidth, behavior: 'smooth' });
  };
  // Schnell zweimal auf den Pfeil: zwei Seiten weiter
  const blaettere = (schritt) => geheZuSeite((ziel ?? aktuell) + schritt);
  zurueck.onclick = () => blaettere(-1);
  vor.onclick = () => blaettere(1);
  blaetter.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    blaettere(e.key === 'ArrowRight' ? 1 : -1);
  });
  let ruhigeSeite = 0;
  blaetter.addEventListener(
    'scroll',
    () => {
      const i = Math.min(seiten.length - 1, Math.max(0, Math.round(blaetter.scrollLeft / Math.max(1, blaetter.clientWidth))));
      if (haelt && i !== aktuell) {
        blaetter.scrollLeft = aktuell * blaetter.clientWidth;
        return;
      }
      if (i !== aktuell) {
        aktuell = i;
        zeigeSeite();
      }
      // Neue Seite und ihr Anfang liegt über dem Bildschirm: nach oben, damit man sie von Anfang an liest
      clearTimeout(ruhig);
      ruhig = setTimeout(() => {
        ziel = null;
        if (aktuell === ruhigeSeite) return;
        ruhigeSeite = aktuell;
        const dy = blaetter.getBoundingClientRect().top - obenFrei() - 8;
        if (dy < 0) window.scrollBy({ top: dy, behavior: 'smooth' });
      }, 160);
    },
    { passive: true }
  );

  // ---------- Mitlaufender Takt ----------
  // Die Markierung liegt als Ebene über dem Bild der Seite, in Prozent, damit sie bei anderer Breite mitwächst.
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

  // Der Teil der Noten, den man gerade sieht (Kopf und Abspielleiste verdecken einen Teil)
  const sicht = () => {
    const b = blaetter.getBoundingClientRect();
    return { links: b.left, rechts: b.right, oben: Math.max(b.top, obenFrei() + 8), unten: Math.min(b.bottom, window.innerHeight - untenFrei() - 8) };
  };
  const zuSehen = (r) => {
    const v = sicht();
    const quer = Math.min(r.right, v.rechts) - Math.max(r.left, v.links);
    const hoch = Math.min(r.bottom, v.unten) - Math.max(r.top, v.oben);
    return quer > Math.min(r.width, v.rechts - v.links) * 0.3 && hoch > Math.min(r.height, v.unten - v.oben) * 0.3;
  };

  // Zum Takt, der gerade klingt: seine Seite zeigen und ihn ins Bild rollen, wenn er nicht ganz zu sehen ist.
  // vorher: wo der Takt davor auf dem Bildschirm lag
  const zurStelle = (vorher = null) => {
    const i = seiteVon(markiert);
    const m = marken[0];
    if (!m || !seiten[i]?.canvas) return;
    if (i !== aktuell) {
      ruhigeSeite = i; // nicht zusätzlich an den Anfang der Seite springen
      geheZuSeite(i);
    }
    const r = m.getBoundingClientRect();
    const v = sicht();
    if (r.top >= v.oben - 1 && r.bottom <= v.unten + 1) return;
    const frei = v.unten - v.oben;
    const seiteOben = blaetter.getBoundingClientRect().top;
    const oben = obenFrei() + 8;
    // Höher als das Bild (Handy quer): auf derselben Höhe bleiben wie der Takt davor (man hat sich seine Stimme
    // zurechtgeschoben). Passt der Takt zusammen mit dem Anfang der Seite auf den Bildschirm, den Anfang zeigen, sonst
    // etwas Luft über dem Takt lassen (dort steht oft Liedtext).
    let dy = r.top - v.oben - Math.max(0, Math.min(72, frei * 0.2, frei - r.height));
    if (r.height > frei && vorher) dy = r.top - vorher.top;
    else if (r.bottom - seiteOben + oben + 8 <= v.unten) dy = seiteOben - oben;
    if (dy) window.scrollBy({ top: dy, behavior: 'smooth' });
  };

  // Ein Takt klingt (null: keiner mehr). Kommt das Abspielen auf eine andere Seite, geht die Ansicht mit. Innerhalb der
  // Seite geht sie mit, solange der Takt davor zu sehen war, man also nicht selbst woanders hingeschoben hat.
  const markiere = (ti) => {
    const vorher = marken[0]?.getBoundingClientRect() ?? null;
    markiert = ti ?? null;
    if (!lage) return;
    zeigeMarke();
    if (markiert == null) {
      abspielSeite = null;
      return;
    }
    const i = seiteVon(markiert);
    if (i !== abspielSeite) {
      if (!seiten[i]?.canvas) return;
      abspielSeite = i;
      zurStelle();
    } else if (vorher && zuSehen(vorher)) zurStelle(vorher);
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

  // Laufende Zeichnungen verwerfen
  const verwerfen = () => {
    clearTimeout(spaeter);
    lauf++;
    for (const s of seiten) {
      if (s.aufgabe) s.aufgabe.cancel();
      s.aufgabe = null;
    }
  };

  // Alle Seiten in der aktuellen Breite zeichnen. Ein neues Bild ersetzt das alte erst, wenn es fertig ist.
  async function zeichneAlle() {
    verwerfen();
    const nr = lauf;
    if (!blaetter.clientWidth) return;
    if (breite !== blaetter.clientWidth) {
      breite = blaetter.clientWidth;
      blaetter.scrollLeft = aktuell * breite; // nach einer anderen Breite auf derselben Seite bleiben
    }
    basis = basisBreite();
    hoehe = window.innerHeight;
    const css = Math.floor(basis);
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
    const [pdfjs, bytes] = await Promise.all([ladePdfjs(), laden()]);
    if (weg) return;
    if (!pdfLink.getAttribute('href')) {
      eigeneAdresse = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      pdfLink.href = eigeneAdresse;
    }
    ladeAufgabe = pdfjs.getDocument({ data: bytes, wasmUrl: `${ORDNER}wasm/`, isEvalSupported: false, enableXfa: false });
    pdf = await ladeAufgabe.promise;
    for (let n = 1; n <= pdf.numPages; n++) {
      const seite = await pdf.getPage(n);
      if (weg) return;
      const bild = h('div', { class: 'lied-bild' });
      const blatt = h('div', { class: 'lied-blatt' }, bild);
      const s = { seite, rahmen: await rahmenVon(seite), blatt, bild, canvas: null, aufgabe: null };
      bild.addEventListener('click', (e) => antippen(s, n - 1, e));
      seiten.push(s);
    }
    if (weg) return;
    blaetter.replaceChildren(...seiten.map((s) => s.blatt)); // alle auf einmal, erst wenn jede bekannt ist
    blaettern.hidden = seiten.length < 2;
    zeigeSeite();
    zeigeMarke();
    zeigeStelle();
    await zeichneAlle();
    if (weg) return;
    status.hidden = true;
    setTimeout(loslassen, 500); // bis das letzte Bild in der Seite steht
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
    // Neuer Link auf das PDF, wenn der alte abgelaufen ist
    adresse: (neu) => {
      pdfLink.href = neu;
    },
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
      if (eigeneAdresse) setTimeout(() => URL.revokeObjectURL(eigeneAdresse), 60000); // das neue Fenster lädt vielleicht noch
      seiten = [];
    },
  };
}
