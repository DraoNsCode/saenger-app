// Der Garten: seit 23.12.2026 in der App (Daniel: „Ja, einbauen“), mit „Themen“ im ersten Reiter „Üben“. Man beginnt unten bei der Obstwiese und geht nach
// oben bis zur Kapelle. Auf dem Weg liegen die Pflichtstationen und „Alles gemischt“, freiwillige stehen im Blatt ihrer
// Station. Alles ist HTML über gemalten Bildern: je Bereich ein Grund, darüber nur, was schon gewachsen ist.
// Die Stationen sind schlichte Zeichen und nicht gemalt, über noch nicht offenen Bereichen liegt Nebel (Daniel, 23.12.2026).
// Daniels Regeln (25.11. und 10.12.2026, ENTSCHEIDUNGEN.md): „Zu mir“ nur nach dem Wegscrollen, „Weiter“ nur im eigenen
// Bereich, kein Gartenplan. Die Themen als Liste stehen unter #/liste (js/views/weg.js).
import { h, icon, blatt, hilfeBlatt, uebenUmschalter } from '../ui.js';
import { THEMEN, thema, station, wegStationen } from '../lernplan/plan.js';
import { stationGeschafft, stationOffen, naechsteStation, wegFortschritt, themaGeschafft } from '../speicher.js';
import { naechsterVorschlag } from '../gezielt.js';
import { waechst, bereichOffen } from '../garten.js';
import { ORT, BREITE, HOEHE, BEREICH_HOCH, NEBEL, BEREICHE } from '../garten-daten.js';
import { stationBlatt, themaNummer, pflegeIn, wegStation } from './weg.js';

const adresse = (bild) => new URL(`../../${ORT}${bild}`, import.meta.url).href;
const prozent = (v, ganz) => `${((v / ganz) * 100).toFixed(4)}%`;
const lage = (x, y, b, hoch) => `left:${prozent(x, BREITE)};top:${prozent(y, HOEHE)};width:${prozent(b, BREITE)};height:${prozent(hoch, HOEHE)}`;

const OBEN_HOCH = 200; // Höhe der oben.webp
const OBEN_DECKT = 196; // darüber zeigt oben.webp die Grenze, darunter der Grund

const NEBEL_RAND = 1024; // so hoch läuft der Nebel an der Grenze aus
const NEBEL_UEBER = 150; // so weit reicht er über die Mauer oder Hecke des offenen Bereichs

// Was beim letzten Mal schon zu sehen war: { bilder, grenze }. Kommt man aus einer Runde zurück, wächst das Neue vor den
// Augen auf, und der Nebel über einem neuen Bereich zieht ab.
let gesehen = null;

const HILFE = {
  titel: 'Dein Garten',
  absaetze: [
    'Der Weg führt dich durch 14 Themen bis zur Kapelle. Die kleinen Zeichen auf dem Weg sind die Stationen. An jeder Station übst du etwas.',
    '**Keimling im Kreis:** Hier geht es weiter. Tippe darauf.',
    '**Blüte auf dem Weg:** Geschafft. Dafür wächst in deinem Garten etwas Neues.',
    '**Samenkorn:** Kommt später dran.',
    'Hast du eine Station geschafft, findest du dort oft noch freiwillige Übungen. Tippe dafür auf die Blüte. Auch für sie kommt jedes Mal etwas Kleines dazu.',
    'Im Nebel liegen die Themen, die noch kommen. Er zieht ab, wenn du die Themen davor geschafft hast.',
    'Steht eine Gießkanne auf dem Weg, kannst du dort etwas wiederholen, wenn du magst. Tippe darauf.',
  ],
};

// Zeichen der Stationen (Daniel, 25.12.2026: „vielleicht findest du noch passende Symbole für die Übungspunkte im Garten“):
// Samenkorn, Keimling, Blüte, gezeichnet in zwei Tönen des Bereichs. Aussehen: css/form.css
const BLATT = 'M0 0C1.7-1.5 2.1-4.6 0-7.2C-2.1-4.6-1.7-1.5 0 0Z';
const ZEICHEN = {
  zu: '<path d="M0-5.6C3.6-2.6 4.2 3.4 0 5.6C-4.2 3.4-3.6-2.6 0-5.6Z" transform="rotate(32)"/>',
  jetzt: '<circle r="13.2"/><path class="stiel" d="M0 9V-.5"/><path d="M0 0C-1-5.4-5.4-7.6-9.4-6.6C-8.8-2-5 1 0 0Z"/><path d="M0-1.4C.6-6.2 4.6-9.2 8.8-8.8C8.8-4.2 5-.6 0-1.4Z"/>',
  geschafft: [0, 72, 144, 216, 288].map((w) => `<path d="${BLATT}" transform="rotate(${w}) scale(1.75 1.6)"/>`).join('') + '<circle class="mitte" r="3"/>',
};
const zeichen = (art) => {
  const el = h('span', { class: 'garten-zeichen' });
  el.innerHTML = `<svg viewBox="-15 -15 30 30" aria-hidden="true">${ZEICHEN[art] || ZEICHEN.zu}</svg>`;
  return el;
};

const NOCH_NEBEL = 'Hier liegt noch Nebel. Er zieht ab, wenn du die Themen davor geschafft hast.';
const NOCH_NEBEL_KAPELLE = 'Hier liegt noch Nebel. Er zieht ab, wenn du alle 14 Themen geschafft hast.';
const zurListe = () => h('p', { class: 'garten-zur-liste' }, h('a', { class: 'text-knopf', href: '#/liste' }, 'Der ganze Weg als Liste'));

// Ein Thema mit allen Stationen, im Blatt und am PC neben dem Garten. vorher: vor dem Öffnen einer Station aufrufen
function themaTeile(t, vorher = null) {
  const naechste = naechsteStation();
  const pflege = pflegeIn(t);
  return [
    h('p', { class: 'blatt-ueber' }, `Thema ${THEMEN.indexOf(t) + 1}`),
    h('h2', { class: 'blatt-titel' }, t.titel),
    h('p', {}, t.ziel),
    h('ol', { class: 'weg-linie' }, ...wegStationen(t).map((s) => wegStation(s, naechste, pflege, vorher))),
  ];
}

// Antippen der Zeile oben: das Thema mit allen Stationen
function themaBlatt(t) {
  let zu;
  zu = blatt(h('div', { class: 'blatt-inhalt' }, ...themaTeile(t, () => zu()), zurListe()));
}

// Antippen eines Schlosses im Nebel
function nebelBlatt(b) {
  const t = b.thema && thema(b.thema);
  const n = naechsteStation();
  let zu;
  zu = blatt(
    h(
      'div',
      { class: 'blatt-inhalt' },
      h('p', { class: 'blatt-ueber' }, t ? `Thema ${THEMEN.indexOf(t) + 1}` : 'Am Ende des Weges'),
      h('h2', { class: 'blatt-titel' }, t ? t.titel : 'Die Kapelle'),
      t ? h('p', {}, t.ziel) : null,
      h('p', { class: 'blatt-hinweis' }, t ? NOCH_NEBEL : NOCH_NEBEL_KAPELLE),
      h('div', { class: 'knopfreihe' }, h('a', { class: 'knopf haupt', href: `#/station/${n.id}`, onclick: () => zu() }, 'Zur nächsten offenen Station')),
      zurListe()
    )
  );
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
  const zuletzt = gesehen;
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
      const istNeu = zuletzt && !zuletzt.bilder.has(e.bild);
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

  // ---------- Nebel über allem, was noch nicht offen ist ----------
  const grenze = BEREICHE.find((b, i) => !bereichOffen(BEREICHE[i + 1]?.thema ?? null))?.y ?? 0;
  const nebel = (von, bis, klasse = '') =>
    h(
      'div',
      { class: `garten-nebel ${klasse}`, 'aria-hidden': 'true', style: `top:${prozent(von, HOEHE)};height:${prozent(bis + NEBEL_UEBER - von, HOEHE)}` },
      h('div', { class: 'nebel-decke', style: `background-image:url("${adresse(NEBEL.decke)}")` }),
      h('div', { class: 'nebel-rand', style: `background-image:url("${adresse(NEBEL.rand)}")` }),
      h('div', { class: 'nebel-schwaden', style: `background-image:url("${adresse(NEBEL.schwaden)}")` })
    );
  let abziehend = null;
  if (grenze) bild.append(nebel(0, grenze));
  if (zuletzt && zuletzt.grenze > grenze) bild.append((abziehend = nebel(Math.max(0, grenze - NEBEL_RAND), zuletzt.grenze, grenze ? 'geht oben-weich' : 'geht')));
  gesehen = { bilder: jetztDa, grenze };

  // ---------- Stationen, in der Reihenfolge des Weges (auch für Tastatur und Vorlesehilfen) ----------
  const liste = h('ol', { class: 'garten-stationen' });
  for (const b of BEREICHE) {
    if (!bereichOffen(b.thema)) {
      const name = b.thema ? `Thema ${THEMEN.indexOf(thema(b.thema)) + 1}: ${thema(b.thema).titel}` : 'Die Kapelle';
      liste.append(
        h('li', { style: `left:50%;top:${prozent(b.y + BEREICH_HOCH / 2, HOEHE)}` }, h('button', { class: 'garten-schloss', type: 'button', 'aria-label': `${name}, noch verschlossen`, onclick: () => nebelBlatt(b) }, icon('schloss', 28)))
      );
      continue;
    }
    if (!b.thema) continue;
    const pflege = pflegeIn(thema(b.thema));
    for (const st of b.stationen) {
      const s = station(st.id);
      const art = stationGeschafft(s.id) ? 'geschafft' : naechste === s ? 'jetzt' : stationOffen(s.id) ? 'offen' : 'zu';
      const giessen = [s, ...thema(b.thema).stationen.filter((x) => x.zu === s.id)].some((x) => pflege.has(x.id));
      const sagt = { geschafft: 'geschafft', jetzt: 'als Nächstes', offen: 'offen', zu: 'noch nicht offen' }[art];
      liste.append(
        h(
          'li',
          { style: `left:${prozent(st.x, BREITE)};top:${prozent(b.y + st.y, HOEHE)};--rahmen:${b.ton[0]};--hauch:${b.ton[1]}` },
          h(
            'button',
            { class: `garten-station ${art}`, type: 'button', 'aria-label': `${s.titel}, ${sagt}${giessen ? ', zum Wiederholen' : ''}`, onclick: () => stationBlatt(s) },
            zeichen(art),
            giessen ? h('span', { class: 'garten-pflege' }, icon('giesskanne', 15)) : null
          )
        )
      );
    }
  }
  bild.append(liste);

  // ---------- Zeile oben: wo man gerade ist ----------
  const ort = h('div', { class: 'garten-ort' });
  // Am PC steht das Thema mit seinen Stationen fest neben dem Garten (23.12.2026, Claudes Wahl), darunter die Knöpfe
  const tafel = h('div', { class: 'garten-tafel' });
  const zeigeTafel = (b, t) => {
    if (t && bereichOffen(t.id)) return tafel.replaceChildren(...themaTeile(t));
    const kapelleOffen = !t && bereichOffen(null);
    tafel.replaceChildren(
      h('p', { class: 'blatt-ueber' }, t ? `Thema ${THEMEN.indexOf(t) + 1}` : 'Am Ende des Weges'),
      h('h2', { class: 'blatt-titel' }, t ? t.titel : 'Die Kapelle'),
      t ? h('p', {}, t.ziel) : h('p', {}, `Insgesamt ${f.geschafft} von ${f.gesamt} Stationen geschafft`),
      ...(kapelleOffen ? [] : [h('p', { class: 'blatt-hinweis' }, t ? NOCH_NEBEL : NOCH_NEBEL_KAPELLE)])
    );
  };
  let gezeigt = null;
  function zeigeOrt(b) {
    if (b === gezeigt) return;
    gezeigt = b;
    const t = b.thema && thema(b.thema);
    zeigeTafel(b, t);
    if (!t) {
      ort.replaceChildren(h('div', { class: 'garten-ort-text' }, h('strong', {}, naechste ? 'Das Ziel: die Kapelle' : 'Am Ziel: die Kapelle'), h('span', {}, `Insgesamt ${f.geschafft} von ${f.gesamt} Stationen geschafft`)));
      return;
    }
    const stand = wegFortschritt(t);
    const offen = bereichOffen(t.id);
    ort.replaceChildren(
      h(
        'button',
        { class: 'garten-ort-knopf', type: 'button', onclick: () => (offen ? themaBlatt(t) : nebelBlatt(b)) },
        themaNummer(t, themaGeschafft(t.id) ? 'geschafft' : naechste?.themaId === t.id ? 'jetzt' : 'zu'),
        h('span', { class: 'garten-ort-text' }, h('strong', {}, t.titel), h('span', {}, offen ? `${stand.geschafft} von ${stand.gesamt} Stationen geschafft` : 'Noch im Nebel')),
        h('span', { class: 'garten-ort-pfeil', 'aria-hidden': 'true' }, icon('weiter', 18))
      )
    );
  }

  // ---------- Knöpfe unten ----------
  const zuMir = h('button', { class: 'knopf zweit', type: 'button', hidden: true, onclick: () => springe(true) }, 'Zu mir');
  const weiter = naechste ? h('a', { class: 'knopf haupt', href: `#/station/${naechste.id}`, hidden: true }, `Weiter: ${naechste.titel}`) : null;
  const heute = weg ? h('a', { class: 'knopf haupt', href: `#/heute/${weg.station.id}` }, 'Heute üben') : null;
  const leiste = h('div', { class: 'weiter-leiste garten-leiste', hidden: !heute }, zuMir, weiter, heute);

  const kopf = h('header', { class: 'garten-kopf' }, h('h1', { class: 'sr' }, 'Dein Garten'), uebenUmschalter('garten'), ort, h('button', { class: 'hilfe-knopf', type: 'button', 'aria-label': 'Kurz erklärt: Dein Garten', onclick: () => hilfeBlatt(HILFE) }, icon('hilfe', 22)));
  wurzel.replaceChildren(h('section', { class: 'seite seite-garten' }, h('div', { class: 'garten-spalte' }, kopf, bild), h('aside', { class: 'garten-seite', 'aria-label': 'Thema und Stationen' }, tafel, leiste, zurListe())));

  // ---------- Scrollen ----------
  const meinOrt = hier && hier.y + hier.stationen.find((s) => s.id === naechste.id).y;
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
    const y = aufBildschirm(meinOrt);
    const da = b === hier || (y > 140 && y < window.innerHeight - 170); // im eigenen Bereich, oder die eigene Station ist zu sehen
    zuMir.hidden = da;
    weiter.hidden = !da;
    leiste.hidden = false;
  }
  function springe(sanft, y = meinOrt) {
    // Ist alles geschafft, öffnet sich der Garten am Ziel
    const ziel = y == null ? 0 : aufBildschirm(y) + window.scrollY - window.innerHeight * 0.5;
    const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, ziel), behavior: sanft && !ruhig ? 'smooth' : 'instant' });
  }
  // Wohin beim Öffnen: zur eigenen Station. Ist etwas gewachsen, so, dass man es sieht, möglichst mit der eigenen Station.
  function start() {
    if (!neu.length) return springe(false);
    const von = meinOrt ?? 0;
    const y = neu.map((n) => n.mitte).sort((a, b) => Math.abs(a - von) - Math.abs(b - von))[0];
    const platz = ((window.innerHeight * 0.5) / bild.getBoundingClientRect().height) * HOEHE;
    springe(false, meinOrt != null && Math.abs(y - meinOrt) < platz ? (y + meinOrt) / 2 : y);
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
  let nebelUhr;
  const bild1 = requestAnimationFrame(() => {
    start(); // nach dem Sprung nach oben in js/app.js
    beimScrollen();
    bild.querySelectorAll('.garten-bereich').forEach((el) => lader.observe(el));
    requestAnimationFrame(() => neu.forEach(({ el }) => aufbluehen.observe(el)));
    if (abziehend) nebelUhr = setTimeout(() => abziehend.classList.add('weg'), 900);
  });
  window.addEventListener('scroll', beimScrollen, { passive: true });
  window.addEventListener('resize', beimScrollen);

  return () => {
    cancelAnimationFrame(bild1);
    clearTimeout(nebelUhr);
    lader.disconnect();
    aufbluehen.disconnect();
    window.removeEventListener('scroll', beimScrollen);
    window.removeEventListener('resize', beimScrollen);
  };
}
