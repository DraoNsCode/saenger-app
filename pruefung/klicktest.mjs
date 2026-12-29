// Klick-Test: startet die App in einem echten Browser (ohne Fenster), klickt sie durch,
// macht Screenshots in Handy- und PC-Größe und sammelt Fehler aus der Konsole.
// Die Übungen des Lernwegs spielt ein eigener Test durch: pruefung/klicktest-uebungen.mjs.
//
// Start: npm install (einmal), dann npm run klicktest (voll, Handy und PC)
// oder npm run klicktest:schnell (nur Handy, von den Runden nur die erste Aufgabe, unter einer Minute)
// Ergebnis: pruefung/ausgabe/ (Screenshots und bericht.txt, nicht im Repository)
// Ein Teil allein: --teil=singen, --teil=uebungen (jede Übung unter „Singen“), --teil=lieder oder --teil=weg (alles Übrige), Ergebnis in pruefung/ausgabe-teil-<teil>/.
// Die vier Teile hängen nicht voneinander ab und dürfen gleichzeitig laufen; zusammen prüfen sie alles.
// Mit --safari läuft derselbe Test in WebKit, der Technik hinter Safari und dem iPhone (einmal vorher: npx playwright-core install webkit).
// Der Klang bleibt dabei stumm (stummerKlang in browser.mjs). Ein echtes iPhone ersetzt das nicht. Ergebnis in pruefung/ausgabe-safari…/.
// Braucht Chrome, Chromium oder Edge. Anderer Pfad: Umgebungsvariable CHROME_PATH setzen.
//
// Was der Test nicht prüft: Klang, musikalischen Inhalt und wie sich das Üben anfühlt.

import { rm, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { THEMEN, wegStationen, pflichtStationen, freieZu } from '../js/lernplan/plan.js';
import { UEBUNGEN as SB_UEBUNGEN, ERKLAERUNGEN as SB_ERKLAERUNGEN, RAT as SB_RAT } from '../js/ueben/stimmbildung.js';
import { testnotenPdf } from './testnoten.mjs';
import { WURZEL, starteServer, findeBrowser, eingeblendet, stummerKlang } from './browser.mjs';
import { loese, merkeAufgabe } from './loesen.mjs';

const TEIL = process.argv.find((x) => x.startsWith('--teil='))?.slice(7) || null;
if (TEIL && !['singen', 'uebungen', 'lieder', 'weg'].includes(TEIL)) {
  console.error(`Teil „${TEIL}“ gibt es nicht: singen, uebungen, lieder, weg`);
  process.exit(2);
}
const dran = (teil) => !TEIL || TEIL === teil;
const SAFARI = process.argv.includes('--safari');
const AUSGABE = path.join(WURZEL, 'pruefung', ['ausgabe', SAFARI && 'safari', TEIL && `teil-${TEIL}`].filter(Boolean).join('-'));

const SCHNELL = process.argv.includes('--schnell');
const HANDY = { name: 'handy', viewport: { width: 390, height: 844 }, stimme: 'Sopran', ganzeRunden: true };
const PC = { name: 'pc', viewport: { width: 1280, height: 800 }, stimme: 'Tenor', ganzeRunden: false };
// Voll: auf dem Handy werden die Runden ganz durchgespielt, am PC nur die erste Aufgabe gezeigt.
// Schnell: nur das Handy und nur die erste Aufgabe, keine ganzen und keine gemischten Runden.
const GERAETE = SCHNELL ? [{ ...HANDY, ganzeRunden: false }] : [HANDY, PC];
// Die Themenseiten sind erst frei, wenn das Thema geschafft ist (Baustein J); sie kommen weiter unten mit Fortschritt.
// Die Reiter heißen Üben (Garten und Themen), Lieder, Singen, Ich; „Lieder“ und „Singen“ kommen unten.
const ANSICHTEN = ['weg', 'themen', 'scheune', 'einstellungen'];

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

// ---------- Test ----------

const probleme = [];
const hinweise = [];
let bilder = 0;

async function pruefeGeraet(browser, basis, geraet) {
  const ordner = path.join(AUSGABE, geraet.name);
  await mkdir(ordner, { recursive: true });
  const kontext = await browser.newContext({ viewport: geraet.viewport, deviceScaleFactor: 2, hasTouch: geraet.name === 'handy' });
  const seite = await kontext.newPage();
  // Die Tasten des Players (js/player.js) drückt sonst das Gerät. Der Test merkt sich, was hinter ihnen liegt.
  await seite.addInitScript(() => {
    if (!navigator.mediaSession) return;
    window.playerTasten = {};
    const setze = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
    navigator.mediaSession.setActionHandler = (name, tu) => {
      setze(name, tu);
      window.playerTasten[name] = tu;
      window.playerAnmeldungen = (window.playerAnmeldungen || 0) + 1;
    };
    const zeit = navigator.mediaSession.setPositionState?.bind(navigator.mediaSession);
    navigator.mediaSession.setPositionState = (z) => {
      zeit?.(z);
      window.playerZeit = z;
    };
    const Echt = window.Audio;
    window.Audio = function (...x) {
      return (window.playerAnker = new Echt(...x));
    };
  });
  let wo = 'Start';
  let nr = 0;

  seite.on('console', (m) => {
    if (m.type() === 'error') probleme.push(`${geraet.name}, ${wo}: Konsole: ${m.text()}`);
    else if (m.type() === 'warning') hinweise.push(`${geraet.name}, ${wo}: Konsole: ${m.text()}`);
  });
  seite.on('pageerror', (e) => {
    // So meldet WebKit eine Anfrage, die beim Neuladen der Seite abbricht
    if (SAFARI && /fortschritt.* due to access control checks/.test(e.message)) return;
    probleme.push(`${geraet.name}, ${wo}: Fehler im Skript: ${e.message}`);
  });
  seite.on('response', (r) => {
    if (r.status() >= 400) probleme.push(`${geraet.name}, ${wo}: Datei fehlt (${r.status()}): ${r.url()}`);
  });

  // ganz = false: nur was auf dem Bildschirm zu sehen ist (etwa mit fester Leiste unten)
  async function bild(name, { ganz = true } = {}) {
    await seite.waitForTimeout(350); // Notenbild und Schriften fertig zeichnen lassen
    nr++;
    // Der Garten ist am Handy fast 10 000 Punkte hoch, davon immer nur den Bildschirm
    const garten = await seite.locator('.seite-garten').count();
    await seite.screenshot({ path: path.join(ordner, `${String(nr).padStart(3, '0')}-${name}.png`), fullPage: ganz && !garten });
    bilder++;
    const zuBreit = await seite.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (zuBreit) probleme.push(`${geraet.name}, ${wo}: Seite ist breiter als der Bildschirm (seitlich verschiebbar)`);
  }

  // Eine Übungsseite passt am Handy auf den Bildschirm, ohne zu rollen (Daniel, 15.12.2026, passeEin in js/lernplan/runde.js)
  async function passtAufDenBildschirm(wann) {
    if (geraet.name !== 'handy') return;
    await eingeblendet(seite);
    const zuHoch = await seite.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    if (zuHoch > 0) probleme.push(`${geraet.name}, ${wo}: Übungsseite rollt ${wann} (${zuHoch} Punkte zu hoch)`);
  }

  async function geheZu(hash) {
    await seite.evaluate((h) => (location.hash = h), hash);
    await seite.waitForTimeout(150);
  }

  // Eine Runde spielen. richtig: alle Aufgaben richtig lösen, sonst immer die erste Antwort (nur bei Aufgaben zum Wählen).
  async function spieleRunde(name, ganz, richtig = true) {
    const vor = seite.locator('.lp-wissen-knoepfe .haupt');
    await seite.waitForSelector('.lp-wissen, .runde-body .frage', { timeout: 10000 });
    for (let n = 1; await vor.count(); n++) {
      await bild(`${name}-erklaerung-${n}`);
      await vor.click();
    }
    for (let aufgabe = 1; ; aufgabe++) {
      await seite.waitForSelector('.runde-body .frage, .ergebnis, .kap-szene', { timeout: 10000 });
      if (await seite.locator('.kap-szene').count()) return; // nach der letzten Station läuft die Feier an
      if (await seite.locator('.ergebnis').count()) {
        await seite.waitForTimeout(300);
        await bild(`${name}-ergebnis`);
        return;
      }
      if (aufgabe === 1) await bild(`${name}-aufgabe`);
      await passtAufDenBildschirm('bei der Aufgabe');
      if (!ganz) return;
      if (richtig) await loese(seite);
      else await seite.locator('.runde-body .option').first().click();
      await seite.waitForSelector('.runde-fuss:not([hidden]) .knopf.haupt', { timeout: 60000 });
      if (aufgabe === 1) await bild(`${name}-rueckmeldung`);
      await passtAufDenBildschirm('nach der Antwort');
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

  // „Singen“ (Umbau 23.12.2026): die drei Teile der Übersicht, „Wo hakt es?“, jede Übung (schnell: nur einige) mit
  // Begleitung, eine Variante, eine Erklärung, beide Abläufe bis zum Schluss.
  async function pruefeUebungen() {
    const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
    const knopf = (name) => seite.locator('.sb-steuerung .knopf', { hasText: name });
    const auswahl = SCHNELL ? SB_UEBUNGEN.filter((u) => ['summen', 'stoesse', 'vokalreihe', 'langer-ton', 'nacken', 'im-kopf', 'gegenstimme', 'lange-zeile'].includes(u.id)) : SB_UEBUNGEN;
    for (const u of auswahl) {
      await schritt(`singen-${u.id}`, async () => {
        await geheZu(`#/ueben/uebung/${u.id}`);
        await bild(`singen-${u.id}`);
        if (await knopf('Start').count()) {
          await knopf('Start').click();
          await seite.waitForTimeout(1600);
          await bild(`singen-${u.id}-laeuft`, { ganz: false });
          await knopf('Stopp').click();
          if (!(await knopf('Start').count())) melde('Nach „Stopp“ fehlt „Start“');
        }
        if (u.varianten?.length && (!SCHNELL || ['summen', 'im-kopf', 'nacken'].includes(u.id))) {
          await seite.locator('.sb-varianten .chip').last().click();
          await seite.waitForTimeout(150);
          await bild(`singen-${u.id}-variante`);
        }
      });
    }
  }
  async function pruefeSingen() {
    const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
    const knopf = (name) => seite.locator('.sb-steuerung .knopf', { hasText: name });
    const status = () => seite.locator('.sb-status').textContent();
    await schritt('singen-uebersicht', async () => {
      await geheZu('#/ueben/singen');
      await bild('singen');
      await bild('singen-bildschirm', { ganz: false });
      for (const teil of ['Übungen', 'Nachlesen']) {
        await seite.locator('.sb-umschalter a', { hasText: teil }).click();
        await seite.waitForTimeout(150);
        await bild(`singen-${teil.toLowerCase().replace('ü', 'ue')}`);
      }
      await seite.locator('.hilfe-knopf').click();
      await seite.waitForSelector('.hilfe-inhalt');
      await seite.keyboard.press('Escape');
      await seite.waitForTimeout(300);
    });
    await schritt('singen-rat', async () => {
      for (const r of SCHNELL ? SB_RAT.filter((x) => ['rutschen', 'heiser'].includes(x.id)) : SB_RAT) {
        await geheZu(`#/ueben/rat/${r.id}`);
        if ((await seite.locator('.seite').textContent()).includes('{')) melde(`Platzhalter in „${r.titel}“ nicht ersetzt`);
        await bild(`singen-rat-${r.id}`);
      }
      // Aus einer Übung zu „Nachlesen“ und zurück in die Übung
      await geheZu('#/ueben/uebung/sirene');
      await seite.locator('.seite-uebung .bogen > .sb-liste .sb-eintrag').first().click();
      await seite.waitForSelector('.sb-kurz');
      await seite.locator('.zurueck-link').click();
      await seite.waitForSelector('.sb-uebung', { timeout: 3000 });
      // Von „Wo hakt es?“ in eine Übung und zurück
      await geheZu('#/ueben/singen');
      await geheZu('#/ueben/rat/rutschen');
      await seite.locator('.sb-eintrag').first().click();
      await seite.waitForSelector('.sb-uebung');
      await seite.locator('.zurueck-link').click();
      await seite.waitForSelector('.seite-rat');
      if (!(await seite.evaluate(() => location.hash)).endsWith('/rat/rutschen')) melde('Aus der Übung führt der Rückweg nicht zu „Wo hakt es?“');
    });
    // Bedienung: erst zuhören, dann mitsingen, Tempo beim Laufen, „Noch mal“ und „Nicht höher“ bis zum Ende
    await schritt('singen-bedienung', async () => {
      await geheZu('#/ueben/uebung/kurze-ha~1');
      if ((await seite.locator('.sb-varianten .an').textContent()) !== 'Weiter hinauf') melde('Der Link auf eine Variante öffnet sie nicht');
      for (let i = 0; i < 6; i++) await seite.getByRole('button', { name: 'Schneller' }).click();
      if ((await seite.locator('.sb-tempo-wert').textContent()) !== '150 %') melde('Das Tempo geht nicht bis 150 %');
      await knopf('Start').click();
      await seite.waitForFunction(() => document.querySelector('.sb-status').textContent === 'Hör zu', null, { timeout: 5000 });
      await seite.waitForFunction(() => document.querySelector('.sb-status').textContent === 'Sing mit', null, { timeout: 9000 });
      await seite.getByRole('button', { name: 'Langsamer' }).click(); // beim Laufen erlaubt
      await seite.getByRole('button', { name: 'Schneller' }).click();
      await knopf('Nicht höher').click();
      if (await knopf('Nicht höher').count() && (await knopf('Nicht höher').isVisible())) melde('„Nicht höher“ bleibt nach dem Antippen stehen');
      await knopf('Noch mal').click();
      if (!(await knopf('Noch mal').isDisabled())) melde('„Noch mal“ zeigt nicht, dass es ankam');
      await seite.waitForFunction(() => document.querySelector('.sb-status').textContent === 'Fertig.', null, { timeout: 20000 }).catch(async () => melde(`Die Übung endet nach „Nicht höher“ nicht („${await status()}“)`));
    });
    await schritt('singen-erklaerung', async () => {
      await geheZu(`#/ueben/erklaerung/${SB_ERKLAERUNGEN[0].id}`);
      await bild('singen-erklaerung');
      await geheZu('#/ueben/erklaerung/zu-hause');
      if ((await seite.locator('.seite').textContent()).includes('{')) melde('Platzhalter in „So übst du zu Hause“ nicht ersetzt');
    });
    for (const [ablauf, anzahl] of [['einsingen-kurz', 3], ['einsingen', 5], ['nachher', 2]]) {
      await schritt(`singen-ablauf-${ablauf}`, async () => {
        await geheZu(`#/ueben/ablauf/${ablauf}`);
        for (let i = 1; i <= anzahl; i++) {
          if (!(await seite.locator('.ablauf-schritt').textContent()).startsWith(`Schritt ${i} von ${anzahl}`)) melde(`Schritt ${i} von ${anzahl} fehlt`);
          if (geraet.name === 'handy' && (await seite.locator('.reiter').isVisible())) melde('Die Reiter sind im Einsingen zu sehen');
          if (i <= 2) await bild(`singen-ablauf-${ablauf}-${i}`, { ganz: false });
          if (i === 2 && ablauf === 'einsingen-kurz') {
            await knopf('Start').click();
            await seite.waitForTimeout(500);
            await knopf('Stopp').click();
            await bild('singen-ablauf-nach-stopp', { ganz: false });
            await seite.locator('.ablauf-schritte .fertig').click();
            if (!(await seite.locator('.ablauf-schritt').textContent()).startsWith('Schritt 1')) melde('Zurück zu Schritt 1 geht nicht');
            await knopf('Weiter').click();
          }
          await knopf(i === anzahl ? 'Fertig' : 'Weiter').click();
          await seite.waitForTimeout(150);
        }
        await seite.waitForSelector('.ablauf-ende');
        await bild(`singen-ablauf-${ablauf}-ende`, { ganz: false });
      });
    }
  }

  await seite.addInitScript(merkeAufgabe);
  if (SAFARI) await seite.addInitScript(stummerKlang);

  // Supabase ohne Netz: Konto, Fortschritt und Liederliste werden gespielt (kein echtes Konto, nichts wird gesendet)
  await seite.route('**/rest/v1/fortschritt**', (r) =>
    r.request().method() === 'GET'
      ? r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '[]' })
      : r.fulfill({ status: 201, headers: { 'Access-Control-Allow-Origin': '*' }, body: '' })
  );
  await seite.route('**/auth/v1/**', (r) => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{}' }));
  await seite.route('**/rest/v1/leitung**', (r) => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '[]' }));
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
    const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
    const gewaehlt = () => seite.locator('.anmelde-karte [role=tab][aria-selected=true]').textContent();
    // Neues Gerät: zuerst „Konto anlegen“, Eingaben bleiben beim Wechsel, das Passwort lässt sich anzeigen (Daniel, 25.12.2026)
    if ((await gewaehlt()) !== 'Konto anlegen') melde('Auf einem neuen Gerät beginnt es nicht mit „Konto anlegen“');
    await bild('anmeldung-konto-anlegen');
    await seite.getByLabel('E-Mail').fill('probe@example.org');
    const passwort = seite.locator('.eingabe-huelle input');
    await passwort.fill('probe-wert');
    await seite.getByRole('button', { name: 'Passwort anzeigen' }).click();
    if ((await passwort.getAttribute('type')) !== 'text') melde('„Anzeigen“ zeigt das Passwort nicht');
    await seite.getByRole('tab', { name: 'Anmelden' }).click();
    if ((await seite.getByLabel('E-Mail').inputValue()) !== 'probe@example.org' || (await passwort.inputValue()) !== 'probe-wert') melde('Beim Wechsel gehen Eingaben verloren');
    if ((await passwort.getAttribute('type')) !== 'password') melde('Nach dem Wechsel ist das Passwort noch zu sehen');
    await bild('anmeldung');
    // Am Handy und am PC ohne Scrollen, auch auf kleinen Geräten (Daniel, 25.12.2026)
    const groesse = seite.viewportSize();
    for (const [width, height] of geraet.name === 'handy' ? [[390, 664], [360, 640], [375, 553]] : [[1280, 640], [1920, 1080]]) {
      await seite.setViewportSize({ width, height });
      for (const reiter of ['Konto anlegen', 'Anmelden']) {
        await seite.getByRole('tab', { name: reiter }).click();
        const zuviel = await seite.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        if (zuviel > 0) melde(`„${reiter}“ ist bei ${width} x ${height} um ${zuviel} Punkte zu hoch`);
      }
    }
    await seite.setViewportSize(groesse);
    await seite.getByRole('button', { name: 'Datenschutz' }).click();
    await seite.waitForSelector('.hilfe-inhalt');
    await bild('datenschutz', { ganz: false });
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);
    // Ein gespieltes Konto, damit der Test hinter die Anmeldung kommt
    await seite.evaluate(() => localStorage.setItem('choristen-app/konto', JSON.stringify({ token: 'probe', erneuern: 'probe', bis: Date.now() + 24 * 3600000, email: 'probe@example.org' })));
  });

  // Startbildschirm (Daniel, 25.12.2026): auf dem iPhone vor dem Anmelden, nur einmal; auf Android nach der Stimmwahl mit Knopf
  if (geraet.name === 'handy' && !SAFARI) {
    await schritt('startbildschirm', async () => {
      const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
      const anderes = async (userAgent) => {
        const k = await browser.newContext({ viewport: { width: 375, height: 553 }, hasTouch: true, userAgent, serviceWorkers: 'block' });
        const s = await k.newPage();
        s.setDefaultTimeout(5000);
        await s.route(/supabase\.co/, (r) => r.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, body: '[]' }));
        return [k, s];
      };
      const [k1, iphone] = await anderes('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1');
      await iphone.goto(basis);
      await iphone.waitForSelector('.schritte');
      if (await iphone.evaluate(() => document.documentElement.scrollHeight > innerHeight)) melde('Der Hinweis passt auf einem kleinen iPhone nicht auf den Bildschirm');
      await iphone.getByRole('button', { name: 'Ohne Home-Bildschirm weiter' }).click();
      await iphone.waitForSelector('.seite-anmeldung');
      await iphone.reload();
      await iphone.waitForSelector('.seite-start');
      if (await iphone.locator('.schritte').count()) melde('Der Hinweis kommt nach dem Wegtippen wieder');
      await k1.close();

      const [k2, android] = await anderes('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36');
      await android.addInitScript(() => localStorage.setItem('choristen-app/konto', JSON.stringify({ token: 'probe', erneuern: 'probe', bis: Date.now() + 24 * 3600000, email: 'probe@example.org' })));
      await android.goto(basis);
      await android.waitForSelector('.stimm-knopf');
      await android.evaluate(() => window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt: async () => (window.gefragt = true), userChoice: Promise.resolve({ outcome: 'accepted' }) })));
      await android.locator('.stimm-knopf').first().click();
      await android.getByRole('button', { name: 'Auf den Startbildschirm legen' }).click();
      await android.waitForSelector('.seite-vorstellung');
      if (!(await android.evaluate(() => window.gefragt))) melde('Der Knopf fragt nicht nach dem Installieren');
      await android.evaluate(() => (location.hash = '#/einstellungen'));
      await android.waitForSelector('.seite-einstellungen');
      if (await android.getByText('App auf dem Startbildschirm').count()) melde('Unter „Ich“ steht der Hinweis noch, obwohl die App installiert ist');
      await k2.close();
    });
  }

  await schritt('start', async () => {
    await seite.goto(basis, { waitUntil: 'networkidle' });
    await bild('start');
    // Nach dem Anmelden steht in der Adresse schon #/weg: Die Wahl der Stimme muss trotzdem weiterführen
    await seite.evaluate(() => (location.hash = '#/weg'));
    await seite.waitForTimeout(150);
    await seite.locator('.stimm-knopf', { hasText: geraet.stimme }).click();
    // Danach die Vorstellung der App in drei Fenstern (Daniel, 25.12.2026), ohne Scrollen
    const fenster = async (titel) => {
      await seite.waitForSelector(`.vorstellung-fenster.da h1:has-text("${titel}")`, { timeout: 3000 });
      await seite.waitForTimeout(1300); // die Schritte kommen nacheinander
    };
    const groesse = seite.viewportSize();
    for (const titel of ['Üben', 'Lieder', 'Singen']) {
      await fenster(titel);
      await bild(`vorstellung-${titel}`);
      for (const [width, height] of geraet.name === 'handy' ? [[390, 664], [360, 640], [375, 553]] : [[1280, 640], [1920, 1080]]) {
        await seite.setViewportSize({ width, height });
        const zuviel = await seite.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        if (zuviel > 0) probleme.push(`${geraet.name}, ${wo}: Die Vorstellung passt bei ${width} x ${height} nicht (${zuviel} Punkte)`);
      }
      await seite.setViewportSize(groesse);
      if (titel !== 'Singen') await seite.getByRole('button', { name: 'Weiter' }).click();
    }
    await seite.getByRole('button', { name: 'Zurück' }).click();
    await fenster('Lieder');
    await seite.keyboard.press('ArrowRight');
    await fenster('Singen');
    await seite.getByRole('button', { name: 'Los geht’s' }).click();
    await seite.waitForSelector('.seite-garten', { timeout: 3000 }); // nach dem Anmelden einmal der Garten (Daniel, 26.12.2026)
    await seite.evaluate(() => (location.hash = '#/willkommen'));
    await seite.getByRole('button', { name: 'Überspringen' }).click();
    await seite.waitForSelector('.seite-garten', { timeout: 3000 });
  });

  // Die Zurückgeste führt nur zur Hauptansicht, nicht durch alle geöffneten Seiten (Daniel, 23.12.2026, js/verlauf.js)
  const erwarte = async (hash, wann) => {
    await seite.waitForFunction((h) => location.hash === h, hash, { timeout: 2000 }).catch(async () => probleme.push(`${geraet.name}, ${wo}: ${wann}: ${await seite.evaluate(() => location.hash)} statt ${hash}`));
  };
  const zurueck = async (hash, wann) => {
    await seite.evaluate(() => history.back());
    await erwarte(hash, wann);
  };
  const blaetter = async (soll, wann) =>
    seite.waitForFunction((n) => document.querySelectorAll('.blatt-huelle:not(.zu)').length === n && !!history.state?.blatt === n > 0, soll, { timeout: 2000 }).catch(() => probleme.push(`${geraet.name}, ${wo}: ${wann}: nicht ${soll} Blätter offen`));
  if (dran('weg')) await schritt('zurueckgeste', async () => {
    const tippe = async (href) => {
      await seite.locator(`a[href="${href}"]:visible`).first().click({ timeout: 5000 });
      await erwarte(href, `Tippen auf ${href}`);
    };
    // Mehrere Seiten im Reiter „Üben“, dann ein Schritt zurück: Garten
    await tippe('#/weg');
    await tippe('#/themen');
    await tippe('#/scheune');
    await tippe('#/themen');
    await tippe('#/scheune');
    await zurueck('#/weg', 'Aus der Scheune zurück');
    await seite.waitForSelector('.seite-garten');
    // Durch die Reiter in eine Übung: Der gewählte Teil von „Singen“ bleibt offen, dann der Garten
    await tippe('#/ueben/lieder');
    await tippe('#/einstellungen');
    await tippe('#/ueben/singen');
    await tippe('#/ueben/singen/uebungen');
    await tippe('#/ueben/uebung/sirene');
    await zurueck('#/ueben/singen/uebungen', 'Aus der Übung zurück');
    await seite.waitForSelector('.umschalter');
    await zurueck('#/weg', 'Von „Singen“ zurück');
    await seite.waitForSelector('.seite-garten');
    // Ist ein Blatt offen, schließt die Geste nur das Blatt (25.12.2026)
    await tippe('#/ueben/lieder');
    await seite.locator('.hilfe-knopf').click();
    await blaetter(1, 'Hilfe');
    await zurueck('#/ueben/lieder', 'Bei offener Hilfe zurück');
    await blaetter(0, 'Bei offener Hilfe zurück');
    await seite.locator('.hilfe-knopf').click();
    await seite.locator('.blatt-zu').click();
    await blaetter(0, 'Hilfe mit ✕ geschlossen');
    await zurueck('#/weg', 'Nach geschlossener Hilfe zurück');
  });

  if (dran('weg')) for (const ansicht of ANSICHTEN) {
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

  if (dran('weg')) await schritt('zurueckgeste-runde', async () => {
    await geheZu('#/weg');
    await seite.waitForSelector('.seite-garten');
    // Vom Blatt im Garten in die Station und zurück
    await seite.locator('.garten-station.jetzt').click();
    await blaetter(1, 'Station im Garten');
    await seite.locator('.blatt a.knopf.haupt').click();
    await seite.waitForSelector('.lp-runde');
    await zurueck('#/weg', 'Aus der Station zurück');
    await seite.waitForSelector('.seite-garten');
    // Mitten in der Runde fragt die Geste wie das ✕, noch einmal zurück heißt „Weiter üben“
    await seite.locator('.garten-station.jetzt').click();
    const station = await seite.locator('.blatt a.knopf.haupt').getAttribute('href');
    await seite.locator('.blatt a.knopf.haupt').click();
    const erklaert = seite.locator('.lp-wissen-knoepfe .haupt');
    await seite.waitForSelector('.lp-wissen, .runde-body .frage');
    while (await erklaert.count()) await erklaert.click();
    await loese(seite);
    await seite.locator('.runde-fuss:not([hidden]) .knopf.haupt').click({ timeout: 60000 });
    await zurueck(station, 'Mitten in der Runde zurück');
    await blaetter(1, 'Mitten in der Runde zurück');
    await bild('zurueck-in-der-runde', { ganz: false });
    await zurueck(station, 'Bei der Frage zurück');
    await blaetter(0, 'Bei der Frage zurück');
    await zurueck(station, 'Noch einmal zurück');
    await seite.locator('.blatt-huelle:not(.zu) .knopf.warnung').click();
    await erwarte('#/weg', 'Runde beendet');
    await seite.waitForSelector('.seite-garten');
  });

  if (dran('singen')) await pruefeSingen();
  if (dran('uebungen')) await pruefeUebungen();
  if (dran('lieder')) {
  // Liederliste mit der gespielten Antwort von oben
  await schritt('ueben-lieder', async () => {
    await geheZu('#/ueben/lieder');
    await seite.waitForSelector('.lied');
    await bild('ueben-lieder');
    await seite.locator('.lieder-filter .chip', { hasText: 'Zettel' }).click();
    await seite.waitForSelector('.lied-marke');
    await bild('ueben-lieder-zettel');
    await seite.locator('.lieder-filter .chip', { hasText: 'Alle' }).click();
    // Offene Tastatur (nachgestellt, der Test-Browser hat keine): Die Reiter dürfen beim Rollen nicht ins Bild kommen
    if (geraet.name === 'handy') {
      const tastatur = (hoehe) => seite.evaluate((v) => {
        if (v) Object.defineProperty(visualViewport, 'height', { value: v, configurable: true });
        else delete visualViewport.height;
        visualViewport.dispatchEvent(new Event('resize'));
      }, hoehe);
      const reiter = seite.locator('.reiter');
      await seite.locator('input[type=search]').focus();
      if (!(await reiter.isVisible())) probleme.push(`${geraet.name}, ${wo}: Die Reiter fehlen ohne Tastatur`);
      await tastatur(480);
      if (await reiter.isVisible()) probleme.push(`${geraet.name}, ${wo}: Die Reiter sind bei offener Tastatur zu sehen`);
      await tastatur(null);
      if (!(await reiter.isVisible())) probleme.push(`${geraet.name}, ${wo}: Die Reiter kommen nach der Tastatur nicht zurück`);
    }
  });
  // Ein Lied mit Noten anhören (Lieder-Bereich, 23.12.2026): Start, umschalten, blättern, PDF öffnen, Antippen, Weiter,
  // Stelle, Tempo. Die Leiste steht fest unten (Handy) oder rechts (PC), deshalb Bilder nur vom Bildschirm.
  await schritt('ueben-lied', async () => {
    const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
    const ort = () => seite.locator('.lied-ort').textContent();
    const start = seite.locator('.lied-start');
    const seiteNr = () => seite.locator('.lied-seiten-text').textContent();
    // Ein Lied beginnt auf Seite 1 (Daniel, 26.12.2026), auch wenn der Browser beim Laden von selbst auf die letzte springt
    await seite.evaluate(() => {
      window.gesprungen = false;
      const o = new MutationObserver(() => {
        const b = document.querySelector('.lied-blaetter');
        if (!b || b.querySelectorAll('canvas').length < 2) return; // vorher ist nichts zu verschieben
        o.disconnect();
        b.scrollLeft = b.scrollWidth;
        window.gesprungen = b.scrollLeft > 0;
      });
      o.observe(document.body, { childList: true, subtree: true });
    });
    await geheZu('#/ueben/lied/1');
    await seite.waitForSelector('.lied-leiste');
    await seite.waitForSelector('.lied-noten-status[hidden]', { state: 'attached' });
    if (!(await seite.evaluate(() => window.gesprungen))) melde('Der Sprung beim Laden ließ sich nicht nachstellen');
    await seite.waitForTimeout(200);
    if ((await seiteNr()) !== 'Seite 1 von 2' || (await seite.locator('.lied-blaetter').evaluate((b) => b.scrollLeft))) melde(`Ein Lied beginnt nicht auf der ersten Seite: ${await seiteNr()}`);
    const zahl = await seite.locator('.lied-blaetter canvas').count();
    if (zahl !== 2) melde(`Das Noten-PDF hat zwei Seiten, gezeigt werden ${zahl}`);
    // Auf dem Handy steht die Abspielleiste statt der Reiter unten; am PC bleibt die Seitenleiste (10.12.2026)
    if (geraet.name === 'handy' && (await seite.locator('.reiter').isVisible())) melde('Die Reiter unten sind auf der Lied-Seite noch zu sehen');
    if (!(await ort()).startsWith('Tippe in die Noten')) melde('Der Hinweis zum Antippen der Noten fehlt');
    await bild('ueben-lied', { ganz: false });
    // Beim ersten Öffnen eines Lieds hört man alle Stimmen (Daniel, 26.12.2026)
    if ((await seite.locator('.lied-art[data-art="alle"]').getAttribute('aria-pressed')) !== 'true') melde('Beim ersten Öffnen ist nicht „Alle Stimmen“ gewählt');
    await start.click();
    await seite.locator('.lied-art[data-art="ohne"]').click();
    if ((await seite.locator('.lied-art[data-art="ohne"]').getAttribute('aria-pressed')) !== 'true') melde('Umschalten während des Spielens geht nicht');
    // Mitlaufender Takt (Daniel, 08.12.2026): markiert, frei blättern, Antippen startet dort, beim Seitenwechsel blättert es mit
    await seite.waitForSelector('.lied-takt');
    await seite.locator('.lied-seiten .knopf[aria-label="Nächste Seite"]').click();
    await seite.waitForFunction(() => document.querySelector('.lied-seiten-text')?.textContent === 'Seite 2 von 2');
    await start.click();
    if (await seite.locator('.lied-takt').count()) melde('Die Markierung bleibt nach „Stopp“ stehen');
    // „PDF öffnen“ (Daniel, 23.12.2026) führt in einem neuen Fenster zu den Noten dieses Lieds
    const pdf = seite.locator('.lied-pdf');
    if (!(await pdf.isVisible()) || !(await pdf.getAttribute('href')).includes('.pdf') || (await pdf.getAttribute('target')) !== '_blank') melde('„PDF öffnen“ führt nicht zu den Noten');
    // Weder zwei Finger noch Doppeltippen vergrößern die App (Daniel, 23.12.2026)
    const ohne = await seite.evaluate(() => [...document.querySelectorAll('*')].filter((x) => /auto|manipulation|pinch-zoom/.test(getComputedStyle(x).touchAction)).length);
    if (ohne) melde(`Die App lässt sich mit den Fingern vergrößern (${ohne} Elemente mit falschem touch-action)`);
    await start.click();
    await seite.waitForSelector('.lied-takt');
    await seite.waitForTimeout(700);
    if ((await seiteNr()) !== 'Seite 1 von 2') melde('Beim Start zeigt die Ansicht nicht die Seite des ersten Takts');
    const marke = await seite.locator('.lied-takt').first().boundingBox();
    const tippeTakt = (n) => seite.mouse.click(marke.x + marke.width * (n - 0.5), marke.y + marke.height / 2);
    await bild('ueben-lied-takt', { ganz: false });
    await tippeTakt(3);
    await seite.waitForTimeout(300);
    if ((await ort()) !== 'Takt 3') melde(`Antippen von Takt 3 startet nicht dort („${await ort()}“)`);
    await seite
      .waitForFunction(() => document.querySelector('.lied-seiten-text')?.textContent === 'Seite 2 von 2', null, { timeout: 5000 })
      .catch(() => melde('Bei Takt 4 auf Seite 2 blättert die Ansicht nicht mit'));
    await start.click();
    // Danach beginnt „Start“ wieder bei Takt 3 (Daniel, 08.12.2026), „Weiter“ geht ab der Stelle, an der man gestoppt hat
    if ((await seite.locator('.lied-start .lied-knopf-wort').textContent()) !== 'Ab Takt 3') melde('„Start“ beginnt nach dem Antippen nicht wieder bei Takt 3');
    if ((await seite.locator('.lied-weiter').textContent()) !== 'Weiter ab Takt 4') melde('„Weiter ab Takt 4“ fehlt nach „Stopp“');
    await bild('ueben-lied-gestoppt', { ganz: false });
    await seite.locator('.lied-weiter').click();
    await seite.waitForTimeout(300);
    if ((await ort()) !== 'Takt 4') melde('„Weiter“ setzt nicht an der alten Stelle fort');
    await start.click();
    await seite.locator('.lied-vorn').click();
    if ((await seite.locator('.lied-start .lied-knopf-wort').textContent()) !== 'Start') melde('„Zum Anfang“ führt nicht an den Anfang');
    // Eine Stelle durch zweimal Antippen: Takt 2 bis 3 läuft immer wieder (je Takt 1,5 Sekunden)
    await seite.locator('.lied-seiten .knopf[aria-label="Vorige Seite"]').click();
    await seite.waitForTimeout(600);
    await seite.locator('.lied-stelle').click();
    await tippeTakt(2);
    await tippeTakt(3);
    await seite.waitForTimeout(400);
    if ((await seite.locator('.lied-geuebt').count()) !== 2) melde('Die gewählte Stelle ist in den Noten nicht markiert');
    await bild('ueben-lied-stelle', { ganz: false });
    await seite.waitForFunction(() => document.querySelector('.lied-ort').textContent === 'Takt 3');
    await seite
      .waitForFunction(() => document.querySelector('.lied-ort').textContent.startsWith('Takt 2'), null, { timeout: 4000 })
      .catch(() => melde('Die Stelle wiederholt sich nicht'));
    await seite.getByRole('button', { name: 'Ganzes Lied' }).click();
    if (await seite.locator('.lied-geuebt').count()) melde('Die Stelle bleibt nach „Ganzes Lied“ markiert');
    // Tempo, für dieses Lied gemerkt
    await seite.locator('.lied-tempo').click();
    await seite.getByRole('button', { name: 'Langsamer' }).click();
    await bild('ueben-lied-tempo', { ganz: false });
    await geheZu('#/ueben/lied/4');
    await seite.waitForSelector('.lied-leiste');
    if ((await seite.locator('.lied-tempo b').textContent()) !== '100 %') melde('Das Tempo gilt auch für ein anderes Lied');
    await geheZu('#/ueben/lied/1');
    await seite.waitForSelector('.lied-leiste');
    if ((await seite.locator('.lied-tempo b').textContent()) !== '90 %') melde('Das Tempo des Lieds ist nicht gemerkt');
    // Der Player des Geräts (Daniel, 29.12.2026): nie mit der Adresse der Seite, Tasten wirken auf das Lied (js/player.js)
    const player = () =>
      seite.evaluate(async () => {
        const m = navigator.mediaSession;
        return { titel: m?.metadata?.title, was: m?.metadata?.artist, zustand: m?.playbackState, ...(await import('./js/player.js')).playerStand() };
      });
    const druecke = (name, mehr = {}) => seite.evaluate(([n, x]) => window.playerTasten[n]?.({ action: n, ...x }), [name, mehr]);
    const steht = async (was, soll) => {
      await seite.waitForTimeout(300);
      const p = await player();
      for (const [k, v] of Object.entries(soll)) if (p[k] !== v) melde(`Player, ${was}: ${k} ist „${p[k]}“ statt „${v}“`);
    };
    if (await seite.evaluate(() => !!window.playerTasten && typeof MediaMetadata !== 'undefined')) {
      const titel = await seite.locator('.lied-kopf h1').textContent();
      await steht('vor dem Start', { titel, was: 'Sänger-App', da: false });
      await start.click();
      await steht('läuft', { titel, was: `Ohne ${geraet.stimme} · 90 %`, zustand: 'playing', laeuft: true, ...(!SAFARI && { anker: true }) });
      await seite.evaluate(() => (window.vorSprung = [navigator.mediaSession.metadata, window.playerAnmeldungen]));
      await druecke('seekto', { seekTime: 7 }); // je Takt 1,67 Sekunden: der fünfte im Ablauf
      await seite.waitForTimeout(200);
      if ((await ort()) !== 'Takt 3') melde(`Player: Der Zeitstrahl springt zu „${await ort()}“ statt zu Takt 3`);
      // Beim Springen ändert sich nur die Zeit, sonst zählt das iPhone wieder ab null (Daniel, 29.12.2026)
      for (const taste of ['seekbackward', 'seekforward']) await druecke(taste, { seekOffset: 1 });
      await seite.waitForTimeout(100);
      const sprung = await seite.evaluate(() => ({ gleich: window.vorSprung[0] === navigator.mediaSession.metadata && window.vorSprung[1] === window.playerAnmeldungen, zeit: window.playerZeit?.position }));
      if (!sprung.gleich) melde('Player: Beim Springen werden Titel oder Tasten neu gemeldet');
      if (Math.abs(sprung.zeit - 4 * (1.5 / 0.9)) > 0.1) melde(`Player: Nach dem Springen steht die Zeit auf ${sprung.zeit}`);
      await druecke('pause');
      await steht('Pause', { zustand: 'paused', laeuft: false, anker: false, da: true });
      if (await seite.locator('.lied-start.laeuft').count()) melde('Player: Nach „Pause“ läuft das Lied weiter');
      await druecke('play');
      await steht('Weiter', { zustand: 'playing', laeuft: true });
      if (!(await ort()).startsWith('Takt 3')) melde(`Player: „Weiter“ geht bei „${await ort()}“ los statt bei Takt 3`);
      await druecke('previoustrack');
      await seite.waitForTimeout(200);
      if ((await ort()) !== 'Takt 1') melde(`Player: Zurück an den Anfang führt zu „${await ort()}“`);
      // Hält das Gerät die Tonspur an (Anruf, andere App), hält auch das Lied an
      if (!SAFARI) {
        await seite.evaluate(() => window.playerAnker.pause());
        await steht('Anruf', { zustand: 'paused', laeuft: false });
        if (await seite.locator('.lied-start.laeuft').count()) melde('Player: Bei einem Anruf läuft das Lied weiter');
      }
      await start.click();
    }
    // Ein Lied ohne Klang: Hinweis und Noten
    await geheZu('#/ueben/lied/2');
    await seite.waitForSelector('.lied-blaetter canvas');
    await steht('nach dem Verlassen des Lieds', { da: false, laeuft: false, anker: false });
    await bild('ueben-lied-ohne-klang');
    // Zurück zur Liste: das Lied steht jetzt unter „Zuletzt geöffnet“
    await geheZu('#/ueben/lieder');
    await seite.waitForSelector('.lieder-reihe .lied-karte');
    await bild('ueben-lieder-zuletzt');
  });
  // Stimme als Blatt über den Noten, Stern in Lied und Liste, zurück an dieselbe Stelle der Liste, die App öffnet sich bei
  // den Liedern (23.12.2026)
  await schritt('eigene-lieder', async () => {
    const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
    await geheZu('#/ueben/lied/1');
    await seite.waitForSelector('.lied-leiste');
    if (geraet.name === 'handy') {
      await seite.locator('.lied-stimm-knopf').click();
      await seite.waitForSelector('.blatt .lied-einstellungen');
      await seite.waitForTimeout(300);
      await bild('lied-stimme', { ganz: false });
      await seite.locator('.blatt .chip', { hasText: 'Tenor' }).click();
      await seite.locator('.blatt-zu').click();
      await seite.waitForSelector('.lied-raster .lied-einstellungen', { state: 'attached' });
      if (!(await seite.locator('.lied-arten').textContent()).includes('Tenor')) melde('Die Wahl im Blatt kommt nicht in der Leiste an');
    }
    await seite.locator('.stern-knopf').click();
    if ((await seite.locator('.stern-knopf').getAttribute('aria-pressed')) !== 'true') melde('Der Stern ist nach dem Antippen nicht an');
    // Niedriges Fenster, damit die kurze Liste rollt
    await seite.setViewportSize({ width: geraet.viewport.width, height: 420 });
    await geheZu('#/ueben/lieder');
    await seite.locator('.lieder-liste.meine .lied', { hasText: 'Vater unser' }).waitFor();
    // Merken in der Liste: Die Zeile unter dem Finger bleibt stehen, obwohl darüber eine dazukommt
    const zeile = seite.locator('.lieder-liste:not(.meine) > li', { hasText: 'Отче наш' });
    await zeile.scrollIntoViewIfNeeded();
    const vorher = (await zeile.boundingBox()).y;
    await zeile.locator('.stern-knopf').click();
    if ((await seite.locator('.lieder-liste.meine > li').count()) !== 2) melde('Der Stern in der Liste merkt das Lied nicht');
    if (Math.abs((await zeile.boundingBox()).y - vorher) > 1) melde('Die Liste springt beim Merken');
    await zeile.locator('.stern-knopf').click();
    await seite.evaluate(() => window.scrollTo(0, 150));
    await geheZu('#/ueben/lied/1');
    await seite.waitForSelector('.lied-leiste');
    await geheZu('#/ueben/lieder');
    await seite.waitForTimeout(200);
    const stelle = await seite.evaluate(() => window.scrollY);
    if (stelle !== 150) melde(`Aus dem Lied zurück steht die Liste bei ${stelle} statt 150`);
    await seite.setViewportSize(geraet.viewport);
    await seite.evaluate(() => window.scrollTo(0, 0));
    await bild('meine-lieder', { ganz: false });
    // Suche ohne Treffer
    await seite.locator('.lieder-filter input').fill('xyz');
    await seite.getByRole('button', { name: 'Alle Lieder zeigen' }).click();
    if (!(await seite.locator('.lieder-liste:not(.meine) .lied').count())) melde('Nach „Alle Lieder zeigen“ bleibt die Liste leer');
    await seite.goto('about:blank');
    await seite.goto(basis, { waitUntil: 'networkidle' });
    if ((await seite.evaluate(() => location.hash)) !== '#/ueben/lieder') melde('Die App öffnet sich nicht bei den Liedern');
    // Zurückgeste, wenn die App bei den Liedern aufgeht: Lied, Chorlieder, Garten
    await seite.locator('.lieder-liste .lied').first().click({ timeout: 5000 });
    await seite.waitForSelector('.lied-leiste');
    await zurueck('#/ueben/lieder', 'Aus dem Lied zurück');
    await seite.waitForSelector('.lieder-filter');
    await zurueck('#/weg', 'Von den Chorliedern zurück');
    await seite.waitForSelector('.seite-garten');
  });

  }
  if (!dran('weg')) return void (await kontext.close());

  // Der Weg: erste Station ganz spielen, erst zweimal daneben (dann gibt es Hilfe), dann geschafft.
  const [thema1, thema2] = THEMEN;
  const weg1 = wegStationen(thema1);
  const erste = weg1[0];
  await schritt('weg-erste-station', async () => {
    await geheZu('#/weg');
    await seite.locator('.weiter-leiste .knopf.haupt').click();
    await spieleRunde('weg-erste', geraet.ganzeRunden);
    if (geraet.ganzeRunden && !(await seite.locator('.ergebnis.geschafft').count())) probleme.push(`${geraet.name}, ${wo}: Runde mit richtigen Antworten nicht geschafft`);
  });

  // Fortschritt setzen: geschaffte Stationen, dazu was sonst im Stand stehen soll. Danach neu laden.
  async function setze(ids, mehr = {}, zusatz = {}) {
    await seite.evaluate(
      ({ ids, mehr, zusatz }) => {
        const z = JSON.parse(localStorage.getItem('choristen-app/v1'));
        const heute = new Date().toISOString().slice(0, 10);
        z.plan.stationen = {};
        ids.forEach((id) => (z.plan.stationen[id] = { geschafft: true, beste: 8, gesamt: 8, versuche: 1, zuletzt: heute }));
        for (const [id, st] of Object.entries(mehr)) z.plan.stationen[id] = { ...z.plan.stationen[id], ...st };
        Object.assign(z, zusatz);
        localStorage.setItem('choristen-app/v1', JSON.stringify(z));
        // Bis zum Neuladen darf die alte Seite nichts mehr speichern: Der Abgleich drei Sekunden nach einer Runde schrieb sonst
        // manchmal ihren alten Stand darüber
        Storage.prototype.setItem = () => {};
      },
      { ids, mehr, zusatz }
    );
    await seite.reload({ waitUntil: 'networkidle' });
  }

  await schritt('weg-hilfe', async () => {
    const s = weg1[1];
    await setze([erste.id], { [s.id]: { geschafft: false, beste: 4, gesamt: 8, versuche: 2, daneben: 2 } });
    await geheZu('#/weg');
    await bild('weg-angefangen', { ganz: false });
    await seite.locator('.garten-station.geschafft').first().click();
    await seite.waitForSelector('.freiwillig-liste');
    await bild('weg-blatt-freiwillig');
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);
    await seite.locator('.garten-station.jetzt').click();
    await bild('weg-blatt-hilfe');
    await seite.locator('.blatt-inhalt a', { hasText: 'Mit Hilfe üben' }).click();
    await spieleRunde('weg-hilfe', geraet.ganzeRunden);
  });
  await schritt('weg-gesperrt', async () => {
    await geheZu('#/weg');
    await geheZu(`#/station/${freieZu(pflichtStationen(thema2)[0])[0].id}`);
    await seite.waitForSelector('.blatt-inhalt');
    await bild('weg-gesperrt');
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);
    // Was noch nicht offen ist, liegt im Nebel: Das Schloss sagt, wann der Bereich aufgeht
    await seite.locator('.garten-schloss').first().click();
    await seite.locator('.blatt-inhalt', { hasText: 'Hier liegt noch Nebel' }).waitFor();
    await bild('weg-nebel');
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);
  });
  await schritt('abschluss', async () => {
    const letzte = weg1.at(-1);
    await setze(weg1.slice(0, -1).map((s) => s.id));
    await geheZu(`#/station/${letzte.id}`);
    await spieleRunde('abschluss', geraet.ganzeRunden);
    if (!geraet.ganzeRunden) return;
    if (!(await seite.locator('.neue-abzeichen').count())) probleme.push(`${geraet.name}, ${wo}: kein Abzeichen nach dem geschafften Thema`);
    await geheZu('#/themen');
    await bild('themen-eins-frei');
    await geheZu('#/scheune');
    await bild('scheune-eins');
  });

  // Am Ziel (Daniel, 26.12.2026): Nach der letzten Station läuft die Feier von selbst an, am Ende steht ein Fenster
  await schritt('kapelle', async () => {
    const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
    const weg = wegStationen().map((s) => s.id);
    if (geraet.ganzeRunden) {
      await setze(weg.slice(0, -1), {}, { gesehen: {} });
      await geheZu(`#/station/${weg.at(-1)}`);
      await spieleRunde('kapelle-letzte-station', true);
      if (!(await seite.evaluate(() => location.hash)).startsWith('#/kapelle')) melde('Nach der letzten Station läuft die Feier nicht von selbst an');
    } else {
      // Wer die Feier verlassen hat, kommt vom Garten aus hin
      await setze(weg, {}, { gesehen: {} });
      await geheZu('#/weg');
      if (await seite.locator('.garten-leiste', { hasText: 'Heute üben' }).count()) melde('Vor der Feier steht schon „Heute üben“ da');
      await bild('kapelle-wartet', { ganz: false });
      await seite.locator('.garten-leiste .knopf', { hasText: 'Zur Kapelle' }).click();
    }
    await seite.waitForSelector('.kap-szene.da');
    await seite.waitForTimeout(4500);
    await bild('kapelle-weg', { ganz: false });
    // Einmal ganz ansehen, einmal überspringen
    if (!geraet.ganzeRunden) await seite.getByRole('button', { name: 'Überspringen' }).click();
    await seite.waitForSelector('.kap-innen.da', { timeout: 35000 });
    if (geraet.ganzeRunden) {
      await seite.waitForTimeout(2500);
      await bild('kapelle-innen', { ganz: false });
    }
    await seite.waitForSelector('.kap-karte.an', { timeout: 15000 });
    if (!(await seite.locator('.kap-raum img').evaluate((b) => b.complete && b.naturalWidth > 0))) melde('Das Bild vom Inneren der Kapelle fehlt');
    await seite.waitForTimeout(1400);
    await bild('kapelle-ziel', { ganz: false });
    if (!(await seite.locator('.kap-karte', { hasText: 'In allen Themen gibt es noch weitere Übungen' }).count())) melde('Der Hinweis auf weitere Übungen fehlt');
    if (geraet.ganzeRunden && !(await seite.locator('.kap-scheune').count())) melde('Die neuen Abzeichen der letzten Runde fehlen im Fenster');
    const knoepfe = await seite.locator('.kap-karte .knopf').evaluateAll((l) => l.length === 2 && l.every((k) => k.getBoundingClientRect().bottom <= innerHeight && k.getBoundingClientRect().width > 80));
    if (!knoepfe) melde('Die Knöpfe am Ziel sind nicht ganz zu sehen');
    await seite.getByRole('button', { name: 'Weitere Übungen ansehen' }).click();
    await seite.locator('.heute-karte, .themen-liste, .seite').first().waitFor();
    await bild('kapelle-themen', { ganz: false });
    await geheZu('#/weg');
    await seite.locator('.garten-leiste', { hasText: 'Heute üben' }).waitFor();
    if (await seite.locator('.garten-nebel').count()) melde('Nach der Feier liegt noch Nebel über der Kapelle');
    await seite.locator('.garten-kapelle').click();
    await seite.locator('.blatt-inhalt', { hasText: 'Die Feier noch einmal ansehen' }).waitFor();
    await bild('kapelle-blatt', { ganz: false });
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);
  });

  // Gezielt üben (Baustein J): alle Themen geschafft, dazu Pflege (eine Station mit Fehler, Thema 1 zum Auffrischen),
  // dann Themenliste, jede Themenseite, der Weg mit Gießkannen und „Heute üben“.
  await schritt('themen-frei', async () => {
    const alt = Object.fromEntries(weg1.map((s) => [s.id, { zuletzt: '2026-01-01' }]));
    await setze(wegStationen().map((s) => s.id), { ...alt, [wegStationen(thema2)[1].id]: { wackelt: true } });
    await geheZu('#/themen');
    await bild('themen-frei');
    await geheZu('#/scheune');
    await seite.waitForTimeout(2200); // bis das Neue aufgeleuchtet ist
    await bild('scheune-voll');
    // Ein Abzeichen antippen: Das Blatt nennt Namen und wofür es steht
    await seite.locator('.scheune-platz').first().click();
    await seite.locator('.blatt-inhalt').waitFor();
    await seite.waitForTimeout(300);
    await bild('scheune-blatt', { ganz: false });
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);
    await geheZu('#/weg');
    await bild('weg-fertig', { ganz: false });
    await geheZu('#/liste');
    await seite.locator('.weg-thema summary').first().click();
    await bild('liste-pflege');
  });
  for (const t of THEMEN) {
    await schritt(`thema-${t.id}`, async () => {
      await geheZu(`#/thema/${t.id}`);
      await bild(`thema-${t.id}`);
    });
  }
  await schritt('heute-ueben', async () => {
    await geheZu('#/themen');
    await seite.locator('.heute-karte .knopf.haupt').click();
    await spieleRunde('heute-ueben', false);
  });
  // Ein einzelnes freiwilliges Stück, absichtlich mit der ersten Antwort: Rückblick auf die falschen Aufgaben
  await schritt('rueckblick', async () => {
    await geheZu(`#/frei/${freieZu(erste)[0].id}`);
    await spieleRunde('rueckblick', geraet.ganzeRunden, false);
  });
  await schritt('alles-offen', async () => {
    await setze([], {});
    await geheZu('#/einstellungen');
    await seite.locator('.schalter-zeile', { hasText: 'Alle Stationen öffnen' }).click();
    await bild('alles-offen-einstellungen');
    await geheZu('#/weg');
    await bild('alles-offen-weg', { ganz: false });
    await geheZu('#/liste');
    await seite.locator('.weg-thema summary').last().click();
    await bild('alles-offen-liste');
    await geheZu(`#/station/${THEMEN.at(-1).stationen[0].id}`);
    await seite.waitForSelector('.runde');
  });
  // Nach einer falschen Antwort lässt sich die eigene Wahl anhören (BEWERTUNG.md, N4), ohne dass die Seite rollt
  await schritt('deine-wahl', async () => {
    for (const id of ['notenbild', 'rhythmus-hoeren', 'ziffern-hoeren', 'sprung-hoeren']) {
      await geheZu(`#/station/${id}`);
      const vor = seite.locator('.lp-wissen-knoepfe .haupt');
      await seite.waitForSelector('.lp-wissen, .runde-body .frage', { timeout: 10000 });
      while (await vor.count()) await vor.click();
      await seite.waitForSelector('.runde-body .option');
      const falsch = await seite.evaluate(() => window.aufgabe.optionen.findIndex((o) => o.wert !== window.aufgabe.loesung));
      await seite.locator('.runde-body .option').nth(falsch).click();
      await seite.locator('.lp-deine-wahl').click({ timeout: 3000 });
      await passtAufDenBildschirm(`nach einer falschen Antwort (${id})`);
      await bild(`deine-wahl-${id}`);
    }
  });
  // Passwörter (Daniel, 25.12.2026): das eigene ändern; einem Sänger ein neues geben nur mit Eintrag in der Tabelle leitung
  await schritt('passwort', async () => {
    const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
    const kopf = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
    await geheZu('#/ueben/lieder');
    await geheZu('#/einstellungen');
    const vergeben = seite.getByRole('button', { name: 'Neues Passwort vergeben' });
    if (await vergeben.isVisible()) melde('Der Knopf der Chorleitung ist für alle zu sehen');
    const gesendet = [];
    await seite.route('**/auth/v1/**', (r) => {
      if (r.request().method() !== 'OPTIONS') gesendet.push([r.request().method(), r.request().postDataJSON()]);
      return r.fulfill({ contentType: 'application/json', headers: kopf, body: JSON.stringify({ access_token: 'probe', refresh_token: 'probe', expires_in: 86400, user: { email: 'probe@example.org' } }) });
    });
    await seite.getByRole('button', { name: 'Passwort ändern' }).click();
    await seite.getByLabel('Bisheriges Passwort').fill('probe-alt-1');
    await seite.locator('.blatt').getByLabel('Neues Passwort').fill('probe-neu-1');
    await bild('passwort-aendern', { ganz: false });
    await seite.locator('.blatt button[type=submit]').click();
    await seite.waitForSelector('.blatt h2:has-text("Passwort geändert")', { timeout: 3000 });
    const put = gesendet.find(([m]) => m === 'PUT');
    if (gesendet[0]?.[1]?.password !== 'probe-alt-1' || put?.[1]?.password !== 'probe-neu-1') melde('Altes oder neues Passwort kommt nicht richtig an');
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);

    await seite.route('**/rest/v1/leitung**', (r) => r.fulfill({ contentType: 'application/json', headers: kopf, body: '[{"user_id":"probe"}]' }));
    let gesetzt = null;
    await seite.route('**/functions/v1/passwort-setzen', (r) => {
      if (r.request().method() === 'POST') gesetzt = r.request().postDataJSON();
      return r.fulfill({ contentType: 'application/json', headers: kopf, body: '{"ok":true}' });
    });
    await geheZu('#/ueben/lieder');
    await geheZu('#/einstellungen');
    await vergeben.waitFor({ timeout: 3000 });
    await bild('einstellungen-chorleitung');
    await vergeben.click();
    await seite.getByLabel('E-Mail des Sängers').fill('saenger@example.org');
    await bild('passwort-setzen', { ganz: false });
    await seite.locator('.blatt button[type=submit]').click();
    await seite.waitForSelector('.passwort-neu', { timeout: 3000 });
    if (!gesetzt?.passwort || (await seite.locator('.passwort-neu').textContent()) !== gesetzt.passwort) melde('Das gezeigte Passwort ist nicht das gesetzte');
    await bild('passwort-gesetzt', { ganz: false });
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);
  });
  // Konto löschen (Daniel, 25.12.2026): misslingt es, bleibt alles; gelingt es, ist das Gerät leer und beginnt mit „Konto anlegen“
  await schritt('konto-loeschen', async () => {
    const melde = (text) => probleme.push(`${geraet.name}, ${wo}: ${text}`);
    const kopf = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
    let klappt = false;
    let aufrufe = 0;
    await seite.route('**/functions/v1/konto-loeschen', (r) => {
      if (r.request().method() === 'POST') aufrufe++;
      return klappt || r.request().method() === 'OPTIONS' ? r.fulfill({ contentType: 'application/json', headers: kopf, body: '{"ok":true}' }) : r.abort();
    });
    const speicher = () => seite.evaluate(() => ({ konto: localStorage.getItem('choristen-app/konto'), stimme: JSON.parse(localStorage.getItem('choristen-app/v1')).stimme }));
    const loesche = async (knopf) => {
      await seite.getByRole('button', { name: 'Konto löschen' }).first().click();
      await seite.waitForSelector('.blatt .warnung');
      if (knopf === 'Konto löschen') await bild('konto-loeschen-frage', { ganz: false });
      await seite.locator('.blatt .knopf', { hasText: knopf }).click();
      await seite.waitForTimeout(400);
    };
    await geheZu('#/einstellungen');
    await bild('deine-daten');
    await loesche('Abbrechen');
    if (aufrufe) melde('„Abbrechen“ löscht trotzdem');
    // Ohne Netz meldet der Browser die abgebrochene Anfrage in der Konsole, das ist hier gewollt
    const vorher = probleme.length;
    await loesche('Konto löschen');
    probleme.splice(vorher, probleme.length - vorher, ...probleme.slice(vorher).filter((p) => !/ERR_FAILED|Failed to load resource/.test(p)));
    if (!(await speicher()).konto || !(await seite.locator('.blatt', { hasText: 'nicht gelöscht' }).count())) melde('Misslingt das Löschen, fehlt die Meldung oder das Konto');
    await seite.keyboard.press('Escape');
    await seite.waitForTimeout(300);
    klappt = true;
    await loesche('Konto löschen');
    await seite.waitForSelector('.seite-anmeldung', { timeout: 3000 });
    const danach = await speicher();
    if (danach.konto || danach.stimme) melde('Nach dem Löschen ist noch etwas auf dem Gerät');
    if ((await seite.locator('.anmelde-karte [role=tab][aria-selected=true]').textContent()) !== 'Konto anlegen') melde('Nach dem Löschen beginnt es nicht mit „Konto anlegen“');
  });

  await kontext.close();
}

const browserPfad = SAFARI ? null : findeBrowser();
if (!SAFARI && !browserPfad) {
  console.error('Kein Chrome, Chromium oder Edge gefunden. Pfad mit CHROME_PATH angeben.');
  process.exit(2);
}

const beginn = Date.now();
await rm(AUSGABE, { recursive: true, force: true });
await mkdir(AUSGABE, { recursive: true });
const server = await starteServer();
const basis = `http://127.0.0.1:${server.address().port}/`;
const browser = SAFARI
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: browserPfad,
      args: ['--autoplay-policy=no-user-gesture-required', '--no-sandbox'],
    });

try {
  // Gleichzeitig: Jedes Gerät hat einen eigenen Kontext und Stand
  await Promise.all(GERAETE.map((geraet) => pruefeGeraet(browser, basis, geraet)));
} finally {
  await browser.close();
  server.close();
}

const dauer = Math.round((Date.now() - beginn) / 1000);
const zeilen = [
  `Klick-Test (${SCHNELL ? 'schnell' : 'voll'}${TEIL ? `, Teil ${TEIL}` : ''}) vom ${new Date().toLocaleString('de-DE')}, Dauer ${dauer} s`,
  `Screenshots: ${bilder} in ${path.relative(WURZEL, AUSGABE).replaceAll('\\', '/')}/ (${GERAETE.map((g) => `${g.name}: ${g.stimme}`).join(', ')})`,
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
