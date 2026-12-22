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
};

export function starteServer() {
  const server = createServer(async (req, res) => {
    const pfad = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let datei = path.join(WURZEL, pfad.endsWith('/') ? pfad + 'index.html' : pfad);
    if (!datei.startsWith(WURZEL)) {
      res.writeHead(403).end();
      return;
    }
    try {
      const inhalt = await readFile(datei);
      res.writeHead(200, { 'Content-Type': TYPEN[path.extname(datei)] || 'application/octet-stream' });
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
