// Chorlieder üben (Baustein D): die Liste der Lieder aus dem Repertoire. Ein einzelnes Lied: js/views/lied.js.
// Die Noten sind nicht öffentlich (ENTSCHEIDUNGEN.md, 26.11.2026), man sieht sie nur angemeldet. Eine eigene Anmeldung gibt
// es hier nicht, die App läuft als Ganzes über Konten (27.11.2026). Mit den Zettel-Liedern aus der Dirigenten-App
// (28.11.2026). Lieder der Woche: vorerst nicht (27.11.2026).
// Aufbau (Claudes Wahl, 23.12.2026, ENTSCHEIDUNGEN.md „Lieder-Bereich“): oben „Zuletzt geöffnet“ als Reihe zum Wischen,
// dann „Meine Lieder“, dann alle. Merken geht mit dem Stern gleich in der Liste.
import { h, icon, seitenKopf } from '../ui.js';
import { geheZu } from '../verlauf.js';
import { abmelden, lieder, filtere, meldung, HERKUNFT } from '../konto.js';
import { zuletztGeoeffnet, gemerkteLieder, istGemerkt, setzeGemerkt } from '../lieder/merken.js';

let suche = '';
let herkunft = null;

const ZULETZT = 6; // so viele zuletzt geöffnete Lieder stehen oben

// Stern zum Merken. beiWechsel: was die Seite danach neu zeigt. text: „Merken“ steht darunter (Lied-Seite).
export function sternKnopf(lied, { text = false, beiWechsel = () => {} } = {}) {
  const knopf = h('button', { class: 'stern-knopf', type: 'button' });
  const zeichne = () => {
    const an = istGemerkt(lied.kennung);
    knopf.setAttribute('aria-pressed', an ? 'true' : 'false');
    knopf.setAttribute('aria-label', `„${lied.titel}“ in „Meine Lieder“ merken`);
    knopf.replaceChildren(icon(an ? 'sternVoll' : 'stern', 24), text ? h('span', { 'aria-hidden': 'true' }, an ? 'Gemerkt' : 'Merken') : '');
  };
  knopf.onclick = () => {
    setzeGemerkt(lied.kennung, !istGemerkt(lied.kennung));
    zeichne();
    beiWechsel();
  };
  zeichne();
  return knopf;
}

export function fehlerBehandeln(e, wiederholen, zeile, liste) {
  // Anmeldung abgelaufen: zurück zur Anmeldung der App
  if (e.art === 'anmelden') {
    abmelden();
    geheZu('#/weg');
    return;
  }
  zeile.textContent = meldung(e);
  liste.replaceChildren(h('li', {}, h('button', { class: 'knopf zweit', type: 'button', onclick: wiederholen }, 'Noch einmal versuchen')));
}

export function zeigeLieder(wurzel) {
  // Eigener Reiter „Lieder“ seit 10.12.2026 (Claudes Wahl), deshalb ohne Rückweg. Die Erklärung steht hinter dem „?“.
  const kopf = seitenKopf({
    titel: 'Chorlieder',
    hilfe: {
      titel: 'Chorlieder',
      absaetze: [
        'Tippe auf ein Lied. Dort siehst du die Noten und kannst es anhören: mit allen Stimmen oder nur deine. Tipps zum Üben stehen dort oben rechts unter „Stimme“.',
        'Mit dem **Stern** rechts merkst du dir ein Lied. Es steht dann oben unter „Meine Lieder“.',
        'Du kannst auch nach einem Stichwort suchen, zum Beispiel „Trost“. Die Stichwörter stehen klein unter dem Titel.',
        'Vor dem Titel steht die Nummer im Chorliederbuch: **D** für deutsche Lieder, **R** für russische. Nummern mit **Z** sind Lieder, die nicht im Buch stehen, sondern auf einem eigenen Blatt (Zettel).',
        'Steht unter dem Titel „nur Noten“, kann die App dieses Lied noch nicht abspielen.',
      ],
    },
  });

  const liste = h('ul', { class: 'lieder-liste' });
  const eigene = h('div', { class: 'lieder-eigene', hidden: true });
  const zustandZeile = h('p', { class: 'sb-status', 'aria-live': 'polite' }, 'Lieder werden geladen …');
  const leer = h('div', { class: 'lieder-leer', hidden: true });
  const eingabe = h('input', { class: 'eingabe', type: 'search', enterkeyhint: 'search', placeholder: 'Nummer oder Titel', value: suche, 'aria-label': 'Lied suchen: Nummer, Titel oder Stichwort' });
  const filter = h('div', { class: 'sb-varianten' });
  let alle = [];

  // Eine Zeile: Das Lied führt zur Lied-Seite, der Stern merkt es. Nummer links, darunter klein das Stichwort.
  const liedZeile = (l, ausListe = true) => {
    const klein = [l.kategorie, l.anhoeren ? null : 'nur Noten'].filter(Boolean).join(' · ');
    return h(
      'li',
      { 'data-kennung': l.kennung },
      h(
        'a',
        { class: 'lied' + (l.zettel ? ' zettel' : ''), href: `#/ueben/lied/${l.id}` },
        h('span', { class: 'lied-kennung' }, l.kennung),
        h(
          'span',
          { class: 'lied-text' },
          h('span', { class: 'lied-titel' }, l.titel),
          klein || l.zettel ? h('span', { class: 'lied-kategorie' }, l.zettel ? h('span', { class: 'lied-marke' }, 'Zettel') : null, klein || null) : null
        )
      ),
      sternKnopf(l, { beiWechsel: () => nachStern(l, ausListe) })
    );
  };
  const karte = (l) =>
    h('a', { class: 'lied-karte' + (l.zettel ? ' zettel' : ''), href: `#/ueben/lied/${l.id}` }, h('span', { class: 'lied-kennung' }, l.kennung), h('span', { class: 'lied-titel' }, l.titel));

  const fuelleEigene = () => {
    const finde = (kennungen) => kennungen.map((k) => alle.find((l) => l.kennung === k)).filter(Boolean);
    const zuletzt = finde(zuletztGeoeffnet()).slice(0, ZULETZT);
    const meine = finde(gemerkteLieder());
    const titel = (t) => h('h2', { class: 'abschnitt' }, t);
    // Nur ohne Suche und Filter, damit die Trefferliste oben steht
    eigene.hidden = !alle.length || !!suche.trim() || herkunft != null;
    eigene.replaceChildren(
      ...(zuletzt.length ? [titel('Zuletzt geöffnet'), h('div', { class: 'lieder-reihe' }, ...zuletzt.map(karte))] : []),
      titel('Meine Lieder'),
      meine.length
        ? h('ul', { class: 'lieder-liste meine' }, ...meine.map((l) => liedZeile(l, false)))
        : h('p', { class: 'lieder-merken' }, icon('stern', 20), h('span', {}, 'Tippe bei einem Lied auf den Stern. Dann steht es hier.')),
      titel(`Alle ${alle.length} Lieder`)
    );
  };
  const fuelle = () => {
    const treffer = filtere(alle, suche, herkunft);
    liste.replaceChildren(...treffer.map((l) => liedZeile(l)));
    liste.hidden = !treffer.length;
    const gefiltert = !!suche.trim() || herkunft != null;
    zustandZeile.textContent = gefiltert && treffer.length ? `${treffer.length} ${treffer.length === 1 ? 'Lied' : 'Lieder'}` : '';
    zustandZeile.hidden = !zustandZeile.textContent;
    leer.hidden = !alle.length || !!treffer.length;
    leer.replaceChildren(
      h('p', {}, suche.trim() ? `Kein Lied zu „${suche.trim()}“ gefunden.` : 'Hier gibt es noch keine Lieder.'),
      h('button', { class: 'knopf zweit', type: 'button', onclick: () => { suche = eingabe.value = ''; herkunft = null; zeichneFilter(); fuelle(); } }, 'Alle Lieder zeigen')
    );
    fuelleEigene();
  };
  // Nach dem Merken wächst oder schrumpft „Meine Lieder“ über der Liste: Die Zeile unter dem Finger bleibt, wo sie ist
  const nachStern = (l, ausListe) => {
    const zeile = () => liste.querySelector(`[data-kennung="${l.kennung}"]`);
    const vorher = zeile()?.getBoundingClientRect().top;
    if (!ausListe) zeile()?.querySelector('.stern-knopf').replaceWith(sternKnopf(l, { beiWechsel: () => nachStern(l, true) }));
    fuelleEigene();
    if (ausListe && vorher != null) window.scrollBy(0, zeile().getBoundingClientRect().top - vorher);
  };
  const zeichneFilter = () =>
    filter.replaceChildren(
      ...HERKUNFT.map(([wert, text]) =>
        h('button', { type: 'button', class: 'chip' + (herkunft === wert ? ' an' : ''), 'aria-pressed': herkunft === wert ? 'true' : 'false', onclick: () => { herkunft = wert; zeichneFilter(); fuelle(); } }, text)
      )
    );
  zeichneFilter();
  eingabe.addEventListener('input', () => {
    suche = eingabe.value;
    fuelle();
    // Die Treffer stehen oben, auch wenn man beim Tippen weit unten in der Liste war
    window.scrollTo({ top: 0 });
  });

  wurzel.replaceChildren(h('section', { class: 'seite seite-lieder' }, ...kopf, h('div', { class: 'lieder-filter' }, eingabe, filter), eigene, zustandZeile, liste, leer));

  const lade = () =>
    lieder()
      .then((d) => {
        alle = d.lieder;
        fuelle();
      })
      .catch((e) => fehlerBehandeln(e, () => zeigeLieder(wurzel), zustandZeile, liste));
  lade();
}
