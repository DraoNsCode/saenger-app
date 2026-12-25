// Passwörter (Daniel, 25.12.2026): das eigene ändern, und für die Chorleitung einem Sänger ein neues geben.
// Die App verschickt keine Mails, deshalb gibt es kein Zurücksetzen per E-Mail. Aufbau und Texte sind Claudes Wahl.
import { h, blatt } from '../ui.js';
import { angemeldetAls, passwortAendern, passwortSetzen, meldung } from '../konto.js';
import { feld, mitAnzeigen } from './anmeldung.js';

// Ein Blatt mit Formular. senden() liefert, was danach an seiner Stelle steht; ein Fehler steht über dem Knopf
function formularBlatt(titel, einleitung, felder, knopfText, senden) {
  const fehler = h('p', { class: 'formular-fehler', role: 'alert' });
  const knopf = h('button', { class: 'knopf haupt breit', type: 'submit' }, knopfText);
  const inhalt = h('div', { class: 'blatt-inhalt passwort-blatt' });
  const formular = h(
    'form',
    {
      class: 'formular',
      onsubmit: async (ev) => {
        ev.preventDefault();
        fehler.textContent = '';
        knopf.disabled = true;
        knopf.textContent = 'Einen Moment …';
        try {
          inhalt.replaceChildren(...(await senden()));
        } catch (e) {
          fehler.textContent = meldung(e);
          knopf.disabled = false;
          knopf.textContent = knopfText;
        }
      },
    },
    ...felder,
    fehler,
    knopf
  );
  inhalt.append(h('h2', { class: 'blatt-titel' }, titel), einleitung ? h('p', { class: 'unterzeile' }, einleitung) : '', formular);
  const zu = blatt(inhalt);
  setTimeout(() => inhalt.querySelector('input:not([hidden])')?.focus({ preventScroll: true }), 60);
  return zu;
}

const PASSWORT = { type: 'password', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', required: true };

export function zeigePasswortAendern() {
  // Unsichtbar, damit der Browser das neue Passwort beim richtigen Konto merkt
  const wer = h('input', { type: 'email', autocomplete: 'username', value: angemeldetAls(), hidden: true, readonly: true });
  const alt = mitAnzeigen(feld('Bisheriges Passwort', null, { ...PASSWORT, autocomplete: 'current-password' }));
  const neu = mitAnzeigen(feld('Neues Passwort', 'mindestens 8 Zeichen', { ...PASSWORT, autocomplete: 'new-password', minlength: '8' }));
  formularBlatt('Passwort ändern', null, [wer, alt.el, neu.el], 'Passwort ändern', async () => {
    alt.verbergen();
    neu.verbergen();
    await passwortAendern(alt.eingabe.value, neu.eingabe.value);
    return [h('h2', { class: 'blatt-titel' }, 'Passwort geändert'), h('p', {}, 'Melde dich ab jetzt mit dem neuen Passwort an.')];
  });
}

// Zum Vorlesen und Abtippen: ohne Zeichen, die man verwechselt (0 und o, 1 und l), in drei Gruppen
export function neuesPasswort(zufall = crypto.getRandomValues(new Uint32Array(12))) {
  const zeichen = 'abcdefghjkmnpqrstuvwxyz23456789';
  return [...zufall].map((z) => zeichen[z % zeichen.length]).join('').replace(/(.{4})(?=.)/g, '$1-');
}

export function zeigePasswortSetzen() {
  const email = feld('E-Mail des Sängers', null, { type: 'email', autocomplete: 'off', required: true });
  const neu = feld('Neues Passwort', 'Vorschlag, du kannst ihn ändern', { ...PASSWORT, type: 'text', autocomplete: 'off', minlength: '8', value: neuesPasswort() });
  formularBlatt('Neues Passwort für einen Sänger', 'Das bisherige Passwort gilt danach nicht mehr. Der Fortschritt bleibt.', [email.el, neu.el], 'Passwort setzen', async () => {
    const wer = email.eingabe.value.trim();
    const passwort = neu.eingabe.value;
    await passwortSetzen(wer, passwort);
    const kopieren = h('button', { class: 'knopf zweit', type: 'button', onclick: () => navigator.clipboard?.writeText(passwort).then(() => (kopieren.textContent = 'Kopiert')).catch(() => {}) }, 'Kopieren');
    return [
      h('h2', { class: 'blatt-titel' }, 'Das neue Passwort gilt'),
      h('p', {}, `Für ${wer}. Die App verschickt es nicht: Gib es selbst weiter, zum Beispiel am Telefon. Die Striche gehören dazu.`),
      h('p', { class: 'passwort-neu' }, passwort),
      kopieren,
      h('p', { class: 'unterzeile' }, 'Wenn du das hier schließt, wird es nicht mehr angezeigt. Nach dem Anmelden kann der Sänger unter „Ich“ ein eigenes wählen.'),
    ];
  });
}
