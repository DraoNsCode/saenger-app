// Chorlieder üben (Baustein D): die Liste der Lieder aus dem Repertoire. Ein einzelnes Lied: js/views/lied.js.
// Die Noten sind nicht öffentlich (ENTSCHEIDUNGEN.md, 26.11.2026), man sieht sie nur angemeldet. Eine eigene Anmeldung gibt
// es hier nicht, die App läuft als Ganzes über Konten (27.11.2026). Mit den Zettel-Liedern aus der Dirigenten-App
// (28.11.2026). Lieder der Woche: vorerst nicht (27.11.2026).
// Aufbau (Claudes Wahl, 23.12.2026, ENTSCHEIDUNGEN.md „Lieder-Bereich“): oben „Zuletzt geöffnet“ als kleine Notenblätter,
// am PC auf der Bühne neben der Liste (25.12.2026), dann „Meine Lieder“, dann alle. Merken geht mit dem Stern gleich in der Liste.
import { h, icon, seitenKopf, bogen } from '../ui.js';
import { geheZu } from '../verlauf.js';
import { abmelden, lieder, liederVomGeraet, holeAufsGeraet, filtere, meldung, HERKUNFT } from '../konto.js';
import { zuletztGeoeffnet, gemerkteLieder, istGemerkt, setzeGemerkt } from '../lieder/merken.js';

let suche = '';
let herkunft = null;

const ZULETZT = 3; // so viele zuletzt geöffnete Lieder stehen oben, bis 25.12.2026 sechs zum Wischen
const BREIT = globalThis.matchMedia?.('(min-width: 1000px)');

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
    holeAufsGeraet(); // „Meine Lieder“ gehen auch ohne Internet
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
  const buehne = h('div', { class: 'lieder-buehne' });
  // Eigener Reiter „Lieder“ seit 10.12.2026 (Claudes Wahl), deshalb ohne Rückweg. Die Erklärung steht hinter dem „?“.
  const kopf = seitenKopf({
    titel: 'Chorlieder',
    vogel: 'lieder',
    dazu: [buehne],
    hilfe: {
      titel: 'Chorlieder',
      absaetze: [
        'Tippe auf ein Lied. Dort siehst du die Noten und kannst es anhören: mit allen Stimmen oder nur deine. Tipps zum Üben stehen dort oben rechts unter „Stimme“.',
        'Mit dem **Stern** rechts merkst du dir ein Lied. Es steht dann oben unter „Meine Lieder“.',
        'Deine Lieder mit Stern und die zuletzt geöffneten funktionieren auch **ohne Internet**. Die App speichert sie von selbst auf deinem Gerät.',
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
  let ohneNetz = false; // die Liste kommt vom Gerät: Was nicht gespeichert ist, lässt sich nicht öffnen
  const ohneNetzZeile = h('p', { class: 'lieder-offline', hidden: true, role: 'status' }, 'Keine Verbindung. Blasse Lieder kannst du gerade nicht öffnen.');
  const fern = (l) => (ohneNetz && !l.aufGeraet ? ' fern' : '');

  // Eine Zeile: Das Lied führt zur Lied-Seite, der Stern merkt es. Nummer links, darunter klein das Stichwort.
  const liedZeile = (l, ausListe = true) => {
    const klein = [l.kategorie, l.anhoeren ? null : 'nur Noten', fern(l) ? 'braucht Internet' : null].filter(Boolean).join(' · ');
    return h(
      'li',
      { 'data-kennung': l.kennung },
      h(
        'a',
        { class: 'lied' + (l.zettel ? ' zettel' : '') + fern(l), href: `#/ueben/lied/${l.id}` },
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
    h('a', { class: 'lied-karte' + (l.zettel ? ' zettel' : '') + fern(l), href: `#/ueben/lied/${l.id}` }, h('span', { class: 'lied-titel' }, l.titel), h('span', { class: 'lied-noten-bild', 'aria-hidden': 'true' }), h('span', { class: 'lied-kennung' }, l.kennung));

  const fuelleEigene = () => {
    const finde = (kennungen) => kennungen.map((k) => alle.find((l) => l.kennung === k)).filter(Boolean);
    const zuletzt = finde(zuletztGeoeffnet()).slice(0, ZULETZT);
    const meine = finde(gemerkteLieder());
    const titel = (t) => h('h2', { class: 'abschnitt' }, t);
    // Nur ohne Suche und Filter, damit die Trefferliste oben steht
    eigene.hidden = !alle.length || !!suche.trim() || herkunft != null;
    const blaetter = zuletzt.length ? h('div', { class: 'lieder-zuletzt' }, titel('Zuletzt geöffnet'), h('div', { class: 'lieder-reihe' }, ...zuletzt.map(karte))) : '';
    buehne.replaceChildren(BREIT?.matches ? blaetter : '');
    eigene.replaceChildren(
      BREIT?.matches ? '' : blaetter,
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

  wurzel.replaceChildren(h('section', { class: 'seite seite-lieder' }, kopf, bogen(h('div', { class: 'lieder-filter' }, eingabe, filter), ohneNetzZeile, eigene, zustandZeile, liste, leer)));

  // Die Liste vom Gerät steht sofort da, die aus dem Netz ersetzt sie, wenn sich etwas geändert hat
  let gezeigt = '';
  let fertig = false;
  const uebernimm = (d) => {
    const neu = !!d.vomGeraet && fertig;
    const inhalt = JSON.stringify([neu, d.lieder.map((l) => [l.id, l.kennung, l.titel, l.kategorie, !!l.anhoeren, neu && l.aufGeraet])]);
    alle = d.lieder;
    ohneNetz = neu;
    ohneNetzZeile.hidden = !ohneNetz;
    if (inhalt === gezeigt) return;
    gezeigt = inhalt;
    fuelle();
  };
  const lade = () =>
    lieder()
      .then((d) => {
        fertig = true;
        uebernimm(d);
        // Langsames Netz statt keinem: bald noch einmal nachsehen
        if (d.vomGeraet && navigator.onLine) setTimeout(() => liste.isConnected && ohneNetz && lade(), 8000);
      })
      .catch((e) => {
        fertig = true;
        fehlerBehandeln(e, () => zeigeLieder(wurzel), zustandZeile, liste);
      });
  liederVomGeraet()
    .then((d) => d && !fertig && uebernimm(d))
    .catch(() => {});
  lade();
  const wiederDa = () => ohneNetz && lade();
  window.addEventListener('online', wiederDa);
  BREIT?.addEventListener('change', fuelleEigene);
  return () => {
    window.removeEventListener('online', wiederDa);
    BREIT?.removeEventListener('change', fuelleEigene);
  };
}
