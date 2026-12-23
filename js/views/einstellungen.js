import { h, bestaetigen, ichUmschalter } from '../ui.js';
import { STIMMEN, SCHLUESSEL_NAME } from '../musik.js';
import { zustand, aendere, zuruecksetzen, leeren } from '../speicher.js';
import { setzeLautstaerke, spieleFolge, audio } from '../klang.js';
import { angemeldetAls, abmelden } from '../konto.js';
import { sichern, stoppeAbgleich } from '../abgleich.js';

export function stimmWahl(beiWahl) {
  const aktuell = zustand().stimme;
  return h(
    'div',
    { class: 'stimm-wahl', role: 'radiogroup', 'aria-label': 'Deine Stimme' },
    ...Object.entries(STIMMEN).map(([kurz, s]) =>
      h(
        'button',
        {
          class: 'stimm-knopf' + (aktuell === kurz ? ' gewaehlt' : ''),
          type: 'button',
          role: 'radio',
          'aria-checked': aktuell === kurz ? 'true' : 'false',
          onclick: () => beiWahl(kurz),
        },
        h('strong', {}, s.name),
        h('span', {}, SCHLUESSEL_NAME[s.schluessel])
      )
    )
  );
}

// beiWahl: weiter in die App. Nicht über die Adresse allein: Nach dem Anmelden steht dort schon #/weg, dann käme kein Wechsel.
export function zeigeStart(wurzel, beiWahl) {
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-start' },
      h('h1', { class: 'start-titel' }, 'Choristen-App'),
      h('p', { class: 'start-text' }, 'Noten lesen, Rhythmus und Gehör üben: ein paar Minuten, wann du willst. Der Garten zeigt dir, was als Nächstes kommt. Dazu findest du alle Chorlieder, die meisten auch zum Anhören, und Übungen für deine Stimme.'),
      h('h2', {}, 'Welche Stimme singst du?'),
      h('p', { class: 'unterzeile' }, 'Die Übungen zeigen dir die Noten so, wie sie für deine Stimme geschrieben werden. Bei den Liedern kannst du deine Stimme lauter oder allein hören. Du kannst das später ändern: in der Leiste unter „Ich“.'),
      stimmWahl((kurz) => {
        aendere((s) => (s.stimme = kurz));
        beiWahl();
      })
    )
  );
}

export function zeigeEinstellungen(wurzel) {
  const z = zustand();
  const regler = h('input', {
    type: 'range',
    min: '0',
    max: '1',
    step: '0.05',
    value: String(z.einstellungen.lautstaerke),
    id: 'lautstaerke',
  });
  regler.addEventListener('input', () => {
    const v = parseFloat(regler.value);
    setzeLautstaerke(v);
    aendere((s) => (s.einstellungen.lautstaerke = v));
  });
  const neuZeichnen = () => zeigeEinstellungen(wurzel);
  // Reiter „Ich“, Teil „Einstellungen“; je Thema eine Karte (10.12.2026, Claudes Wahl)
  const gruppe = (titel, ...inhalt) => h('div', { class: 'einstellung-gruppe' }, h('h2', { class: 'abschnitt-titel' }, titel), ...inhalt);
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-einstellungen' },
      ichUmschalter('einstellungen'),
      // Der Umschalter oben sagt schon, wo man ist; der Titel bleibt für Vorlesehilfen (10.12.2026)
      h('h1', { class: 'sr' }, 'Einstellungen'),
      gruppe(
        'Deine Stimme',
        h('p', { class: 'unterzeile' }, 'Die Übungen zeigen dir die Noten in deinem Schlüssel. Bei den Chorliedern ist deine Stimme vorgewählt.'),
        stimmWahl((kurz) => {
          aendere((s) => (s.stimme = kurz));
          neuZeichnen();
        })
      ),
      gruppe(
        'Lautstärke',
        h(
          'div',
          { class: 'lautstaerke' },
          h('label', { for: 'lautstaerke', class: 'sr' }, 'Lautstärke'),
          regler,
          h(
            'button',
            {
              class: 'knopf zweit',
              type: 'button',
              onclick: () => {
                audio();
                spieleFolge(
                  [60, 64, 67, 72].map((m) => ({ midi: m, schlaege: 0.6 })),
                  { tempo: 100 }
                );
              },
            },
            'Klang testen'
          )
        )
      ),
      // Die Frage nach dem Trinkhalm ist seit 10.12.2026 weg (Daniel: „unnötig“, ENTSCHEIDUNGEN.md „Kein Trinkhalm in den Einstellungen“)
      gruppe(
        'Konto',
        h('p', { class: 'unterzeile' }, `Angemeldet als ${angemeldetAls()}. Dein Fortschritt wird in deinem Konto gespeichert.`),
        h(
          'button',
          {
            class: 'knopf zweit',
            type: 'button',
            onclick: async () => {
              let gesichert = true;
              try {
                await Promise.race([sichern(), new Promise((_, nein) => setTimeout(() => nein(new Error('Zeit')), 5000))]);
              } catch (e) {
                gesichert = false;
              }
              const frage = gesichert
                ? 'Abmelden? Dein Fortschritt ist in deinem Konto gespeichert und kommt beim nächsten Anmelden zurück.'
                : 'Dein Fortschritt konnte gerade nicht ins Konto gespeichert werden, etwa weil keine Internetverbindung besteht. Die App speichert von selbst, sobald das Internet wieder da ist. Tipp deshalb lieber auf „Abbrechen“ und versuch es später noch einmal. Wenn du dich jetzt trotzdem abmeldest, geht verloren, was du zuletzt geübt hast.';
              if (!(await bestaetigen(frage, 'Abmelden'))) return;
              stoppeAbgleich();
              abmelden();
              leeren();
              location.hash = '#/weg';
            },
          },
          'Abmelden'
        )
      ),
      // Nur solange Daniel die App prüft (Claudes Wahl, 17.12.2026). Vor der Einführung im Chor entfernen.
      gruppe(
        'Zum Ausprobieren',
        h('label', { class: 'schalter-zeile' }, h('input', { type: 'checkbox', checked: !!z.einstellungen.allesOffen, onchange: (e) => aendere((s) => (s.einstellungen.allesOffen = e.target.checked)) }), h('span', {}, 'Alle Stationen öffnen')),
        h('p', { class: 'unterzeile' }, 'Damit kannst du jede Übung gleich ansehen. Was du schaffst, zählt wie sonst.')
      ),
      gruppe(
        'Fortschritt',
        h('p', { class: 'unterzeile' }, 'Dein Fortschritt wird auf diesem Gerät und in deinem Konto gespeichert.'),
        h(
          'button',
          {
            class: 'knopf warnung-text',
            type: 'button',
            onclick: async () => {
              const ja = await bestaetigen('Fortschritt und Fundstücke löschen, auf diesem Gerät und im Konto? Das lässt sich nicht rückgängig machen.', 'Löschen');
              if (ja) {
                zuruecksetzen();
                sichern().catch(() => {});
                location.hash = '#/weg';
              }
            },
          },
          'Fortschritt zurücksetzen'
        )
      )
    )
  );
}
