// Der Player des Geräts: Sperrbildschirm, Kontrollzentrum, Benachrichtigung, Tasten am Kopfhörer, Medientasten am PC.
// (Daniel, 29.12.2026: „Bei der Sänger-App wird der Player immer mit meinem GitHub Namen angezeigt.“)
//
// Der Name: Meldet die Seite keinen Titel, schreibt das Gerät ihre Adresse hin (iPhone als Titel, Android als Interpret).
// Deshalb hat jede Seite einen Titel (playerName), und „artist“ ist nie leer.
//
// Die Tasten: Der Klang der App entsteht ohne Tondatei (js/klang.js). Dafür zeigt Android gar keinen Player, und das iPhone
// gibt Vor, Zurück und den Zeitstrahl nicht an die Seite weiter. Solange ein Lied oder eine Übung läuft, spielt daneben
// deshalb eine stille Tonspur in einem <audio>-Element, der Anker. An ihm hängt der Player. Hält das Gerät den Anker an
// (Anruf, andere App, Kopfhörer gezogen), hält auch die App an. Geht der Anker nicht, spielt alles wie ohne ihn.
import { haltOffen } from './klang.js';

const APP = 'Sänger-App';
// So lange bleibt der Player nach dem Anhalten. In der App braucht ihn dann niemand mehr (Daniel, 10.12.2026: „durchgehend
// eine Playerbenachrichtigung“). Hat man am Gerät angehalten, will man dort auch weiterhören.
const REST_APP = 10000;
const REST_GERAET = 5 * 60000;

const medien = typeof navigator !== 'undefined' ? navigator.mediaSession : null;
let seitenName = APP;
let aktiv = null; // was gerade im Player steht (zeigePlayer)
let laeuft = false;
let anker = null;
let stille = null; // Adresse der stillen Tonspur
let restZeit = null;

// Titel und Bild werden nur einmal angelegt, danach ändern sich nur die Zeilen, die wirklich anders sind. Mit jeder neuen
// Angabe lädt Safari das Bild neu und wechselt solange die Kennung des Stücks. Das iPhone zählt dann vermutlich wieder ab
// null (Daniel, 29.12.2026: Die Anzeige „geht bspw. von null los, obwohl das Lied normal weiterspielt“).
function beschrifte(titel, was = null) {
  if (!medien || typeof MediaMetadata === 'undefined') return;
  try {
    const da = medien.metadata;
    if (da) {
      const neu = { title: titel, artist: was || APP, album: was ? APP : '' };
      for (const [k, wert] of Object.entries(neu)) if (da[k] !== wert) da[k] = wert;
      return;
    }
    const bild = new URL('../icon-maskable-512.png', import.meta.url).href; // ohne runde Ecken, die macht das Gerät
    medien.metadata = new MediaMetadata({ title: titel, artist: was || APP, album: was ? APP : '', artwork: [{ src: bild, sizes: '512x512', type: 'image/png' }] });
  } catch (e) {
    /* ältere Browser */
  }
}

// Name für alles, was außerhalb von Lied und Übung klingt, etwa ein einzelner Ton in einer Station
export function playerName(titel) {
  seitenName = titel || APP;
  if (!aktiv) beschrifte(seitenName);
}

// Zehn Sekunden Stille als WAV, hier berechnet. Kürzer als fünf Sekunden zählt für die Browser nicht als Musik.
function stilleSpur() {
  if (stille) return stille;
  const rate = 8000;
  const bytes = rate * 10 * 2;
  const d = new DataView(new ArrayBuffer(44 + bytes));
  const text = (ab, t) => [...t].forEach((z, i) => d.setUint8(ab + i, z.charCodeAt(0)));
  text(0, 'RIFF');
  d.setUint32(4, 36 + bytes, true);
  text(8, 'WAVEfmt ');
  d.setUint32(16, 16, true);
  d.setUint16(20, 1, true); // PCM
  d.setUint16(22, 1, true); // ein Kanal
  d.setUint32(24, rate, true);
  d.setUint32(28, rate * 2, true);
  d.setUint16(32, 2, true);
  d.setUint16(34, 16, true);
  text(36, 'data');
  d.setUint32(40, bytes, true);
  stille = URL.createObjectURL(new Blob([d.buffer], { type: 'audio/wav' }));
  return stille;
}

function ankern() {
  try {
    if (!anker) {
      anker = new Audio();
      anker.loop = true;
      // Nur was das Gerät von sich aus tut. Eigenes Anhalten und Starten setzt „laeuft“ vorher.
      anker.addEventListener('pause', () => laeuft && anker.paused && halteAn());
      anker.addEventListener('play', () => !laeuft && !anker.paused && aktiv?.spiele());
    }
    if (!anker.getAttribute('src')) anker.src = stilleSpur();
    anker.play()?.catch(() => {});
  } catch (e) {
    /* dann ohne Anker */
  }
}

// Auch die Tasten nur anmelden, wenn sich etwas ändert: Jede Anmeldung lässt das Gerät die Anzeige neu aufbauen
const belegt = {};
function taste(name, tu) {
  if (!!belegt[name] === !!tu) return;
  belegt[name] = tu;
  try {
    medien?.setActionHandler(name, tu);
  } catch (e) {
    /* kennt dieser Browser nicht */
  }
}

function zeigeZeit() {
  try {
    const { dauer, stelle = 0 } = aktiv;
    // Ohne Dauer ausdrücklich „unendlich“, sonst zeigte das Gerät die zehn Sekunden der stillen Tonspur
    if (dauer > 0) medien?.setPositionState({ duration: dauer, position: Math.min(Math.max(0, stelle), dauer), playbackRate: 1 });
    else medien?.setPositionState({ duration: Infinity, position: 0, playbackRate: 1 });
  } catch (e) {
    /* ältere Browser */
  }
}

// Etwas läuft oder hat sich geändert. inhalt: { titel, was, dauer, stelle (Sekunden), spiele(), pause(), springe(zu, um), anfang() }
// springe: zu einer Sekunde, oder (zu = null) um so viele Sekunden weiter. Ohne springe gibt es weder Zeitstrahl noch „10 Sekunden zurück“ und „vor“.
export function zeigePlayer(inhalt) {
  clearTimeout(restZeit);
  aktiv = inhalt;
  laeuft = true;
  haltOffen(true);
  beschrifte(inhalt.titel, inhalt.was);
  ankern();
  if (medien) medien.playbackState = 'playing';
  zeigeZeit();

  // Die Tasten fragen immer nach dem, was gerade läuft (aktiv)
  const { springe, anfang } = inhalt;
  taste('play', () => !laeuft && aktiv?.spiele());
  taste('pause', () => laeuft && halteAn());
  taste('stop', () => {
    if (laeuft) halteAn();
    playerWeg();
  });
  taste('seekto', springe ? (e) => aktiv?.springe?.(e.seekTime) : null);
  taste('seekbackward', springe ? (e) => aktiv?.springe?.(null, -(e.seekOffset || 10)) : null);
  taste('seekforward', springe ? (e) => aktiv?.springe?.(null, e.seekOffset || 10) : null);
  taste('previoustrack', anfang ? () => aktiv?.anfang?.() : null);
}

// Nur die zweite Zeile ändern, etwa wenn man eine andere Stimme hört
export function playerText(was) {
  if (!aktiv) return;
  aktiv.was = was;
  beschrifte(aktiv.titel, was);
}

// Das Gerät hält an, nicht die App. pause() hält Lied oder Übung an und ruft dabei playerPause.
let vomGeraet = false;
function halteAn() {
  vomGeraet = true;
  try {
    aktiv?.pause();
  } finally {
    vomGeraet = false;
  }
}

// Angehalten bei „stelle“ (Sekunden). Der Player bleibt noch, damit man dort weiterhören kann: im Hintergrund, bis man in die
// App zurückkommt, sonst nur kurz.
export function playerPause(stelle = 0) {
  if (!aktiv) return;
  laeuft = false;
  aktiv = { ...aktiv, stelle, bleibt: aktiv.bleibt || vomGeraet || document.hidden };
  haltOffen(false);
  anker?.pause();
  if (medien) medien.playbackState = 'paused';
  zeigeZeit();
  clearTimeout(restZeit);
  if (!document.hidden) restZeit = setTimeout(playerWeg, aktiv.bleibt ? REST_GERAET : REST_APP);
}

export function playerWeg() {
  clearTimeout(restZeit);
  if (!aktiv) return;
  aktiv = null;
  laeuft = false;
  haltOffen(false);
  for (const name of ['play', 'pause', 'stop', 'seekto', 'seekbackward', 'seekforward', 'previoustrack']) taste(name, null);
  if (anker) {
    anker.pause();
    anker.removeAttribute('src');
    anker.load();
  }
  if (medien) {
    medien.playbackState = 'none';
    try {
      medien.setPositionState();
    } catch (e) {
      /* ältere Browser */
    }
  }
  beschrifte(seitenName);
}

if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (!aktiv || laeuft) return;
    clearTimeout(restZeit);
    if (!document.hidden) restZeit = setTimeout(playerWeg, REST_APP);
    else if (!aktiv.bleibt) playerWeg(); // in der App angehalten und dann gegangen
  });

// Für den Klick-Test
export const playerStand = () => ({ da: !!aktiv, laeuft, anker: !!anker && !anker.paused });
