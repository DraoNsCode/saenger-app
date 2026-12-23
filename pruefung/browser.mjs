// Kleiner Server für die App und die Suche nach einem Browser, für die beiden Klick-Tests
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const TYPEN = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
};

// stand: Zeit der Veröffentlichung wie bei GitHub Pages, für alle Dateien dieselbe (pruefung/klicktest-offline.mjs). Als Funktion, damit
// der Test eine neue Veröffentlichung nachstellen kann. ersetze(pfad, inhalt): geänderter Inhalt einer Datei
export function starteServer({ stand = null, ersetze = (_, inhalt) => inhalt, melde = () => {} } = {}) {
  const server = createServer(async (req, res) => {
    const pfad = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let datei = path.join(WURZEL, pfad.endsWith('/') ? pfad + 'index.html' : pfad);
    if (!datei.startsWith(WURZEL)) {
      res.writeHead(403).end();
      return;
    }
    melde(pfad);
    try {
      const inhalt = ersetze(pfad, await readFile(datei));
      res.writeHead(200, { 'Content-Type': TYPEN[path.extname(datei)] || 'application/octet-stream', ...(stand && { 'Last-Modified': stand().toUTCString() }) });
      res.end(inhalt);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

export function findeBrowser() {
  const kandidaten = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/opt/google/chrome/chrome',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  return kandidaten.find((p) => p && existsSync(p));
}

// Warten, bis nichts mehr eingeblendet wird. Die Leiste mit der Antwort schiebt sich von unten herein, solange ist die
// Seite 12 Punkte höher. Wer sofort misst, meldet jede Seite als rollend (so am 16.12.2026 mit 670 Meldungen).
export async function eingeblendet(seite) {
  await seite
    .waitForFunction(() => document.getAnimations().every((x) => x.playState !== 'running' || x.effect.getTiming().iterations === Infinity), null, { timeout: 3000 })
    .catch(() => {});
}

// WebKit für Windows kann kein Web Audio. Dieser Ersatz bleibt stumm, hat aber eine laufende Uhr und meldet das Ende der Töne.
// So lässt sich dort alles außer dem Klang prüfen. Läuft im Browser (addInitScript).
export function stummerKlang() {
  if (window.AudioContext || window.webkitAudioContext) return;
  const regler = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {}, cancelAndHoldAtTime() {} });
  window.AudioContext = class extends EventTarget {
    #ab = performance.now();
    state = 'running';
    sampleRate = 48000;
    baseLatency = 0;
    destination = {};
    get currentTime() {
      return (performance.now() - this.#ab) / 1000;
    }
    resume = async () => {};
    suspend = async () => {};
    close = async () => {};
    #knoten(quelle = false) {
      let uhr;
      const k = { context: this, gain: regler(), frequency: regler(), detune: regler(), Q: regler(), pan: regler(), threshold: regler(), ratio: regler(), knee: regler(), attack: regler(), release: regler(), connect: (z) => z, disconnect() {}, setPeriodicWave() {} };
      if (!quelle) return k;
      const ende = (wann = 0) => {
        clearTimeout(uhr);
        uhr = setTimeout(() => k.onended?.(), Math.max(0, wann - this.currentTime) * 1000);
      };
      return Object.assign(k, { start() {}, stop: ende });
    }
    createGain = () => this.#knoten();
    createDynamicsCompressor = () => this.#knoten();
    createBiquadFilter = () => this.#knoten();
    createOscillator = () => this.#knoten(true);
    createBufferSource = () => this.#knoten(true);
    createPeriodicWave = () => ({});
    createBuffer = (_, laenge) => ({ getChannelData: () => new Float32Array(laenge) });
  };
}
