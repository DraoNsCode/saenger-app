// Entwürfe für die Optik der ganzen App (Vorschlag von Claude, 25.12.2026, Bereich 12). Zeigt die echte App, nur Gestaltung und
// Anordnung sind je Richtung geändert (richtungen.mjs). Alle Daten sind ausgedacht, nichts geht ins Netz.
// Start: node geruest/optik/aufnehmen.mjs <ordner> [richtungen, etwa abc] [größen, etwa handy,pc] [ansichten]
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { starteServer, findeBrowser } from '../../pruefung/browser.mjs';
import { testnotenPdf } from '../../pruefung/testnoten.mjs';
import { wegStationen } from '../../js/lernplan/plan.js';
import { loese, merkeAufgabe } from '../../pruefung/loesen.mjs';
import { RICHTUNGEN } from './richtungen.mjs';

const [, , ZIEL, WELCHE = '0abc', GROESSEN = 'handy,pc', NUR = ''] = process.argv;
const MASSE = { handy: [390, 844], klein: [375, 553], safari: [390, 664], laptop: [1280, 640], pc: [1440, 810], gross: [1920, 1080], tablet: [820, 1180] };
const ANSICHTEN = ['lieder', 'lied', 'singen', 'uebung', 'themen', 'einstellungen', 'hoeren', 'aufgabe', 'wissen', 'antwort', 'falsch', 'garten', 'scheune', 'ergebnis', 'freiwillig'].filter((x) => !NUR || NUR.split(',').includes(x));
const KOPF = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
const TITEL = ['Morgenlied', 'Du bist mein Licht', 'Am stillen Wasser', 'Dank für diesen Tag', 'Friede sei mit dir', 'Der Herr ist nah', 'Wie ein Baum am Bach', 'Singt ein neues Lied', 'Bleib bei uns am Abend', 'Hoffnung trägt', 'Komm, du heller Stern', 'Alle Lande loben', 'Weit wie der Himmel', 'Abendlied'];
const ART = ['Lob', 'Trost', 'Gebet', 'Dank'];
const NOTEN = 'https://noten.beispiel.invalid/testnoten.pdf';
const lieder = TITEL.map((titel, i) => ({ id: i + 1, sprache: 'D', kennung: `D ${i * 3 + 1}`, nummer: i * 3 + 1, titel, kategorie: ART[i % 4], noten: NOTEN }));
const dreiklang = (n) => [72, 67, 64, 48].map((m) => [n, 0, 3, m, 0]);
const klang = { v: 1, titel: 'Probe', takte: [1, 2, 3, 4].map((n) => ({ n: String(n), l: 3, z: 3, t: 4, r: [n < 4 ? [1, 72 + (n - 1) * 150.3, 92, 72 + n * 150.3, 184] : [2, 72, 72, 222.3, 164]] })), ablauf: [0, 1, 0, 1, 2, 3], tempo: [[0, 0, 120]], linien: ['S', 'A', 'T', 'B'].map((rolle, i) => ({ rolle, name: rolle, noten: [0, 1, 2, 3].map((t) => dreiklang(t)[i]) })) };
const heute = new Date().toISOString().slice(0, 10);
const stand = { version: 1, stimme: 'S', einstellungen: { lautstaerke: 0.8 }, plan: { stationen: Object.fromEntries(wegStationen().slice(0, 8).map((s) => [s.id, { geschafft: true, beste: 8, gesamt: 8, versuche: 1, zuletzt: heute }])), gesehen: {}, runden: {} }, ueben: { ablauf: {}, gemerkt: { 'D 4': { an: true, am: 1 }, 'D 19': { an: true, am: 2 } }, lieder: ['D 7', 'D 13', 'D 25'] } };

await mkdir(ZIEL, { recursive: true });
const srv = await starteServer(), basis = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: findeBrowser() });
const laeufe = [...WELCHE].flatMap((r) => GROESSEN.split(',').map((g) => [r, g]));
async function lauf([r, g]) {
  const [width, height] = MASSE[g];
  const k = await b.newContext({ viewport: { width, height }, deviceScaleFactor: width < 900 ? 2 : 1.5, hasTouch: width < 900, serviceWorkers: 'block' });
  const s = await k.newPage();
  s.on('pageerror', (e) => console.log(r, g, e.message));
  const json = (x) => (q) => q.fulfill({ contentType: 'application/json', headers: KOPF, body: JSON.stringify(x) });
  await s.route(/supabase\.co/, json([]));
  await s.route('**/rest/v1/lieder_klang**', (q) => json(q.request().url().includes('select=kennung') ? lieder.map((l) => ({ kennung: l.kennung, geprueft: true })) : [{ daten: klang, geprueft: true }])(q));
  await s.route('**/functions/v1/saenger-lieder', json({ gueltigBis: Date.now() + 1e7, lieder }));
  await s.route('**/testnoten.pdf', (q) => q.fulfill({ contentType: 'application/pdf', headers: KOPF, body: testnotenPdf() }));
  await s.addInitScript((st) => { if (localStorage.getItem('choristen-app/konto')) return; localStorage.setItem('choristen-app/konto', JSON.stringify({ token: 'p', erneuern: 'p', bis: Date.now() + 864e5, email: 'probe@example.org' })); localStorage.setItem('choristen-app/v1', JSON.stringify(st)); }, stand);
  await s.addInitScript(merkeAufgabe);
  const R = RICHTUNGEN[r];
  if (R) await s.addInitScript(({ css, js }) => { addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = css; document.head.append(e); new Function(js)(); }); }, { css: R.css, js: R.js || '' });
  const ids = wegStationen().map((x) => x.id);
  const WEGE = { garten: '#/weg', lieder: '#/ueben/lieder', lied: '#/ueben/lied/2', singen: '#/ueben/singen', themen: '#/themen', einstellungen: '#/einstellungen', uebung: '#/ueben/uebung/sirene', aufgabe: `#/station/${ids[1]}`, hoeren: `#/station/${ids[0]}`, ergebnis: `#/station/${ids[1]}`, freiwillig: '#/station/nur-ein-schritt', wissen: `#/station/${ids[8]}`, antwort: `#/station/${ids[1]}`, falsch: `#/station/${ids[0]}`, scheune: '#/scheune' };
  await s.goto(basis);
  for (const a of ANSICHTEN) {
    if (a === 'ergebnis') { await s.evaluate((x) => { const k = 'choristen-app/v1', z = JSON.parse(localStorage.getItem(k)); delete z.plan.stationen[x]; localStorage.setItem(k, JSON.stringify(z)); }, ids[1]); await s.reload(); await s.waitForTimeout(400); }
    await s.evaluate((x) => { delete document.body.dataset.ansicht; if (location.hash === x) location.hash = '#/weg'; return new Promise((f) => setTimeout(() => { location.hash = x; f(); }, 60)); }, WEGE[a]);
    await s.waitForTimeout(500);
    if (['aufgabe', 'hoeren', 'antwort', 'falsch', 'ergebnis', 'freiwillig'].includes(a)) {
      for (let i = 0; i < 6 && (await s.locator('.lp-wissen-knoepfe .haupt').count()); i++) { await s.locator('.lp-wissen-knoepfe .haupt').evaluate((e) => e.click()); await s.waitForTimeout(150); }
      if (a === 'antwort') await loese(s);
      if (a === 'falsch') { const i = await s.evaluate(() => window.aufgabe.optionen.findIndex((o) => o.wert !== window.aufgabe.loesung)); await s.locator('.runde-body .option').nth(i).click(); }
      if (['ergebnis', 'freiwillig'].includes(a)) for (let i = 0; i < 12 && !(await s.locator('.ergebnis').count()); i++) {
        await loese(s);
        await s.locator('.runde-fuss:not([hidden]) .knopf.haupt').click({ timeout: 4000 });
        await s.waitForTimeout(80);
      }
    }
    await s.evaluate((x) => { document.body.dataset.ansicht = x; dispatchEvent(new Event('optik')); }, a);
    if (a === 'garten' && r === 'd') { await s.waitForTimeout(300); await s.evaluate(() => { dispatchEvent(new Event('scroll')); }); await s.locator('.garten-leiste .knopf:visible', { hasText: 'Zu mir' }).click({ timeout: 800 }).catch(() => {}); await s.waitForTimeout(900); }
    await s.waitForLoadState('networkidle').catch(() => {});
    await s.waitForTimeout(700);
    await s.screenshot({ path: `${ZIEL}/${a}-${g}-${r}.png` });
    if (process.env.DOM) await writeFile(`${ZIEL}/${a}-${g}-${r}.html`, await s.evaluate(() => { const c = document.getElementById('inhalt').cloneNode(true); c.querySelectorAll('svg').forEach((x) => (x.innerHTML = '')); return c.innerHTML; }));
    const breit = await s.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (breit > 1) console.log(r, g, a, 'zu breit um', breit);
  }
  await k.close();
}
for (let i = 0; i < laeufe.length; i += 4) await Promise.all(laeufe.slice(i, i + 4).map((x) => lauf(x).catch((e) => console.log(x.join(' '), e.message.split('\n').filter((z) => !/waiting|attempting|retry/.test(z)).slice(0, 9).join(' | ')))));
await b.close(); srv.close();
