// Klick-Test für die Übungen des Lernwegs: spielt jede Station im echten Browser und löst jede Aufgabe richtig,
// auch das Tippen im Takt. Prüft dabei: wird die richtige Antwort als richtig erkannt, passt jede Seite ohne Rollen
// auf den Bildschirm, ist die Runde am Ende geschafft, gibt es Fehler in der Konsole.
//
// Start: npm run klicktest:uebungen                    alle Stationen, einige Minuten
//        npm run klicktest:uebungen -- schlag takt     nur diese Themen
//        npm run klicktest:uebungen -- --kurz          je Station nur die erste Aufgabe
//        npm run klicktest:uebungen -- --ohne-lieder   als wäre das Repertoire noch nicht geladen
// Ergebnis: pruefung/ausgabe-uebungen/ (je Station ein Bild der Aufgabe und der Antwort, bericht.txt; nicht im Repository)
import { rm, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { THEMEN, alleStationen } from '../js/lernplan/plan.js';
import { WURZEL, starteServer, findeBrowser, eingeblendet } from './browser.mjs';
import { loese, merkeAufgabe } from './loesen.mjs';
import { probeAntworten } from './probelieder.mjs';

const AUSGABE = path.join(WURZEL, 'pruefung', 'ausgabe-uebungen');
const KURZ = process.argv.includes('--kurz');
const REPERTOIRE = process.argv.includes('--ohne-lieder') ? { klang: [], liste: { lieder: [] } } : probeAntworten();
const nur = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const ZUGLEICH = 6; // so viele Seiten spielen nebeneinander
const GROSS = { width: 390, height: 844 };
const KLEIN = { width: 375, height: 667 };
const STIMMEN = ['S', 'A', 'T', 'B'];

const probleme = [];
const stationen = alleStationen().filter((s) => !nur.length || nur.includes(s.themaId) || nur.includes(s.id));
// Jede Station einmal auf einem üblichen Handy; Pflichtstationen auch mit Hilfe auf einem kleinen
const auftraege = stationen.map((s, i) => ({ s, stimme: STIMMEN[i % 4], hilfe: false, groesse: GROSS }));
stationen.forEach((s, i) => !s.freiwillig && !s.mischung && auftraege.push({ s, stimme: STIMMEN[(i + 2) % 4], hilfe: true, groesse: KLEIN, kurz: true }));

async function neueSeite(browser, basis, { stimme, groesse }) {
  const kontext = await browser.newContext({ viewport: groesse, deviceScaleFactor: 2, hasTouch: true });
  const seite = await kontext.newPage();
  const leer = (r) => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: r.request().url().includes('auth') ? '{}' : '[]' });
  await seite.route('**/rest/v1/**', leer);
  await seite.route(/lieder_klang\?select=kennung,takte/, (r) => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(REPERTOIRE.klang) }));
  await seite.route('**/functions/v1/saenger-lieder', (r) => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, body: JSON.stringify(REPERTOIRE.liste) }));
  await seite.route('**/auth/v1/**', leer);
  await seite.addInitScript((st) => {
    // Ein gespieltes Konto, damit der Test hinter die Anmeldung kommt
    localStorage.setItem('choristen-app/konto', JSON.stringify({ token: 'probe', erneuern: 'probe', bis: Date.now() + 24 * 3600000, email: 'probe@example.org' }));
    localStorage.setItem('choristen-app/v1', JSON.stringify({ stimme: st, einstellungen: { lautstaerke: 0.8, allesOffen: true } }));
  }, stimme);
  await seite.addInitScript(merkeAufgabe);
  return { kontext, seite };
}

async function spiele(browser, basis, auftrag) {
  const { s, stimme, hilfe, groesse } = auftrag;
  const name = `${String(THEMEN.findIndex((t) => t.id === s.themaId) + 1).padStart(2, '0')}-${s.id}${hilfe ? '-hilfe' : ''}`;
  const { kontext, seite } = await neueSeite(browser, basis, auftrag);
  let wo = `${name} (${stimme})`;
  const melde = (t) => probleme.push(`${wo}: ${t}`);
  seite.on('console', (m) => m.type() === 'error' && melde(`Konsole: ${m.text()}`));
  seite.on('pageerror', (e) => melde(`Fehler im Skript: ${e.message}`));
  const passt = async (wann) => {
    await eingeblendet(seite);
    const zu = await seite.evaluate(() => [document.documentElement.scrollHeight - window.innerHeight, document.documentElement.scrollWidth - window.innerWidth]);
    if (zu[0] > 0) melde(`Seite rollt ${wann}, ${zu[0]} Punkte zu hoch`);
    if (zu[1] > 1) melde(`Seite ist ${wann} zu breit`);
  };
  const bild = async (zusatz) => {
    await seite.waitForTimeout(250);
    await seite.screenshot({ path: path.join(AUSGABE, `${name}-${zusatz}.png`) });
  };
  try {
    await seite.goto(`${basis}#/${hilfe ? 'hilfe' : 'station'}/${s.id}`, { waitUntil: 'networkidle' });
    await seite.waitForSelector('.lp-wissen, .runde-body .frage', { timeout: 10000 });
    for (let n = 0; await seite.locator('.lp-wissen').count(); n++) {
      await passt(`bei Erklärung ${n + 1}`);
      await seite.locator('.lp-wissen-knoepfe .haupt').click();
      if (n > 9) throw new Error('Erklärungen hören nicht auf');
    }
    for (let i = 1; ; i++) {
      wo = `${name} (${stimme}), Aufgabe ${i}`;
      await seite.waitForSelector('.runde-body .frage', { timeout: 5000 });
      await passt('bei der Aufgabe');
      if (i === 1) await bild('1-aufgabe');
      const art = await loese(seite);
      await seite.waitForSelector('.runde-fuss:not([hidden]) .knopf.haupt', { timeout: 60000 });
      if (!(await seite.locator('.runde-fuss.ist-richtig').count())) {
        melde(`richtige Antwort (${art}) gilt als falsch: ${await seite.locator('.fuss-text').textContent()}`);
        await bild(`falsch-${i}`);
      }
      await passt('nach der Antwort');
      if (i === 1) await bild('2-antwort');
      if (KURZ || auftrag.kurz) break;
      await seite.locator('.runde-fuss .knopf.haupt').click();
      if (await seite.locator('.ergebnis').count()) {
        if (!(await seite.locator('.ergebnis.geschafft').count())) melde('Runde mit richtigen Antworten nicht geschafft');
        break;
      }
    }
  } catch (e) {
    melde(`Ablauf hängt: ${e.message.split('\n')[0]}`);
    await bild('haengt').catch(() => {});
  }
  await kontext.close();
}

const browserPfad = findeBrowser();
if (!browserPfad) {
  console.error('Kein Chrome, Chromium oder Edge gefunden. Pfad mit CHROME_PATH angeben.');
  process.exit(2);
}
const beginn = Date.now();
await rm(AUSGABE, { recursive: true, force: true });
await mkdir(AUSGABE, { recursive: true });
const server = await starteServer();
const basis = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ executablePath: browserPfad, args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'] });
const offen = [...auftraege];
await Promise.all(
  Array.from({ length: ZUGLEICH }, async () => {
    while (offen.length) await spiele(browser, basis, offen.shift());
  })
);
await browser.close();
server.close();

const zeilen = [
  `Klick-Test der Übungen vom ${new Date().toLocaleString('de-DE')}, Dauer ${Math.round((Date.now() - beginn) / 1000)} s`,
  `${stationen.length} Stationen ${KURZ ? '(je eine Aufgabe)' : 'ganz gespielt'}, dazu ${auftraege.length - stationen.length} mit Hilfe auf einem kleinen Handy (je eine Aufgabe)`,
  '',
  probleme.length ? `Probleme (${probleme.length}):` : 'Probleme: keine',
  ...probleme.sort().map((p) => `- ${p}`),
  '',
  'Nicht geprüft: Klang, musikalischer Inhalt, wie sich das Üben anfühlt.',
];
await writeFile(path.join(AUSGABE, 'bericht.txt'), zeilen.join('\n') + '\n');
console.log(zeilen.join('\n'));
process.exit(probleme.length ? 1 : 0);
