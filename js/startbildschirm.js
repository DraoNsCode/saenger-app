// Die App auf dem Startbildschirm (Daniel, 25.12.2026). Auf dem iPhone hat sie dort einen eigenen Speicher: Wer sich vorher in
// Safari anmeldet, muss es danach noch einmal tun. Deshalb kommt der Hinweis dort vor dem Anmelden. Auf Android teilen sich
// beide den Speicher, und den Knopf zum Installieren erlaubt Chrome erst nach einer Weile: Dort kommt er nach der Stimmwahl.
const SCHLUESSEL = 'choristen-app/startbildschirm'; // „spaeter“ oder „da“, gilt für dieses Gerät

function gemerkt() {
  try {
    return localStorage.getItem(SCHLUESSEL);
  } catch (e) {
    return null;
  }
}
export function merkeStartbildschirm(was) {
  try {
    localStorage.setItem(SCHLUESSEL, was);
  } catch (e) {
    /* Speicher gesperrt */
  }
}

// Welches Gerät und welcher Browser? liefert { system: 'iphone' | 'ipad' | 'android' | null, menue, alt }
// menue: hinter welchem Zeichen in Safari „Teilen“ steht (Apples Benutzerhandbuch für iOS 26 und 27), sonst null. alt: Safari vor iOS 26, dort heißt der Eintrag anders
export function geraetVon(ua, tippPunkte = 0) {
  if (/Android/.test(ua)) return { system: 'android', menue: null, alt: false };
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && tippPunkte > 1);
  if (!ipad && !/iPhone|iPod/.test(ua)) return { system: null, menue: null, alt: false };
  const safari = !/CriOS|FxiOS|EdgiOS/.test(ua);
  const version = safari ? Number(/Version\/(\d+)/.exec(ua)?.[1] || 0) : 0;
  return { system: ipad ? 'ipad' : 'iphone', menue: ipad || version < 26 ? null : version < 27 ? 'mehr' : 'seitenmenue', alt: version > 0 && version < 26 };
}
export const geraet = () => geraetVon(navigator.userAgent, navigator.maxTouchPoints);

const alsApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

// Lohnt sich der Hinweis noch? Unter „Ich“, solange die App im Browser läuft und nicht von hier aus installiert wurde
export const startbildschirmOffen = () => !!geraet().system && !alsApp() && gemerkt() !== 'da';

// Android: Chrome bietet das Installieren über dieses Ereignis an. Es gilt für einen Versuch.
let angebot = null;
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('beforeinstallprompt', (e) => {
    if (geraet().system !== 'android') return;
    e.preventDefault();
    angebot = e;
  });
  window.addEventListener('appinstalled', () => merkeStartbildschirm('da'));
}
export const kannInstallieren = () => !!angebot;
// liefert true, wenn zugestimmt wurde
export async function installiere() {
  const e = angebot;
  angebot = null;
  if (!e) return false;
  await e.prompt();
  const ja = (await e.userChoice)?.outcome === 'accepted';
  if (ja) merkeStartbildschirm('da');
  return ja;
}

const apfel = () => ['iphone', 'ipad'].includes(geraet().system);
export const hinweisVorAnmeldung = () => apfel() && startbildschirmOffen() && !gemerkt();
export const hinweisNachStimmwahl = () => geraet().system === 'android' && kannInstallieren() && startbildschirmOffen() && !gemerkt();
