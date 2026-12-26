// Der Garten: seit 23.12.2026 in der App (Daniel: „Ja, einbauen“), mit „Themen“ im ersten Reiter „Üben“. Man beginnt unten bei der Obstwiese und geht nach
// oben bis zur Kapelle. Auf dem Weg liegen die Pflichtstationen und „Alles gemischt“, freiwillige stehen im Blatt ihrer
// Station. Alles ist HTML über gemalten Bildern: je Bereich ein Grund, darüber nur, was schon gewachsen ist.
// Die Stationen sind schlichte Zeichen und nicht gemalt, über noch nicht offenen Bereichen liegt Nebel (Daniel, 23.12.2026).
// Daniels Regeln (25.11. und 10.12.2026, ENTSCHEIDUNGEN.md): „Zu mir“ nur nach dem Wegscrollen, „Weiter“ nur im eigenen
// Bereich, kein Gartenplan. Die Themen als Liste stehen unter #/liste (js/views/weg.js).
import { h, icon, kanne, blatt, hilfeBlatt, uebenUmschalter } from '../ui.js';
import { THEMEN, thema, station, wegStationen, alleStationen } from '../lernplan/plan.js';
import { stationGeschafft, stationOffen, naechsteStation, wegFortschritt, themaGeschafft, allesOffen } from '../speicher.js';
import { naechsterVorschlag } from '../gezielt.js';
import { waechst, bereichOffen, feierOffen } from '../garten.js';
import { ORT, BREITE, HOEHE, BEREICH_HOCH, OBEN_HOCH, OBEN_DECKT, NEBEL, BEREICHE } from '../garten-daten.js';
import { geheZu } from '../verlauf.js';
import { stationBlatt, themaNummer, pflegeIn, wegStation, KANNE_HILFE } from './weg.js';

const adresse = (bild) => new URL(`../../${ORT}${bild}`, import.meta.url).href;
const prozent = (v, ganz) => `${((v / ganz) * 100).toFixed(4)}%`;
const lage = (x, y, b, hoch) => `left:${prozent(x, BREITE)};top:${prozent(y, HOEHE)};width:${prozent(b, BREITE)};height:${prozent(hoch, HOEHE)}`;


// Wo die Gießkanne steht: sonst rechts neben der Station, hier links (rechts stünde sie in Blumen oder vor einer Laterne)
// oder klein auf dem Trittstein im Teich
const KANNE_WO = { links: ['wie-lang', 'dreier-vierer', 'zwei-drei-vier', 'schlag-sechsachtel', 'ton-behalten', 'stimme-hoeren', 'neues-lied-gemischt'], stein: ['wie-gross', 'ziffer-zu-ziffer', 'sprung-hoeren'] };
const kanneWo = (id) => Object.keys(KANNE_WO).find((wo) => KANNE_WO[wo].includes(id)) || '';

const NEBEL_RAND = 1024; // so hoch läuft der Nebel an der Grenze aus
const NEBEL_UEBER = 150; // so weit reicht er über die Mauer oder Hecke des offenen Bereichs

// Was beim letzten Mal schon zu sehen war: { bilder, grenze }. Kommt man aus einer Runde zurück, wächst das Neue vor den
// Augen auf, und der Nebel über einem neuen Bereich zieht ab.
let gesehen = null;

// Nach der Feier in der Kapelle (js/views/kapelle.js) ist sie im Garten einfach da: Nebel und Licht kommen nicht ein zweites Mal
export function kapelleGezeigt() {
  if (gesehen) gesehen = { bilder: new Set([...gesehen.bilder, ...BEREICHE.at(-1).ebenen.map((e) => e.bild)]), grenze: 0 };
}
const TUER_VOR = { x: 556, y: 1000 }; // auf dem Weg vor der Tür der Kapelle

const HILFE = {
  titel: 'Dein Garten',
  absaetze: [
    'Der Weg führt dich durch 14 Themen bis zur Kapelle. Die Kreise auf dem Weg sind die Stationen. An jeder Station übst du etwas.',
    '**Orangefarbener Kreis:** Hier geht es weiter. Tippe darauf.',
    '**Grüner Kreis:** Geschafft. Dafür wächst in deinem Garten etwas Neues.',
    '**Kleiner heller Kreis:** Kommt später dran.',
    'Hast du eine Station geschafft, findest du dort oft noch freiwillige Übungen. Tippe dafür auf den grünen Kreis. Auch für sie kommt jedes Mal etwas Kleines dazu.',
    'Im Nebel liegen die Themen, die noch kommen. Er zieht ab, wenn du die Themen davor geschafft hast.',
    KANNE_HILFE,
  ],
};

const NOCH_NEBEL = 'Hier liegt noch Nebel. Er zieht ab, wenn du die Themen davor geschafft hast.';
const NOCH_NEBEL_KAPELLE = 'Hier liegt noch Nebel. Er zieht ab, wenn du alle 14 Themen geschafft hast.';
const KAPELLE_WARTET = 'Alle 14 Themen sind geschafft, der Weg zur Kapelle ist frei. Gehst du hin, zieht der Nebel ab.';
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

// Die Kapelle, wenn sie offen ist: noch einmal feiern oder singen (Claudes Wahl, 26.12.2026)
function wasNochKommt() {
  const offen = alleStationen().filter((s) => !stationGeschafft(s.id)).length;
  if (!offen) return 'Auch alle freiwilligen Übungen sind geschafft. Schöner kann der Garten nicht werden.';
  return `${offen === 1 ? 'Noch eine freiwillige Übung' : `Noch ${offen} freiwillige Übungen`}, dann blühen hier Kletterrosen, und Tauben kommen dazu. Du findest sie, wenn du im Garten auf einen grünen Kreis tippst.`;
}
const kapelleTeile = (vorher = null, art = 'haupt') => [
  h('p', { class: 'blatt-ueber' }, 'Am Ende des Weges'),
  h('h2', { class: 'blatt-titel' }, 'Die Kapelle'),
  naechsteStation() ? h('p', {}, 'Hier endet der Weg.') : h('p', {}, 'Du hast alle 14 Themen geschafft.'),
  naechsteStation() ? null : h('p', {}, wasNochKommt()),
  h(
    'div',
    { class: 'knopfreihe kapelle-knoepfe' },
    h('a', { class: `knopf ${art}`, href: '#/kapelle/lied', onclick: vorher }, 'Das Schlusslied singen'),
    h('a', { class: 'knopf text', href: '#/kapelle', onclick: vorher }, 'Den Weg noch einmal leuchten sehen')
  ),
];
function kapelleBlatt() {
  const zu = blatt(h('div', { class: 'blatt-inhalt' }, ...kapelleTeile(() => zu())));
}

export function zeigeGarten(wurzel) {
  const feier = feierOffen();
  const offen = (themaId) => bereichOffen(themaId) && (!!themaId || !feier || allesOffen());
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
      if (!waechst(e.wann, b.thema) || !offen(b.thema)) continue;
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
  const grenze = BEREICHE.find((b, i) => i + 1 < BEREICHE.length && !offen(BEREICHE[i + 1].thema))?.y ?? 0;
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
    if (!b.thema && bereichOffen(null)) {
      const los = feier ? () => geheZu('#/kapelle') : kapelleBlatt;
      liste.append(
        h(
          'li',
          { style: `left:${prozent(TUER_VOR.x, BREITE)};top:${prozent(b.y + TUER_VOR.y, HOEHE)}` },
          h('button', { class: `garten-station garten-kapelle ${feier ? 'jetzt' : 'geschafft'}`, type: 'button', 'aria-label': `Die Kapelle, ${feier ? 'als Nächstes' : 'offen'}`, onclick: los }, h('span', { class: 'garten-zeichen' }))
        )
      );
      continue;
    }
    if (!offen(b.thema)) {
      const name = b.thema ? `Thema ${THEMEN.indexOf(thema(b.thema)) + 1}: ${thema(b.thema).titel}` : 'Die Kapelle';
      liste.append(
        h('li', { style: `left:50%;top:${prozent(b.y + BEREICH_HOCH / 2, HOEHE)}` }, h('button', { class: 'garten-schloss', type: 'button', 'aria-label': `${name}, noch verschlossen`, onclick: () => nebelBlatt(b) }, icon('schloss', 28)))
      );
      continue;
    }
    const pflege = pflegeIn(thema(b.thema));
    for (const st of b.stationen) {
      const s = station(st.id);
      const art = stationGeschafft(s.id) ? 'geschafft' : naechste === s ? 'jetzt' : stationOffen(s.id) ? 'offen' : 'zu';
      const giessen = [s, ...thema(b.thema).stationen.filter((x) => x.zu === s.id)].some((x) => pflege.has(x.id));
      const sagt = { geschafft: 'geschafft', jetzt: 'als Nächstes', offen: 'offen', zu: 'noch nicht offen' }[art];
      liste.append(
        h(
          'li',
          { style: `left:${prozent(st.x, BREITE)};top:${prozent(b.y + st.y, HOEHE)}` },
          h(
            'button',
            { class: `garten-station ${art}`, type: 'button', 'aria-label': `${s.titel}, ${sagt}${giessen ? ', zum Wiederholen' : ''}`, onclick: () => stationBlatt(s) },
            h('span', { class: 'garten-zeichen' }),
            giessen ? kanne(`garten-pflege ${kanneWo(s.id)}`) : null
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
    if (!t && offen(null)) return tafel.replaceChildren(...kapelleTeile(null, 'zweit').filter(Boolean));
    tafel.replaceChildren(
      h('p', { class: 'blatt-ueber' }, t ? `Thema ${THEMEN.indexOf(t) + 1}` : 'Am Ende des Weges'),
      h('h2', { class: 'blatt-titel' }, t ? t.titel : 'Die Kapelle'),
      t ? h('p', {}, t.ziel) : h('p', {}, `Insgesamt ${f.geschafft} von ${f.gesamt} Stationen geschafft`),
      h('p', { class: 'blatt-hinweis' }, t ? NOCH_NEBEL : feier ? KAPELLE_WARTET : NOCH_NEBEL_KAPELLE)
    );
  };
  let gezeigt = null;
  function zeigeOrt(b) {
    if (b === gezeigt) return;
    gezeigt = b;
    const t = b.thema && thema(b.thema);
    zeigeTafel(b, t);
    if (!t) {
      const text = h('span', { class: 'garten-ort-text' }, h('strong', {}, naechste || feier ? 'Das Ziel: die Kapelle' : 'Am Ziel: die Kapelle'), h('span', {}, feier ? 'Alle Stationen geschafft, der Weg ist frei' : `Insgesamt ${f.geschafft} von ${f.gesamt} Stationen geschafft`));
      ort.replaceChildren(offen(null) ? h('button', { class: 'garten-ort-knopf', type: 'button', onclick: kapelleBlatt }, text, h('span', { class: 'garten-ort-pfeil', 'aria-hidden': 'true' }, icon('weiter', 18))) : h('div', { class: 'garten-ort-text' }, ...text.childNodes));
      return;
    }
    const stand = wegFortschritt(t);
    const frei = bereichOffen(t.id);
    ort.replaceChildren(
      h(
        'button',
        { class: 'garten-ort-knopf', type: 'button', onclick: () => (frei ? themaBlatt(t) : nebelBlatt(b)) },
        themaNummer(t, themaGeschafft(t.id) ? 'geschafft' : naechste?.themaId === t.id ? 'jetzt' : 'zu'),
        h('span', { class: 'garten-ort-text' }, h('strong', {}, t.titel), h('span', {}, frei ? `${stand.geschafft} von ${stand.gesamt} Stationen geschafft` : 'Noch im Nebel')),
        h('span', { class: 'garten-ort-pfeil', 'aria-hidden': 'true' }, icon('weiter', 18))
      )
    );
  }

  // ---------- Knöpfe unten ----------
  const zuMir = h('button', { class: 'knopf zweit', type: 'button', hidden: true, onclick: () => springe(true) }, 'Zu mir');
  const weiter = naechste ? h('a', { class: 'knopf haupt', href: `#/station/${naechste.id}`, hidden: true }, `Weiter: ${naechste.titel}`) : null;
  const heute = feier ? h('a', { class: 'knopf haupt', href: '#/kapelle' }, 'Zur Kapelle') : weg ? h('a', { class: 'knopf haupt', href: `#/heute/${weg.station.id}` }, 'Heute üben') : null;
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
