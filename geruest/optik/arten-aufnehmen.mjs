// Je Aufgabenart ein Bild, vor und nach der Antwort: node geruest/optik/arten-aufnehmen.mjs <ordner> [größen]
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { starteServer, findeBrowser } from '../../pruefung/browser.mjs';
import { THEMEN } from '../../js/lernplan/plan.js';
import { loese, merkeAufgabe } from '../../pruefung/loesen.mjs';
const [, , ZIEL, GROESSEN = 'handy,klein,pc,laptop'] = process.argv;
const MASSE = { handy: [390, 844], klein: [375, 553], safari: [390, 664], laptop: [1280, 640], pc: [1440, 810], gross: [1920, 1080], tablet: [820, 1180] };
const k = { stimme: 'S' }, arten = new Map();
for (const s of THEMEN.flatMap((t) => t.stationen)) {
  if (!s.neu) continue;
  try {
    const a = s.neu(k, { hilfe: false, nr: 0, anzahl: 8, runde: {} });
    const name = [a.art || 'wahl', a.bild && 'noten', a.optionen?.some((o) => o.klang) && 'klang', a.optionen?.some((o) => o.abc) && 'bilder', a.art ? '' : 'sp' + (a.spalten || 2) + 'x' + a.optionen.length, a.klavier && 'klavier', a.hinweis && 'hinweis', (a.vergleich || []).length && 'vergleich'].filter(Boolean).join('-');
    if (!arten.has(name)) arten.set(name, s.id);
  } catch { /* braucht mehr Umgebung */ }
}
console.log(arten.size, 'Arten');
await mkdir(ZIEL, { recursive: true });
const srv = await starteServer(), basis = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: findeBrowser() });
const stationen = Object.fromEntries(THEMEN.flatMap((t) => t.stationen).map((s) => [s.id, { geschafft: true, beste: 8, gesamt: 8, versuche: 1 }]));
const stand = { version: 1, stimme: 'S', einstellungen: { lautstaerke: 0.8 }, plan: { stationen, gesehen: {}, runden: {} }, ueben: {} };
const auftraege = GROESSEN.split(',').flatMap((g) => { const l = [...arten], n = 3; return Array.from({ length: n }, (_, i) => [g, l.filter((_, j) => j % n === i)]); });
async function lauf([g, liste]) {
  const [width, height] = MASSE[g];
  const kon = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: width < 900, serviceWorkers: 'block' });
  const s = await kon.newPage();
  s.on('pageerror', (e) => console.log(g, e.message));
  await s.route(/supabase\.co/, (q) => q.fulfill({ contentType: 'application/json', body: '[]' }));
  await s.addInitScript((st) => { localStorage.setItem('choristen-app/konto', JSON.stringify({ token: 'p', erneuern: 'p', bis: Date.now() + 864e5, email: 'probe@example.org' })); localStorage.setItem('choristen-app/v1', JSON.stringify(st)); }, stand);
  await s.addInitScript(merkeAufgabe);
  for (const [name, id] of liste) {
    try {
      s.setDefaultTimeout(6000); await s.goto(`${basis}#/station/${id}`); await s.reload(); await s.waitForTimeout(350);
      for (let i = 0; i < 6 && (await s.locator('.lp-wissen-knoepfe .haupt').count()); i++) { await s.locator('.lp-wissen-knoepfe .haupt').evaluate((e) => e.click()); await s.waitForTimeout(120); }
      await s.waitForTimeout(250);
      const pruefe = async (wann) => { const m = await s.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]); if (m[0] > 1 || m[1] > 1) console.log(g, name, id, wann, 'ragt hinaus', m.join(' / ')); };
      await pruefe('vorher');
      await s.screenshot({ path: `${ZIEL}/${name}-${g}-1.png` });
      await loese(s);
      await s.locator('.runde-fuss:not([hidden])').waitFor({ timeout: 14000 });
      await s.waitForTimeout(250);
      await pruefe('nachher');
      await s.screenshot({ path: `${ZIEL}/${name}-${g}-2.png` });
    } catch (e) { console.log(g, name, id, e.message.split('\n')[0]); }
  }
  await kon.close();
}
for (let i = 0; i < auftraege.length; i += 6) await Promise.all(auftraege.slice(i, i + 6).map(lauf));
await b.close(); srv.close();
