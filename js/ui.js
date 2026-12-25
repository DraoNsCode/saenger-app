// Kleine Hilfen für die Oberfläche.

export function h(tag, attrs = {}, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kind of kinder.flat()) {
    if (kind == null || kind === false) continue;
    el.appendChild(typeof kind === 'string' || typeof kind === 'number' ? document.createTextNode(String(kind)) : kind);
  }
  return el;
}

// **fett** in Texten
export function text(t) {
  const span = document.createElement('span');
  const teile = String(t).split(/(\*\*[^*]+\*\*)/);
  teile.forEach((teil) => {
    if (teil.startsWith('**') && teil.endsWith('**')) span.appendChild(h('strong', {}, teil.slice(2, -2)));
    else if (teil) span.appendChild(document.createTextNode(teil));
  });
  return span;
}

const SVG = {
  // Reiter: Üben (Zeichen „garten“), Lieder, Singen, Ich. Umriss, und gefüllt („…Voll“) für den gewählten Reiter
  // (Claudes Wahl, 23.12.2026). Alle auf derselben Höhe (3 bis 21) und gleich kräftig. Augen und Mund im gefüllten
  // Gesicht haben die Farbe der Kapsel dahinter.
  garten: '<path d="M12 20.6v-8M7 20.6h10M12 12.6c0-5 3.1-8.1 8.6-8.1 0 5.3-3.2 8.1-8.6 8.1zM12 16.2c0-3.9-2.8-6.5-8.4-6.5 0 4.3 3 6.5 8.4 6.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  gartenVoll: '<path d="M12 20.6v-8M7 20.6h10M12 12.6c0-5 3.1-8.1 8.6-8.1 0 5.3-3.2 8.1-8.6 8.1zM12 16.2c0-3.9-2.8-6.5-8.4-6.5 0 4.3 3 6.5 8.4 6.5z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  lieder: '<path d="M9.3 17V6.2l10-2.4v11M9.3 9.4l10-2.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.7" cy="17.6" rx="2.7" ry="2.1" transform="rotate(-20 6.7 17.6)" fill="none" stroke="currentColor" stroke-width="1.7"/><ellipse cx="16.7" cy="15.4" rx="2.7" ry="2.1" transform="rotate(-20 16.7 15.4)" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  liederVoll: '<path d="M9.3 17V6.2l10-2.4v11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.3 6.2l10-2.4V7l-10 2.4z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="6.7" cy="17.6" rx="2.7" ry="2.1" transform="rotate(-20 6.7 17.6)" fill="currentColor" stroke="currentColor" stroke-width="1.7"/><ellipse cx="16.7" cy="15.4" rx="2.7" ry="2.1" transform="rotate(-20 16.7 15.4)" fill="currentColor" stroke="currentColor" stroke-width="1.7"/>',
  singen: '<circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6.9 9.9c.7-1 2.1-1 2.8 0M14.3 9.9c.7-1 2.1-1 2.8 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="12" cy="15" rx="2.5" ry="2.9" fill="currentColor"/>',
  singenVoll: '<circle cx="12" cy="12" r="8.8" fill="currentColor" stroke="currentColor" stroke-width="1.8"/><path d="M6.9 9.9c.7-1 2.1-1 2.8 0M14.3 9.9c.7-1 2.1-1 2.8 0" fill="none" stroke="var(--gruen-hell)" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="12" cy="15" rx="2.5" ry="2.9" fill="var(--gruen-hell)"/>',
  ich: '<circle cx="12" cy="7.6" r="3.9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.6 20.4c.5-4 3.4-6.3 7.4-6.3s6.9 2.3 7.4 6.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  ichVoll: '<circle cx="12" cy="7.6" r="3.9" fill="currentColor" stroke="currentColor" stroke-width="1.8"/><path d="M4.6 20.4c.5-4 3.4-6.3 7.4-6.3s6.9 2.3 7.4 6.3z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  weg: '<path d="M6 20c0-4 4-4 6-8s6-4 6-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><ellipse cx="6" cy="20" rx="2.6" ry="1.9" transform="rotate(-20 6 20)" fill="currentColor"/><ellipse cx="18" cy="4" rx="2.6" ry="1.9" transform="rotate(-20 18 4)" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  themen: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  abzeichen: '<circle cx="12" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 14l-2 7 5.5-2.5L17.5 21l-2-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  ueben: '<path d="M9 3v11.5a3 3 0 1 1-2-2.8V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 3h9v9.5a3 3 0 1 1-2-2.8V6H9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  einstellungen: '<circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.4v3.4M12 18.2v3.4M2.4 12h3.4M18.2 12h3.4M5.2 5.2l2.4 2.4M16.4 16.4l2.4 2.4M18.8 5.2l-2.4 2.4M7.6 16.4l-2.4 2.4" stroke="currentColor" stroke-width="3"/>',
  schliessen: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  hilfe: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="17" r="1.1" fill="currentColor"/>',
  anhoeren: '<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  zurueck: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  weiter: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  // Lied merken („Meine Lieder“): leer und gefüllt
  stern: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  sternVoll: '<path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  // Abspielleiste der Chorlieder
  abspielen: '<path d="M8 4.8v14.4a.8.8 0 0 0 1.2.7l11.4-7.2a.8.8 0 0 0 0-1.4L9.2 4.1a.8.8 0 0 0-1.2.7z" fill="currentColor"/>',
  stopp: '<rect x="6" y="6" width="12" height="12" rx="1.8" fill="currentColor"/>',
  anfang: '<path d="M6 5.5v13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M18.5 6.2v11.6a.6.6 0 0 1-1 .5L9.7 12.5a.6.6 0 0 1 0-1l7.8-5.8a.6.6 0 0 1 1 .5z" fill="currentColor"/>',
  einsatz: '<path d="M8.5 3v6.5a3.5 3.5 0 0 0 7 0V3M12 13v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  schleife: '<path d="M4.5 11.5V10a3.5 3.5 0 0 1 3.5-3.5h10.5M15.5 3.2l3.3 3.3-3.3 3.3M19.5 12.5V14a3.5 3.5 0 0 1-3.5 3.5H5.5M8.5 20.8l-3.3-3.3 3.3-3.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  haken: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  // In einem neuen Fenster öffnen
  oeffnen: '<path d="M10 5.5H6.5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V14M13.5 4.5h6v6M19 5l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  // Pflege-Zeichen (Baustein J): eine Übung zum Wiederholen
  giesskanne: '<path d="M5 10h9.5v9a1.2 1.2 0 0 1-1.2 1.2H6.2A1.2 1.2 0 0 1 5 19z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 11.8H3.9a1.6 1.6 0 0 0-1.6 1.6v1.8a1.6 1.6 0 0 0 1.6 1.6H5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14.5 17.5l5.2-6.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M18.2 9.6l3.2 2.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M21.6 7.6v.01M19.6 6.4v.01M22.8 9.9v.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  // Zeichen aus den Menüs von Safari und Chrome (js/views/willkommen.js)
  teilen: '<path d="M8.5 9.5H7a1.6 1.6 0 0 0-1.6 1.6v7.8A1.6 1.6 0 0 0 7 20.5h10a1.6 1.6 0 0 0 1.6-1.6v-7.8A1.6 1.6 0 0 0 17 9.5h-1.5M12 15V3.5M8.5 6.8L12 3.4l3.5 3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  dazu: '<rect x="4" y="4" width="16" height="16" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 8.2v7.6M8.2 12h7.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  punkte: '<circle cx="5.5" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="18.5" cy="12" r="1.9" fill="currentColor"/>',
  punkteHoch: '<circle cx="12" cy="5.5" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="18.5" r="1.9" fill="currentColor"/>',
  seitenmenue: '<path d="M4 6.5h16M4 12h16M4 17.5h10.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  schloss: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
};

export function icon(name, groesse = 24) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', groesse);
  s.setAttribute('height', groesse);
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = SVG[name] || '';
  return s;
}

// Maus und Tastatur da? Nur dann lohnen sich Hinweise auf Tasten (BEWERTUNG.md, N2 und W13).
export function hatTastatur() {
  return typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;
}

// Blatt von unten (Bottom Sheet). Schließen (Daniel, 15.12.2026: „einige Hilfefenster lassen sich schlecht wieder
// schließen“): Das Kreuz oben rechts bleibt auch beim Scrollen stehen. Mit dem Finger lässt sich das Blatt nach unten
// ziehen, dazu wie bisher ein Tipp daneben und Escape. kreuz: false für Fragen, die schon einen Knopf „Abbrechen“ haben.
export function blatt(inhalt, { beiSchliessen, kreuz = true } = {}) {
  const huelle = h('div', { class: 'blatt-huelle' });
  const flaeche = h('div', { class: 'blatt', role: 'dialog', 'aria-modal': 'true' });
  const schliessen = () => {
    if (huelle.classList.contains('zu')) return;
    huelle.classList.add('zu');
    setTimeout(() => huelle.remove(), 180);
    document.removeEventListener('keydown', taste);
    if (beiSchliessen) beiSchliessen();
  };
  const taste = (e) => {
    // Liegen zwei Blätter übereinander, schließt Escape nur das obere
    if (e.key === 'Escape' && huelle === [...document.querySelectorAll('.blatt-huelle:not(.zu)')].at(-1)) schliessen();
  };
  huelle.addEventListener('click', (e) => {
    if (e.target === huelle) schliessen();
  });
  document.addEventListener('keydown', taste);
  const zuKnopf = kreuz ? h('button', { class: 'icon-knopf blatt-zu', type: 'button', 'aria-label': 'Schließen', onclick: schliessen }, icon('schliessen')) : null;
  const kopf = h('div', { class: 'blatt-kopf' + (kreuz ? ' mit-kreuz' : '') }, h('div', { class: 'blatt-griff', 'aria-hidden': 'true' }), zuKnopf);
  ziehbar(huelle, flaeche, schliessen);
  flaeche.append(kopf, inhalt);
  huelle.appendChild(flaeche);
  document.body.appendChild(huelle);
  requestAnimationFrame(() => huelle.classList.add('auf'));
  const erstes = inhalt.querySelector('button') || zuKnopf;
  if (erstes) setTimeout(() => erstes.focus({ preventScroll: true }), 50);
  return schliessen;
}

// Mit dem Finger nach unten ziehen schließt das Blatt; ein kurzes Stück federt zurück. Das geht überall, auch neben dem
// Griff und knapp über dem Blatt (Daniel, 15.12.2026: „wenn man den Strich nicht ganz trifft, zieht man stattdessen die
// Ansicht dahinter runter“). Langer Inhalt rollt wie gewohnt, gezogen wird erst, wenn er ganz oben steht.
// Touch statt Pointer: Nur dort lässt sich während der Geste entscheiden, ob der Browser rollen darf.
function ziehbar(huelle, flaeche, schliessen) {
  let ab = null; // Höhe, an der der Finger aufgesetzt hat; null: diese Geste gehört dem Browser
  let weg = 0;
  let zieht = false;
  huelle.addEventListener(
    'touchstart',
    (e) => {
      ab = e.touches.length === 1 ? e.touches[0].clientY : null;
      weg = 0;
      zieht = false;
    },
    { passive: true }
  );
  huelle.addEventListener(
    'touchmove',
    (e) => {
      if (ab == null) return;
      const dy = e.touches[0].clientY - ab;
      if (!zieht) {
        if (!dy) return;
        const imInhalt = flaeche.contains(e.target) && !e.target.closest('.blatt-kopf');
        const rollt = imInhalt && flaeche.scrollHeight > flaeche.clientHeight && (dy < 0 || flaeche.scrollTop > 0);
        if (rollt || !e.cancelable) {
          ab = null;
          return;
        }
        zieht = true;
        flaeche.style.transition = 'none';
      }
      e.preventDefault(); // sonst bewegt sich die Seite dahinter
      weg = Math.max(0, dy);
      flaeche.style.transform = `translateY(${weg}px)`;
    },
    { passive: false }
  );
  const los = (e) => {
    if (!zieht) return;
    ab = null;
    zieht = false;
    flaeche.style.transition = '';
    flaeche.style.transform = '';
    if (e.type === 'touchend' && weg > 60) schliessen();
  };
  huelle.addEventListener('touchend', los);
  huelle.addEventListener('touchcancel', los);
}

export function bestaetigen(frage, jaText, neinText = 'Abbrechen') {
  return new Promise((ok) => {
    let entschieden = false;
    const zu = blatt(
      h(
        'div',
        { class: 'blatt-inhalt' },
        h('p', { class: 'blatt-frage' }, frage),
        h(
          'div',
          { class: 'knopfreihe' },
          h('button', { class: 'knopf zweit', onclick: () => { entschieden = true; zu(); ok(false); } }, neinText),
          h('button', { class: 'knopf warnung', onclick: () => { entschieden = true; zu(); ok(true); } }, jaText)
        )
      ),
      { beiSchliessen: () => !entschieden && ok(false), kreuz: false }
    );
  });
}

// Umschalter oben im Reiter „Üben“ (Claudes Wahl, 23.12.2026): Garten und Themen zeigen dieselben 14 Themen, einmal als
// Weg, einmal als Liste. In der Scheune stehen die Abzeichen, die es nur für dieses Üben gibt.
const UEBEN = [['garten', '#/weg', 'Garten'], ['themen', '#/themen', 'Themen'], ['scheune', '#/scheune', 'Scheune']];
export const uebenUmschalter = (aktiv) =>
  h('nav', { class: 'umschalter', 'aria-label': 'Üben' }, ...UEBEN.map(([id, href, text]) => h('a', { href, class: 'umschalter-teil', 'aria-current': aktiv === id ? 'page' : null }, text)));

// Seitenkopf (10.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Fünf Störungen“): Titel und rechts ein „?“. Die Erklärung
// steht im Blatt hinter dem „?“ statt als Absatz, der bei jedem Besuch wieder dasteht.
// zurueck: [href, text]; zeile: eine kurze Zeile unter dem Titel (ein Stand, keine Erklärung);
// hilfe: { titel, absaetze }; bild: Element links vom Titel; versteckt: Titel nur für Vorlesehilfen (etwa unter „Üben“,
// wo der Umschalter schon sagt, wo man ist).
export function seitenKopf({ titel, zurueck = null, zeile = null, hilfe = null, bild = null, versteckt = false }) {
  const knopf = hilfe
    ? h('button', { class: 'hilfe-knopf', type: 'button', 'aria-label': `Kurz erklärt: ${hilfe.titel}`, onclick: () => hilfeBlatt(hilfe) }, icon('hilfe', 22))
    : null;
  return [
    zurueck ? h('a', { class: 'zurueck-link', href: zurueck[0] }, icon('zurueck', 20), zurueck[1]) : null,
    h(
      'header',
      { class: 'seiten-kopf kopf' + (zurueck ? ' mit-zurueck' : '') + (bild ? ' mit-bild' : '') + (versteckt ? ' titel-versteckt' : '') },
      bild,
      h('div', { class: 'kopf-text' }, h('h1', { class: versteckt ? 'sr' : null }, titel), zeile ? h('p', { class: 'kopf-zeile' }, zeile) : null),
      knopf
    ),
  ];
}

export function hilfeBlatt({ titel, absaetze }) {
  return blatt(h('div', { class: 'blatt-inhalt hilfe-inhalt' }, h('h2', { class: 'blatt-titel' }, titel), ...absaetze.map((a) => h('p', {}, text(a)))));
}

// Abschnittstitel in Listen: klein, in Großbuchstaben, moosgrün. Damit unterscheidet er sich deutlich vom Seitentitel
// und von den Kartentiteln (10.12.2026, Claudes Wahl).
export function abschnitt(titel, attrs = {}) {
  return h('h2', { ...attrs, class: 'abschnitt' + (attrs.class ? ' ' + attrs.class : '') }, titel);
}
