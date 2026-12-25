// Meldet den Service Worker an (sw.js) und sagt ihm nach dem Start, was er noch holen soll, damit später alles ohne Internet
// geht: der Code dieser Seite, die Schriften und Bibliotheken und alle Bilder von Garten und Scheune (rund 8 MB).
// Die Listen entstehen hier aus dem, was die Seite wirklich geladen hat, und aus den Daten des Gartens. Niemand muss sie pflegen.
import * as garten from './garten-daten.js';
import * as scheune from './scheune-daten.js';

const WURZEL = new URL('../', import.meta.url).href;

// Erst auf der Lied-Seite geladen, deshalb hier genannt (js/lieder/noten.js)
const PDFJS = ['pdf.min.js', 'pdf.worker.min.js', 'wasm/openjpeg.wasm', 'wasm/jbig2.wasm'].map((d) => `vendor/pdfjs/${d}`);
const SCHRIFTEN = ['atkinson-hyperlegible-latin-400-normal', 'atkinson-hyperlegible-latin-700-normal', 'figtree-latin-400-normal', 'figtree-latin-700-normal', 'eb-garamond-latin-500-normal', 'eb-garamond-latin-600-normal'].map((s) => `fonts/${s}.woff2`);
export const FESTE = ['vendor/abcjs-basic-min.js', ...SCHRIFTEN, ...PDFJS];

// Alle Bilder in den Daten von Garten und Scheune, gleich in welchem Feld sie stehen
export function bilderIn(daten) {
  const gefunden = new Set();
  const suche = (x) => {
    if (typeof x === 'string') {
      if (/\.webp\?v=/.test(x)) gefunden.add(daten.ORT + x);
    } else if (x && typeof x === 'object') Object.values(x).forEach(suche);
  };
  suche({ ...daten });
  return [...gefunden];
}
export const alleBilder = () => [...bilderIn(garten), ...bilderIn(scheune)];

// Auf dem eigenen Rechner nicht: Dort haben die Dateien keine gemeinsame Zeit. Der Klick-Test schaltet ihn mit dem Schalter ein.
function erwuenscht() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return false;
  if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return true;
  try {
    return localStorage.getItem('choristen-app/dienst') === 'an';
  } catch (e) {
    return false;
  }
}

export async function starteVorrat() {
  if (!erwuenscht()) return;
  try {
    await navigator.serviceWorker.register(`${WURZEL}sw.js`, { updateViaCache: 'none' });
    const dienst = (await navigator.serviceWorker.ready).active;
    // Erst wenn die Seite steht und ruhig ist
    await new Promise((ok) => (document.readyState === 'complete' ? ok() : window.addEventListener('load', ok, { once: true })));
    await new Promise((ok) => setTimeout(ok, 2500));
    const geladen = performance.getEntriesByType('resource').map((r) => r.name.split('#')[0]).filter((u) => u.startsWith(WURZEL));
    const extra = ['manifest.webmanifest', 'icon-48.png', 'icon-180.png', 'icon-192.png', 'bilder/menue-ueben.webp', 'bilder/menue-lieder.webp', 'bilder/menue-singen.webp', 'bilder/menue-ich.webp', 'bilder/buehne-lieder.webp', 'bilder/buehne-singen.webp', 'bilder/buehne-hoch.webp', 'bilder/pinselrand.webp', 'bilder/login-handy.webp', 'bilder/login-pc.webp', 'bilder/anfang-ueben.webp', 'bilder/anfang-garten-leer.webp', 'bilder/anfang-garten-voll.webp', 'bilder/anfang-lieder.webp', 'bilder/anfang-singen.webp'];
    const voll = (liste) => liste.map((d) => WURZEL + d);
    dienst.postMessage({
      art: 'vorrat',
      code: [...new Set([...geladen, ...voll(extra)])],
      fest: voll(FESTE),
      // Wer am Handy Daten spart, bekommt die Bilder erst, wenn er sie ansieht
      bilder: navigator.connection?.saveData ? null : voll(alleBilder()),
    });
  } catch (e) {
    /* Dann läuft die App wie bisher nur mit Internet */
  }
}
