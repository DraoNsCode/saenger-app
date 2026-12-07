// Der Weg als Klostergarten (Baustein B, Phase 4). Vorschlag von Claude, 07.12.2026, nach den Regeln in ENTSCHEIDUNGEN.md:
// Man beginnt unten und scrollt nach oben zur Kapelle (Fest und frei, 25.11.2026). Man sieht nur die nötigen Stationen,
// sie liegen auf dem Weg (Ebene 1, Runden 1 und 2), Freiwilliges sieht man am Bewuchs der Beete. „Zu mir“ erscheint nur,
// wenn man weggescrollt ist, „Weiter“ nur in der Etappe, in der man gerade ist, „Plan“ immer (Runden 5 und 6).
// Antippen des Namensschilds öffnet ein Blatt mit der Liste der Etappe (Runde 7, A).
// Pflege-Zeichen (Baustein J, Claudes Wahl 07.12.2026): Eine Gießkanne am Namensschild, am Stein der Station und in der
// Liste zeigt, wo eine Übung zum Wiederholen ansteht (js/gezielt.js). Sind alle Etappen geschafft, wird „Heute üben“
// der Hauptknopf unten.
// Bilder und Zeichnen: garten/garten.js und garten/buehne.js, Reihenfolge der Bereiche: garten/garten.json.
import { h, icon, blatt } from '../ui.js';
import { THEMEN, noetigeStationen, freiwilligeZu, noetigeStationVon, verfuegbar } from '../lernweg.js';
import { zustand, stationGeschafft, naechsteStation, fortschrittGesamt, etappeErreicht, etappeGeschafft, stationOffen, stationSichtbar } from '../speicher.js';
import { stationBlatt } from './weg.js';
import { UEBUNGEN } from '../uebungen/index.js';
import { themaStand, naechsterVorschlag } from '../gezielt.js';
import { ladeGarten, ladeBereich, zeichneBereich, BREITE, HOEHE } from '../../garten/garten.js';

// Trennstellen für die schmalen Kacheln im Plan (BEWERTUNG.md, W8). Nicht jeder Browser trennt selbst.
const TRENNUNG = ['No|ten|bild', 'No|ten|na|men', 'Ton|lei|ter', 'In|ter|val|le', 'Punk|tie|rung', 'Hal|te|bo|gen', 'Zu|sam|men|klang', 'Vor|zei|chen', 'Ton|ar|ten', 'Fein|hei|ten', 'Rhyth|mus', 'Ka|pel|le'];
const mitTrennung = (titel) => TRENNUNG.reduce((t, w) => t.replaceAll(w.replaceAll('|', ''), w.replaceAll('|', '\u00AD')), titel);

const BASIS = new URL('../../', import.meta.url).href;
const geladen = new Map(); // Bereiche bleiben geladen, solange die Seite offen ist
let gartenListe = null;

// Geschaffte Stationen. Dazu „ziel“, wenn alle Etappen geschafft sind: Das ist das eine Beet der Kapelle
// (garten/buehne/kapelle/bereich.json), dann steht die Tür offen und die Wiese blüht (OPTIK.md, „Die Kapelle“).
function geschafftMenge() {
  const menge = new Set(Object.entries(zustand().stationen || {}).filter(([, v]) => v && v.geschafft).map(([k]) => k));
  if (THEMEN.every((t) => verfuegbar(t) && etappeGeschafft(t.id))) menge.add('ziel');
  return menge;
}

function bereichLaden(meta, k) {
  const schluessel = meta.ordner || meta.platzhalter;
  if (!geladen.has(schluessel)) {
    const t = THEMEN.find((x) => x.id === meta.thema);
    const ids = t ? noetigeStationen(t).map((s) => s.id) : [];
    geladen.set(schluessel, ladeBereich(BASIS, meta, ids).catch((e) => { geladen.delete(schluessel); throw e; }));
  }
  return geladen.get(schluessel);
}

// Pflege je Thema: Ids der Stationen zum Wiederholen und der nötigen Stationen, an deren Stein das Zeichen steht
function pflegeIn(t) {
  const pflege = t ? themaStand(t).pflege : [];
  const stationen = new Set(pflege.map((p) => p.station.id));
  const steine = new Set(pflege.map((p) => (p.station.freiwillig ? noetigeStationVon(p.station)?.id : p.station.id)));
  return { anzahl: pflege.length, stationen, steine };
}

// Etappe als Liste: nötige Stationen mit ihren freiwilligen (Runde 7, A)
function etappenBlatt(t, ti) {
  const naechste = naechsteStation();
  const erreicht = etappeErreicht(t.id);
  const zeichen = (s) => (stationGeschafft(s.id) ? 'geschafft' : naechste && naechste.id === s.id ? 'dran' : stationOffen(s.id) ? 'offen' : 'zu');
  const noetig = noetigeStationen(t);
  const pflege = pflegeIn(t);
  let zu;
  const zeile = (s, frei) => {
    const z = zeichen(s);
    // Freiwillige nach ihrem Inhalt benannt, sonst stünde derselbe Titel mehrmals untereinander (Baustein J)
    // Eine angehängte Station einer anderen Übung („an“, etwa „Deine Stimme im Satz“) mit ihrem Titel davor
    const inhaltName = UEBUNGEN[s.uebung]?.stufen[s.stufe] || s.titel;
    const text = frei ? `${s.an ? `${s.titel}: ${inhaltName}` : inhaltName} (freiwillig)` : s.titel;
    const inhalt = [h('span', { class: `gb-zeichen ${z}`, 'aria-hidden': 'true' }, z === 'geschafft' ? '✓' : ''), h('span', {}, text)];
    if (pflege.stationen.has(s.id)) inhalt.push(h('span', { class: 'gb-pflege', role: 'img', 'aria-label': 'zum Wiederholen' }, icon('giesskanne', 20)));
    return h('li', { class: frei ? 'frei' : '' }, stationOffen(s.id) ? h('a', { href: `#/station/${s.id}`, onclick: () => zu() }, ...inhalt) : h('span', { class: 'gb-zeile-zu' }, ...inhalt));
  };
  const zeilen = noetig.flatMap((s) => [zeile(s, false), ...(s.mischung ? [] : freiwilligeZu(s).filter((f) => stationSichtbar(f.id)).map((f) => zeile(f, true)))]);
  const n = noetig.filter((s) => stationGeschafft(s.id)).length;
  zu = blatt(
    h(
      'div',
      { class: 'blatt-inhalt' },
      h('p', { class: 'blatt-ueber' }, `Etappe ${ti + 1}`),
      h('h2', { class: 'blatt-titel' }, t.titel),
      h('p', { class: 'blatt-hinweis' }, erreicht ? `${n} von ${noetig.length} Stationen geschafft.` : 'Diese Etappe öffnet sich, wenn du die Etappe davor geschafft hast.'),
      pflege.anzahl ? h('p', { class: 'blatt-hinweis gb-pflege-hinweis' }, icon('giesskanne', 20), 'Die Gießkanne zeigt, was du wiederholen kannst. Unter „Themen“ schlägt dir die App das auch vor.') : null,
      h('ul', { class: 'gb-liste' }, ...zeilen)
    )
  );
}

export function zeigeGarten(wurzel) {
  const naechste = naechsteStation();
  const f = fortschrittGesamt();
  const kopf = h(
    'header',
    { class: 'seiten-kopf' },
    h('div', {}, h('h1', {}, 'Dein Weg'), h('p', { class: 'unterzeile' }, `${f.geschafft} von ${f.gesamt} Stationen geschafft`))
  );
  const weg = h('div', { class: 'garten-weg' }, h('p', { class: 'garten-laden' }, 'Der Garten wird geladen …'));
  const zuMir = h('button', { class: 'knopf zweit', type: 'button', hidden: true }, 'Zu mir');
  const weiter = naechste ? h('a', { class: 'knopf haupt', href: `#/station/${naechste.id}`, hidden: true }, `Weiter: ${naechste.titel}`) : null;
  // Alle Etappen geschafft: „Heute üben“ statt „Weiter“, immer sichtbar
  const vorschlag = naechste ? null : naechsterVorschlag();
  const heuteUeben = vorschlag ? h('a', { class: 'knopf haupt', href: `#/heute/${vorschlag.station.id}` }, 'Heute üben') : null;
  const plan = h('button', { class: 'knopf zweit', type: 'button' }, 'Plan');
  const leiste = h('div', { class: 'weiter-leiste garten-leiste' }, h('div', { class: 'garten-knoepfe' }, zuMir, weiter, heuteUeben, plan));
  wurzel.replaceChildren(h('section', { class: 'seite seite-garten' }, kopf, weg), leiste);

  let aus = false;
  const beobachter = [];
  const aufraeumen = () => {
    aus = true;
    beobachter.forEach((b) => b.disconnect());
    window.removeEventListener('scroll', knoepfe);
  };

  let bereiche = []; // je Bereich: { meta, t, el, gezeichnet }
  const geschafft = geschafftMenge();
  const pflegeJe = new Map(THEMEN.map((t) => [t.id, pflegeIn(t)]));

  function aktuellesEl() {
    return weg.querySelector('.gb-station.aktuell');
  }
  // „Zu mir“ nur nach dem Wegscrollen, „Weiter“ nur in der eigenen Etappe (Runde 6): Mitte des Bildschirms im eigenen Bereich
  function knoepfe() {
    const a = aktuellesEl();
    if (!a) { zuMir.hidden = true; if (weiter) weiter.hidden = true; return; }
    const r = a.closest('.gb').getBoundingClientRect();
    const mitte = window.innerHeight * 0.45;
    const da = r.top <= mitte && r.bottom >= mitte;
    zuMir.hidden = da;
    if (weiter) weiter.hidden = !da;
  }
  function springeZuMir(sanft) {
    const a = aktuellesEl();
    const ziel = a ? a.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5 : document.body.scrollHeight;
    window.scrollTo({ top: Math.max(0, ziel), behavior: sanft ? 'smooth' : 'instant' });
  }
  zuMir.onclick = () => springeZuMir(true);
  plan.onclick = () => gartenPlan();

  function zeichne(b) {
    const breite = Math.round(b.el.clientWidth);
    if (!breite || b.gezeichnet === breite) return;
    b.gezeichnet = breite;
    bereichLaden(b.meta, b.k).then((bu) => {
      if (aus) return;
      const c = zeichneBereich(bu, geschafft, b.meta, breite, Math.min(3, Math.max(2, Math.round(window.devicePixelRatio || 1))));
      c.className = 'gb-bild';
      c.setAttribute('aria-hidden', 'true');
      b.el.querySelector('.gb-bild')?.remove();
      b.el.prepend(c);
      // ab jetzt ohne grüne Platzhalterfarbe, sonst schiene sie an den Nähten durch statt des Bereichs darunter
      b.el.classList.add('fertig');
      if (bu.platzhalter) b.el.classList.add('platzhalter');
      stationenSetzen(b, bu);
    }).catch(() => { b.gezeichnet = 0; });
  }

  // Stationen: Knöpfe über dem Bild, in Prozent der Bildgröße. Die Lage kennt erst der geladene Bereich (Weg im Bild).
  function stationenSetzen(b, bu) {
    b.el.querySelectorAll('.gb-station').forEach((s) => s.remove());
    const t = b.t;
    if (!t) return;
    const erreicht = etappeErreicht(t.id);
    for (const o of bu.orte) {
      const s = noetigeStationen(t).find((x) => x.id === o.id);
      if (!s) continue;
      const fertig = stationGeschafft(s.id);
      const dran = naechste && naechste.id === s.id;
      const z = fertig ? 'geschafft' : dran ? 'aktuell' : erreicht ? 'offen' : 'zu';
      const pflege = pflegeJe.get(t.id).steine.has(s.id);
      const knopf = h('button', {
        class: `gb-station ${z}${s.mischung ? ' abschluss' : ''}${pflege ? ' pflege' : ''}`,
        type: 'button',
        style: `left:${(o.x / BREITE) * 100}%;top:${(o.y / HOEHE) * 100}%`,
        'aria-label': `${s.titel}, ${{ geschafft: 'geschafft', aktuell: 'als Nächstes', offen: 'noch nicht offen', zu: 'noch nicht erreicht' }[z]}${pflege ? ', zum Wiederholen' : ''}`,
      });
      // Der aktuelle Stein trägt seinen Namen (W11); am Rand rückt das Schild nach innen
      if (dran) {
        const lage = o.x < BREITE * 0.3 ? ' links' : o.x > BREITE * 0.7 ? ' rechts' : '';
        knopf.append(h('span', { class: `gb-station-name${lage}`, 'aria-hidden': 'true' }, s.titel));
      }
      knopf.onclick = () => stationBlatt(s, t, b.ti, fertig ? 'geschafft' : dran ? 'naechste' : 'gesperrt');
      b.el.append(knopf);
    }
    knoepfe();
  }

  function gartenPlan() {
    let zu;
    // Reihen zu dritt: unten Etappe 1 bis 3, darüber 4 bis 6 und so weiter, ganz oben die Kapelle
    const etappen = bereiche.filter((b) => !b.meta.ziel);
    const reihen = [];
    for (let i = 0; i < etappen.length; i += 3) reihen.unshift(etappen.slice(i, i + 3));
    const reihenfolge = [...bereiche.filter((b) => b.meta.ziel), ...reihen.flat()];
    const kacheln = reihenfolge.map((b) => {
      const t = b.t;
      const fertig = t && noetigeStationen(t).every((s) => stationGeschafft(s.id));
      const hier = t && naechste && naechste.themaId === t.id;
      const erreicht = t ? etappeErreicht(t.id) : !naechste; // die Kapelle erst am Ziel
      const k = h(
        'button',
        { class: `gb-kachel${hier ? ' hier' : ''}${erreicht ? '' : ' zu'}${b.meta.ziel ? ' ziel' : ''}`, type: 'button' },
        h('img', { src: BASIS + 'garten/plan/' + (b.meta.ordner || b.meta.platzhalter) + '.webp', alt: '', loading: 'lazy' }),
        h('span', { class: 'gb-kachel-name' }, mitTrennung(b.meta.ziel ? 'Kapelle' : `${b.ti + 1} ${t.titel}`)),
        erreicht ? null : h('span', { class: 'gb-kachel-schloss', role: 'img', 'aria-label': 'noch nicht erreicht' }, icon('schloss', 18)),
        fertig ? h('span', { class: 'gb-kachel-haken', 'aria-label': 'geschafft' }, '✓') : null
      );
      k.onclick = () => {
        zu();
        b.el.scrollIntoView({ block: 'start', behavior: 'instant' });
        window.scrollBy(0, -12);
      };
      return k;
    });
    zu = blatt(h('div', { class: 'blatt-inhalt' }, h('h2', { class: 'blatt-titel' }, 'Gartenplan'), h('p', { class: 'blatt-hinweis' }, 'Tippe auf einen Bereich, um dorthin zu springen.'), h('div', { class: 'gb-plan' }, ...kacheln)));
  }

  (gartenListe || (gartenListe = ladeGarten(BASIS))).then((liste) => {
    if (aus) return;
    // von oben (Kapelle) nach unten (Etappe 1); der obere liegt mit seinem unteren Rand über dem darunter
    bereiche = liste.map((meta, k) => {
      const ti = THEMEN.findIndex((x) => x.id === meta.thema);
      return { meta, k, ti, t: ti >= 0 ? THEMEN[ti] : null, el: null, gezeichnet: 0 };
    });
    // Wer an einer Naht vorn liegt: sonst der obere Bereich, bei uebergang.vorne = 'unten' der untere (07.12.2026)
    const ebene = [];
    bereiche.forEach((b, k) => { ebene[k] = k === 0 ? 100 : ebene[k - 1] + (b.meta.uebergang?.vorne === 'unten' ? -1 : 1); });
    const elemente = bereiche.slice().reverse().map((b) => {
      const ueber = (bereiche[b.k + 1]?.meta.uebergang?.ueber || 0) / BREITE;
      const name = b.meta.ziel ? 'Am Ziel: die Kapelle' : `${b.ti + 1}  ${b.t.titel}`;
      const pflege = b.t ? pflegeJe.get(b.t.id).anzahl : 0;
      const schild = h('button', { class: 'gb-schild', type: 'button', 'aria-label': pflege ? `${name}, zum Wiederholen` : null }, name, pflege ? h('span', { class: 'gb-schild-pflege' }, icon('giesskanne', 20)) : null);
      if (b.t) schild.onclick = () => etappenBlatt(b.t, b.ti);
      else schild.onclick = () => gartenPlan();
      b.el = h('div', { class: 'gb', style: `z-index:${ebene[b.k]};margin-top:${-ueber * 100}%` }, schild);
      return b.el;
    });
    weg.replaceChildren(...elemente);
    // nur zeichnen, was in der Nähe des Bildschirms ist
    const nahe = new IntersectionObserver((eintraege) => {
      for (const e of eintraege) if (e.isIntersecting) zeichne(bereiche.find((b) => b.el === e.target));
    }, { rootMargin: '1400px 0px' });
    bereiche.forEach((b) => nahe.observe(b.el));
    beobachter.push(nahe);
    const groesse = new ResizeObserver(() => bereiche.forEach((b) => { if (b.gezeichnet && Math.round(b.el.clientWidth) !== b.gezeichnet) zeichne(b); }));
    groesse.observe(weg);
    beobachter.push(groesse);
    // Stationen der aktuellen Etappe sofort laden, dann zur aktuellen Station springen
    const eigener = bereiche.find((b) => b.t && naechste && b.t.id === naechste.themaId) || bereiche[0];
    zeichne(eigener);
    bereichLaden(eigener.meta, eigener.k).then(() => {
      if (aus) return;
      requestAnimationFrame(() => { springeZuMir(false); knoepfe(); });
    });
    springeZuMir(false);
    window.addEventListener('scroll', knoepfe, { passive: true });
  });

  return aufraeumen;
}
