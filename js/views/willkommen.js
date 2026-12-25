// Die ersten Schritte (Daniel, 25.12.2026): der Hinweis zum Startbildschirm und „eine kurze, einfache Vorstellung der App in drei
// Fenstern hintereinander, ein Fenster pro Funktion“. Aufbau, Texte und Bilder sind Claudes Wahl.
import { zustand } from '../speicher.js';
import { h, icon, blatt } from '../ui.js';
import { geraet, kannInstallieren, installiere, merkeStartbildschirm, startbildschirmOffen } from '../startbildschirm.js';

// ---------- Vorstellung: drei Fenster hintereinander, eines je Funktion ----------
// Oben je Fenster ein anderes Rotkehlchen, darunter drei Schritte mit kleinen Bildern (Daniel, 25.12.2026: „in einigen
// Schritten das Prinzip erklären mit kleinen Bildchen“, „die Variation des Rotkehlchens für alle drei Fenster“). Üben zeigt
// denselben Baum kahl und in Blüte. Die Schritte bei Lieder hat Daniel vorgegeben, die übrigen Texte sind Claudes Wahl.
const foto = (name) => h('img', { src: new URL(`../../bilder/${name}.webp`, import.meta.url).href, alt: '' });

// Kleine Zeichnungen, der echten Ansicht nachgebaut. Alles in 240 x 200, damit Schrift und Formen mit dem Bild wachsen.
const zeichnung = (inhalt) => {
  const el = h('span', { class: 'mini' });
  el.innerHTML = `<svg viewBox="0 0 240 200" aria-hidden="true"><rect class="m-grund" width="240" height="200"/>${inhalt}</svg>`;
  return el;
};
const linien = (y, x1 = 20, x2 = 220) => [0, 1, 2, 3, 4].map((i) => `<path class="m-linie" d="M${x1} ${y + i * 10}H${x2}"/>`).join('');
const note = (x, y, klasse = '') => `<g class="m-note ${klasse}"><ellipse cx="${x}" cy="${y}" rx="7.5" ry="5.6" transform="rotate(-20 ${x} ${y})"/><path d="M${x + 6.5} ${y - 2}V${y - 36}"/></g>`;
const zeile = (y, hoch, text, klasse = '') => `<rect class="m-feld ${klasse}" x="16" y="${y}" width="208" height="${hoch}" rx="10"/><text class="m-text ${klasse}" x="126" y="${y + hoch / 2 + 6.5}" text-anchor="middle">${text}</text>`;
const haken = (x, y) => `<path class="m-haken" d="M${x} ${y}l6 6 11-13"/>`;

const uebung = () =>
  zeichnung(
    `<text class="m-text schmal" x="230" y="25" text-anchor="end">Wie ist der zweite Ton?</text>` +
      `<rect class="m-feld" x="16" y="36" width="208" height="68" rx="10"/>${linien(52, 28, 212)}${note(88, 92)}${note(152, 77)}` +
      `<rect class="m-feld gut" x="16" y="112" width="208" height="36" rx="10"/><text class="m-text gut" x="120" y="137" text-anchor="middle">Höher</text>${haken(190, 130)}` +
      `<rect class="m-feld" x="16" y="155" width="208" height="36" rx="10"/><text class="m-text" x="120" y="180" text-anchor="middle">Tiefer</text>`
  );
const suche = () =>
  zeichnung(
    `<rect class="m-feld" x="16" y="14" width="208" height="42" rx="21"/><circle class="m-lupe" cx="68" cy="33" r="8"/><path class="m-lupe" d="M74 39l7 7"/><text class="m-text zart" x="94" y="41">Titel</text>` +
      [66, 108, 150].map((y, i) => `<rect class="m-feld ${i === 1 ? 'gut' : ''}" x="16" y="${y}" width="208" height="36" rx="9"/><rect class="m-chip" x="25" y="${y + 8}" width="34" height="20" rx="6"/><path class="m-zeile" d="M74 ${y + 18}H${[196, 176, 206][i]}"/>`).join('')
  );
const TAKTE = [[40, 64], [68, 54], [110, 49], [138, 59], [176, 54], [202, 64], [40, 159], [68, 154], [110, 164], [138, 169], [176, 159], [202, 164]];
const system = (y) => `${linien(y)}<path class="m-strich" d="M20 ${y}v40M92 ${y}v40M158 ${y}v40M220 ${y}v40"/>`;
const blattNoten = () => zeichnung(`<rect class="m-blatt" width="240" height="200"/>${system(34)}${system(134)}${TAKTE.map(([x, y]) => note(x, y)).join('')}`);
const abspielen = () =>
  zeichnung(
    `<rect class="m-blatt" width="240" height="200"/><rect class="m-stelle" x="92" y="14" width="66" height="78" rx="6"/>${system(34)}${TAKTE.slice(0, 6).map(([x, y]) => note(x, y)).join('')}` +
      `<rect class="m-grund" y="108" width="240" height="92"/><path class="m-zeile" d="M96 154H212"/><path class="m-lauf" d="M96 154H146"/><circle class="m-knopf" cx="146" cy="154" r="9"/><circle class="m-knopf" cx="50" cy="154" r="29"/><path class="m-dreieck" d="M42 140v28l23-14z"/>`
  );
const einsingen = () =>
  zeichnung(
    `<rect class="m-feld an" x="14" y="18" width="212" height="164" rx="14"/><text class="m-titel hell" x="120" y="62" text-anchor="middle">Einsingen</text>` +
      [['Kurz', 26], ['Lang', 124]].map(([t, x]) => `<rect class="m-feld" x="${x}" y="92" width="90" height="66" rx="10"/><text class="m-text" x="${x + 45}" y="132" text-anchor="middle">${t}</text>`).join('')
  );
const hakt = () => zeichnung(zeile(14, 50, 'Hohe Töne werden eng', 'schmal') + zeile(75, 50, 'Mir geht die Luft aus', 'schmal an') + zeile(136, 50, 'Meine Stimme kippt um', 'schmal'));
const rat = () =>
  zeichnung(
    `<rect class="m-feld" x="16" y="14" width="208" height="172" rx="10"/><text class="m-titel" x="214" y="48" text-anchor="end">Das hilft gleich</text>` +
      [70, 98].map((y, i) => `${haken(32, y)}<path class="m-zeile" d="M62 ${y}H${i ? 176 : 204}"/>`).join('') +
      `<rect class="m-feld gut" x="30" y="124" width="180" height="46" rx="9"/><path class="m-pfeil" d="M46 136v22l18-11z"/><text class="m-text gut" x="76" y="153">Übung</text>`
  );

const NAME = { S: 'Sopran', A: 'Alt', T: 'Tenor', B: 'Bass' };
const fenster = (name) => [
  {
    id: 'ueben',
    zeichen: 'ueben',
    titel: 'Üben',
    schritte: [
      [foto('anfang-garten-leer'), 'Im leeren Garten beginnen', 'Dein Garten zeigt dir, wie weit du bist.'],
      [uebung(), 'Kurze Übungen lösen', 'Zu Noten und Rhythmus.'],
      [foto('anfang-garten-voll'), 'Den Garten aufblühen lassen', 'Mit jeder geschafften Übung wächst etwas Neues.'],
    ],
  },
  {
    id: 'lieder',
    zeichen: 'lieder',
    titel: 'Lieder',
    schritte: [
      [suche(), 'Chorlied finden', 'Nach Nummer oder Titel suchen.'],
      [blattNoten(), 'Noten anschauen', 'Direkt auf dem Bildschirm.'],
      [abspielen(), 'Noten abspielen', `Auf Wunsch mit dem ${name} lauter als die anderen Stimmen.`],
    ],
  },
  {
    id: 'singen',
    zeichen: 'singen',
    titel: 'Singen',
    schritte: [
      [einsingen(), 'Zu Hause einsingen', 'Die App führt dich Schritt für Schritt.'],
      [hakt(), 'Auswählen, wo es hakt', 'Zum Beispiel: „Mir geht die Luft aus“.'],
      [rat(), 'Gezielt üben', 'Mit Rat und passenden Übungen.'],
    ],
  },
];

export function zeigeWillkommen(wurzel, fertig) {
  let nr = 0;
  const FENSTER = fenster(NAME[zustand().stimme] || 'Sopran');
  const letztes = FENSTER.length - 1;
  const inhalte = FENSTER.map((f) =>
    h(
      'div',
      { class: 'vorstellung-fenster' },
      h('h1', {}, h('img', { src: `bilder/menue-${f.zeichen}.webp`, alt: '', width: 44, height: 44 }), f.titel),
      h('ol', {}, ...f.schritte.map(([bild, text, dazu]) => h('li', {}, h('span', { class: 'vorstellung-bild', 'aria-hidden': 'true' }, bild), h('p', {}, h('strong', {}, text), h('span', {}, dazu)))))
    )
  );
  const szenen = FENSTER.map((f) => h('img', { class: `vorstellung-szene szene-${f.id}`, src: new URL(`../../bilder/anfang-${f.id}.webp`, import.meta.url).href, alt: '' }));
  const punkte = FENSTER.map(() => h('span', {}));
  const weiter = h('button', { class: 'knopf haupt breit', type: 'button', onclick: () => (nr === letztes ? fertig() : zeige(nr + 1)) });
  const zurueck = h('button', { class: 'text-knopf', type: 'button', onclick: () => zeige(nr - 1) }, 'Zurück');
  const ueberspringen = h('button', { class: 'text-knopf', type: 'button', onclick: fertig }, 'Überspringen');
  const stand = h('div', { class: 'vorstellung-punkte', role: 'img' }, ...punkte);

  function zeige(n) {
    nr = Math.max(0, Math.min(letztes, n));
    [szenen, inhalte, punkte].forEach((reihe) => reihe.forEach((el, i) => el.classList.toggle('da', i === nr)));
    // Alle drei Fenster liegen übereinander, damit die Karte gleich hoch bleibt und der Knopf nicht springt
    inhalte.forEach((el, i) => el.setAttribute('aria-hidden', i === nr ? 'false' : 'true'));
    stand.setAttribute('aria-label', `Fenster ${nr + 1} von ${FENSTER.length}`);
    weiter.textContent = nr === letztes ? 'Los geht’s' : 'Weiter';
    zurueck.style.visibility = nr ? '' : 'hidden';
    ueberspringen.style.visibility = nr === letztes ? 'hidden' : '';
  }

  // Auch mit dem Finger wischen und am PC mit den Pfeiltasten
  let ab = null;
  const seite = h(
    'section',
    {
      class: 'seite seite-start seite-vorstellung',
      ontouchstart: (e) => (ab = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null),
      ontouchend: (e) => {
        if (!ab) return;
        const x = e.changedTouches[0].clientX - ab[0];
        const y = e.changedTouches[0].clientY - ab[1];
        ab = null;
        if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) zeige(nr + (x < 0 ? 1 : -1));
      },
    },
    h('div', { class: 'vorstellung-szenen', 'aria-hidden': 'true' }, ...szenen),
    h('div', { class: 'vorstellung-karte' }, h('div', { class: 'vorstellung-inhalt', 'aria-live': 'polite' }, ...inhalte), h('div', { class: 'vorstellung-fuss' }, weiter, zurueck, stand, ueberspringen))
  );
  const taste = (e) => {
    if (e.key === 'ArrowRight') zeige(nr + 1);
    else if (e.key === 'ArrowLeft') zeige(nr - 1);
  };
  document.addEventListener('keydown', taste);
  zeige(0);
  wurzel.replaceChildren(seite);
  return () => document.removeEventListener('keydown', taste);
}

// ---------- Startbildschirm ----------
const taste = (name, wort) => h('span', { class: 'bild-taste', role: 'img', 'aria-label': wort }, icon(name, 20));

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
