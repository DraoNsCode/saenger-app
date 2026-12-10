// Themen: gezielt üben nach dem Weg (Baustein J). Festgelegt (ENTSCHEIDUNGEN.md, „Gezielt üben nach dem Weg“, 19.11.2026):
// Richtung 3 (Ausbau und Pflege), keine Auswahl nach Leicht, Mittel und Schwer, Üben hier zählt für den Garten.
// Claudes Wahl (19.11.2026): Ein Thema ist frei, sobald seine Etappe geschafft ist; die Liste zeigt alle Themen,
// gesperrte sichtbar. Umgesetzt am 07.12.2026, dazu Claudes Wahl (ENTSCHEIDUNGEN.md, „Gezielt üben: Umsetzung“):
// - Oben „Heute üben“: ein Vorschlag der App über alle freien Themen (Reihenfolge in js/gezielt.js).
// - Je Thema der Fortschritt (jede Station zählt gleich) und je Übung ihre Stationen, benannt nach ihrem Inhalt.
//   Man wählt selbst eine Station; die Runde zählt wie auf dem Weg (#/frei/<station>).
import { h, icon } from '../ui.js';
import { THEMEN, thema, verfuegbar, uebungenImThema } from '../lernweg.js';
import { zustand, etappeErreicht, stationSichtbar, naechsteStation } from '../speicher.js';
import { themaFrei, themaFortschritt, themaStand, vorschlaege, GRUND } from '../gezielt.js';
import { fundDerEtappe } from '../abzeichen.js';
import { UEBUNGEN } from '../uebungen/index.js';
import { zeigeErklaerung } from '../runde.js';
import { fundBild, stufenListe } from './abzeichen.js';

function balken(f, beschriftung) {
  return h(
    'span',
    { class: 'themen-balken', role: 'img', 'aria-label': beschriftung },
    h('span', { style: `width:${f.gesamt ? Math.round((f.geschafft / f.gesamt) * 100) : 0}%` })
  );
}

// Pflege gilt je Übung und schlägt je Übung eine Station vor, gezählt werden also Stationen (wie in der Themenseite)
function wiederholenText(n) {
  return n === 1 ? '1 Station zum Wiederholen' : `${n} Stationen zum Wiederholen`;
}

// „Heute üben“: der erste Vorschlag der App, ein Knopf, darunter, was danach noch ansteht
function heuteKarte() {
  const frei = THEMEN.some((t) => verfuegbar(t) && themaFrei(t.id));
  const kopf = h('h2', {}, 'Heute üben');
  if (!frei) {
    return h(
      'div',
      { class: 'heute-karte leer' },
      kopf,
      h('p', {}, 'Sobald du die erste Etappe im Garten geschafft hast, schlägt dir die App hier vor, was du wiederholen und ausbauen kannst.')
    );
  }
  const v = vorschlaege();
  if (!v.length) {
    const text = naechsteStation()
      ? 'In deinen freien Themen ist alles geschafft und nichts ist lange her. Auf dem Weg im Garten geht es weiter.'
      : 'Gerade steht nichts an: Alles ist geschafft und nichts ist lange her. Schau in ein paar Tagen wieder vorbei.';
    return h('div', { class: 'heute-karte leer' }, kopf, h('p', {}, text));
  }
  const s = v[0].station;
  const u = UEBUNGEN[s.uebung];
  const offen = v.filter((x) => x.grund === 'ausbau').length;
  const pflege = v.length - offen;
  const teile = [];
  if (offen) teile.push(offen === 1 ? '1 freiwillige Station noch offen' : `${offen} freiwillige Stationen noch offen`);
  if (pflege) teile.push(wiederholenText(pflege));
  return h(
    'div',
    { class: 'heute-karte' },
    kopf,
    h('p', { class: 'heute-was' }, h('strong', {}, s.titel), h('span', {}, u.stufen[s.stufe])),
    h('p', { class: 'heute-grund' }, `${thema(s.themaId).titel} · ${GRUND[v[0].grund]}`),
    h('a', { class: 'knopf haupt breit', href: `#/heute/${s.id}` }, 'Los'),
    h('p', { class: 'heute-mehr' }, `Insgesamt: ${teile.join(', ')}. Nach jeder Runde schlägt die App das Nächste vor.`)
  );
}

export function zeigeThemen(wurzel) {
  const liste = h('ol', { class: 'themen-liste' });
  THEMEN.forEach((t, ti) => {
    const gebaut = verfuegbar(t);
    const frei = gebaut && themaFrei(t.id);
    // Das Fundstück der Etappe aus der Gartenscheune, so oft wie gefunden (Baustein F)
    const fund = gebaut ? fundDerEtappe(t.id) : null;
    const text = [h('strong', {}, t.titel)];
    if (frei) {
      const f = themaFortschritt(t);
      const pflege = themaStand(t).pflege.length;
      text.push(h('span', {}, `${f.geschafft} von ${f.gesamt} Stationen geschafft, freiwillige mitgezählt`));
      text.push(balken(f, `${f.geschafft} von ${f.gesamt} Stationen geschafft`));
      if (pflege) text.push(h('span', { class: 'themen-pflege' }, icon('giesskanne', 18), wiederholenText(pflege)));
    } else {
      text.push(h('span', {}, gebaut ? t.kurz : 'In Vorbereitung'));
      if (gebaut && etappeErreicht(t.id)) text.push(h('span', { class: 'themen-hier' }, 'Gerade auf deinem Weg im Garten'));
    }
    const inhalt = [h('span', { class: 'themen-nr', 'aria-hidden': 'true' }, String(ti + 1)), h('span', { class: 'themen-text' }, ...text)];
    if (fund && fund.anzahl) inhalt.push(h('span', { class: 'themen-metall' }, fundBild(fund)));
    if (!frei) inhalt.push(h('span', { class: 'themen-schloss', role: 'img', 'aria-label': 'noch gesperrt' }, icon('schloss', 22)));
    liste.append(
      h(
        'li',
        {},
        frei
          ? h('a', { class: 'themen-eintrag', href: `#/thema/${t.id}` }, ...inhalt)
          : h('div', { class: 'themen-eintrag gesperrt' + (gebaut && etappeErreicht(t.id) ? ' hier' : ''), 'aria-disabled': 'true' }, ...inhalt)
      )
    );
  });
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite' },
      h(
        'header',
        { class: 'seiten-kopf' },
        h('div', {}, h('h1', {}, 'Themen'), h('p', { class: 'unterzeile' }, 'Wiederholen und ausbauen, was du auf dem Weg gelernt hast. Ein Thema wird frei, sobald du seine Etappe im Garten geschafft hast.'))
      ),
      heuteKarte(),
      liste
    )
  );
}

export function zeigeThema(wurzel, id) {
  const t = thema(id);
  if (!t || !verfuegbar(t) || !themaFrei(t.id)) {
    location.replace('#/themen');
    return;
  }
  const z = zustand();
  const f = themaFortschritt(t);
  const pflege = new Map(themaStand(t).pflege.map((p) => [p.station.id, p.grund]));
  // Das Fundstück dieser Etappe mit seinen Stufen (Baustein F, statt Bronze, Silber und Gold)
  const fund = fundDerEtappe(id);
  const medaillen = fund
    ? h(
        'div',
        { class: 'thema-fund' },
        fund.anzahl ? fundBild(fund) : h('span', { class: 'fund-leer', 'aria-hidden': 'true' }),
        h('div', { class: 'fund-text' }, h('h3', {}, fund.anzahl ? fund.name : 'Fundstück dieser Etappe'), stufenListe(fund))
      )
    : null;
  const abschluss = t.stationen.find((s) => s.mischung);
  const uebungen = uebungenImThema(t).map((uid) => {
    const u = UEBUNGEN[uid];
    // Je Station eine Zeile, benannt nach ihrem Inhalt (statt Leicht, Mittel und Schwer)
    const zeilen = t.stationen
      .filter((s) => s.uebung === uid && stationSichtbar(s.id))
      .map((s) => {
        const geschafft = !!z.stationen[s.id]?.geschafft;
        const grund = pflege.get(s.id);
        // Geschafft bleibt geschafft: Zum Wiederholen kommt die Gießkanne zum Haken dazu
        const marke = geschafft ? [icon('haken', 18), 'Geschafft'] : ['Noch offen'];
        const klein = [];
        if (s.freiwillig) klein.push(h('small', {}, 'Freiwillig'));
        if (grund) klein.push(h('small', { class: 'station-pflege' }, icon('giesskanne', 16), `Wiederholen: ${GRUND[grund]}`));
        return h(
          'li',
          {},
          h(
            'a',
            { class: `station-zeile ${geschafft ? 'geschafft' : 'offen'}${grund ? ' pflege' : ''}`, href: `#/frei/${s.id}` },
            h('span', { class: 'station-inhalt' }, u.stufen[s.stufe], ...klein),
            h('span', { class: 'station-marke' }, ...marke)
          )
        );
      });
    return h(
      'li',
      { class: 'uebung-karte' },
      h(
        'div',
        { class: 'uebung-kopf' },
        h('h3', {}, u.titel),
        h('button', { class: 'text-knopf', type: 'button', onclick: () => zeigeErklaerung(u) }, 'Kurz erklärt')
      ),
      h('ul', { class: 'station-zeilen' }, ...zeilen)
    );
  });
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite' },
      h('a', { class: 'zurueck-link', href: '#/themen' }, icon('zurueck', 20), 'Themen'),
      h('header', { class: 'seiten-kopf' }, h('div', {}, h('h1', {}, t.titel), h('p', { class: 'unterzeile' }, t.kurz))),
      h(
        'div',
        { class: 'thema-stand' },
        h('p', {}, h('strong', {}, `${f.geschafft} von ${f.gesamt} Stationen geschafft`), ', freiwillige mitgezählt'),
        balken(f, `${f.geschafft} von ${f.gesamt} Stationen geschafft`),
        h('p', { class: 'thema-stand-hinweis' }, 'Tippe auf eine Zeile, um sie zu üben. Jede Runde hier zählt auch im Garten. Geschafft bleibt geschafft. Die Gießkanne zeigt, was du wiederholen kannst.')
      ),
      h('ul', { class: 'uebungen-liste' }, ...uebungen),
      abschluss
        ? h('div', { class: 'thema-gemischt' }, h('a', { class: 'knopf zweit breit', href: `#/frei/${abschluss.id}` }, 'Gemischte Runde aus allen Übungen'))
        : null,
      medaillen
    )
  );
}
