// Klick-Test: startet die App in einem echten Browser (ohne Fenster), klickt sie durch,
// macht Screenshots in Handy- und PC-Größe und sammelt Fehler aus der Konsole.
//
// Start: npm install (einmal), dann npm run klicktest (voll, etwa 4 Minuten)
// oder npm run klicktest:schnell (nur Handy, je Übung und Stufe nur die erste Aufgabe, unter einer Minute)
// Ergebnis: pruefung/ausgabe/ (Screenshots und bericht.txt, nicht im Repository)
// Braucht Chrome, Chromium oder Edge. Anderer Pfad: Umgebungsvariable CHROME_PATH setzen.
//
// Was der Test nicht prüft: Klang, musikalischen Inhalt und wie sich das Üben anfühlt.

import { createServer } from 'node:http';
import { readFile, rm, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { THEMEN, alleStationen } from '../js/lernweg.js';
import { UEBUNGEN as SB_UEBUNGEN, ERKLAERUNGEN as SB_ERKLAERUNGEN } from '../js/ueben/stimmbildung.js';
import { testnotenPdf } from './testnoten.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AUSGABE = path.join(WURZEL, 'pruefung', 'ausgabe');

const SCHNELL = process.argv.includes('--schnell');
const HANDY = { name: 'handy', viewport: { width: 390, height: 844 }, stimme: 'Sopran', ganzeRunden: true };
const PC = { name: 'pc', viewport: { width: 1280, height: 800 }, stimme: 'Tenor', ganzeRunden: false };
// Voll: auf dem Handy werden die Runden ganz durchgespielt, am PC nur die erste Aufgabe gezeigt.
// Schnell: nur das Handy und nur die erste Aufgabe, keine ganzen und keine gemischten Runden.
const GERAETE = SCHNELL ? [{ ...HANDY, ganzeRunden: false }] : [HANDY, PC];
// Die Themenseiten sind erst frei, wenn ihre Etappe geschafft ist (Baustein J); sie kommen weiter unten mit Fortschritt.
// Seit 10.12.2026 (Claudes Wahl) die Reiter Garten, Themen, Lieder, Singen, Ich; „Lieder“ und „Singen“ kommen unten.
const ANSICHTEN = ['weg', 'themen', 'abzeichen', 'einstellungen'];

// Ausgedachte Klangfassung für „Anhören“ (Format: js/lieder/musicxml.js): vier Takte 3/4, Takt 1 und 2 werden wiederholt
const DREIKLANG = (ti, s, a, t, b) => [[ti, 0, 3, s, 0], [ti, 0, 3, a, 0], [ti, 0, 3, t, 0], [ti, 0, 3, b, 0]];
const PROBE_KLANG = {
  v: 1,
  titel: 'Probe',
  // Lage im Noten-PDF (pruefung/testnoten.mjs): Takt 1 bis 3 in der ersten Zeile von Seite 1, Takt 4 am Anfang von Seite 2
  takte: [1, 2, 3, 4].map((n) => ({ n: String(n), l: 3, z: 3, t: 4, r: [n < 4 ? [1, 72 + (n - 1) * 150.3, 92, 72 + n * 150.3, 184] : [2, 72, 72, 222.3, 164]] })),
  ablauf: [0, 1, 0, 1, 2, 3],
  tempo: [[0, 0, 120]],
  linien: ['S', 'A', 'T', 'B'].map((rolle, i) => ({
    rolle,
    name: { S: 'Sopran', A: 'Alt', T: 'Tenor', B: 'Bass' }[rolle],
    noten: [DREIKLANG(0, 72, 67, 64, 48), DREIKLANG(1, 74, 67, 59, 55), DREIKLANG(2, 76, 72, 67, 48), DREIKLANG(3, 72, 64, 55, 48)].map((d) => d[i]),
  })),
};

// ---------- kleiner Server für die App ----------

const TYPEN = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
};

function starteServer() {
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

function findeBrowser() {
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

// ---------- Test ----------

const probleme = [];
const hinweise = [];
let bilder = 0;

async function pruefeGeraet(browser, basis, geraet) {
  const ordner = path.join(AUSGABE, geraet.name);
  await mkdir(ordner, { recursive: true });
  const kontext = await browser.newContext({ viewport: geraet.viewport, deviceScaleFactor: 2, hasTouch: geraet.name === 'handy' });
  const seite = await kontext.newPage();
  let wo = 'Start';
  let nr = 0;

  seite.on('console', (m) => {
    if (m.type() === 'error') probleme.push(`${geraet.name}, ${wo}: Konsole: ${m.text()}`);
    else if (m.type() === 'warning') hinweise.push(`${geraet.name}, ${wo}: Konsole: ${m.text()}`);
  });
  seite.on('pageerror', (e) => probleme.push(`${geraet.name}, ${wo}: Fehler im Skript: ${e.message}`));
  seite.on('response', (r) => {
    if (r.status() >= 400) probleme.push(`${geraet.name}, ${wo}: Datei fehlt (${r.status()}): ${r.url()}`);
  });

  // ganz = false: nur was auf dem Bildschirm zu sehen ist (etwa mit fester Leiste unten)
  async function bild(name, { ganz = true } = {}) {
    await seite.waitForTimeout(350); // Notenbild und Schriften fertig zeichnen lassen
    // Garten (#/weg): nur der Bildschirm beim Öffnen, wenn die Bilder dort geladen sind. Eine ganze Seite von rund
    // 7500 Punkten Höhe zeichnet Chromium nicht vollständig (Kacheln bleiben leer), feste Knöpfe stünden mitten im Bild.
    if (await seite.$('.gn')) {
      ganz = false;
      await seite.waitForFunction(() => [...document.querySelectorAll('.gn img[loading="eager"]')].every((i) => i.complete), null, { timeout: 15000 });
      await seite.waitForTimeout(300);
    }
    nr++;
    await seite.screenshot({ path: path.join(ordner, `${String(nr).padStart(3, '0')}-${name}.png`), fullPage: ganz });
    bilder++;
    const zuBreit = await seite.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (zuBreit) probleme.push(`${geraet.name}, ${wo}: Seite ist breiter als der Bildschirm (seitlich verschiebbar)`);
  }

  // Eine Übungsseite passt am Handy auf den Bildschirm, ohne zu rollen (Daniel, 15.12.2026, passeEin in js/runde.js)
  async function passtAufDenBildschirm(wann) {
    if (geraet.name !== 'handy') return;
    const zuHoch = await seite.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    if (zuHoch > 0) probleme.push(`${geraet.name}, ${wo}: Übungsseite rollt ${wann} (${zuHoch} Punkte zu hoch)`);
  }

  async function geheZu(hash) {
    await seite.evaluate((h) => (location.hash = h), hash);
    await seite.waitForTimeout(150);
  }

  // Eine Runde spielen: Antworten werden der Reihe nach mit der ersten Möglichkeit gegeben,
  // Tipp-Aufgaben laufen ohne Tippen durch.
  async function spieleRunde(name, ganz) {
    const los = seite.locator('.runde-body .knopf.haupt', { hasText: 'Los geht' });
    if (await los.count()) {
      await bild(`${name}-erklaerung`);
      await los.click();
    }
    for (let aufgabe = 1; ; aufgabe++) {
      await seite.waitForSelector('.runde-body .optionen, .runde-body .tipp-flaeche, .ergebnis', { timeout: 10000 });
      if (await seite.locator('.ergebnis').count()) {
        await bild(`${name}-ergebnis`);
        return;
      }
      const tipp = (await seite.locator('.runde-body .tipp-flaeche').count()) > 0;
      if (aufgabe === 1) await bild(`${name}-aufgabe`);
      await passtAufDenBildschirm('bei der Aufgabe');
      if (!ganz) return;
      if (tipp) await seite.locator('.runde-body .knopf.haupt', { hasText: 'Start' }).click();
      else {
        // Selbsteinschätzung beim Singen: Die Antworten sind erst nach „Lösung hören“ frei
        const hoeren = seite.locator('.runde-body .loesung-hoeren');
        if (await hoeren.count()) await hoeren.click();
        await seite.locator('.runde-body .optionen button').first().click();
      }
      await seite.waitForSelector('.runde-fuss:not([hidden]) .knopf.haupt', { timeout: tipp ? 60000 : 5000 });
      if (aufgabe === 1) await bild(`${name}-rueckmeldung`);
      await passtAufDenBildschirm('nach der Antwort');
      // Tipp-Übungen dauern lange: dort reicht die erste Aufgabe, außer in gemischten Runden.
      if (tipp && !name.startsWith('mix')) return;
      await seite.locator('.runde-fuss .knopf.haupt').click();
    }
  }

  async function schritt(name, fn) {
    wo = name;
    try {
      await fn();
    } catch (e) {
      probleme.push(`${geraet.name}, ${name}: Ablauf hängt: ${e.message.split('\n')[0]}`);
      await bild(`${name}-haengt`).catch(() => {});
    }
  }

  // Supabase ohne Netz: Konto, Fortschritt und Liederliste werden gespielt (kein echtes Konto, nichts wird gesendet)
  await seite.route('**/rest/v1/fortschritt**', (r) =>
    r.request().method() === 'GET'
      ? r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '[]' })
      : r.fulfill({ status: 201, headers: { 'Access-Control-Allow-Origin': '*' }, body: '' })
  );
  await seite.route('**/auth/v1/**', (r) => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{}' }));
  // Klangfassungen: ausgedachte Noten (Dreiklänge in vier Stimmen mit Wiederholung), keine echten Lieder
  await seite.route('**/rest/v1/lieder_klang**', (r) =>
    r.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(r.request().url().includes('select=kennung') ? [{ kennung: 'D 1', geprueft: false }, { kennung: 'ZD 2', geprueft: true }] : [{ daten: PROBE_KLANG, geprueft: false }]),
    })
  );
  // Noten-PDF: ausgedachte Noten (pruefung/testnoten.mjs), von einer fremden Adresse wie die echten Links
  const NOTEN = 'https://noten.beispiel.invalid/testnoten.pdf';
  await seite.route('**/testnoten.pdf', (r) => r.fulfill({ contentType: 'application/pdf', headers: { 'Access-Control-Allow-Origin': '*' }, body: testnotenPdf() }));
  await seite.route('**/functions/v1/saenger-lieder', (r) =>
    r.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        gueltigBis: Date.now() + 3 * 3600 * 1000,
        lieder: [
          { id: 1, sprache: 'D', kennung: 'D 1', nummer: 1, titel: 'Vater unser', kategorie: 'Gebet', noten: NOTEN },
          { id: 2, sprache: 'D', kennung: 'D 47', nummer: 47, titel: 'Ein Lied mit einem sehr langen Titel, der umbrechen muss', kategorie: 'Trost', noten: NOTEN },
          { id: 3, sprache: 'R', kennung: 'R 3', nummer: 3, titel: 'Отче наш', kategorie: 'Gebet', noten: null },
          { id: 4, sprache: 'D', kennung: 'ZD 2', nummer: 2, titel: 'Ein Zettel-Lied', kategorie: null, noten: NOTEN, zettel: true },
        ],
      }),
    })
  );

  await schritt('anmeldung', async () => {
    await seite.goto(basis, { waitUntil: 'networkidle' });
    await bild('anmeldung');
    await seite.getByRole('tab', { name: 'Konto anlegen' }).click();
    await bild('anmeldung-konto-anlegen');
    // Ein gespieltes Konto, damit der Test hinter die Anmeldung kommt
    await seite.evaluate(() => localStorage.setItem('choristen-app/konto', JSON.stringify({ token: 'probe', erneuern: 'probe', bis: Date.now() + 24 * 3600000, email: 'probe@example.org' })));
  });

  await schritt('start', async () => {
    await seite.goto(basis, { waitUntil: 'networkidle' });
    await bild('start');
    await seite.locator('.stimm-knopf', { hasText: geraet.stimme }).click();
    await seite.waitForTimeout(200);
  });

  for (const ansicht of ANSICHTEN) {
    await schritt(ansicht.replace('/', '-'), async () => {
      await geheZu(`#/${ansicht}`);
      await bild(ansicht.replace('/', '-'));
    });
  }

  // Bis hierher kam kein Ton: Der Klang muss zu sein, sonst zeigt Android schon beim Öffnen der App den Player
  // (Daniel, 10.12.2026). Gilt nicht fürs iPhone, dort öffnet ihn jede Berührung (js/klang.js).
  await schritt('klang-zu', async () => {
    const z = await seite.evaluate(async () => (await import('./js/klang.js')).klangZustand());
    if (z !== 'zu') probleme.push(`${geraet.name}, klang-zu: Der Klang ist offen („${z}“), obwohl noch kein Ton kam`);
  });

  // Übe-Teil „Besser singen“ (Baustein D): Übersicht, jede Übung (schnell: nur einige), Begleitung kurz anspielen,
  // eine Variante, eine Erklärung, beide Abläufe und die Seite „Chorlieder üben“.
  await schritt('ueben-singen', async () => {
    await geheZu('#/ueben/singen');
    await bild('ueben-singen');
  });
  const sbAuswahl = SCHNELL ? SB_UEBUNGEN.filter((u) => ['summen', 'stoesse', 'vokalreihe', 'langer-ton', 'nacken'].includes(u.id)) : SB_UEBUNGEN;
  for (const u of sbAuswahl) {
    await schritt(`ueben-${u.id}`, async () => {
      await geheZu(`#/ueben/uebung/${u.id}`);
      await bild(`ueben-${u.id}`);
      const start = seite.locator('.sb-steuerung .knopf', { hasText: 'Start' });
      if (await start.count()) {
        await start.click();
        await seite.waitForTimeout(1600);
        await bild(`ueben-${u.id}-laeuft`);
        await seite.locator('.sb-steuerung .knopf', { hasText: 'Stopp' }).click();
      }
      if (u.varianten?.length && (!SCHNELL || u.id === 'summen')) {
        await seite.locator('.sb-varianten .chip').last().click();
        await seite.waitForTimeout(150);
        await bild(`ueben-${u.id}-variante`);
      }
    });
  }
  await schritt('ueben-erklaerung', async () => {
    await geheZu(`#/ueben/erklaerung/${SB_ERKLAERUNGEN[0].id}`);
    await bild('ueben-erklaerung');
  });
  for (const ablauf of ['einsingen', 'nachher']) {
    await schritt(`ueben-ablauf-${ablauf}`, async () => {
      await geheZu(`#/ueben/ablauf/${ablauf}`);
      await bild(`ueben-ablauf-${ablauf}-1`);
      // Weiter, solange der Knopf frei ist (Übungen ohne Begleitung); sonst Begleitung bis zwei Durchgänge nicht abwarten
      for (let i = 0; i < 6; i++) {
        const weiter = seite.locator('.ablauf-weiter .knopf.haupt:not([disabled])');
        if (!(await weiter.count())) break;
        await weiter.click();
        await seite.waitForTimeout(150);
      }
      await bild(`ueben-ablauf-${ablauf}-weiter`);
    });
  }
  // Liederliste mit der gespielten Antwort von oben
  await schritt('ueben-lieder', async () => {
    await geheZu('#/ueben/lieder');
    await seite.waitForSelector('.lied');
    await bild('ueben-lieder');
    await seite.locator('.lieder-filter .chip', { hasText: 'Zettel' }).click();
    await seite.waitForSelector('.lied-marke');
    await bild('ueben-lieder-zettel');
    await seite.locator('.lieder-filter .chip', { hasText: 'Alle' }).click();
  });
  // Ein Lied mit Noten anhören (Stufe 2, Noten in der Seite seit 08.12.2026): Seite, Start, umschalten, blättern,
  // Noten größer, Stelle, Stopp. Die Leiste steht fest unten (Handy) oder rechts (PC), deshalb auch Bilder nur vom Bildschirm.
  await schritt('ueben-lied', async () => {
    await geheZu('#/ueben/lied/1');
    await seite.waitForSelector('.lied-anhoeren');
    await seite.waitForSelector('.lied-blaetter canvas');
    await seite.waitForSelector('.lied-groesse:not([hidden])');
    if ((await seite.locator('.lied-blaetter canvas').count()) !== 2) probleme.push(`${geraet.name}, ueben-lied: Das Noten-PDF hat zwei Seiten, gezeigt werden ${await seite.locator('.lied-blaetter canvas').count()}`);
    // Auf dem Handy steht die Abspielleiste statt der Reiter unten; am PC bleibt die Seitenleiste (10.12.2026)
    if (geraet.name === 'handy' && (await seite.locator('.reiter').isVisible())) probleme.push(`${geraet.name}, ueben-lied: Die Reiter unten sind auf der Lied-Seite noch zu sehen`);
    await bild('ueben-lied');
    await bild('ueben-lied-bildschirm', { ganz: false });
    await seite.locator('.lied-leiste .knopf', { hasText: 'Start' }).click();
    await seite.waitForTimeout(1500);
    await seite.locator('.lied-anhoeren .chip', { hasText: 'Ohne meine Stimme' }).click();
    await seite.waitForTimeout(600);
    // Seiten einzeln (08.12.2026): zur zweiten Seite blättern
    await seite.locator('.lied-seiten .knopf[aria-label="Nächste Seite"]').click();
    await seite.waitForFunction(() => document.querySelector('.lied-seiten-text')?.textContent === 'Seite 2 von 2');
    await seite.waitForTimeout(400);
    await bild('ueben-lied-laeuft', { ganz: false });
    await seite.locator('.lied-groesse .knopf[aria-label="Noten größer"]').click();
    await seite.waitForTimeout(700);
    await bild('ueben-lied-noten-groesser', { ganz: false });
    await seite.locator('.lied-groesse .knopf[aria-label="Noten kleiner"]').click();
    await seite.locator('.lied-leiste .knopf', { hasText: 'Stopp' }).click();
    await seite.locator('.lied-stelle summary').click();
    await seite.locator('.lied-stelle select').first().selectOption({ index: 2 });
    // nur der Bildschirm: Die Ganzseiten-Aufnahme verschiebt die seitlich gerollten Notenseiten
    await bild('ueben-lied-stelle', { ganz: false });
    // Mitlaufender Takt (Daniel, 08.12.2026): markiert, Antippen startet dort, beim Seitenwechsel blättert die Ansicht mit
    await seite.locator('.lied-stelle select').first().selectOption({ index: 0 });
    if (!(await seite.locator('.lied-noten-hinweis').isVisible())) probleme.push(`${geraet.name}, ueben-lied: Der Hinweis zum Antippen der Noten fehlt`);
    await seite.locator('.lied-leiste .knopf', { hasText: 'Start' }).click();
    await seite.waitForSelector('.lied-takt');
    await seite.waitForTimeout(700);
    if ((await seite.locator('.lied-seiten-text').textContent()) !== 'Seite 1 von 2') probleme.push(`${geraet.name}, ueben-lied: Beim Start zeigt die Ansicht nicht die Seite des ersten Takts`);
    const marke = await seite.locator('.lied-takt').first().boundingBox();
    await bild('ueben-lied-takt', { ganz: false });
    await seite.mouse.click(marke.x + marke.width * 2.5, marke.y + marke.height / 2); // Takt 3
    await seite.waitForTimeout(300);
    const nachTippen = await seite.locator('.lied-leiste .sb-status').textContent();
    if (!nachTippen.startsWith('Takt 3')) probleme.push(`${geraet.name}, ueben-lied: Antippen von Takt 3 startet nicht dort („${nachTippen}“)`);
    await seite
      .waitForFunction(() => document.querySelector('.lied-seiten-text')?.textContent === 'Seite 2 von 2', null, { timeout: 5000 })
      .catch(() => probleme.push(`${geraet.name}, ueben-lied: Bei Takt 4 auf Seite 2 blättert die Ansicht nicht mit`));
    await seite.waitForTimeout(500);
    await bild('ueben-lied-takt-seite2', { ganz: false });
    await seite.locator('.lied-leiste .knopf', { hasText: 'Stopp' }).click();
    if (await seite.locator('.lied-takt').count()) probleme.push(`${geraet.name}, ueben-lied: Die Markierung bleibt nach „Stopp“ stehen`);
    await bild('ueben-lied-takt-gestoppt', { ganz: false });
    // Ein Lied ohne Klang: Hinweis und Noten
    await geheZu('#/ueben/lied/2');
    await seite.waitForSelector('.lied-blaetter canvas');
    await bild('ueben-lied-ohne-klang');
    // Zurück zur Liste: das Lied steht jetzt unter „Zuletzt geöffnet“
    await geheZu('#/ueben/lieder');
    await seite.waitForSelector('.lieder-zuletzt:not([hidden]) .lied');
    await bild('ueben-lieder-zuletzt');
  });

  const erste = alleStationen()[0];
  await schritt(`station-${erste.id}`, async () => {
    await geheZu(`#/station/${erste.id}`);
    await spieleRunde(`station-${erste.id}`, geraet.ganzeRunden);
  });

  // Nötige und freiwillige Stationen (ENTSCHEIDUNGEN.md, 19.11.2026): Fortschritt bis vor den Abschluss
  // der ersten Etappe setzen, dann das Blatt mit den freiwilligen Stationen, eine freiwillige Station und den Abschluss.
  const [etappe1, etappe2] = THEMEN.filter((t) => t.stationen);
  const noetig1 = etappe1.stationen.filter((s) => !s.freiwillig);
  const abschluss1 = noetig1[noetig1.length - 1];
  const erstesFreiwillig = etappe1.stationen.find((s) => s.freiwillig);
  await schritt('leitfaden', async () => {
    await seite.evaluate((ids) => {
      const z = JSON.parse(localStorage.getItem('choristen-app/v1'));
      z.stationen = {};
      ids.forEach((id) => (z.stationen[id] = { geschafft: true, beste: 8, gesamt: 8, versuche: 1 }));
      localStorage.setItem('choristen-app/v1', JSON.stringify(z));
    }, noetig1.slice(0, -1).map((s) => s.id));
    await seite.reload({ waitUntil: 'networkidle' });
    await geheZu('#/weg');
    await bild('leitfaden-weg');
    await seite.getByRole('button', { name: new RegExp(`^${noetig1[0].titel}, geschafft`) }).click();
    await seite.waitForSelector('.freiwillig-liste');
    await bild('leitfaden-blatt-freiwillig');
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(200);
  });
  await schritt(`station-${erstesFreiwillig.id}`, async () => {
    await geheZu(`#/station/${erstesFreiwillig.id}`);
    await spieleRunde(`station-${erstesFreiwillig.id}`, geraet.ganzeRunden);
  });
  await schritt(`station-${abschluss1.id}`, async () => {
    await geheZu(`#/station/${abschluss1.id}`);
    await spieleRunde(`station-${abschluss1.id}`, geraet.ganzeRunden);
  });
  await schritt('leitfaden-blatt-offen', async () => {
    // Blatt einer offenen nötigen Station, die noch nicht geschafft ist: Hinweis auf die freiwilligen Stationen
    await seite.evaluate((ids) => {
      const z = JSON.parse(localStorage.getItem('choristen-app/v1'));
      ids.forEach((id) => (z.stationen[id] = { geschafft: true, beste: 8, gesamt: 8, versuche: 1 }));
      localStorage.setItem('choristen-app/v1', JSON.stringify(z));
    }, noetig1.map((s) => s.id));
    await seite.reload({ waitUntil: 'networkidle' });
    const s = etappe2.stationen[0];
    await geheZu('#/weg');
    await seite.getByRole('button', { name: new RegExp(`^${s.titel},`) }).first().click();
    await seite.waitForSelector('.blatt-inhalt');
    await bild('leitfaden-blatt-offen');
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(200);
  });

  // Gezielt üben (Baustein J): alle Etappen geschafft, dazu Pflege (eine Station mit Fehler, Etappe 1 lange nicht
  // geübt) und eine geschaffte freiwillige Station. Dann Themenliste, jede Themenseite, Garten mit Gießkannen,
  // „Heute üben“ und jede Station einmal über den Reiter.
  await schritt('themen-frei', async () => {
    await seite.evaluate(({ alle, alt, wackelt, frei }) => {
      const z = JSON.parse(localStorage.getItem('choristen-app/v1'));
      const heute = new Date().toISOString().slice(0, 10);
      z.stationen = {};
      alle.forEach((id) => (z.stationen[id] = { geschafft: true, beste: 8, gesamt: 8, versuche: 1, zuletzt: heute }));
      alt.forEach((id) => (z.stationen[id].zuletzt = '2026-01-01'));
      z.stationen[wackelt].wackelt = true;
      z.stationen[frei] = { geschafft: true, beste: 8, gesamt: 8, versuche: 1, zuletzt: heute };
      localStorage.setItem('choristen-app/v1', JSON.stringify(z));
    }, {
      alle: alleStationen().filter((s) => !s.freiwillig).map((s) => s.id),
      alt: noetig1.map((s) => s.id),
      wackelt: etappe2.stationen[0].id,
      frei: etappe2.stationen.find((s) => s.freiwillig).id,
    });
    await seite.reload({ waitUntil: 'networkidle' });
    await geheZu('#/themen');
    await bild('themen-frei');
  });
  for (const t of THEMEN.filter((t) => t.stationen)) {
    await schritt(`thema-${t.id}`, async () => {
      await geheZu(`#/thema/${t.id}`);
      await bild(`thema-${t.id}`);
    });
  }
  await schritt('garten-pflege', async () => {
    await geheZu('#/weg');
    await seite.waitForSelector('.gb-station.pflege', { timeout: 15000 });
    await bild('garten-pflege');
    await seite.locator('.gb-schild', { has: seite.locator('.gb-schild-pflege') }).first().click();
    await seite.waitForSelector('.gb-pflege-hinweis');
    await bild('garten-pflege-liste');
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(200);
  });
  await schritt('heute-ueben', async () => {
    await geheZu('#/themen');
    await seite.locator('.heute-karte .knopf.haupt').click();
    await seite.waitForSelector('.runde');
    await spieleRunde('heute-ueben', geraet.ganzeRunden);
  });

  for (const s of alleStationen().filter((s) => !s.mischung)) {
    await schritt(`frei-${s.id}`, async () => {
      await geheZu(`#/frei/${s.id}`);
      await spieleRunde(`frei-${s.id}`, geraet.ganzeRunden);
    });
  }

  if (geraet.ganzeRunden) {
    for (const s of alleStationen().filter((s) => s.mischung)) {
      await schritt(`mix-${s.themaId}`, async () => {
        await geheZu(`#/frei/${s.id}`);
        await spieleRunde(`mix-${s.themaId}`, true);
      });
    }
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
const browser = await chromium.launch({
  executablePath: browserPfad,
  args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'],
});

try {
  for (const geraet of GERAETE) await pruefeGeraet(browser, basis, geraet);
} finally {
  await browser.close();
  server.close();
}

const dauer = Math.round((Date.now() - beginn) / 1000);
const zeilen = [
  `Klick-Test (${SCHNELL ? 'schnell' : 'voll'}) vom ${new Date().toLocaleString('de-DE')}, Dauer ${dauer} s`,
  `Screenshots: ${bilder} in pruefung/ausgabe/ (${GERAETE.map((g) => `${g.name}: ${g.stimme}`).join(', ')})`,
  '',
  probleme.length ? `Probleme (${probleme.length}):` : 'Probleme: keine',
  ...probleme.map((p) => `- ${p}`),
  '',
  hinweise.length ? `Hinweise (${hinweise.length}):` : 'Hinweise: keine',
  ...hinweise.map((p) => `- ${p}`),
  '',
  'Nicht geprüft: Klang, musikalischer Inhalt, wie sich das Üben anfühlt.',
];
await writeFile(path.join(AUSGABE, 'bericht.txt'), zeilen.join('\n') + '\n');
console.log(zeilen.join('\n'));
process.exit(probleme.length ? 1 : 0);
