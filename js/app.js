// Einstieg und Navigation (Hash-Adressen, damit GitHub Pages ohne Server-Regeln reicht)
import { zustand, stationOffen, stationGeschafft, naechsteStation } from './speicher.js';
import { station, thema, mischungsPaare, noetigeStationVon } from './lernweg.js';
import { themaFrei, naechsterVorschlag } from './gezielt.js';
import { setzeLautstaerke, stopAlles, klangFreischalten } from './klang.js';
import { icon, blatt, h } from './ui.js';
import { starteRunde } from './runde.js';
import { zeigeWeg } from './views/weg.js';
import { zeigeGarten } from './views/garten.js';
import { zeigeThemen, zeigeThema } from './views/themen.js';
import { zeigeAbzeichen } from './views/abzeichen.js';
import { zeigeUeben, seitenTitel } from './views/ueben.js';
import { zeigeEinstellungen, zeigeStart } from './views/einstellungen.js';
import { zeigeAnmeldung } from './views/anmeldung.js';
import { angemeldetAls } from './konto.js';
import { starteAbgleich } from './abgleich.js';

const inhalt = document.getElementById('inhalt');
let aufraeumen = null;

document.querySelectorAll('.reiter a').forEach((a) => a.prepend(icon(a.dataset.reiter, 26)));

setzeLautstaerke(zustand().einstellungen.lautstaerke);
klangFreischalten();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function reiterMarkieren(name) {
  document.querySelectorAll('.reiter a').forEach((a) => {
    if (a.dataset.reiter === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

// Gemalter Streifen über den Seiten (Farbwelt B, OPTIK.md „Richtung B in Worten“): Anmelden und Start die Obstwiese,
// Themen und Runden der Bereich ihrer Etappe, Lieder die Kapelle, Singen der Kräutergarten, Ich (Fundstücke und
// Einstellungen) der Weinberg (seit 10.12.2026, vorher Abzeichen die Kapelle und Einstellungen keiner).
// Die Zuordnung Etappe → Bereich steht in garten/garten.json, die Bilder in garten/streifen/.
let gartenBereiche = null;
let streifenWahl = null;
fetch('garten/garten.json')
  .then((r) => r.json())
  .then((d) => {
    gartenBereiche = d.bereiche;
    setzeStreifen(streifenWahl, document.documentElement.dataset.kopf === 'klein');
  })
  .catch(() => {});
// klein: Unterseiten (Thema, Lied, Übung, Erklärung) bekommen nur einen schmalen Streifen, damit der Inhalt oben steht
// (10.12.2026, Claudes Wahl). Die Hauptseiten der Reiter behalten den großen.
function setzeStreifen(wahl, klein = false) {
  streifenWahl = wahl;
  const wurzel = document.documentElement;
  wurzel.dataset.kopf = klein ? 'klein' : 'gross';
  if (!wahl) {
    wurzel.dataset.streifen = 'aus';
    return;
  }
  let key = wahl.bild;
  if (wahl.thema) {
    const b = gartenBereiche && gartenBereiche.find((x) => x.thema === wahl.thema);
    key = b ? b.ordner || b.platzhalter : 'obstwiese';
  }
  delete wurzel.dataset.streifen;
  // als volle Adresse: url() in einer CSS-Variablen löst der Browser sonst gegen css/ auf
  wurzel.style.setProperty('--grund', `url("${new URL(`garten/streifen/${key}.webp`, document.baseURI).href}")`);
}

// ohneReiter: die Reiter unten ausblenden. Auf der Lied-Seite steht dort die Abspielleiste (08.12.2026, Claudes Wahl).
function seite(titel, reiter, inRunde = false, ohneReiter = false) {
  document.title = titel ? `${titel} – Choristen-App` : 'Choristen-App';
  document.body.classList.toggle('in-runde', inRunde);
  document.body.classList.toggle('ohne-reiter', ohneReiter);
  reiterMarkieren(reiter);
}

// Wer über einen Link auf eine noch nicht offene Station kommt, erfährt, warum er auf dem Weg landet (N3).
let gesperrt = null;
function zeigeGesperrt(s) {
  const davor = s.freiwillig ? noetigeStationVon(s) : null;
  const wann = !davor
    ? 'Sie öffnet sich, wenn du die Stationen davor geschafft hast.'
    : stationGeschafft(davor.id)
      ? 'Sie öffnet sich erst, wenn du auf dem Weg eine spätere Etappe erreicht hast.'
      : `Sie öffnet sich, wenn du „${davor.titel}“ geschafft hast.`;
  blatt(h('div', { class: 'blatt-inhalt' }, h('p', { class: 'blatt-frage' }, `„${s.titel}“ ist noch nicht offen.`), h('p', {}, wann)));
}

function zeige() {
  if (aufraeumen) aufraeumen();
  aufraeumen = null;
  stopAlles();
  document.querySelectorAll('.blatt-huelle').forEach((b) => b.remove());

  const teile = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [name, a, b] = teile;

  // Ohne Anmeldung keine App (Daniel, 27.11.2026: „Die App an sich soll ja über Konten laufen“)
  if (!angemeldetAls()) {
    seite('Anmelden', '', true);
    setzeStreifen({ bild: 'obstwiese' });
    zeigeAnmeldung(inhalt, async () => {
      await starteAbgleich();
      setzeLautstaerke(zustand().einstellungen.lautstaerke);
      if (location.hash === '#/weg') zeige();
      else location.hash = '#/weg';
    });
    return;
  }

  if (!zustand().stimme) {
    seite('', '', true);
    setzeStreifen({ bild: 'obstwiese' });
    zeigeStart(inhalt);
    return;
  }

  switch (name) {
    case undefined:
    case 'weg':
      // Der Garten ersetzt die Notenzeile (Phase 4, 07.12.2026). Die Notenzeile bleibt unter #/notenzeile erreichbar.
      seite('Garten', 'garten');
      setzeStreifen(null);
      aufraeumen = zeigeGarten(inhalt);
      if (gesperrt) zeigeGesperrt(gesperrt);
      gesperrt = null;
      break;
    case 'notenzeile':
      seite('Weg', 'garten');
      setzeStreifen(null);
      zeigeWeg(inhalt);
      break;
    case 'themen':
      seite('Themen', 'themen');
      setzeStreifen({ thema: naechsteStation()?.themaId || 'notenbild' });
      zeigeThemen(inhalt);
      break;
    case 'thema':
      seite(thema(a)?.titel || 'Thema', 'themen');
      setzeStreifen({ thema: a }, true);
      zeigeThema(inhalt, a);
      break;
    case 'abzeichen':
      seite('Fundstücke', 'ich');
      setzeStreifen({ bild: 'weinberg' });
      zeigeAbzeichen(inhalt);
      break;
    case 'ueben': {
      // Seit 10.12.2026 (Claudes Wahl) zwei Reiter statt der Übersicht „Üben“: „Lieder“ (Chorlieder üben) und „Singen“
      // (Besser singen). Die Adressen bleiben, #/ueben führt zu „Singen“.
      if (!a) {
        location.replace('#/ueben/singen');
        return;
      }
      const lieder = a === 'lieder' || a === 'lied';
      seite(seitenTitel(a, b) || 'Üben', lieder ? 'lieder' : 'singen', false, a === 'lied');
      setzeStreifen({ bild: lieder ? 'kapelle' : 'kraeutergarten' }, a !== 'lieder' && a !== 'singen');
      aufraeumen = zeigeUeben(inhalt, a, b) || null;
      break;
    }
    case 'einstellungen':
      seite('Einstellungen', 'ich');
      setzeStreifen({ bild: 'weinberg' });
      zeigeEinstellungen(inhalt);
      break;
    case 'station': {
      const s = station(a);
      if (!s || !stationOffen(s.id)) {
        if (s) gesperrt = s;
        location.replace('#/weg');
        return;
      }
      seite(s.titel, 'garten', true);
      setzeStreifen({ thema: s.themaId });
      aufraeumen = starteRunde(inhalt, {
        titel: s.titel,
        themaId: s.themaId,
        stationId: s.id,
        uebungen: s.mischung ? [] : [s.uebung],
        paare: s.mischung ? mischungsPaare(thema(s.themaId)) : null,
        stufe: s.stufe,
        zurueck: () => (location.hash = '#/weg'),
        weiter: (n) => (location.hash = `#/station/${n.id}`),
      });
      break;
    }
    // Gezielt üben (Baustein J, Claudes Wahl 07.12.2026): Im Reiter „Themen“ übt man eine Station eines freien Themas,
    // die Runde zählt wie auf dem Weg. #/frei/<station> aus der Themenseite, #/heute/<station> aus „Heute üben“
    // (danach „Nächster Vorschlag“). Gesperrte Themen führen zurück zur Liste.
    case 'frei':
    case 'heute': {
      const s = station(a);
      if (!s || !themaFrei(s.themaId) || !stationOffen(s.id)) {
        location.replace('#/themen');
        return;
      }
      const t = thema(s.themaId);
      const vonHeute = name === 'heute';
      const rundenTitel = s.mischung ? `Gemischt: ${t.titel}` : s.titel;
      seite(rundenTitel, 'themen', true);
      setzeStreifen({ thema: s.themaId });
      aufraeumen = starteRunde(inhalt, {
        titel: rundenTitel,
        themaId: s.themaId,
        stationId: s.id,
        ausThemen: true,
        uebungen: s.mischung ? [] : [s.uebung],
        paare: s.mischung ? mischungsPaare(t) : null,
        stufe: s.stufe,
        zurueck: () => (location.hash = vonHeute ? '#/themen' : `#/thema/${s.themaId}`),
        zurueckText: vonHeute ? 'Zu den Themen' : 'Zum Thema',
        naechster: vonHeute
          ? () => {
              const v = naechsterVorschlag(s.id);
              return v ? () => (location.hash = `#/heute/${v.station.id}`) : null;
            }
          : null,
      });
      break;
    }
    default:
      location.replace('#/weg');
      return;
  }
  if (!document.body.classList.contains('in-runde')) window.scrollTo({ top: 0 });
}

window.addEventListener('hashchange', zeige);
zeige();
// Beim Start mit dem Konto abgleichen; hat ein anderes Gerät etwas geändert, die Seite neu zeigen (nicht mitten in einer Runde)
if (angemeldetAls()) {
  starteAbgleich(() => {
    if (!document.body.classList.contains('in-runde')) zeige();
  });
}
