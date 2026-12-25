// Der Weg als Liste (#/liste): alle 14 Themen von oben nach unten, das eigene ist aufgeklappt. Vom 17. bis 23.12.2026 war
// sie der erste Reiter, seitdem steht dort der gemalte Garten (js/views/garten.js). Sie bleibt als Überblick erreichbar,
// über die Zeile oben im Garten. Das Blatt einer Station (stationBlatt) und die Zeilen (wegStation) nutzt der Garten mit.
import { h, icon, kanne, blatt, seitenKopf, bogen, abschnitt } from '../ui.js';
import { THEMEN, TEILE, thema, wegStationen, freieZu, aufgabenZahl, noetigeRichtige, HILFE_AB } from '../lernplan/plan.js';
import { wissenBlatt, wissenKarten } from '../lernplan/runde.js';
import { zustand, stationStand, stationGeschafft, stationOffen, stationSichtbar, naechsteStation, wegFortschritt, themaGeschafft } from '../speicher.js';
import { themaStand, naechsterVorschlag, grundText } from '../gezielt.js';

export function balken(f, beschriftung) {
  return h('span', { class: 'themen-balken', role: 'img', 'aria-label': beschriftung }, h('span', { style: `width:${Math.round((f.geschafft / f.gesamt) * 100)}%` }));
}

// Nummer eines Themas. art: 'geschafft', 'jetzt' oder 'zu'
export const themaNummer = (t, art = 'geschafft') => h('span', { class: `lp-nr ${art}`, 'aria-hidden': 'true' }, String(THEMEN.indexOf(t) + 1));

const giesskanne = () => h('span', { class: 'gb-pflege', role: 'img', 'aria-label': 'zum Wiederholen' }, kanne('klein'));

// Stationen zum Wiederholen in einem Thema: Id -> Grund als Text, bei „Alles gemischt“ das Auffrischen des Themas
export const pflegeIn = (t) => new Map(themaStand(t).pflege.map((p) => [p.station.id, grundText(p).replace(/^./, (x) => x.toLowerCase())])); // steht hinter einem Doppelpunkt

export function stationBlatt(s) {
  const t = thema(s.themaId);
  const st = stationStand(s.id);
  const pflege = pflegeIn(t);
  const k = { stimme: zustand().stimme };
  const anzahl = aufgabenZahl(s);
  let zu;
  const teile = [
    h('p', { class: 'blatt-ueber' }, `Thema ${THEMEN.indexOf(t) + 1}: ${t.titel}`),
    h('h2', { class: 'blatt-titel' }, s.titel),
    h('p', {}, `${s.was} ${anzahl} Aufgaben.`),
  ];
  if (!stationOffen(s.id)) {
    const n = naechsteStation();
    teile.push(
      h('p', { class: 'blatt-hinweis' }, 'Diese Station öffnet sich, wenn du die Stationen davor geschafft hast.'),
      h('div', { class: 'knopfreihe' }, h('a', { class: 'knopf haupt', href: `#/station/${n.id}`, onclick: () => zu() }, 'Zur nächsten offenen Station'))
    );
  } else {
    if (st.geschafft) teile.push(h('p', { class: 'blatt-hinweis' }, `Geschafft. Bestes Ergebnis: ${st.beste} von ${st.gesamt}.`));
    else teile.push(h('p', { class: 'blatt-hinweis' }, `Ab ${noetigeRichtige(anzahl)} richtigen Antworten ist die Station geschafft.`));
    if (pflege.has(s.id)) teile.push(h('p', { class: 'blatt-hinweis gb-pflege-hinweis' }, kanne('klein'), `${s.mischung ? 'Zum Auffrischen' : 'Zum Wiederholen'}: ${pflege.get(s.id)}.`));
    teile.push(
      h(
        'div',
        { class: 'knopfreihe' },
        wissenKarten(s, k).length ? h('button', { class: 'knopf zweit', type: 'button', onclick: () => wissenBlatt(s, k) }, 'Kurz erklärt') : null,
        h('a', { class: 'knopf haupt', href: `#/station/${s.id}`, onclick: () => zu() }, st.geschafft ? 'Noch einmal üben' : 'Los geht’s')
      )
    );
    if (!st.geschafft && st.daneben >= HILFE_AB) teile.push(h('p', { class: 'weg-hilfe' }, h('a', { class: 'text-knopf', href: `#/hilfe/${s.id}`, onclick: () => zu() }, 'Mit Hilfe üben')));
    const freie = s.mischung ? [] : freieZu(s).filter((f) => stationSichtbar(f.id));
    if (freie.length) teile.push(freiwilligTeil(freie, pflege, () => zu()));
  }
  zu = blatt(h('div', { class: 'blatt-inhalt' }, ...teile));
}

// Freiwillige Stationen im Blatt ihrer Pflichtstation: offen, sobald diese geschafft ist
function freiwilligTeil(freie, pflege, schliessen) {
  const offen = freie.some((f) => stationOffen(f.id));
  return h(
    'div',
    { class: 'freiwillig' },
    h('h3', {}, 'Freiwillig'),
    h('p', { class: 'blatt-hinweis' }, offen ? 'Um auf dem Weg weiterzukommen, brauchst du diese Übungen nicht.' : 'Wenn du diese Station geschafft hast, gibt es hier weitere Übungen dazu.'),
    offen
      ? h(
          'ul',
          { class: 'freiwillig-liste' },
          ...freie.map((f) =>
            h(
              'li',
              {},
              h(
                'a',
                { class: 'freiwillig-eintrag', href: `#/station/${f.id}`, onclick: schliessen },
                h('span', { class: 'lp-station-text' }, h('strong', {}, f.titel), h('span', {}, f.was)),
                pflege.has(f.id) ? giesskanne() : null,
                stationGeschafft(f.id) ? h('span', { class: 'weg-fertig' }, icon('haken', 20), h('span', { class: 'sr' }, 'Geschafft')) : null
              )
            )
          )
        )
      : null
  );
}

// Eine Station auf dem Weg: Punkt auf der Linie, Titel, darunter bei geschafften die freiwilligen. vorher: vor dem Öffnen
// des Blatts aufrufen (im Garten das Blatt des Themas schließen)
export function wegStation(s, naechste, pflege, vorher = null) {
  const art = stationGeschafft(s.id) ? 'geschafft' : naechste === s ? 'jetzt' : stationOffen(s.id) ? 'offen' : 'zu';
  const freie = s.mischung ? [] : freieZu(s).filter((f) => stationSichtbar(f.id));
  const fertig = freie.filter((f) => stationGeschafft(f.id)).length;
  const zeile = {
    geschafft: freie.length ? `Freiwillig: ${fertig} von ${freie.length} geschafft` : 'Geschafft',
    jetzt: 'Als Nächstes',
    offen: 'Offen',
    zu: 'Noch nicht offen',
  }[art];
  return h(
    'li',
    {},
    h(
      'button',
      {
        class: `weg-station ${art}`,
        type: 'button',
        onclick: () => {
          if (vorher) vorher();
          stationBlatt(s);
        },
      },
      h('span', { class: 'weg-punkt', 'aria-hidden': 'true' }, art === 'geschafft' ? icon('haken', 18) : null),
      h('span', { class: 'weg-text' }, h('strong', {}, s.titel), h('small', {}, art === 'geschafft' && freie.length ? h('span', { class: 'sr' }, 'Geschafft. ') : null, zeile)),
      [s, ...freie].some((x) => pflege.has(x.id)) ? giesskanne() : null
    )
  );
}

// Was die Gießkanne heißt, in jeder Hilfe gleich
export const KANNE_HILFE =
  '**Gießkanne:** Hier lohnt es sich, wieder einmal zu üben. Bei „Alles gemischt“ frischst du ein ganzes Thema auf, weil du diese Runde seit einigen Wochen nicht geübt hast. Eine einzelne Übung hattest du schon geschafft, aber beim letzten Mal hat sie nicht geklappt. Sie bleibt trotzdem geschafft.';

const HILFE = {
  titel: 'Dein Weg',
  absaetze: [
    'Der Weg führt dich durch 14 Themen. Tippe auf eine Station, um zu sehen, worum es geht, und um zu üben.',
    'Die Stationen öffnen sich nacheinander. Zu jeder gibt es freiwillige Übungen. Du findest sie, wenn du auf eine geschaffte Station tippst.',
    KANNE_HILFE,
  ],
};

export function zeigeListe(wurzel) {
  const naechste = naechsteStation();
  const f = wegFortschritt();
  const teile = TEILE.map((teil) =>
    h(
      'section',
      { class: 'lp-teil' },
      abschnitt(teil.titel),
      h('p', { class: 'lp-teil-satz' }, teil.satz),
      ...THEMEN.filter((t) => t.teil === teil.id).map((t) => {
        const hier = naechste?.themaId === t.id;
        const stand = wegFortschritt(t);
        const pflege = pflegeIn(t);
        const text = `${stand.geschafft} von ${stand.gesamt} Stationen geschafft`;
        return h(
          'details',
          { class: `weg-thema${hier ? ' hier' : ''}`, open: hier },
          h(
            'summary',
            {},
            themaNummer(t, themaGeschafft(t.id) ? 'geschafft' : hier ? 'jetzt' : 'zu'),
            h('span', { class: 'themen-text' }, h('strong', {}, t.titel), h('span', {}, t.ziel), stand.geschafft ? balken(stand, text) : null),
            pflege.size ? giesskanne() : null
          ),
          h('ol', { class: 'weg-linie' }, ...wegStationen(t).map((s) => wegStation(s, naechste, pflege)))
        );
      })
    )
  );
  const vorschlag = naechste ? null : naechsterVorschlag();
  const knopf = naechste ? [`#/station/${naechste.id}`, `Weiter: ${naechste.titel}`] : vorschlag ? [`#/heute/${vorschlag.station.id}`, 'Heute üben'] : ['#/themen', 'Zu den Themen'];
  wurzel.replaceChildren(
    h('section', { class: 'seite seite-weg' }, seitenKopf({ titel: 'Dein Weg', zurueck: ['#/weg', 'Zum Garten'], zeile: `${f.geschafft} von ${f.gesamt} Stationen geschafft`, hilfe: HILFE, vogel: 'hoch' }), bogen(...teile)),
    h('div', { class: 'weiter-leiste' }, h('a', { class: 'knopf haupt breit', href: knopf[0] }, knopf[1]))
  );
  // Zum eigenen Thema springen, sobald man nicht mehr ganz am Anfang ist (nach dem Sprung nach oben in js/app.js)
  const hier = wurzel.querySelector('.weg-thema.hier');
  if (hier && f.geschafft) requestAnimationFrame(() => window.scrollTo({ top: Math.max(0, hier.getBoundingClientRect().top + window.scrollY - 16) }));
}
