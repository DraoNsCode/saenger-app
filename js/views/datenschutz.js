// Datenschutz in kurzen Worten (Daniel, 25.12.2026). Offen von der Anmeldung und unter „Ich“.
// Der Text ist ein Entwurf von Claude und beschreibt, was die App tatsächlich tut. Mit der Gemeinde ist er noch nicht abgestimmt.
// Ändert sich, was die App speichert oder wohin sie Daten schickt, hier mitändern.
import { h, hilfeBlatt } from '../ui.js';

export const DATENSCHUTZ = {
  titel: 'Datenschutz',
  absaetze: [
    '**Was wir speichern:** deine E-Mail-Adresse, dein Passwort (verschlüsselt, niemand kann es lesen), wann du dich angemeldet hast, deine Stimme, deine Einstellungen, was und wann du geübt hast und welche Lieder du dir gemerkt oder zuletzt geöffnet hast.',
    '**Wozu:** damit du dich anmelden kannst und dein Fortschritt auf jedem Gerät da ist. Es gibt keine Werbung, und die App schickt dir keine E-Mails. Sie nutzt auch kein Mikrofon.',
    '**Wer es sieht:** du selbst und wer die App technisch betreut. Andere Sänger sehen nichts davon.',
    '**Wo es liegt:** auf deinem Gerät und beim Dienst Supabase, auf einem Server in Frankfurt. Die Seiten der App kommen vom Dienst GitHub. Beide Dienste sehen wie bei jeder Internetseite die Internetadresse (IP) deines Geräts.',
    '**Löschen:** In der Leiste unter „Ich“ kannst du dein Konto jederzeit selbst löschen. Beim Abmelden wird nur dieses Gerät geleert. Im Konto bleibt alles und kommt beim nächsten Anmelden zurück.',
    '**Fragen?** Wende dich an die Chorleitung.',
  ],
};

export const datenschutzKnopf = () => h('button', { class: 'text-knopf', type: 'button', onclick: () => hilfeBlatt(DATENSCHUTZ) }, 'Datenschutz');
