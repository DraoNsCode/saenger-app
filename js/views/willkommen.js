// Die ersten Schritte (Daniel, 25.12.2026: „den Startbildschirm-Hinweis und ein kurzes Onboarding“). Aufbau, Texte und Bilder
// sind Claudes Wahl: kein Rundgang zum Durchtippen, sondern eine Frage, deren Antworten zugleich zeigen, was die App kann.
import { h, icon, blatt } from '../ui.js';
import { geraet, kannInstallieren, installiere, merkeStartbildschirm, startbildschirmOffen } from '../startbildschirm.js';

// ---------- Womit möchtest du anfangen? ----------
const BEREICHE = [
  { id: 'ueben', zeichen: 'garten', href: '#/weg', titel: 'Üben', text: 'Noten und Rhythmus lernen. Dabei wächst dein Garten.' },
  { id: 'lieder', zeichen: 'lieder', href: '#/ueben/lieder', titel: 'Lieder', text: 'Chorlieder anhören und deine Stimme mitsingen.' },
  { id: 'singen', zeichen: 'singen', href: '#/ueben/singen', titel: 'Singen', text: 'Dich einsingen und Rat finden, wenn es beim Singen hakt.' },
];

export function zeigeWillkommen(wurzel) {
  const wo = matchMedia('(min-width: 1000px)').matches ? 'links' : 'unten';
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-start seite-willkommen' },
      h('h1', { class: 'start-titel' }, 'Womit möchtest du anfangen?'),
      h(
        'div',
        { class: 'anfang' },
        ...BEREICHE.map((b) =>
          h(
            'a',
            { class: 'anfang-karte', href: b.href },
            h('img', { src: new URL(`../../bilder/anfang-${b.id}.webp`, import.meta.url).href, alt: '', width: 880, height: 660 }),
            h('span', { class: 'anfang-text' }, h('strong', {}, icon(b.zeichen, 24), b.titel), h('span', {}, b.text))
          )
        )
      ),
      h('p', { class: 'anfang-fuss' }, `Alles findest du auch ${wo} in der Leiste.`)
    )
  );
}

// ---------- Startbildschirm ----------
const taste = (name, wort) => h('span', { class: 'taste', role: 'img', 'aria-label': wort }, icon(name, 20));

// So heißt er auf dem Gerät selbst
export const schirm = () => (geraet().system === 'android' ? 'Startbildschirm' : 'Home-Bildschirm');

// Wortlaut der Menüs: Apples Benutzerhandbuch für das iPhone (iOS 26 und 27); auf älteren Geräten „Zum Home-Bildschirm“
function schritte() {
  const { system, menue, alt } = geraet();
  if (system === 'android')
    return [
      ['Öffne das Menü des Browsers ', taste('punkteHoch', 'drei Punkte übereinander'), ', meist oben rechts.'],
      ['Tippe auf „Zum Startbildschirm hinzufügen“ oder „App installieren“.'],
      ['Öffne die App ab jetzt dort: Tippe auf das Rotkehlchen.'],
    ];
  const wo = system === 'ipad' ? 'oben rechts' : alt ? 'ganz unten' : 'ganz oben oder ganz unten';
  return [
    menue
      ? ['Tippe unten auf ', menue === 'mehr' ? taste('punkte', 'drei Punkte') : taste('seitenmenue', 'drei Striche'), ' und dann auf „Teilen“ ', taste('teilen', 'Quadrat mit Pfeil nach oben'), '.']
      : [`Tippe ${wo} auf `, taste('teilen', 'Quadrat mit Pfeil nach oben'), '.'],
    [`Rolle nach unten und tippe auf ${alt ? '„Zum Home-Bildschirm“' : '„Zu Home-Bildschirm hinzufügen“'} `, taste('dazu', 'Quadrat mit Plus'), '.'],
    ['Tippe oben auf „Hinzufügen“.'],
    ['Geh auf deinen Home-Bildschirm und tippe auf das neue Rotkehlchen. Melde dich dort an.'],
  ];
}
const liste = () => h('ol', { class: 'schritte' }, ...schritte().map((s) => h('li', {}, h('span', {}, ...s))));

// Eigene Seite vor dem Anmelden (iPhone) oder nach der Stimmwahl (Android, mit Knopf). weiter(): ohne Startbildschirm oder danach
export function zeigeStartbildschirm(wurzel, weiter) {
  const mitKnopf = kannInstallieren();
  const spaeter = h('button', { class: 'knopf zweit breit', type: 'button', onclick: () => { merkeStartbildschirm('spaeter'); weiter(); } }, mitKnopf ? 'Später' : `Ohne ${schirm()} weiter`);
  const knopf = h('button', { class: 'knopf haupt breit', type: 'button', onclick: async () => { knopf.disabled = true; if (!(await installiere().catch(() => false))) merkeStartbildschirm('spaeter'); weiter(); } }, 'Auf den Startbildschirm legen');
  wurzel.replaceChildren(
    h(
      'section',
      { class: `seite seite-start seite-startbildschirm${mitKnopf ? ' mit-knopf' : ''}` },
      h('h1', { class: 'start-titel' }, 'Sänger-App'),
      h(
        'div',
        { class: 'anmelde-karte' },
        h('h2', {}, `Leg die App ${mitKnopf ? '' : 'zuerst '}auf deinen ${schirm()}`),
        h('p', { class: 'unterzeile' }, 'Dann öffnest du sie wie jede andere App.'),
        mitKnopf ? knopf : liste(),
        spaeter,
        h('p', { class: 'unterzeile schirm-spaeter' }, 'Du kannst es später unter „Ich“ nachholen.')
      )
    )
  );
}

// Unter „Ich“, solange die App im Browser läuft
export function startbildschirmKnopf(danach) {
  if (!startbildschirmOffen()) return null;
  const anleitung = () => blatt(h('div', { class: 'blatt-inhalt' }, h('h2', { class: 'blatt-titel' }, `Auf den ${schirm()}`), liste()));
  return h('button', { class: 'knopf zweit', type: 'button', onclick: async () => (kannInstallieren() ? (await installiere()) && danach() : anleitung()) }, kannInstallieren() ? 'Auf den Startbildschirm legen' : 'So geht es');
}
