// Neuer Lernweg zum Ausprobieren (#/neu, seit 16.12.2026). Schlichte Listen ohne Gartenbild: Der gezeichnete Garten
// passt nicht zu den neuen Themen und wird später vielleicht neu gezeichnet (Daniel, 16.12.2026: „Beachte diesen nicht“).
// Alles ist offen, damit Daniel jede Station prüfen kann. Der bisherige Weg mit dem Garten steht weiter unter #/weg.
import { h, icon, seitenKopf } from '../ui.js';
import { zustand, planStand } from '../speicher.js';
import { PLAN, TEILE, planThema, pflichtStationen, freieZu, HILFE_AB } from '../lernplan/plan.js';
import { wissenBlatt, wissenKarten } from '../lernplan/runde.js';

const geschafft = (s) => planStand(s.id).geschafft;

const VORSCHAU = {
  titel: 'Der neue Lernweg',
  absaetze: [
    'Das ist eine Vorschau. Zum Ausprobieren ist alles offen, du kannst überall anfangen.',
    'Die Stationen mit Nummer gehören zum Weg. Die Zeilen darunter sind freiwillig.',
    'Dein Fortschritt im Garten bleibt davon unberührt.',
  ],
};

function balken(f) {
  return h('span', { class: 'themen-balken', role: 'img', 'aria-label': `${f.fertig} von ${f.gesamt} geschafft` }, h('span', { style: `width:${Math.round((f.fertig / f.gesamt) * 100)}%` }));
}

function stand(t) {
  const weg = t.stationen.filter((s) => !s.freiwillig);
  return { fertig: weg.filter(geschafft).length, gesamt: weg.length };
}

export function zeigeLernplan(wurzel) {
  const teile = TEILE.map((teil) =>
    h(
      'section',
      { class: 'lp-teil' },
      h('h2', { class: 'abschnitt' }, teil.titel),
      h('p', { class: 'lp-teil-satz' }, teil.satz),
      h(
        'ol',
        { class: 'themen-liste' },
        ...PLAN.filter((t) => t.teil === teil.id).map((t) => {
          const f = stand(t);
          return h(
            'li',
            {},
            h(
              'a',
              { class: 'themen-eintrag', href: `#/neu/thema/${t.id}` },
              h('span', { class: 'lp-nr', 'aria-hidden': 'true' }, String(PLAN.indexOf(t) + 1)),
              h('span', { class: 'themen-text' }, h('strong', {}, t.titel), h('span', {}, t.ziel), f.fertig ? balken(f) : null),
              h('span', { class: 'themen-pfeil', 'aria-hidden': 'true' }, f.fertig === f.gesamt ? icon('haken', 20) : icon('weiter', 20))
            )
          );
        })
      )
    )
  );
  wurzel.replaceChildren(
    h('section', { class: 'seite seite-themen seite-lernplan' }, ...seitenKopf({ titel: 'Der neue Lernweg', zeile: 'Vorschau, alles ist offen', hilfe: VORSCHAU }), ...teile)
  );
}

function stationZeile(s, nr) {
  const st = planStand(s.id);
  const klein = [];
  if (s.ab) klein.push(h('small', {}, `Erscheint auf dem Weg erst mit „${planThema(s.ab).titel}“`));
  if (st.versuche && !st.geschafft) klein.push(h('small', {}, `Bisher ${st.beste} von ${st.gesamt} richtig`));
  return h(
    'a',
    { class: `lp-station ${s.freiwillig ? 'frei' : 'pflicht'}${st.geschafft ? ' geschafft' : ''}`, href: `#/neu/station/${s.id}` },
    nr ? h('span', { class: 'lp-nr', 'aria-hidden': 'true' }, nr) : null,
    h('span', { class: 'lp-station-text' }, h('strong', {}, s.titel), h('span', {}, s.was), ...klein),
    h('span', { class: 'station-marke' }, st.geschafft ? icon('haken', 18) : null, h('span', { class: 'sr' }, st.geschafft ? 'Geschafft' : 'Noch offen'))
  );
}

export function zeigeLernplanThema(wurzel, id) {
  const t = planThema(id);
  if (!t) {
    location.replace('#/neu');
    return;
  }
  const k = { stimme: zustand().stimme || 'S' };
  const index = PLAN.indexOf(t);
  const nachbar = PLAN[index + 1];
  const karten = pflichtStationen(t).map((s, i) => {
    const erklaert = wissenKarten(s, k).length;
    const hilfe = planStand(s.id).daneben >= HILFE_AB && !geschafft(s);
    return h(
      'li',
      { class: 'lp-gruppe' },
      stationZeile(s, String(i + 1)),
      erklaert || hilfe
        ? h(
            'div',
            { class: 'lp-neben' },
            erklaert ? h('button', { class: 'text-knopf', type: 'button', onclick: () => wissenBlatt(s, k) }, 'Kurz erklärt') : null,
            hilfe ? h('a', { class: 'text-knopf', href: `#/neu/hilfe/${s.id}` }, 'Mit Hilfe üben') : null
          )
        : null,
      h('p', { class: 'lp-frei-titel' }, 'Freiwillig'),
      ...freieZu(s).map((f) => stationZeile(f))
    );
  });
  const gemischt = t.stationen.find((s) => s.mischung);
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-thema seite-lernplan' },
      ...seitenKopf({ titel: t.titel, zurueck: ['#/neu', 'Der neue Lernweg'], zeile: `Thema ${index + 1} von ${PLAN.length}` }),
      h('p', { class: 'lp-ziel' }, t.ziel),
      h('ol', { class: 'lp-gruppen' }, ...karten, h('li', { class: 'lp-gruppe' }, stationZeile(gemischt, icon('haken', 18)))),
      nachbar ? h('p', { class: 'lp-weiter' }, h('a', { class: 'knopf zweit breit', href: `#/neu/thema/${nachbar.id}` }, `Nächstes Thema: ${nachbar.titel}`)) : null
    )
  );
}
