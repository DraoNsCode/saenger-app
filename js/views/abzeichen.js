// Reiter „Ich“, Teil „Fundstücke“ (bis 08.12.2026 eigener Reiter „Abzeichen“, dann „Fundstücke“): die Gartenscheune (Baustein F, Aussehen OPTIK.md „Abzeichen in Worten“, von Daniel angenommen
// am 01.12.2026). Zwei gemalte Regale, die Fundstücke stellt der Code auf ihre Plätze. Antippen zeigt darunter eine
// Karte: was es ist, wofür es das gibt und wann. Noch nicht Gefundenes ist ein leerer Platz.
import { h, ichUmschalter, seitenKopf, abschnitt } from '../ui.js';
import { alleFunde, neueFunde, BILDER } from '../abzeichen.js';
import { zustand, aendere } from '../speicher.js';

// Lage der Bretter im Regalbild (garten/fundstuecke/regal.webp) in Prozent: Oberkante jedes Bretts, Mitte jeder Spalte.
// Auf einem Brett stehen drei, bei mehr als zwölf Fundstücken vier (14 Themen und die Glocke).
const BODEN = [33.2, 51.5, 70, 88.6];
const SPALTEN = { 3: [29, 50, 71], 4: [23, 41, 59, 77] };

export function datumText(iso) {
  const [j, m, t] = iso.split('-');
  return `${Number(t)}.${Number(m)}.${j}`;
}

// Ein Fundstück als Bild, mehrere Stufen nebeneinander
export function fundBild(f, anzahl = Math.max(1, f.anzahl)) {
  return h(
    'span',
    { class: `fund-bild n${anzahl}`, 'aria-hidden': 'true' },
    ...Array.from({ length: anzahl }, () => h('img', { src: BILDER + f.bild + '.webp', alt: '', loading: 'lazy', decoding: 'async' }))
  );
}

// Die Stufen eines Fundstücks: erreicht mit Datum, sonst der Stand
export function stufenListe(f) {
  return h(
    'ul',
    { class: 'fund-stufen' },
    ...f.stufen.map((s) =>
      h(
        'li',
        { class: s.erreicht ? 'an' : '' },
        h('span', { class: 'fund-haken', 'aria-hidden': 'true' }, s.erreicht ? '✓' : ''),
        h(
          'span',
          {},
          s.text,
          h('small', {}, s.erreicht ? (s.datum ? `Gefunden am ${datumText(s.datum)}` : 'Gefunden') : s.soll != null ? `Bisher ${s.ist} von ${s.soll}` : 'Noch nicht')
        )
      )
    )
  );
}

function karteInhalt(f) {
  const gefunden = f.anzahl > 0;
  return [
    gefunden ? fundBild(f, 1) : h('span', { class: 'fund-leer', 'aria-hidden': 'true' }),
    h(
      'div',
      { class: 'fund-text' },
      h('h3', {}, gefunden ? f.name : 'Noch nicht gefunden'),
      gefunden && f.satz ? h('p', {}, f.satz) : null,
      stufenListe(f)
    ),
  ];
}

function regalAnsicht(r, karte, neu) {
  const spalten = SPALTEN[r.funde.length > 12 ? 4 : 3];
  const plaetze = r.funde.map((f, i) => {
    const gefunden = f.anzahl > 0;
    const knopf = h(
      'button',
      {
        type: 'button',
        class: 'fund-platz' + (gefunden ? '' : ' leer') + (neu.has(f.id) ? ' neu' : ''),
        style: { left: `${spalten[i % spalten.length]}%`, top: `${BODEN[Math.floor(i / spalten.length)] - 13}%` },
        'aria-label': gefunden ? `${f.name}${f.stufen.length > 1 ? `, ${f.anzahl} von ${f.stufen.length}` : ''}` : 'Leerer Platz, noch nicht gefunden',
        onclick: () => {
          karte.replaceChildren(...karteInhalt(f));
          karte.hidden = false;
          for (const p of knopf.parentElement.children) p.classList.toggle('gewaehlt', p === knopf);
          karte.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        },
      },
      gefunden ? fundBild(f) : null
    );
    return knopf;
  });
  return h('div', { class: 'regal' + (spalten.length === 4 ? ' eng' : ''), style: { backgroundImage: `url("${BILDER}regal.webp")` } }, ...plaetze);
}

export function zeigeAbzeichen(wurzel) {
  // Was sich aus dem Fortschritt ergibt, aber noch nicht eingetragen ist (etwa aus der Zeit vor der Scheune), eintragen
  neueFunde();
  const regale = alleFunde();
  const z = zustand();
  const alle = regale.flatMap((r) => r.funde);
  const gefunden = alle.filter((f) => f.anzahl > 0).length;
  // Neu seit dem letzten Besuch in der Scheune: leuchtet einmal auf
  const neu = new Set(alle.filter((f) => f.anzahl > 0 && !z.gesehen['scheune-' + f.id + '-' + f.anzahl]).map((f) => f.id));
  if (neu.size) aendere((s) => alle.forEach((f) => f.anzahl > 0 && (s.gesehen['scheune-' + f.id + '-' + f.anzahl] = true)));

  // Seit 10.12.2026 (ENTSCHEIDUNGEN.md „Fünf Störungen“): Die Texte der Regale stehen hinter dem „?“, auf der Seite
  // gleich die Regale. Der Umschalter oben sagt, wo man ist; der Titel bleibt für Vorlesehilfen.
  const abschnitte = regale.map((r) => {
    const karte = h('div', { class: 'fund-karte', hidden: true, 'aria-live': 'polite' });
    return h('section', { class: 'scheune-regal' }, abschnitt(r.titel), regalAnsicht(r, karte, neu), karte);
  });
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-scheune' },
      ichUmschalter('fundstuecke'),
      ...seitenKopf({
        titel: 'Fundstücke',
        versteckt: true,
        zeile: gefunden ? `${gefunden} von ${alle.length} Plätzen in der Gartenscheune belegt · tippe einen an` : 'Die Gartenscheune ist noch leer. Tippe auf einen Platz, um zu sehen, wofür es etwas gibt.',
        hilfe: {
          titel: 'Fundstücke',
          absaetze: [
            'In der Gartenscheune sammelst du Fundstücke für das, was du geschafft hast. Tippe auf einen Platz, um zu sehen, wofür es etwas gibt.',
            ...regale.map((r) => `**${r.titel}:** ${r.text}`),
          ],
        },
      }),
      ...abschnitte
    )
  );
}
