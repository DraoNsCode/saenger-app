// Prüft in einem echten Browser, dass die App ohne Internet läuft (sw.js, js/vorrat.js, js/lieder/geraet.js):
// erster Besuch, Neustart ohne Netz, Lied mit Noten und Klang ohne Netz, neue Veröffentlichung, langsames Netz, Abmelden.
// Start: node pruefung/klicktest-offline.mjs (unter einer Minute). Bilder in pruefung/ausgabe-offline/.
import { rm, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { WURZEL, starteServer, findeBrowser } from './browser.mjs';
import { testnotenPdf } from './testnoten.mjs';

const AUSGABE = path.join(WURZEL, 'pruefung', 'ausgabe-offline');
await rm(AUSGABE, { recursive: true, force: true });
await mkdir(AUSGABE, { recursive: true });

const probleme = [];
const pruefe = (gut, text) => (gut ? console.log(`  gut: ${text}`) : (probleme.push(text), console.log(`  PROBLEM: ${text}`)));

let stand = new Date('2026-12-20T10:00:00Z');
let fassung = 'Üben';
let traege = 0; // ms, die der Server vor jeder Antwort wartet
let anfragen = [];
// Wie bei GitHub Pages (gemessen am 23.12.2026): Innerhalb einer Veröffentlichung liegen die Zeiten einige Sekunden auseinander, und
// auch dieselbe Datei kann beim nächsten Mal eine andere tragen, je nachdem, welcher Server antwortet
let server3 = 0;
const zeitFuer = (p) => new Date(stand.getTime() + [0, 3000, 4000][/^\/(index\.html)?$/.test(p) ? server3++ % 3 : p.length % 3]);
const server = await starteServer({
  stand: zeitFuer,
  melde: (p) => anfragen.push(p),
  ersetze: (p, inhalt) => (p === '/' || p === '/index.html' ? Buffer.from(inhalt.toString().replace('<span>Üben</span>', `<span>${fassung}</span>`)) : inhalt),
});
const alt = server.listeners('request')[0];
server.removeAllListeners('request');
server.on('request', (q, s) => setTimeout(() => alt(q, s), traege));
const port = server.address().port;
const basis = `http://127.0.0.1:${port}/`;

const browser = await chromium.launch({ executablePath: findeBrowser(), args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const kontext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
let netz = true;
const JSON_KOPF = { 'Access-Control-Allow-Origin': '*' };
const KLANG = {
  v: 1,
  takte: [1, 2].map((n) => ({ n: String(n), l: 3, z: 3, t: 4, r: [[1, 72 + (n - 1) * 150.3, 92, 72 + n * 150.3, 184]] })),
  ablauf: [0, 1],
  tempo: [[0, 0, 120]],
  linien: ['S', 'A', 'T', 'B'].map((rolle, i) => ({ rolle, name: rolle, noten: [[0, 0, 3, 72 - i * 5, 0], [1, 0, 3, 74 - i * 5, 0]] })),
};
const LIEDER = [1, 2, 3].map((id) => ({ id, sprache: 'D', kennung: `D ${id}`, nummer: id, titel: ['Erstes Probelied', 'Zweites Probelied', 'Drittes Probelied'][id - 1], kategorie: 'Probe', noten: `https://noten.beispiel.invalid/${id}.pdf?token=geheim` }));
const antworte = (fn) => (r) => (netz ? fn(r) : r.abort('internetdisconnected'));
let gesichert = 0; // wie oft der Fortschritt im Konto ankam
await kontext.route('**/rest/v1/fortschritt**', antworte((r) => (r.request().method() === 'POST' && gesichert++, r.fulfill({ status: r.request().method() === 'GET' ? 200 : 201, contentType: 'application/json', headers: JSON_KOPF, body: r.request().method() === 'GET' ? '[]' : '' }))));
await kontext.route('**/auth/v1/**', antworte((r) => r.fulfill({ contentType: 'application/json', headers: JSON_KOPF, body: '{}' })));
await kontext.route('**/rest/v1/leitung**', antworte((r) => r.fulfill({ contentType: 'application/json', headers: JSON_KOPF, body: '[]' })));
await kontext.route('**/rest/v1/lieder_klang**', antworte((r) => r.fulfill({ contentType: 'application/json', headers: JSON_KOPF, body: JSON.stringify(r.request().url().includes('select=kennung') ? LIEDER.map((l) => ({ kennung: l.kennung, geprueft: false })) : [{ daten: KLANG, geprueft: false }]) })));
await kontext.route('**/functions/v1/saenger-lieder', antworte((r) => r.fulfill({ contentType: 'application/json', headers: JSON_KOPF, body: JSON.stringify({ gueltigBis: Date.now() + 3 * 3600000, lieder: LIEDER }) })));
await kontext.route('https://noten.beispiel.invalid/**', antworte((r) => r.fulfill({ contentType: 'application/pdf', headers: JSON_KOPF, body: testnotenPdf() })));

const seite = await kontext.newPage();
const fehler = [];
seite.on('pageerror', (e) => fehler.push(e.message));
let nr = 0;
const bild = async (name) => {
  await seite.waitForTimeout(350);
  await seite.screenshot({ path: path.join(AUSGABE, `${String(++nr).padStart(2, '0')}-${name}.png`) });
};
const schalte = async (an) => {
  netz = an;
  await kontext.setOffline(!an);
};
const speicher = () => seite.evaluate(async () => Object.fromEntries(await Promise.all((await caches.keys()).map(async (n) => [n, (await (await caches.open(n)).keys()).map((q) => q.url)]))));
// Nicht waitForFunction: Das wartet bei async-Funktionen nicht auf das Ergebnis
const warteAuf = async (fn, was, ms = 30000) => {
  for (const ende = Date.now() + ms; Date.now() < ende; await seite.waitForTimeout(200)) if (await seite.evaluate(fn)) return pruefe(true, was);
  pruefe(false, was);
};
const start = async () => {
  const t = Date.now();
  await seite.goto('about:blank');
  await seite.goto(`${basis}#/weg`, { waitUntil: 'commit', timeout: 15000 });
  await seite.waitForSelector('.seite-garten', { timeout: 15000 });
  return Date.now() - t;
};
const reiter = () => seite.locator('.reiter a').first().textContent();

try {
  console.log('Erster Besuch');
  await seite.addInitScript(() => {
    if (!location.href.startsWith('http')) return;
    localStorage.setItem('choristen-app/dienst', 'an');
    if (!localStorage.getItem('test/begonnen')) {
      localStorage.setItem('test/begonnen', '1');
      localStorage.setItem('choristen-app/konto', JSON.stringify({ token: 'probe', erneuern: 'probe', bis: Date.now() + 24 * 3600000, email: 'probe@example.org' }));
      localStorage.setItem('choristen-app/v1', JSON.stringify({ version: 1, stimme: 'S', ueben: { ablauf: {}, gemerkt: { 'D 1': { an: true, am: 1 } } } }));
    }
  });
  await start();
  await warteAuf(async () => { for (const n of await caches.keys()) if (n.startsWith('saenger-app/code-') && (await (await caches.open(n)).match('./vollstaendig'))) return true; }, 'Der Vorrat an Code ist vollständig');
  await warteAuf(async () => (await (await caches.open('saenger-app/bilder')).keys()).length >= 250, 'Alle Bilder von Garten und Scheune sind auf dem Gerät');
  await warteAuf(async () => (await (await caches.open('choristen-app/lieder')).keys()).length >= 3, 'Das gemerkte Lied ist auf dem Gerät');
  pruefe(!JSON.stringify(await speicher()).includes('geheim'), 'Keine befristeten Links im Speicher');

  console.log('Zweiter Besuch mit Netz');
  anfragen = [];
  const t2 = await start();
  await seite.waitForTimeout(500);
  const geladen = anfragen.filter((p) => !['/', '/sw.js', '/icon-48.png'].includes(p)); // das Icon holt Chrome am Skript vorbei
  pruefe(!geladen.length, `Beim zweiten Start kommt alles vom Gerät (${t2} ms, aus dem Netz: ${geladen.slice(0, 5).join(', ') || 'nur index.html'})`);

  console.log('Ohne Netz');
  await schalte(false);
  const t3 = await start();
  pruefe(true, `Die App startet ohne Netz (${t3} ms)`);
  await bild('garten-ohne-netz');
  for (const [hash, wahl] of [['#/themen', '.seite-themen, .seite'], ['#/scheune', '.seite'], ['#/ueben/uebung/sirene', '.sb-uebung svg']]) {
    await seite.evaluate((x) => (location.hash = x), hash);
    await seite.waitForSelector(wahl, { timeout: 5000 }).then(() => pruefe(true, `${hash} geht ohne Netz`), () => pruefe(false, `${hash} geht ohne Netz`));
  }
  await seite.evaluate(() => (location.hash = '#/scheune'));
  await seite.waitForTimeout(600);
  pruefe((await seite.evaluate(() => [...document.images].filter((i) => i.loading !== 'lazy' && i.complete && !i.naturalWidth).length)) === 0, 'Kein Bild fehlt in der Scheune');
  await seite.evaluate(() => (location.hash = '#/ueben/lieder'));
  await seite.waitForSelector('.lieder-offline:not([hidden])', { timeout: 8000 });
  pruefe((await seite.locator('.lieder-liste:not(.meine) .lied.fern').count()) === 2, 'Zwei Lieder sind blass, das gemerkte nicht');
  await bild('lieder-ohne-netz');
  await seite.locator('.lieder-liste.meine .lied').first().click();
  await seite.waitForSelector('.lied-leiste', { timeout: 8000 });
  await seite.waitForSelector('.lied-blaetter canvas', { timeout: 10000 }).then(() => pruefe(true, 'Die Noten erscheinen ohne Netz'), () => pruefe(false, 'Die Noten erscheinen ohne Netz'));
  pruefe((await seite.locator('.lied-pdf').getAttribute('href'))?.startsWith('blob:'), '„PDF öffnen“ öffnet das gespeicherte PDF');
  await seite.locator('.lied-start').click();
  await seite.waitForSelector('.lied-takt', { timeout: 5000 }).then(() => pruefe(true, 'Das Lied spielt ohne Netz'), () => pruefe(false, 'Das Lied spielt ohne Netz'));
  await bild('lied-ohne-netz');
  await seite.evaluate(() => (location.hash = '#/ueben/lied/2'));
  await seite.waitForFunction(() => document.body.textContent.includes('nicht auf deinem Gerät'), null, { timeout: 8000 }).then(() => pruefe(true, 'Ein fremdes Lied sagt, dass es Internet braucht'), () => pruefe(false, 'Ein fremdes Lied sagt, dass es Internet braucht'));
  await bild('fremdes-lied-ohne-netz');
  await seite.evaluate(() => (location.hash = '#/ueben/lieder'));
  await seite.waitForSelector('.lieder-offline:not([hidden])', { timeout: 8000 });
  const vorher = gesichert;
  await schalte(true);
  await seite.waitForSelector('.lieder-offline[hidden]', { state: 'attached', timeout: 12000 }).then(() => pruefe(true, 'Mit Netz ist die Liste von selbst wieder ganz da'), () => pruefe(false, 'Mit Netz ist die Liste von selbst wieder ganz da'));
  for (let i = 0; i < 25 && gesichert === vorher; i++) await seite.waitForTimeout(200);
  pruefe(gesichert > vorher, 'Was ohne Netz dazukam, landet von selbst im Konto');

  console.log('Neue Veröffentlichung');
  stand = new Date('2026-12-21T10:00:00Z');
  fassung = 'Neu';
  await start();
  pruefe((await reiter()) === 'Neu', 'Der erste Start nach einem Push zeigt den neuen Stand');
  await warteAuf(async () => (await caches.keys()).filter((n) => n.startsWith('saenger-app/code-')).length === 1, 'Der alte Code ist danach weggeräumt');
  await schalte(false);
  await start();
  pruefe((await reiter()) === 'Neu', 'Ohne Netz startet der neue Stand');
  await schalte(true);

  console.log('Sehr langsames Netz');
  traege = 6000;
  const t4 = await start();
  pruefe(t4 < 5500, `Antwortet das Netz nicht, startet die App nach drei Sekunden vom Gerät (${t4} ms)`);
  traege = 0;

  console.log('Abmelden');
  await seite.evaluate(() => (location.hash = '#/einstellungen'));
  await seite.getByRole('button', { name: 'Abmelden' }).click();
  await seite.locator('.blatt .knopf.warnung').click();
  await seite.waitForSelector('.formular');
  await seite.waitForTimeout(500);
  pruefe(!Object.keys(await speicher()).includes('choristen-app/lieder'), 'Nach dem Abmelden sind keine Noten mehr auf dem Gerät');
  pruefe(!fehler.length, `Keine Fehler im Skript ${fehler.join(' | ')}`);
} catch (e) {
  pruefe(false, `Ablauf hängt: ${e.message.split('\n')[0]}`);
  await bild('haengt').catch(() => {});
} finally {
  await browser.close();
  server.close();
  server.closeAllConnections();
}
console.log(probleme.length ? `\n${probleme.length} Probleme` : '\nKeine Probleme');
process.exit(probleme.length ? 1 : 0);
