// Rechnet aus icon.svg die PNG-Fassungen des Symbols: node werkzeug/symbol.mjs
// Braucht einmal vorher `npm install` und einen Browser auf dem Rechner (wie der Klick-Test).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { WURZEL, findeBrowser } from '../pruefung/browser.mjs';

const svg = await readFile(path.join(WURZEL, 'icon.svg'), 'utf8');
// Ohne runde Ecken, für Geräte, die das Symbol selbst zuschneiden (iPhone, Android)
const eckig = svg.replace('rx="112"', '');
// Android schneidet bis auf einen Kreis mit 80 % Durchmesser weg, deshalb dort kleiner
const mitRand = eckig.replace('scale(1.04)', 'scale(0.8)');

const browser = await chromium.launch({ executablePath: findeBrowser() });
const seite = await browser.newPage();
for (const [datei, bild, groesse] of [
  ['icon-192.png', svg, 192],
  ['icon-512.png', svg, 512],
  ['icon-180.png', eckig, 180],
  ['icon-maskable-512.png', mitRand, 512],
]) {
  await seite.setViewportSize({ width: groesse, height: groesse });
  await seite.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${bild}`);
  await seite.screenshot({ path: path.join(WURZEL, datei), omitBackground: true });
}
await browser.close();
