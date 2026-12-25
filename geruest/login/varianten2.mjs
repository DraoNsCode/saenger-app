// Zweite Runde Entwürfe für den Login-Bildschirm (Vorschlag von Claude, 25.12.2026). Daniel: „neutrale Perspektive“, am Handy ohne Scrollen,
// am PC das Login-Feld in der Mitte. Zeigt das echte Formular der App, nur Gestaltung und die kurzen Hinweise sind geändert.
// Start: node geruest/login/varianten2.mjs <ordner>. Bilder: Z-Image-Turbo (Seed 42, Leinen 7, Chor 11).
import { chromium } from 'playwright-core';
import { starteServer, findeBrowser } from '../../pruefung/browser.mjs';
const bild = (n) => `url('/geruest/login/${n}.webp')`;
const PC = '@media (min-width: 760px)';

// Gemeinsam: ein Bildschirm, Formular in der Mitte, Hinweis neben der Beschriftung, Höhe passt sich an
const BASIS = `
  body.in-runde #inhalt:has(> .seite-start), #inhalt { display: block; max-width: none; margin: 0; padding: 0; min-height: 0; }
  #inhalt > .seite-start { box-sizing: border-box; position: relative; z-index: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; max-width: none; min-height: 100dvh; margin: 0; padding: 12px 16px; }
  .seite-start::before { all: unset; content: ''; position: fixed; inset: 0; z-index: -1; }
  .seite-start .start-titel { margin: 0; padding: 0; font-size: clamp(2rem, 5.4dvh, 2.9rem); line-height: 1.1; text-align: center; }
  .seite-start .anmelde-karte { box-sizing: border-box; width: 100%; max-width: 400px; margin: clamp(8px, 1.8dvh, 18px) 0 0; padding: clamp(10px, 1.8dvh, 20px) 18px clamp(8px, 1.4dvh, 16px); }
  .umschalter-breit { margin-bottom: clamp(6px, 1.4dvh, 14px); }
  .seite-start .formular { margin-top: 0; gap: clamp(6px, 1.3dvh, 14px); }
  .seite-start .feld { display: grid; grid-template-columns: auto 1fr; align-items: baseline; gap: 3px 10px; }
  .seite-start .feld small { text-align: right; font-size: .88rem; }
  .seite-start .feld > :is(.eingabe, .eingabe-huelle) { grid-column: 1 / -1; }
  .seite-start .eingabe { min-height: 46px; box-sizing: border-box; width: 100%; }
  .umschalter-breit .umschalter-teil { white-space: nowrap; padding-inline: 6px; }
  @media (min-width: 1700px) and (min-height: 950px) { .seite-start > * { zoom: 1.2; } }
  .seite-start .anmelde-karte .anmelde-fuss { margin-top: clamp(4px, 1dvh, 12px); font-size: .92rem; }
`;
const VARIANTEN = {
  E: `
    body { background: #33452f !important; }
    .seite-start .start-titel { color: #f7e9bd; text-shadow: 0 2px 12px rgba(0,0,0,.5); }
    .seite-start::before { background: ${bild('rotkehlchen-breit')} 0 100% / cover; }
    .seite-start .anmelde-karte { border: 0; border-radius: 22px; box-shadow: 0 24px 60px rgba(0,0,0,.4); }
    @media (max-width: 759px) {
      #inhalt > .seite-start { justify-content: flex-end; padding-bottom: 14px; }
      .seite-start::before { inset: 0 0 auto; height: calc(100dvh - 430px); min-height: 150px; background: ${bild('rotkehlchen')} 50% 32% / cover; -webkit-mask-image: linear-gradient(#000 75%, transparent); mask-image: linear-gradient(#000 75%, transparent); }
      .seite-start .start-titel { align-self: flex-start; }
    }`,
  F: `
    body { --form: 518px; background: #f9f0dc !important; }
    @media (max-height: 700px) { body { --form: 490px; } }
    @media (min-width: 1700px) and (min-height: 950px) { body { --form: 640px; } }
    #inhalt > .seite-start { justify-content: flex-start; padding-top: clamp(14px, 4.5dvh, 60px); }
    .seite-start::before { inset: auto 0 0; height: calc(100dvh - var(--form)); min-height: 90px; background: ${bild('chor')} 34% -1px / max(100vw, 900px) auto; background-position: 34% calc(max(100vw, 900px) * -0.2); }
    .seite-start .start-titel { color: #1c2f4a; }
    .seite-start .anmelde-karte { border: 0; background: none; box-shadow: none; padding-block: 0; }
    .seite-start .eingabe { background: #fffdf7; border-color: #dccfae; }
    .seite-start .umschalter { background: #efe2c4; }
    .seite-start .umschalter-teil[aria-current=page] { background: #fffdf7; color: #1c2f4a; }
    .seite-start .knopf.haupt { background: #c4532d; border-color: #c4532d; }
    .seite-start .eingabe-knopf { color: #a8421f; }
    @media (max-width: 759px) { .seite-start::before { background-size: 1000px auto; background-position: 27% -200px; } }`,
  G: `
    body { background: #14264d !important; }
    .seite-start::before { background: linear-gradient(rgba(8,16,40,.28), rgba(8,16,40,.5)), ${bild('leinen')} center / cover; }
    .seite-start::after { content: ''; position: fixed; inset: clamp(8px, 2dvh, 22px); z-index: -1; border: 2px solid #c9a24e; outline: 1px solid #c9a24e; outline-offset: -8px; border-radius: 4px; }
    #inhalt > .seite-start { padding: 26px 22px; }
    @media (max-width: 759px) { .seite-start::after { inset: 6px; outline-offset: -6px; } .seite-start .anmelde-karte { padding-inline: 15px; } }
    .seite-start .start-titel { color: #e0bd6b; text-shadow: 0 1px 0 rgba(0,0,0,.55), 0 -1px 0 rgba(255,240,190,.25); letter-spacing: .02em; }
    .seite-start .anmelde-karte { border: 1px solid #c9a24e; border-radius: 6px; background: #fbf5e6; box-shadow: inset 0 0 0 4px #fbf5e6, inset 0 0 0 5px #d9c391, 0 8px 26px rgba(0,0,0,.35); }
    .seite-start :is(.eingabe, .knopf.haupt) { border-radius: 6px; }
    .seite-start .eingabe { background: #fffdf8; border-color: #dccfae; }
    .seite-start .umschalter { background: #efe5cc; border-radius: 8px; }
    .seite-start .umschalter-teil { border-radius: 6px; }
    .seite-start .umschalter-teil[aria-current=page] { background: #fffdf8; color: #1b3160; }
    .seite-start .knopf.haupt { background: #1b3160; border-color: #1b3160; }
    .seite-start .eingabe-knopf { color: #1b3160; }
    ${PC} { .seite-start .start-titel { font-size: 3.4rem; } .seite-start .anmelde-karte { padding-inline: 26px; max-width: 420px; margin-top: 22px; } }`,
  H: `
    body { background: #d9d3cb !important; }
    .seite-start::before { background: ${bild('see')} 72% 50% / cover; }
    .seite-start .start-titel { color: #26394a; font-weight: 500; }
    .seite-start .anmelde-karte { border: 1px solid rgba(255,255,255,.7); border-radius: 24px; background: rgba(255,255,255,.74); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); box-shadow: 0 18px 50px rgba(50,60,75,.16); }
    .seite-start .eingabe { background: rgba(255,255,255,.88); border-color: #c5ccd2; }
    .seite-start .umschalter { background: rgba(60,80,100,.1); }
    .seite-start .umschalter-teil[aria-current=page] { background: #fff; color: #26394a; }
    .seite-start .knopf.haupt { background: #2f4a60; border-color: #2f4a60; }
    .seite-start .eingabe-knopf { color: #2f4a60; }`,
};
const KURZ = { 'E-Mail': 'nur zum Anmelden', 'Neues Passwort für die App': 'mindestens 8 Zeichen', 'Chor-Code': 'von der Chorleitung' };
const GROESSEN = [['handy', 390, 844], ['safari', 390, 664], ['klein', 360, 640], ['se', 375, 553], ['pc', 1440, 810], ['laptop', 1280, 640], ['gross', 1920, 1080]];
const server = await starteServer();
const b = await chromium.launch({ executablePath: findeBrowser() });
await Promise.all(Object.entries(VARIANTEN).map(async ([n, css]) => {
  const s = await (await b.newContext({ deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage();
  for (const [g, width, height] of GROESSEN) {
    await s.setViewportSize({ width, height });
    await s.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
    await s.addStyleTag({ content: BASIS + css });
    const kuerze = () => s.evaluate((k) => document.querySelectorAll('.feld').forEach((f) => { const l = f.querySelector('label'), m = f.querySelector('small'); if (m && k[l.textContent]) { m.textContent = k[l.textContent]; if (l.textContent.startsWith('Neues')) l.textContent = 'Neues Passwort'; } }), KURZ);
    for (const modus of ['neu', 'anmelden']) {
      if (modus === 'anmelden') await s.getByRole('tab', { name: 'Anmelden' }).click();
      await kuerze();
      await s.waitForTimeout(400);
      const zuviel = await s.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      if (zuviel > 0) console.log(n, g, modus, `${zuviel} Punkte zu hoch`);
      if (modus === 'neu' || g === 'handy' || g === 'pc') await s.screenshot({ path: `${process.argv[2]}/${n}-${g}-${modus}.png` });
    }
  }
}));
await b.close();
server.close();
