// Themen: gezielt üben nach dem Weg (Baustein J). Festgelegt (ENTSCHEIDUNGEN.md, „Gezielt üben nach dem Weg“, 19.11.2026):
// Richtung 3 (Ausbau und Pflege), keine Auswahl nach Leicht, Mittel und Schwer, Üben hier zählt für den Weg.
// Claudes Wahl: Ein Thema ist frei, sobald es auf dem Weg geschafft ist (19.11.2026). Aufbau (10.12.2026, „Fünf Störungen“):
// - Oben, was gerade dran ist: „Heute üben“ (nur wenn es einen Vorschlag gibt, Reihenfolge in js/gezielt.js) und das
//   Thema, an dem man auf dem Weg gerade ist. Für Anfänger ist das die Hauptsache statt 14 Themen mit Schloss.
// - Die freien Themen, je eine Zeile Stand. Die gesperrten in einer aufklappbaren Zeile. Erklärungen hinter dem „?“.
// - Auf der Seite eines Themas jede Pflichtstation mit ihren freiwilligen; man wählt selbst, die Runde zählt wie auf
//   dem Weg (#/frei/<station>).
import { h, icon, kanne, seitenKopf, bogen, abschnitt, uebenUmschalter } from '../ui.js';
import { geheZu } from '../verlauf.js';
import { THEMEN, thema, pflichtStationen, freieZu, HILFE_AB, aufgabenZahl } from '../lernplan/plan.js';
import { wissenBlatt, wissenKarten } from '../lernplan/runde.js';
import { zustand, stationStand, stationSichtbar, naechsteStation, wegFortschritt, themaGeschafft } from '../speicher.js';
import { themaFrei, themaFortschritt, themaStand, vorschlaege, grundText, vorschlagName } from '../gezielt.js';
import { ernteVon } from '../abzeichen.js';
import { abzeichenBild, stufenListe } from './scheune.js';
import { balken, themaNummer, pflegeIn, KANNE_HILFE } from './weg.js';

// Was in einem Thema zu wiederholen ist: das ganze Thema auffrischen, einzelne Übungen oder beides
function pflegeText(pflege) {
  const n = pflege.filter((p) => p.grund === 'fehler').length;
  const uebungen = n && (n === 1 ? '1 Übung wiederholen' : `${n} Übungen wiederholen`);
  return [n < pflege.length && 'Thema auffrischen', uebungen].filter(Boolean).join(', ');
}

// Was nach dem ersten Vorschlag noch zu wiederholen ist, sonst wie viele freiwillige Stationen offen sind
function danachText(v) {
  const namen = v.slice(1).filter((x) => x.grund !== 'ausbau').map(vorschlagName);
  if (namen.length) return `Auch wieder dran: ${namen.length > 3 ? `${namen.slice(0, 2).join(', ')} und ${namen.length - 2} weitere` : namen.join(', ').replace(/, ([^,]*)$/, ' und $1')}.`;
  const offen = v.filter((x) => x.grund === 'ausbau').length;
  return offen ? `Es gibt noch ${offen === 1 ? '1 freiwillige Station' : `${offen} freiwillige Stationen`}, wenn du magst.` : null;
}

// „Heute üben“: der erste Vorschlag der App, ein Knopf, darunter, was danach noch ansteht.
// Gibt es keinen Vorschlag, steht statt einer großen leeren Karte nur eine ruhige Zeile (10.12.2026).
function heuteKarte() {
  const v = vorschlaege();
  if (!v.length) {
    const text = naechsteStation()
      ? 'In deinen geschafften Themen ist nichts mehr offen und nichts ist lange her. Auf dem Weg geht es weiter.'
      : 'Gerade steht nichts an: Alles ist geschafft und nichts ist lange her. Schau in ein paar Tagen wieder vorbei.';
    return h('p', { class: 'heute-ruhig' }, icon('haken', 20), h('span', {}, text));
  }
  const s = v[0].station;
  const frisch = v[0].grund === 'auffrischen';
  const danach = danachText(v);
  return h(
    'div',
    { class: `heute-karte${v[0].grund === 'ausbau' ? '' : ' mit-kanne'}` },
    h('h2', {}, 'Heute üben'),
    v[0].grund === 'ausbau' ? null : kanne('gross'),
    h('p', { class: 'heute-was' }, h('strong', {}, frisch ? `${vorschlagName(v[0])} auffrischen` : s.titel), h('span', {}, frisch ? `Die Runde „Alles gemischt“: ${aufgabenZahl(s)} Aufgaben aus dem ganzen Thema.` : s.was)),
    h('p', { class: 'heute-grund' }, frisch ? grundText(v[0]).replace('Zuletzt', 'Diese Runde zuletzt') : `${thema(s.themaId).titel} · ${grundText(v[0])}`),
    h('a', { class: 'knopf haupt breit', href: `#/heute/${s.id}` }, 'Los'),
    danach ? h('p', { class: 'heute-mehr' }, danach) : null
  );
}

const wegText = (f) => `${f.geschafft} von ${f.gesamt} Stationen auf dem Weg geschafft`;

// Das Thema, an dem man gerade auf dem Weg ist (noch nicht frei), als große Karte, solange noch kein Thema frei ist
function wegKarte(t) {
  const f = wegFortschritt(t);
  return h(
    'div',
    { class: 'weg-karte' },
    h('div', { class: 'weg-karte-kopf' }, themaNummer(t, 'jetzt'), h('div', {}, h('p', { class: 'weg-karte-ueber' }, 'Dein erstes Thema'), h('h2', {}, t.titel))),
    h('p', { class: 'weg-karte-stand' }, wegText(f)),
    balken(f, wegText(f)),
    h('p', { class: 'weg-karte-wann' }, 'Das Thema wird hier frei, sobald du diese Stationen auf dem Weg geschafft hast.'),
    h('a', { class: 'knopf haupt breit', href: '#/weg' }, 'Im Garten weiterüben')
  );
}

// Eine Zeile der Liste: Nummer, Titel, Stand, dazu Pflege und Ernte aus der Scheune
function zeile(t, { href, art, f, stand, pflege = '', ernte = null }) {
  return h(
    'li',
    {},
    h(
      'a',
      { class: 'themen-eintrag', href },
      themaNummer(t, art),
      h('span', { class: 'themen-text' }, h('strong', {}, t.titel), h('span', {}, stand), balken(f, stand), pflege ? h('span', { class: 'themen-pflege' }, kanne('klein'), pflege) : null),
      ernte?.anzahl ? h('span', { class: 'themen-ernte' }, abzeichenBild(ernte)) : null,
      h('span', { class: 'themen-pfeil', 'aria-hidden': 'true' }, icon('weiter', 20))
    )
  );
}

// „freiwillige mitgezählt“ steht auf der Seite des Themas, in der Liste seit 25.12.2026 nicht mehr (die Hilfe sagt es auch)
const freiText = (f) => `${f.geschafft} von ${f.gesamt} Stationen geschafft, freiwillige mitgezählt`;

function freiZeile(t) {
  const f = themaFortschritt(t);
  const stand = `${f.geschafft} von ${f.gesamt} Stationen geschafft`;
  return zeile(t, { href: `#/thema/${t.id}`, art: themaGeschafft(t.id) ? 'geschafft' : 'zu', f, stand, pflege: pflegeText(themaStand(t).pflege), ernte: ernteVon(t.id) });
}

// Die gesperrten Themen in einer Zeile, aufklappbar zu den Namen
function gesperrtListe(themen) {
  return h(
    'details',
    { class: 'themen-gesperrt' },
    h(
      'summary',
      {},
      h('span', { class: 'themen-schloss', 'aria-hidden': 'true' }, icon('schloss', 22)),
      h('span', { class: 'gesperrt-text' }, h('strong', {}, themen.length === 1 ? 'Noch 1 Thema gesperrt' : `Noch ${themen.length} Themen gesperrt`), h('span', {}, 'Sie werden frei, wenn du sie auf dem Weg schaffst.'))
    ),
    h('ol', { class: 'gesperrt-liste' }, ...themen.map((t) => h('li', {}, themaNummer(t, 'zu'), h('span', {}, t.titel))))
  );
}

const THEMEN_HILFE = {
  titel: 'Themen',
  absaetze: [
    'Das sind dieselben Themen wie im Garten, als Liste. Hier wiederholst du und baust aus, was du auf dem Weg gelernt hast. Jede Runde hier zählt auch auf dem Weg.',
    'Ein Thema wird frei, sobald du es auf dem Weg geschafft hast. Gezählt werden alle Stationen eines Themas, auch die freiwilligen.',
    '**Heute üben** schlägt dir vor, was gerade dran ist. Nach jeder Runde schlägt die App das Nächste vor.',
    KANNE_HILFE,
  ],
};

export function zeigeThemen(wurzel) {
  const freie = THEMEN.filter((t) => themaFrei(t.id));
  const jetzt = THEMEN.find((t) => t.id === naechsteStation()?.themaId && !freie.includes(t)) || null;
  const gesperrte = THEMEN.filter((t) => !freie.includes(t) && t !== jetzt);
  const fJetzt = jetzt && wegFortschritt(jetzt);
  const geschafft = THEMEN.filter((t) => themaGeschafft(t.id)).length;
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-themen' },
      // Seit 23.12.2026 mit dem Garten in einem Reiter: Der Umschalter sagt, wo man ist, der Titel bleibt für Vorlesehilfen
      seitenKopf({ titel: 'Themen', oben: uebenUmschalter('themen'), versteckt: true, zeile: `${geschafft} von ${THEMEN.length} Themen geschafft`, hilfe: THEMEN_HILFE, dazu: [freie.length ? heuteKarte() : wegKarte(jetzt)], vogel: 'hoch' }),
      bogen(
        freie.length ? abschnitt('Frei zum Üben') : null,
        freie.length ? h('ol', { class: 'themen-liste' }, ...freie.map(freiZeile)) : null,
        freie.length && jetzt ? abschnitt('Als Nächstes frei') : null,
        freie.length && jetzt ? h('ol', { class: 'themen-liste' }, zeile(jetzt, { href: '#/weg', art: 'jetzt', f: fJetzt, stand: wegText(fJetzt) })) : null,
        gesperrte.length ? gesperrtListe(gesperrte) : null
      )
    )
  );
}

// Eine Station als Zeile auf der Seite ihres Themas. Rechts ein Haken für geschafft, ein leerer Kreis für offen.
function stationZeile(s, nr, grund) {
  const st = stationStand(s.id);
  return h(
    'a',
    { class: `lp-station ${s.freiwillig ? 'frei' : 'pflicht'}${st.geschafft ? ' geschafft' : ''}`, href: `#/frei/${s.id}` },
    nr ? h('span', { class: 'lp-nr', 'aria-hidden': 'true' }, nr) : null,
    h(
      'span',
      { class: 'lp-station-text' },
      h('strong', {}, s.titel),
      h('span', {}, s.was),
      st.versuche && !st.geschafft ? h('small', {}, `Bisher ${st.beste} von ${st.gesamt} richtig`) : null,
      // Geschafft bleibt geschafft: Zum Wiederholen kommt die Gießkanne zum Haken dazu
      grund ? h('small', { class: 'station-pflege' }, kanne('klein'), `${s.mischung ? 'Auffrischen' : 'Wiederholen'}: ${grund}`) : null
    ),
    h('span', { class: 'station-marke' }, st.geschafft ? icon('haken', 18) : null, h('span', { class: 'sr' }, st.geschafft ? 'Geschafft' : 'Noch offen'))
  );
}

export function zeigeThema(wurzel, id) {
  const t = thema(id);
  if (!t || !themaFrei(t.id)) {
    geheZu('#/themen');
    return;
  }
  const k = { stimme: zustand().stimme };
  const f = themaFortschritt(t);
  const pflege = pflegeIn(t);
  const ernte = ernteVon(id);
  const karten = pflichtStationen(t).map((s, i) => {
    const st = stationStand(s.id);
    const erklaert = wissenKarten(s, k).length > 0;
    const hilfe = !st.geschafft && st.daneben >= HILFE_AB;
    return h(
      'li',
      { class: 'lp-gruppe' },
      stationZeile(s, String(i + 1), pflege.get(s.id)),
      erklaert || hilfe
        ? h(
            'div',
            { class: 'lp-neben' },
            erklaert ? h('button', { class: 'text-knopf', type: 'button', onclick: () => wissenBlatt(s, k) }, 'Kurz erklärt') : null,
            hilfe ? h('a', { class: 'text-knopf', href: `#/hilfe/${s.id}` }, 'Mit Hilfe üben') : null
          )
        : null,
      h('p', { class: 'lp-frei-titel' }, 'Freiwillig'),
      ...freieZu(s)
        .filter((x) => stationSichtbar(x.id))
        .map((x) => stationZeile(x, null, pflege.get(x.id)))
    );
  });
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-thema' },
      seitenKopf({
        titel: t.titel,
        vogel: 'hoch',
        dazu: [h('div', { class: 'thema-stand' }, balken(f, freiText(f)))],
        zurueck: ['#/themen', 'Themen'],
        zeile: freiText(f),
        hilfe: {
          titel: t.titel,
          absaetze: [
            `Darum geht es: ${t.ziel}`,
            'Tippe auf eine Zeile, um sie zu üben. Jede Runde hier zählt auch auf dem Weg. Geschafft bleibt geschafft.',
            'Ein Haken zeigt, was du geschafft hast, ein leerer Kreis, was noch offen ist.',
            KANNE_HILFE,
          ],
        },
      }),
      bogen(
        h('ol', { class: 'lp-gruppen' }, ...karten, h('li', { class: 'lp-gruppe' }, stationZeile(t.stationen.at(-1), icon('haken', 18), pflege.get(t.stationen.at(-1).id)))),
        h(
          'div',
          { class: 'thema-ernte' },
          abzeichenBild(ernte, undefined, !ernte.anzahl),
          h('div', {}, h('h3', {}, `${ernte.anzahl ? 'In deiner' : 'Für deine'} Scheune: ${ernte.name}`), stufenListe(ernte))
        )
      )
    )
  );
}
