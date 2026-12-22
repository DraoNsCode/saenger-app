// Der Garten: erster Reiter seit 23.12.2026 (Daniel: „Ja, einbauen“). Man beginnt unten bei der Obstwiese und geht nach
// oben bis zur Kapelle. Auf dem Weg liegen die Pflichtstationen und „Alles gemischt“ als Trittsteine, freiwillige stehen im
// Blatt ihrer Station. Alles ist HTML über gemalten Bildern: je Bereich ein Grund, darüber nur, was schon gewachsen ist.
// Daniels Regeln (25.11. und 10.12.2026, ENTSCHEIDUNGEN.md): „Zu mir“ nur nach dem Wegscrollen, „Weiter“ nur im eigenen
// Bereich, kein Gartenplan. Die Themen als Liste stehen unter #/liste (js/views/weg.js).
import { h, icon, blatt, hilfeBlatt } from '../ui.js';
import { THEMEN, thema, station, wegStationen } from '../lernplan/plan.js';
import { stationGeschafft, stationOffen, naechsteStation, wegFortschritt, themaGeschafft } from '../speicher.js';
import { naechsterVorschlag } from '../gezielt.js';
import { waechst } from '../garten.js';
import { ORT, BREITE, HOEHE, BEREICH_HOCH, STEINE, BEREICHE } from '../garten-daten.js';
import { stationBlatt, themaNummer, pflegeIn, wegStation } from './weg.js';

const adresse = (bild) => new URL(`../../${ORT}${bild}`, import.meta.url).href;
const prozent = (v, ganz) => `${((v / ganz) * 100).toFixed(4)}%`;
const lage = (x, y, b, hoch) => `left:${prozent(x, BREITE)};top:${prozent(y, HOEHE)};width:${prozent(b, BREITE)};height:${prozent(hoch, HOEHE)}`;

const OBEN_HOCH = 200; // Höhe der oben.webp
const OBEN_DECKT = 196; // darüber zeigt oben.webp die Grenze, darunter der Grund

// Was beim letzten Mal schon zu sehen war. Kommt man aus einer Runde zurück, wächst das Neue vor den Augen auf.
let gesehen = null;

const HILFE = {
  titel: 'Dein Garten',
  absaetze: [
    'Der Weg führt dich durch 14 Themen bis zur Kapelle. Jeder Stein ist eine Station. Tippe darauf, um zu sehen, worum es geht, und um zu üben.',
    'Mit jeder geschafften Station blüht dein Garten weiter auf.',
    'Zu fast jeder Station gibt es freiwillige Übungen. Du findest sie, wenn du auf einen Stein mit Haken tippst. Für jede, die du schaffst, kommt etwas Kleines in den Garten.',
    'Steht eine Gießkanne an einem Stein, tippe auf den Stein. Dort kannst du etwas wiederholen.',
  ],
};

// Antippen der Zeile oben: das Thema mit allen Stationen
function themaBlatt(t) {
  const naechste = naechsteStation();
  const pflege = pflegeIn(t);
  let zu;
  const inhalt = h(
    'div',
    { class: 'blatt-inhalt' },
    h('p', { class: 'blatt-ueber' }, `Thema ${THEMEN.indexOf(t) + 1}`),
    h('h2', { class: 'blatt-titel' }, t.titel),
    h('p', {}, t.ziel),
    h('ol', { class: 'weg-linie' }, ...wegStationen(t).map((s) => wegStation(s, naechste, pflege, () => zu()))),
    h('p', { class: 'garten-zur-liste' }, h('a', { class: 'text-knopf', href: '#/liste' }, 'Der ganze Weg als Liste'))
  );
  zu = blatt(inhalt);
}

export function zeigeGarten(wurzel) {
  const naechste = naechsteStation();
  const f = wegFortschritt();
  const weg = naechste ? null : naechsterVorschlag();
  const hier = naechste && BEREICHE.find((b) => b.thema === naechste.themaId);

  // ---------- Bilder ----------
  const bild = h('div', { class: 'garten', style: `aspect-ratio:${BREITE}/${HOEHE}` });
  const jetztDa = new Set();
  const neu = []; // seit dem letzten Besuch gewachsen: { el, schein, mitte }
  // Der untere Bereich liegt vorn, seine Mauer oder Hecke verdeckt den Anfang des nächsten. Deshalb von oben nach unten.
  for (const b of [...BEREICHE].reverse()) {
    const teile = [
      h('img', { class: 'garten-grund', 'data-src': adresse(b.grund), alt: '', style: b.oben ? `clip-path:inset(${prozent(OBEN_DECKT, BEREICH_HOCH)} 0 0 0)` : null }),
      b.oben ? h('img', { class: 'garten-oben', 'data-src': adresse(b.oben), alt: '', style: `height:${prozent(OBEN_HOCH, BEREICH_HOCH)}` }) : null,
    ];
    for (const e of b.ebenen) {
      if (!waechst(e.wann, b.thema)) continue;
      const [x, y, breit, hoch] = e.lage;
      const wo = `left:${prozent(x, BREITE)};top:${prozent(y, BEREICH_HOCH)};width:${prozent(breit, BREITE)};height:${prozent(hoch, BEREICH_HOCH)}`;
      jetztDa.add(e.bild);
      const istNeu = gesehen && !gesehen.has(e.bild);
      const el = h('img', { class: `garten-ebene${istNeu ? ' neu' : ''}`, 'data-src': adresse(e.bild), alt: '', style: wo });
      teile.push(el);
      if (!istNeu) continue;
      const schein = h('span', { class: 'garten-schein', style: wo }); // kurzer Lichtschein, damit man auch Kleines bemerkt
      teile.push(schein);
      neu.push({ el, schein, mitte: b.y + y + hoch / 2 });
    }
    // Die Grundfarbe des Bereichs steht da, bis das Bild geladen ist
    const frei = b.oben ? OBEN_DECKT : 0;
    bild.append(h('div', { class: 'garten-bereich', role: 'img', 'aria-label': b.name, style: `${lage(0, b.y, BREITE, BEREICH_HOCH)};--boden:${b.farbe};--frei:${prozent(frei, BEREICH_HOCH)}` }, ...teile));
  }
  gesehen = jetztDa;

  // ---------- Stationen, in der Reihenfolge des Weges (auch für Tastatur und Vorlesehilfen) ----------
  const liste = h('ol', { class: 'garten-steine' });
  let nr = 0;
  for (const b of BEREICHE) {
    if (!b.thema) continue;
    const pflege = pflegeIn(thema(b.thema));
    for (const st of b.steine) {
      const s = station(st.id);
      const art = stationGeschafft(s.id) ? 'geschafft' : naechste === s ? 'jetzt' : stationOffen(s.id) ? 'offen' : 'zu';
      const giessen = [s, ...thema(b.thema).stationen.filter((x) => x.zu === s.id)].some((x) => pflege.has(x.id));
      const sagt = { geschafft: 'geschafft', jetzt: 'als Nächstes', offen: 'offen', zu: 'noch nicht offen' }[art];
      liste.append(
        h(
          'li',
          { class: b.dunkel ? 'dunkel' : null, style: `left:${prozent(st.x, BREITE)};top:${prozent(b.y + st.y, HOEHE)}` },
          h(
            'button',
            { class: `garten-stein ${art}`, type: 'button', 'aria-label': `${s.titel}, ${sagt}${giessen ? ', zum Wiederholen' : ''}`, onclick: () => stationBlatt(s) },
            h('img', { src: adresse(STEINE[nr++ % STEINE.length]), alt: '' }),
            art === 'geschafft' ? icon('haken', 26) : null,
            giessen ? h('span', { class: 'garten-pflege' }, icon('giesskanne', 18)) : null
          )
        )
      );
    }
  }
  bild.append(liste);

  // ---------- Zeile oben: wo man gerade ist ----------
  const ort = h('div', { class: 'garten-ort' });
  let gezeigt = null;
  function zeigeOrt(b) {
    if (b === gezeigt) return;
    gezeigt = b;
    const t = b.thema && thema(b.thema);
    if (!t) {
      ort.replaceChildren(h('div', { class: 'garten-ort-text' }, h('strong', {}, naechste ? 'Das Ziel: die Kapelle' : 'Am Ziel: die Kapelle'), h('span', {}, `Insgesamt ${f.geschafft} von ${f.gesamt} Stationen geschafft`)));
      return;
    }
    const stand = wegFortschritt(t);
    ort.replaceChildren(
      h(
        'button',
        { class: 'garten-ort-knopf', type: 'button', onclick: () => themaBlatt(t) },
        themaNummer(t, themaGeschafft(t.id) ? 'geschafft' : naechste?.themaId === t.id ? 'jetzt' : 'zu'),
        h('span', { class: 'garten-ort-text' }, h('strong', {}, t.titel), h('span', {}, `${stand.geschafft} von ${stand.gesamt} Stationen geschafft`)),
        h('span', { class: 'garten-ort-pfeil', 'aria-hidden': 'true' }, icon('weiter', 18))
      )
    );
  }

  // ---------- Knöpfe unten ----------
  const zuMir = h('button', { class: 'knopf zweit', type: 'button', hidden: true, onclick: () => springe(true) }, 'Zu mir');
  const weiter = naechste ? h('a', { class: 'knopf haupt', href: `#/station/${naechste.id}`, hidden: true }, `Weiter: ${naechste.titel}`) : null;
  const heute = weg ? h('a', { class: 'knopf haupt', href: `#/heute/${weg.station.id}` }, 'Heute üben') : null;
  const leiste = h('div', { class: 'weiter-leiste garten-leiste', hidden: !heute }, zuMir, weiter, heute);

  const kopf = h('header', { class: 'garten-kopf' }, h('h1', { class: 'sr' }, 'Dein Garten'), ort, h('button', { class: 'hilfe-knopf', type: 'button', 'aria-label': 'Kurz erklärt: Dein Garten', onclick: () => hilfeBlatt(HILFE) }, icon('hilfe', 22)));
  wurzel.replaceChildren(h('section', { class: 'seite seite-garten' }, kopf, bild), leiste);

  // ---------- Scrollen ----------
  const meinStein = hier && hier.y + hier.steine.find((s) => s.id === naechste.id).y;
  // Höhe im Garten (Bildpunkte) -> Höhe auf dem Bildschirm
  const aufBildschirm = (y) => {
    const r = bild.getBoundingClientRect();
    return r.top + (y / HOEHE) * r.height;
  };
  function beimScrollen() {
    const linie = window.innerHeight * 0.45;
    const b = BEREICHE.find((x) => aufBildschirm(x.y + (x.oben ? OBEN_HOCH / 2 : 0)) <= linie) ?? BEREICHE.at(-1);
    zeigeOrt(b);
    if (!naechste) return;
    const y = aufBildschirm(meinStein);
    const da = b === hier || (y > 90 && y < window.innerHeight - 170); // im eigenen Bereich, oder der eigene Stein ist zu sehen
    zuMir.hidden = da;
    weiter.hidden = !da;
    leiste.hidden = false;
  }
  function springe(sanft, y = meinStein) {
    // Ist alles geschafft, öffnet sich der Garten am Ziel
    const ziel = y == null ? 0 : aufBildschirm(y) + window.scrollY - window.innerHeight * 0.5;
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, ziel), behavior: sanft && !ruhig ? 'smooth' : 'instant' });
  }
  // Wohin beim Öffnen: zum eigenen Stein. Ist etwas gewachsen, so, dass man es sieht, möglichst mit dem eigenen Stein.
  function start() {
    if (!neu.length) return springe(false);
    const von = meinStein ?? 0;
    const y = neu.map((n) => n.mitte).sort((a, b) => Math.abs(a - von) - Math.abs(b - von))[0];
    const platz = ((window.innerHeight * 0.5) / bild.getBoundingClientRect().height) * HOEHE;
    springe(false, meinStein != null && Math.abs(y - meinStein) < platz ? (y + meinStein) / 2 : y);
  }

  // Bilder erst laden, wenn man in die Nähe kommt
  const lade = (el) => {
    if (!el.dataset.src) return;
    el.src = el.dataset.src;
    el.removeAttribute('data-src');
  };
  const lader = new IntersectionObserver(
    (treffer) => {
      for (const { target, isIntersecting } of treffer) {
        if (!isIntersecting) continue;
        lader.unobserve(target);
        target.querySelectorAll('img[data-src]').forEach(lade);
      }
    },
    { rootMargin: '70% 0px' }
  );
  const aufbluehen = new IntersectionObserver(
    (treffer) => {
      for (const { target, isIntersecting } of treffer) {
        if (!isIntersecting) continue;
        aufbluehen.unobserve(target);
        const n = neu.find((x) => x.el === target);
        lade(target);
        const los = () => setTimeout(() => [n.el, n.schein].forEach((x) => x.classList.add('da')), 450);
        target.decode().then(los, los);
      }
    },
    { threshold: 0.4 }
  );
  const bild1 = requestAnimationFrame(() => {
    start(); // nach dem Sprung nach oben in js/app.js
    beimScrollen();
    bild.querySelectorAll('.garten-bereich').forEach((el) => lader.observe(el));
    requestAnimationFrame(() => neu.forEach(({ el }) => aufbluehen.observe(el)));
  });
  window.addEventListener('scroll', beimScrollen, { passive: true });
  window.addEventListener('resize', beimScrollen);

  return () => {
    cancelAnimationFrame(bild1);
    lader.disconnect();
    aufbluehen.disconnect();
    window.removeEventListener('scroll', beimScrollen);
    window.removeEventListener('resize', beimScrollen);
  };
}
