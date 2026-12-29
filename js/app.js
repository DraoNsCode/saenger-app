// Einstieg und Navigation (Hash-Adressen, damit GitHub Pages ohne Server-Regeln reicht)
import { zustand, stationOffen, stationGeschafft, naechsteStation, allesOffen, START } from './speicher.js';
import { station, thema, danach } from './lernplan/plan.js';
import { starteStation } from './lernplan/runde.js';
import { themaFrei, naechsterVorschlag } from './gezielt.js';
import { setzeLautstaerke, stopAlles, klangFreischalten } from './klang.js';
import { playerName } from './player.js';
import { blatt, h, icon } from './ui.js';
import { geheZu, starteVerlauf, blaetterWeg, GARTEN } from './verlauf.js';
import { zeigeGarten } from './views/garten.js';
import { zeigeListe } from './views/weg.js';
import { zeigeThemen, zeigeThema } from './views/themen.js';
import { zeigeScheune } from './views/scheune.js';
import { zeigeKapelle } from './views/kapelle.js';
import { bereichOffen } from './garten.js';
import { zeigeUeben, seitenTitel } from './views/ueben.js';
import { zeigeEinstellungen, zeigeStart } from './views/einstellungen.js';
import { zeigeAnmeldung } from './views/anmeldung.js';
import { zeigeWillkommen, zeigeStartbildschirm } from './views/willkommen.js';
import { hinweisVorAnmeldung, hinweisNachStimmwahl } from './startbildschirm.js';
import { angemeldetAls, holeAufsGeraet } from './konto.js';
import { vergissLieder } from './lieder/geraet.js';
import { starteVorrat } from './vorrat.js';
import { starteAbgleich } from './abgleich.js';
import { ladeRepertoire, vergissRepertoire } from './lernplan/repertoire.js';

const inhalt = document.getElementById('inhalt');
let aufraeumen = null;

setzeLautstaerke(zustand().einstellungen.lautstaerke);
klangFreischalten();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// Zwei Finger vergrößern die App nicht (Daniel, 23.12.2026). Safari übergeht das Verbot im Viewport, deshalb zusätzlich hier
document.addEventListener('gesturestart', (e) => e.preventDefault());

// Listen merken sich, wie weit man gerollt war (23.12.2026, Claudes Wahl): Aus einem Lied zurück steht man wieder beim Lied,
// nicht am Anfang von 160 Zeilen. Gilt, bis die App neu geladen wird. Der Garten springt selbst zur eigenen Station.
const MERKT_STELLE = /^#\/(themen|thema\/.+|ueben\/lieder|ueben\/singen(\/.+)?|ueben\/rat\/.+)$/;
const stellen = new Map();
let gezeigteAdresse = null;
function rolle() {
  const adresse = location.hash;
  const oben = (MERKT_STELLE.test(adresse) && stellen.get(adresse)) || 0;
  window.scrollTo({ top: 0 });
  // Die Liederliste füllt sich erst gleich danach
  if (oben) requestAnimationFrame(() => location.hash === adresse && window.scrollTo({ top: oben }));
}
// Tippt man auf den Reiter, in dem man schon ist, geht es an den Anfang der Seite
document.querySelectorAll('.reiter a').forEach((a) => {
  a.prepend(icon(a.dataset.reiter, 26));
  a.addEventListener('click', () => {
    if (a.getAttribute('href') === location.hash && MERKT_STELLE.test(location.hash)) window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// Solange die Tastatur offen ist, sind die Reiter weg (Daniel, 23.12.2026: „Wenn ich scrolle, während die Tastatur oben ist,
// kommt die Menüleiste von unten in die Mitte des Bildes“). Die Tastatur verkleinert nur den sichtbaren Ausschnitt, nicht die
// Seite; beim Rollen wandert der Ausschnitt nach unten, und die unten festgemachte Leiste kommt mit ins Bild.
const FELD = 'textarea, input:not([type=checkbox], [type=radio], [type=range], [type=button])';
if (window.visualViewport) {
  const vv = window.visualViewport;
  let breite = 0;
  let hoch = 0; // Höhe ohne Tastatur
  const pruefeTastatur = () => {
    const h = vv.height * vv.scale;
    if (window.innerWidth !== breite) hoch = 0; // gedreht
    breite = window.innerWidth;
    hoch = Math.max(hoch, h, document.documentElement.clientHeight);
    document.body.classList.toggle('tastatur', !!document.activeElement?.matches(FELD) && h < hoch * 0.8);
  };
  vv.addEventListener('resize', pruefeTastatur);
  document.addEventListener('focusin', pruefeTastatur);
  document.addEventListener('focusout', () => setTimeout(pruefeTastatur)); // danach ist erst bekannt, was den Fokus hat
}

function reiterMarkieren(name) {
  document.querySelectorAll('.reiter a').forEach((a) => {
    if (a.dataset.reiter === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

// Gemaltes Bild: seit 10.12.2026 nur noch auf Anmelden und Start, als Titelbild der App; seit 25.12.2026 das Rotkehlchen aus
// dem App-Symbol (Daniel: „Nimm E“, bilder/, gesetzt in css/app.css). Alle übrigen Seiten haben die dunkle Bühne und das helle
// Blatt (css/form.css, Klasse „app“ an html). Die Leiste des Handys nimmt das Grün der jeweiligen Seite an.
function setzeStreifen(an) {
  if (an) delete document.documentElement.dataset.streifen;
  else document.documentElement.dataset.streifen = 'aus';
  document.documentElement.classList.toggle('app', !an);
  document.querySelector('meta[name=theme-color]').content = an ? '#2c4a31' : '#26392c';
}

// ohneReiter: die Reiter unten ausblenden. Auf der Lied-Seite steht dort die Abspielleiste (08.12.2026, Claudes Wahl).
function seite(titel, reiter, inRunde = false, ohneReiter = false) {
  document.title = titel ? `${titel} – Sänger-App` : 'Sänger-App';
  playerName(titel);
  document.body.classList.toggle('in-runde', inRunde);
  document.body.classList.toggle('ohne-reiter', ohneReiter);
  reiterMarkieren(reiter);
}

// Wer über einen Link auf eine noch nicht offene Station kommt, erfährt, warum er auf dem Weg landet (N3).
let gesperrt = null;
function zeigeGesperrt(s) {
  const davor = s.freiwillig ? s.zuStation : null;
  const wann = !davor
    ? 'Sie öffnet sich, wenn du die Stationen davor geschafft hast.'
    : stationGeschafft(davor.id)
      ? `Sie öffnet sich erst, wenn du auf dem Weg beim Thema „${thema(s.ab).titel}“ bist.`
      : `Sie öffnet sich, wenn du „${davor.titel}“ geschafft hast.`;
  blatt(h('div', { class: 'blatt-inhalt' }, h('p', { class: 'blatt-frage' }, `„${s.titel}“ ist noch nicht offen.`), h('p', {}, wann)));
}

function zeige() {
  if (gezeigteAdresse != null) stellen.set(gezeigteAdresse, window.scrollY);
  gezeigteAdresse = location.hash;
  if (aufraeumen) aufraeumen();
  aufraeumen = null;
  stopAlles();
  document.querySelectorAll('.blatt-huelle').forEach((b) => b.remove());
  blaetterWeg();
  setzeStreifen(false);

  const teile = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [name, a, b] = teile;

  // Ohne Anmeldung keine App (Daniel, 27.11.2026: „Die App an sich soll ja über Konten laufen“)
  if (!angemeldetAls()) {
    vergissRepertoire();
    vergissLieder();
    seite('Anmelden', '', true);
    setzeStreifen(true);
    if (hinweisVorAnmeldung()) {
      zeigeStartbildschirm(inhalt, zeige);
      return;
    }
    zeigeAnmeldung(inhalt, async () => {
      ladeRepertoire();
      await starteAbgleich(neuerStand, { gleich: false });
      setzeLautstaerke(zustand().einstellungen.lautstaerke);
      geheZu(GARTEN); // einmal nach dem Anmelden der Garten, sonst START (Daniel, 26.12.2026)
      holeAufsGeraet();
    });
    return;
  }

  if (!zustand().stimme) {
    seite('', '', true);
    setzeStreifen(true);
    // Nach der Stimmwahl die Vorstellung der App (Daniel, 25.12.2026). Die Stimme fehlt nur bei einem neuen Konto, also kommt sie einmal.
    zeigeStart(inhalt, () => {
      if (hinweisNachStimmwahl()) zeigeStartbildschirm(inhalt, () => geheZu('#/willkommen'));
      else geheZu('#/willkommen');
    });
    return;
  }

  switch (name) {
    case undefined:
      geheZu(START);
      return;
    case 'willkommen':
      seite('Willkommen', '', true);
      setzeStreifen(true);
      aufraeumen = zeigeWillkommen(inhalt, () => geheZu(GARTEN));
      break;
    case 'weg':
      seite('Garten', 'garten');
      aufraeumen = zeigeGarten(inhalt);
      if (gesperrt) zeigeGesperrt(gesperrt);
      gesperrt = null;
      break;
    case 'liste':
      seite('Dein Weg', 'garten');
      zeigeListe(inhalt);
      break;
    case 'themen':
      seite('Themen', 'garten');
      zeigeThemen(inhalt);
      break;
    case 'thema':
      seite(thema(a)?.titel || 'Thema', 'garten');
      zeigeThema(inhalt, a);
      break;
    case 'scheune':
      seite('Scheune', 'garten');
      aufraeumen = zeigeScheune(inhalt);
      break;
    // Am Ziel (Daniel, 26.12.2026): die Feier, wenn der ganze Weg geschafft ist
    case 'kapelle':
      if (!bereichOffen(null)) {
        geheZu('#/weg');
        return;
      }
      seite('Die Kapelle', 'garten', true);
      aufraeumen = zeigeKapelle(inhalt);
      break;
    // Bis 23.12.2026 „Fundstücke“ im Reiter „Ich“
    case 'abzeichen':
      geheZu('#/scheune');
      return;
    case 'ueben': {
      // Seit 10.12.2026 (Claudes Wahl) zwei Reiter statt der Übersicht „Üben“: „Lieder“ (Chorlieder üben) und „Singen“
      // (Besser singen). Die Adressen bleiben, #/ueben führt zu „Singen“.
      if (!a) {
        geheZu('#/ueben/singen');
        return;
      }
      const lieder = a === 'lieder' || a === 'lied';
      seite(seitenTitel(a, b) || 'Üben', lieder ? 'lieder' : 'singen', false, a === 'lied');
      aufraeumen = zeigeUeben(inhalt, a, b) || null;
      break;
    }
    case 'einstellungen':
      seite('Einstellungen', 'ich');
      zeigeEinstellungen(inhalt);
      break;
    // Eine Station auf dem Weg; #/hilfe/<station> beginnt mit Hilfe (nach zwei misslungenen Runden)
    case 'station':
    case 'hilfe': {
      const s = station(a);
      if (!s || !stationOffen(s.id)) {
        gesperrt = s;
        geheZu('#/weg');
        return;
      }
      seite(s.titel, 'garten', true);
      aufraeumen = starteStation(inhalt, {
        station: s,
        hilfe: name === 'hilfe',
        zurueck: () => geheZu('#/weg'),
        // Ist zum Ausprobieren alles offen, geht es in der Reihenfolge weiter, sonst zur nächsten offenen Station
        weiter: () => {
          const n = allesOffen() ? danach(s) : naechsteStation();
          return n && { text: `Weiter: ${n.titel}`, los: () => geheZu(`#/station/${n.id}`) };
        },
      });
      break;
    }
    // Gezielt üben (Baustein J, Claudes Wahl 07.12.2026): Unter „Themen“ übt man eine Station eines freien Themas,
    // die Runde zählt wie auf dem Weg. #/frei/<station> aus der Themenseite, #/heute/<station> aus „Heute üben“
    // (danach „Nächster Vorschlag“). Gesperrte Themen führen zurück zur Liste.
    case 'frei':
    case 'heute': {
      const s = station(a);
      if (!s || !themaFrei(s.themaId) || !stationOffen(s.id)) {
        geheZu('#/themen');
        return;
      }
      const vonHeute = name === 'heute';
      seite(s.titel, 'garten', true);
      aufraeumen = starteStation(inhalt, {
        station: s,
        ausThemen: true,
        zurueck: () => geheZu(vonHeute ? '#/themen' : `#/thema/${s.themaId}`),
        zurueckText: vonHeute ? 'Zu den Themen' : 'Zum Thema',
        weiter: () => {
          const v = vonHeute ? naechsterVorschlag(s.id) : null;
          return v && { text: 'Nächster Vorschlag', los: () => geheZu(`#/heute/${v.station.id}`) };
        },
      });
      break;
    }
    default:
      geheZu('#/weg');
      return;
  }
  if (!document.body.classList.contains('in-runde')) rolle();
}

starteVerlauf(zeige);
if (angemeldetAls()) ladeRepertoire(); // Lieder aus dem Repertoire für die Übungen, vor der ersten Seite
zeige();
// Beim Start mit dem Konto abgleichen, später auch, wenn die App wieder nach vorn kommt (js/abgleich.js). Hat ein anderes Gerät
// etwas geändert, die Seite neu zeigen, außer sie ist gerade in Gebrauch: Runde, Lied, Ablauf, offenes Blatt oder Eingabe.
const inGebrauch = () =>
  document.body.classList.contains('in-runde') || /^#\/ueben\/(?!lieder$|singen)/.test(location.hash) || !!document.querySelector('.blatt-huelle') || !!document.activeElement?.matches(FELD);
const neuerStand = () => inGebrauch() || zeige();
if (angemeldetAls()) {
  starteAbgleich(neuerStand);
  // Lieder fürs Üben ohne Internet: erst wenn die App steht (js/lieder/geraet.js)
  setTimeout(holeAufsGeraet, 6000);
}
starteVorrat();
