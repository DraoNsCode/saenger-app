import { h, text, blatt, bestaetigen, seitenKopf, bogen } from '../ui.js';
import { geheZu } from '../verlauf.js';
import { STIMMEN, SCHLUESSEL_NAME } from '../musik.js';
import { zustand, aendere, zuruecksetzen, leeren } from '../speicher.js';
import { setzeLautstaerke, spieleFolge, audio } from '../klang.js';
import { angemeldetAls, abmelden, kontoLoeschen, istLeitung, meldung } from '../konto.js';
import { sichern, stoppeAbgleich } from '../abgleich.js';
import { datenschutzKnopf } from './datenschutz.js';
import { startbildschirmKnopf, schirm } from './willkommen.js';
import { zeigePasswortAendern, zeigePasswortSetzen } from './passwort.js';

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
      { class: 'seite seite-start seite-stimmwahl' },
      h('h1', { class: 'start-titel' }, 'Sänger-App'),
      h(
        'div',
        { class: 'anmelde-karte' },
        h('h2', {}, 'Welche Stimme singst du?'),
        h('p', { class: 'unterzeile' }, 'Du kannst das später ändern: in der Leiste unter „Ich“.'),
        stimmWahl((kurz) => {
          aendere((s) => (s.stimme = kurz));
          beiWahl();
        })
      )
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
  // Reiter „Ich“; je Thema ein Abschnitt auf dem Blatt (bis 25.12.2026 je eine Karte)
  const gruppe = (titel, ...inhalt) => h('div', { class: 'einstellung-gruppe' }, h('h2', { class: 'abschnitt-titel' }, titel), ...inhalt);
  // Nur für die Chorleitung (Daniel, 25.12.2026): erscheint, sobald das Netz es bestätigt
  const chorleitung = gruppe(
    'Für die Chorleitung',
    h('p', { class: 'unterzeile' }, 'Hat jemand das Passwort vergessen? Hier vergibst du ein neues.'),
    h('button', { class: 'knopf zweit', type: 'button', onclick: zeigePasswortSetzen }, 'Neues Passwort vergeben')
  );
  chorleitung.hidden = true;
  istLeitung().then((ja) => (chorleitung.hidden = !ja));
  const startbildschirm = startbildschirmKnopf(neuZeichnen);
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-einstellungen' },
      seitenKopf({ titel: 'Einstellungen', vogel: 'hoch' }),
      bogen(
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
        // Verschwindet, sobald die App vom Startbildschirm läuft (Daniel, 25.12.2026)
        startbildschirm ? gruppe(`App auf dem ${schirm()}`, h('p', { class: 'unterzeile' }, 'Dann öffnest du sie wie jede andere App.'), startbildschirm) : null,
        // Die Frage nach dem Trinkhalm ist seit 10.12.2026 weg (Daniel: „unnötig“, ENTSCHEIDUNGEN.md „Kein Trinkhalm in den Einstellungen“)
        gruppe(
          'Konto',
          h('p', { class: 'unterzeile' }, `Angemeldet als ${angemeldetAls()}. Dein Fortschritt wird in deinem Konto gespeichert.`),
          h('div', { class: 'konto-knoepfe' }, h('button', { class: 'knopf zweit', type: 'button', onclick: zeigePasswortAendern }, 'Passwort ändern'), h(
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
                geheZu('#/weg');
              },
            },
            'Abmelden'
          ))
        ),
        chorleitung,
        // Nur solange Daniel die App prüft (Claudes Wahl, 17.12.2026). Vor der Einführung im Chor entfernen.
        gruppe(
          'Zum Ausprobieren',
          h('label', { class: 'schalter-zeile' }, h('input', { type: 'checkbox', checked: !!z.einstellungen.allesOffen, onchange: (e) => aendere((s) => (s.einstellungen.allesOffen = e.target.checked)) }), h('span', {}, 'Alle Stationen öffnen')),
          h('p', { class: 'unterzeile' }, 'Damit kannst du jede Übung gleich ansehen. Was du schaffst, zählt wie sonst.')
        ),
        // Zwei Stufen (Daniel, 25.12.2026): nur der Fortschritt, oder das ganze Konto
        gruppe(
          'Deine Daten',
          h('p', { class: 'unterzeile' }, text('**Fortschritt zurücksetzen:** Garten und Abzeichen beginnen von vorn. Dein Konto, deine Stimme und „Meine Lieder“ bleiben.')),
          h(
            'button',
            {
              class: 'knopf warnung-text',
              type: 'button',
              onclick: async () => {
                const ja = await bestaetigen('Garten und Abzeichen von vorn beginnen, auf allen deinen Geräten? Dein Konto bleibt. Das lässt sich nicht rückgängig machen.', 'Zurücksetzen');
                if (ja) {
                  zuruecksetzen();
                  sichern().catch(() => {});
                  geheZu('#/weg');
                }
              },
            },
            'Fortschritt zurücksetzen'
          ),
          h('p', { class: 'unterzeile' }, text('**Konto löschen:** Alles ist weg, auch deine E-Mail-Adresse.')),
          h(
            'button',
            {
              class: 'knopf warnung-text',
              type: 'button',
              onclick: async (ev) => {
                const knopf = ev.currentTarget;
                const ja = await bestaetigen(`Das Konto ${angemeldetAls()} endgültig löschen? Dein Fortschritt, deine Abzeichen und „Meine Lieder“ sind dann weg. Das lässt sich nicht rückgängig machen. Für ein neues Konto brauchst du wieder den Chor-Code.`, 'Konto löschen');
                if (!ja) return;
                knopf.disabled = true;
                try {
                  await kontoLoeschen();
                } catch (e) {
                  knopf.disabled = false;
                  blatt(h('div', { class: 'blatt-inhalt' }, h('p', { class: 'blatt-frage' }, 'Dein Konto wurde nicht gelöscht.'), h('p', {}, e?.art === 'anmelden' ? 'Melde dich ab und neu an, dann versuch es noch einmal.' : meldung(e))));
                  return;
                }
                stoppeAbgleich();
                leeren();
                geheZu('#/weg');
              },
            },
            'Konto löschen'
          ),
          h('p', { class: 'daten-fuss' }, datenschutzKnopf(), h('a', { class: 'text-knopf', href: '#/willkommen' }, 'Vorstellung der App ansehen'))
        )
      )
    )
  );
}
