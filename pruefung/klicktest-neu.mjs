// Klick-Test für den neuen Lernweg (#/neu): spielt jede Station im echten Browser und löst jede Aufgabe richtig,
// auch das Tippen im Takt. Prüft dabei: wird die richtige Antwort als richtig erkannt, passt jede Seite ohne Rollen
// auf den Bildschirm, ist die Runde am Ende geschafft, gibt es Fehler in der Konsole.
//
// Start: npm run klicktest:neu                    alle Stationen, einige Minuten
//        npm run klicktest:neu -- schlag takt     nur diese Themen
//        npm run klicktest:neu -- --kurz          je Station nur die erste Aufgabe
// Ergebnis: pruefung/ausgabe-neu/ (je Station ein Bild der Aufgabe und der Antwort, bericht.txt; nicht im Repository)
import { rm, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { PLAN, alleStationenNeu } from '../js/lernplan/plan.js';
import { WURZEL, starteServer, findeBrowser } from './browser.mjs';

const AUSGABE = path.join(WURZEL, 'pruefung', 'ausgabe-neu');
const KURZ = process.argv.includes('--kurz');
const nur = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const ZUGLEICH = 6; // so viele Seiten spielen nebeneinander
const GROSS = { width: 390, height: 844 };
const KLEIN = { width: 375, height: 667 };
const STIMMEN = ['S', 'A', 'T', 'B'];

const probleme = [];
const stationen = alleStationenNeu().filter((s) => !nur.length || nur.includes(s.themaId) || nur.includes(s.id));
// Jede Station einmal auf einem üblichen Handy; Pflichtstationen auch mit Hilfe auf einem kleinen
const auftraege = stationen.map((s, i) => ({ s, stimme: STIMMEN[i % 4], hilfe: false, groesse: GROSS }));
stationen.forEach((s, i) => !s.freiwillig && !s.mischung && auftraege.push({ s, stimme: STIMMEN[(i + 2) % 4], hilfe: true, groesse: KLEIN, kurz: true }));

async function neueSeite(browser, basis, { stimme, groesse }) {
  const kontext = await browser.newContext({ viewport: groesse, deviceScaleFactor: 2, hasTouch: true });
  const seite = await kontext.newPage();
  const leer = (r) => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: r.request().url().includes('auth') ? '{}' : '[]' });
  await seite.route('**/rest/v1/**', leer);
  await seite.route('**/auth/v1/**', leer);
  await seite.addInitScript((st) => {
    // Ein gespieltes Konto, damit der Test hinter die Anmeldung kommt
    localStorage.setItem('choristen-app/konto', JSON.stringify({ token: 'probe', erneuern: 'probe', bis: Date.now() + 24 * 3600000, email: 'probe@example.org' }));
    localStorage.setItem('choristen-app/v1', JSON.stringify({ stimme: st }));
    document.addEventListener('lernplan:aufgabe', (e) => (window.aufgabe = e.detail));
  }, stimme);
  return { kontext, seite };
}

// Im Browser: die gezeigte Tipp-Aufgabe im Takt spielen. Der Beginn wird am Einzählen auf der Fläche abgelesen.
function tippen() {
  const a = window.aufgabe;
  const k = a.klang;
  const sps = 60 / (k.tempo || 80);
  const schlag = (k.schlag || 1) * sps;
  const flaeche = document.querySelector('.lp-flaeche');
  const zeiten = { // [drücken, loslassen] in Sekunden ab dem ersten Ton
    schlag: () => Array.from({ length: a.anzahl }, (_, i) => [i * schlag, i * schlag + 0.1]),
    klopfen: () => a.ziele.map((z) => [z * sps, z * sps + 0.08]),
    einsatz: () => [[a.ziel * sps, a.ziel * sps + 0.1]],
    halten: () => a.toene.map((t) => [t.t * sps, (t.t + t.d) * sps - 0.08]),
  }[a.art]();
  const druck = (art) => flaeche.dispatchEvent(new PointerEvent(art, { bubbles: true, cancelable: true, pointerId: 1 }));
  new MutationObserver((_, o) => {
    if (flaeche.querySelector('strong').textContent !== '1') return;
    o.disconnect();
    const los = performance.now() + (k.ein || 4) * schlag * 1000;
    const um = (sek, fn) => setTimeout(fn, los + sek * 1000 - performance.now());
    zeiten.forEach(([ab, auf]) => {
      um(ab, () => druck('pointerdown'));
      um(auf, () => druck('pointerup'));
    });
  }).observe(flaeche, { childList: true, subtree: true, characterData: true });
}

// Im Browser: Stellen der gesuchten Noten auf dem Bildschirm
function notenStellen() {
  const a = window.aufgabe;
  const karte = document.querySelector('.antippbar');
  return a.ziel.map((z) => {
    const [v, i] = Array.isArray(z) ? z : [a.v || 0, z];
    const el = [...karte.querySelectorAll(`.abcjs-note.abcjs-v${v}, .abcjs-rest.abcjs-v${v}`)][i];
    const kopf = [...el.querySelectorAll('[data-name]')].find((p) => /^[\^_=]*[A-Ga-g][,']*$/.test(p.getAttribute('data-name')));
    const r = kopf.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  });
}

async function loese(seite) {
  const a = await seite.evaluate(() => ({ art: window.aufgabe.art || 'wahl', i: window.aufgabe.optionen?.findIndex((o) => o.wert === window.aufgabe.loesung), ziel: window.aufgabe.ziel, stellen: window.aufgabe.stellen, gruppen: window.aufgabe.gruppen, stopp: window.aufgabe.stopp }));
  const body = seite.locator('.runde-body');
  if (a.art === 'wahl') await body.locator('.option').nth(a.i).click();
  else if (a.art === 'noten') {
    if (a.stopp) await seite.waitForFunction(() => !/Lies/.test(document.querySelector('.lp-status').textContent), null, { timeout: 30000 });
    const schon = new Set();
    const stellen = await seite.evaluate(notenStellen);
    for (const [n, [x, y]] of stellen.entries()) {
      const gruppe = a.gruppen ? a.gruppen.findIndex((g) => g.includes(a.ziel[n])) : n;
      if (schon.has(gruppe)) continue;
      schon.add(gruppe);
      await seite.mouse.click(x, y);
    }
    await body.locator('.lp-fertig').click();
  } else if (a.art === 'beschriften') for (const s of a.stellen) await body.locator(`[data-wert="${s.wert}"]`).click();
  else if (a.art === 'taste') await body.locator(`[data-midi="${a.ziel[0]}"]`).click({ position: { x: 10, y: 100 } }).catch(() => body.locator(`[data-midi="${a.ziel[0]}"]`).click());
  else if (a.art === 'singen') {
    await body.locator('.loesung-hoeren').click();
    if (await seite.evaluate(() => document.documentElement.scrollHeight > window.innerHeight)) throw new Error('Seite rollt nach „Vergleichen“');
    await body.locator('.option').first().click();
  } else {
    await seite.evaluate(tippen);
    await body.locator('.lp-flaeche').click();
  }
  return a.art;
}

async function spiele(browser, basis, auftrag) {
  const { s, stimme, hilfe, groesse } = auftrag;
  const name = `${String(PLAN.findIndex((t) => t.id === s.themaId) + 1).padStart(2, '0')}-${s.id}${hilfe ? '-hilfe' : ''}`;
  const { kontext, seite } = await neueSeite(browser, basis, auftrag);
  let wo = `${name} (${stimme})`;
  const melde = (t) => probleme.push(`${wo}: ${t}`);
  seite.on('console', (m) => m.type() === 'error' && melde(`Konsole: ${m.text()}`));
  seite.on('pageerror', (e) => melde(`Fehler im Skript: ${e.message}`));
  const passt = async (wann) => {
    // Erst wenn die Leiste unten eingeblendet ist
    await seite.waitForFunction(() => document.getAnimations().every((x) => x.playState !== 'running' || x.effect.getTiming().iterations === Infinity), null, { timeout: 3000 }).catch(() => {});
    const zu = await seite.evaluate(() => [document.documentElement.scrollHeight - window.innerHeight, document.documentElement.scrollWidth - window.innerWidth]);
    if (zu[0] > 0) melde(`Seite rollt ${wann}, ${zu[0]} Punkte zu hoch`);
    if (zu[1] > 1) melde(`Seite ist ${wann} zu breit`);
  };
  const bild = async (zusatz) => {
    await seite.waitForTimeout(250);
    await seite.screenshot({ path: path.join(AUSGABE, `${name}-${zusatz}.png`) });
  };
  try {
    await seite.goto(`${basis}#/neu/${hilfe ? 'hilfe' : 'station'}/${s.id}`, { waitUntil: 'networkidle' });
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
  `Klick-Test neuer Lernweg vom ${new Date().toLocaleString('de-DE')}, Dauer ${Math.round((Date.now() - beginn) / 1000)} s`,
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
