// Themen: gezielt üben nach dem Weg (Baustein J). Festgelegt (ENTSCHEIDUNGEN.md, „Gezielt üben nach dem Weg“, 19.11.2026):
// Richtung 3 (Ausbau und Pflege), keine Auswahl nach Leicht, Mittel und Schwer, Üben hier zählt für den Garten.
// Claudes Wahl (19.11.2026): Ein Thema ist frei, sobald seine Etappe geschafft ist. Umgesetzt am 07.12.2026, dazu
// Claudes Wahl (ENTSCHEIDUNGEN.md, „Gezielt üben: Umsetzung“):
// - Oben „Heute üben“: ein Vorschlag der App über alle freien Themen (Reihenfolge in js/gezielt.js).
// - Je Thema der Fortschritt (jede Station zählt gleich) und je Übung ihre Stationen, benannt nach ihrem Inhalt.
//   Man wählt selbst eine Station; die Runde zählt wie auf dem Weg (#/frei/<station>).
// Neu aufgebaut am 10.12.2026 (Daniel: „Ja, alle fünf“, ENTSCHEIDUNGEN.md „Fünf Störungen“, Aufbau Claudes Wahl):
// - Oben, was gerade dran ist: „Heute üben“ (nur wenn es einen Vorschlag gibt) und das Thema, an dessen Etappe man
//   im Garten gerade ist. Für Anfänger ist das die Hauptsache statt elf Themen mit Schloss.
// - Die freien Themen mit dem runden Bild ihres Gartenbereichs, je eine Zeile Stand.
// - Die gesperrten Themen in einer aufklappbaren Zeile. Erklärungen stehen hinter dem „?“ oben.
import { h, icon, seitenKopf, abschnitt } from '../ui.js';
import { THEMEN, thema, verfuegbar, uebungenImThema } from '../lernweg.js';
import { zustand, stationSichtbar, naechsteStation } from '../speicher.js';
import { themaFrei, themaFortschritt, themaStand, vorschlaege, GRUND } from '../gezielt.js';
import { fundDerEtappe } from '../abzeichen.js';
import { UEBUNGEN } from '../uebungen/index.js';
import { zeigeErklaerung } from '../runde.js';
import { medaillon } from '../bereiche.js';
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

// „Heute üben“: der erste Vorschlag der App, ein Knopf, darunter, was danach noch ansteht.
// Gibt es keinen Vorschlag, steht statt einer großen leeren Karte nur eine ruhige Zeile (10.12.2026).
function heuteKarte() {
  const v = vorschlaege();
  if (!v.length) {
    const text = naechsteStation()
      ? 'In deinen freien Themen ist alles geschafft und nichts ist lange her. Auf dem Weg im Garten geht es weiter.'
      : 'Gerade steht nichts an: Alles ist geschafft und nichts ist lange her. Schau in ein paar Tagen wieder vorbei.';
    return h('p', { class: 'heute-ruhig' }, icon('haken', 20), h('span', {}, text));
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
    h('h2', {}, 'Heute üben'),
    h('p', { class: 'heute-was' }, h('strong', {}, s.titel), h('span', {}, u.stufen[s.stufe])),
    h('p', { class: 'heute-grund' }, `${thema(s.themaId).titel} · ${GRUND[v[0].grund]}`),
    h('a', { class: 'knopf haupt breit', href: `#/heute/${s.id}` }, 'Los'),
    h('p', { class: 'heute-mehr' }, `Insgesamt: ${teile.join(', ')}.`)
  );
}

// Das Thema, an dessen Etappe man gerade im Garten ist (noch nicht frei): Bild, Stand auf dem Weg, Weg dorthin.
// Als große Karte nur, solange noch kein Thema frei ist (für Anfänger die Hauptsache der Seite).
function wegKarte(t, erstes) {
  const z = zustand();
  const aufDemWeg = t.stationen.filter((s) => !s.freiwillig);
  const f = { geschafft: aufDemWeg.filter((s) => z.stationen[s.id]?.geschafft).length, gesamt: aufDemWeg.length };
  const stand = `${f.geschafft} von ${f.gesamt} Stationen auf dem Weg geschafft`;
  return h(
    'div',
    { class: 'weg-karte' },
    h(
      'div',
      { class: 'weg-karte-kopf' },
      medaillon(t.id, { art: 'gross', zustand: 'jetzt' }),
      h('div', {}, h('p', { class: 'weg-karte-ueber' }, erstes ? 'Dein erstes Thema' : 'Gerade auf deinem Weg'), h('h2', {}, t.titel))
    ),
    h('p', { class: 'weg-karte-stand' }, stand),
    balken(f, stand),
    h('p', { class: 'weg-karte-wann' }, 'Das Thema wird frei, sobald du diese Stationen im Garten geschafft hast.'),
    h('a', { class: 'knopf haupt breit', href: '#/weg' }, 'Im Garten weiter')
  );
}

// Sind schon Themen frei, ist „Heute üben“ die Hauptsache. Das Thema auf dem Weg steht dann als schlichte Zeile darunter.
function wegZeile(t) {
  const z = zustand();
  const aufDemWeg = t.stationen.filter((s) => !s.freiwillig);
  const f = { geschafft: aufDemWeg.filter((s) => z.stationen[s.id]?.geschafft).length, gesamt: aufDemWeg.length };
  const stand = `${f.geschafft} von ${f.gesamt} Stationen auf dem Weg geschafft`;
  return h(
    'ol',
    { class: 'themen-liste' },
    h(
      'li',
      {},
      h(
        'a',
        { class: 'themen-eintrag naechstes', href: '#/weg' },
        medaillon(t.id, { zustand: 'jetzt' }),
        h('span', { class: 'themen-text' }, h('strong', {}, t.titel), h('span', {}, stand), balken(f, stand)),
        h('span', { class: 'themen-pfeil', 'aria-hidden': 'true' }, icon('weiter', 20))
      )
    )
  );
}

function freiZeile(t) {
  const f = themaFortschritt(t);
  const pflege = themaStand(t).pflege.length;
  // Das Fundstück der Etappe aus der Gartenscheune, so oft wie gefunden (Baustein F)
  const fund = fundDerEtappe(t.id);
  // „freiwillige mitgezählt“: sonst springt die Zahl unerklärt, sobald das Thema frei ist (auf dem Weg 6, hier 12)
  const stand = `${f.geschafft} von ${f.gesamt} Stationen geschafft, freiwillige mitgezählt`;
  return h(
    'li',
    {},
    h(
      'a',
      { class: 'themen-eintrag', href: `#/thema/${t.id}` },
      medaillon(t.id),
      h(
        'span',
        { class: 'themen-text' },
        h('strong', {}, t.titel),
        h('span', {}, stand),
        balken(f, stand),
        pflege ? h('span', { class: 'themen-pflege' }, icon('giesskanne', 18), wiederholenText(pflege)) : null
      ),
      fund && fund.anzahl ? h('span', { class: 'themen-metall' }, fundBild(fund)) : null,
      h('span', { class: 'themen-pfeil', 'aria-hidden': 'true' }, icon('weiter', 20))
    )
  );
}

// Die gesperrten Themen in einer Zeile mit ihren Bildern, aufklappbar zu den Namen
function gesperrtListe(themen) {
  return h(
    'details',
    { class: 'themen-gesperrt' },
    h(
      'summary',
      {},
      h('span', { class: 'gesperrt-bilder', 'aria-hidden': 'true' }, ...themen.slice(0, 3).map((t) => medaillon(t.id, { art: 'winzig', zustand: 'gesperrt' }))),
      h(
        'span',
        { class: 'gesperrt-text' },
        h('strong', {}, themen.length === 1 ? 'Noch 1 Thema gesperrt' : `Noch ${themen.length} Themen gesperrt`),
        h('span', {}, 'Sie werden frei, wenn du ihre Etappe im Garten schaffst.')
      )
    ),
    h(
      'ol',
      { class: 'gesperrt-liste' },
      ...themen.map((t) =>
        h(
          'li',
          {},
          medaillon(t.id, { art: 'winzig', zustand: 'gesperrt' }),
          h('span', {}, t.titel),
          verfuegbar(t) ? null : h('small', {}, 'In Vorbereitung'),
          h('span', { class: 'themen-schloss', role: 'img', 'aria-label': 'noch gesperrt' }, icon('schloss', 18))
        )
      )
    )
  );
}

const THEMEN_HILFE = {
  titel: 'Themen',
  absaetze: [
    'Hier wiederholst du und baust aus, was du auf dem Weg im Garten gelernt hast. Jede Runde hier zählt auch im Garten.',
    'Ein Thema wird frei, sobald du seine Etappe im Garten geschafft hast. Das runde Bild zeigt den Bereich des Gartens, zu dem das Thema gehört.',
    'Gezählt werden alle Stationen eines Themas, auch die freiwilligen.',
    '**Heute üben** schlägt dir vor, was gerade dran ist. Nach jeder Runde schlägt die App das Nächste vor. Die Gießkanne zeigt, was du wiederholen kannst.',
  ],
};

export function zeigeThemen(wurzel) {
  const freie = THEMEN.filter((t) => verfuegbar(t) && themaFrei(t.id));
  const jetztId = naechsteStation()?.themaId || null;
  const jetzt = THEMEN.find((t) => t.id === jetztId && verfuegbar(t) && !themaFrei(t.id)) || null;
  const gesperrte = THEMEN.filter((t) => !freie.includes(t) && t !== jetzt);
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-themen' },
      ...seitenKopf({ titel: 'Themen', hilfe: THEMEN_HILFE }),
      freie.length ? heuteKarte() : null,
      !freie.length && jetzt ? wegKarte(jetzt, true) : null,
      freie.length ? abschnitt('Frei zum Üben') : null,
      freie.length ? h('ol', { class: 'themen-liste' }, ...freie.map(freiZeile)) : null,
      freie.length && jetzt ? abschnitt('Als Nächstes frei') : null,
      freie.length && jetzt ? wegZeile(jetzt) : null,
      gesperrte.length ? gesperrtListe(gesperrte) : null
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
  const stand = `${f.geschafft} von ${f.gesamt} Stationen geschafft, freiwillige mitgezählt`;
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
    // Je Station eine Zeile, benannt nach ihrem Inhalt (statt Leicht, Mittel und Schwer).
    // Rechts nur ein Zeichen: Haken für geschafft, leerer Kreis für offen (10.12.2026, statt „Geschafft“/„Noch offen“).
    const zeilen = t.stationen
      .filter((s) => s.uebung === uid && stationSichtbar(s.id))
      .map((s) => {
        const geschafft = !!z.stationen[s.id]?.geschafft;
        const grund = pflege.get(s.id);
        const klein = [];
        if (s.freiwillig) klein.push(h('small', {}, 'Freiwillig'));
        // Geschafft bleibt geschafft: Zum Wiederholen kommt die Gießkanne zum Haken dazu
        if (grund) klein.push(h('small', { class: 'station-pflege' }, icon('giesskanne', 16), `Wiederholen: ${GRUND[grund]}`));
        return h(
          'li',
          {},
          h(
            'a',
            { class: `station-zeile ${geschafft ? 'geschafft' : 'offen'}${grund ? ' pflege' : ''}`, href: `#/frei/${s.id}` },
            h('span', { class: 'station-inhalt' }, u.stufen[s.stufe], ...klein),
            h('span', { class: 'station-marke' }, geschafft ? icon('haken', 18) : null, h('span', { class: 'sr' }, geschafft ? 'Geschafft' : 'Noch offen'))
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
      { class: 'seite seite-thema' },
      ...seitenKopf({
        titel: t.titel,
        zurueck: ['#/themen', 'Themen'],
        zeile: stand,
        bild: medaillon(t.id, { art: 'gross' }),
        hilfe: {
          titel: t.titel,
          absaetze: [
            `Darum geht es: ${t.kurz}`,
            'Tippe auf eine Zeile, um sie zu üben. Jede Runde hier zählt auch im Garten. Geschafft bleibt geschafft.',
            'Ein Haken zeigt, was du geschafft hast, ein leerer Kreis, was noch offen ist. Die Gießkanne zeigt, was du wiederholen kannst.',
            'Gezählt werden alle Stationen, auch die freiwilligen. **Kurz erklärt** zeigt dir die Erklärung zu einer Übung noch einmal.',
          ],
        },
      }),
      h('div', { class: 'thema-stand' }, balken(f, stand)),
      h('ul', { class: 'uebungen-liste' }, ...uebungen),
      abschluss
        ? h('div', { class: 'thema-gemischt' }, h('a', { class: 'knopf zweit breit', href: `#/frei/${abschluss.id}` }, 'Gemischte Runde aus allen Übungen'))
        : null,
      medaillen
    )
  );
}
