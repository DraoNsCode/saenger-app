// Anmeldung am Anfang der App (Daniel, 27.11.2026: „Die App an sich soll ja über Konten laufen, auf denen man sich anmelden muss“).
// Ein Konto legt man mit dem Chor-Code an (js/konto.js). Danach holt die App den Fortschritt aus dem Konto (js/abgleich.js).
import { h } from '../ui.js';
import { anmelden, kontoAnlegen, kontoBekannt, meldung } from '../konto.js';
import { datenschutzKnopf } from './datenschutz.js';

let nr = 0;
// hinweis: ein paar Worte rechts neben der Beschriftung
export function feld(beschriftung, hinweis, attrs) {
  const id = `feld-${++nr}`;
  const eingabe = h('input', { class: 'eingabe', id, 'aria-describedby': hinweis ? `${id}-hinweis` : null, ...attrs });
  return { eingabe, el: h('div', { class: 'feld' }, h('label', { for: id }, beschriftung), hinweis ? h('small', { id: `${id}-hinweis` }, hinweis) : null, eingabe) };
}

// „Anzeigen“ im Passwortfeld (Daniel, 25.12.2026): Ein Tippfehler beim Anlegen sperrt sonst aus, denn eine E-Mail zum Zurücksetzen gibt es nicht
export function mitAnzeigen(f) {
  const knopf = h('button', { class: 'eingabe-knopf', type: 'button', 'aria-label': 'Passwort anzeigen' }, 'Anzeigen');
  const setze = (offen) => {
    f.eingabe.type = offen ? 'text' : 'password';
    knopf.textContent = offen ? 'Verbergen' : 'Anzeigen';
    knopf.setAttribute('aria-label', offen ? 'Passwort verbergen' : 'Passwort anzeigen');
  };
  knopf.addEventListener('click', () => setze(f.eingabe.type === 'password'));
  f.el.append(h('div', { class: 'eingabe-huelle' }, f.eingabe, knopf));
  return { ...f, verbergen: () => setze(false) };
}

// angemeldet(): wird nach erfolgreicher Anmeldung aufgerufen (darf ein Promise liefern)
// Auf einem neuen Gerät beginnt es mit „Konto anlegen“, sonst mit „Anmelden“ (Daniel, 25.12.2026).
// werte: was schon eingetippt ist, bleibt beim Wechsel zwischen beiden stehen (ebenso)
export function zeigeAnmeldung(wurzel, angemeldet, modus = kontoBekannt() ? 'anmelden' : 'neu', werte = {}) {
  const neu = modus === 'neu';
  const email = feld('E-Mail', neu ? 'du bekommst keine Mails' : null, { type: 'email', value: werte.email, autocomplete: 'email', required: true });
  const passwort = mitAnzeigen(feld(neu ? 'Neues Passwort' : 'Passwort', neu ? 'mindestens 8 Zeichen' : null, {
    type: 'password',
    value: werte.passwort,
    autocapitalize: 'off',
    autocorrect: 'off',
    spellcheck: 'false',
    autocomplete: neu ? 'new-password' : 'current-password',
    required: true,
    minlength: neu ? '8' : null,
  }));
  const code = neu ? feld('Chor-Code', 'von der Chorleitung', { type: 'text', value: werte.code, autocomplete: 'off', autocapitalize: 'off', required: true }) : null;
  const fehler = h('p', { class: 'formular-fehler', role: 'alert' });
  const knopf = h('button', { class: 'knopf haupt breit', type: 'submit' }, neu ? 'Konto anlegen' : 'Anmelden');

  const formular = h(
    'form',
    {
      class: 'formular',
      onsubmit: async (ev) => {
        ev.preventDefault();
        fehler.textContent = '';
        passwort.verbergen(); // sonst merkt sich der Browser das Passwort nicht
        knopf.disabled = true;
        knopf.textContent = 'Einen Moment …';
        try {
          if (neu) await kontoAnlegen(email.eingabe.value, passwort.eingabe.value, code.eingabe.value);
          else await anmelden(email.eingabe.value, passwort.eingabe.value);
          await angemeldet();
        } catch (e) {
          fehler.textContent = meldung(e);
          knopf.disabled = false;
          knopf.textContent = neu ? 'Konto anlegen' : 'Anmelden';
        }
      },
    },
    email.el,
    passwort.el,
    code ? code.el : null,
    fehler,
    knopf,
    // So hoch wie das Feld „Chor-Code“: Die Karte bleibt beim Wechsel gleich groß, nichts springt
    neu ? null : h('p', { class: 'unterzeile anmelde-platz' }, 'Passwort vergessen?', h('br'), 'Wende dich an die Chorleitung.')
  );

  // Optik 10.12.2026 (Claudes Wahl): Umschalter und Formular auf einer Karte. Ohne Einleitungstext (Daniel, 25.12.2026)
  const teil = (id, text) =>
    h(
      'button',
      {
        type: 'button',
        role: 'tab',
        class: 'umschalter-teil',
        'aria-selected': (id === 'neu') === neu ? 'true' : 'false',
        'aria-current': (id === 'neu') === neu ? 'page' : null,
        onclick: () => zeigeAnmeldung(wurzel, angemeldet, id, { email: email.eingabe.value, passwort: passwort.eingabe.value, code: code ? code.eingabe.value : werte.code }),
      },
      text
    );
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-start seite-anmeldung' },
      h('h1', { class: 'start-titel' }, 'Sänger-App'),
      h(
        'div',
        { class: 'anmelde-karte' },
        h('div', { class: 'umschalter umschalter-breit', role: 'tablist', 'aria-label': 'Anmelden oder Konto anlegen' }, teil('anmelden', 'Anmelden'), teil('neu', 'Konto anlegen')),
        formular,
        h('p', { class: 'anmelde-fuss' }, datenschutzKnopf())
      )
    )
  );
}
