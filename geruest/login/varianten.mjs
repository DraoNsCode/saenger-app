// Entwürfe für den Login-Bildschirm (Vorschlag von Claude, 25.12.2026): zeigt die echte Anmeldung der App mit vier Gestaltungen.
// Start: node geruest/login/varianten.mjs <ordner>. Bilder: Z-Image-Turbo, Seed 42; das Rotkehlchen ist die Vorlage des App-Symbols.
import { chromium } from 'playwright-core';
import { starteServer, findeBrowser } from '../../pruefung/browser.mjs';
const BREIT = '@media (min-width: 1000px)';
const bild = (n) => `url('/geruest/login/${n}.webp')`;
const hell = '.seite-start .start-titel { color: #fbf6e4; text-shadow: 0 2px 14px rgba(0,0,0,.55); }';
// Bild über den ganzen Bildschirm, am PC links wie bisher
const ganz = (n, lage, oben) => `
  .seite-start::before { position: fixed; inset: 0; z-index: -1; height: auto; margin: 0; background: linear-gradient(to bottom, transparent 20%, rgba(10,22,14,.45)), ${bild(n)} ${lage} / cover; -webkit-mask-image: none; mask-image: none; }
  @media (max-width: 999px) { ${hell} .seite-start { padding-top: ${oben}px; } }
  ${BREIT} { .seite-start::before { inset: 16px auto 16px 16px; width: calc(44vw - 16px); z-index: 0; background: ${bild(n)} ${lage} / cover; } }`;
const VARIANTEN = {
  A: `@media (max-width: 999px) { html, body { background: #2c4a31 !important; } .seite-start::before { height: 290px; margin: 0 -18px -70px; background: ${bild('rotkehlchen')} 50% 30% / cover; -webkit-mask-image: linear-gradient(#000 68%, transparent); mask-image: linear-gradient(#000 68%, transparent); } .anmelde-karte { position: relative; } ${hell} }
      ${BREIT} { .seite-start::before { background: ${bild('rotkehlchen')} 50% 50% / cover; } }`,
  B: ganz('fenster', '50% 0', 236),
  C: ganz('kirche', '50% 0', 236),
  D: `.seite-start::before { position: static; width: 104px; height: 104px; margin: 44px auto 6px; border-radius: 26px; background: url('/icon-192.png') center / cover; box-shadow: 0 6px 18px rgba(38,43,30,.22); -webkit-mask-image: none; mask-image: none; }
      .seite-start .start-titel { text-align: center; }
      ${BREIT} { body.in-runde #inhalt:has(> .seite-start) { margin-left: 0; } .seite-start::before { width: 104px; height: 104px; margin: 0 auto 6px; } #inhalt > .seite-start { max-width: 460px; } }`,
};
const server = await starteServer();
const b = await chromium.launch({ executablePath: findeBrowser() });
for (const [g, viewport] of [['handy', { width: 390, height: 844 }], ['pc', { width: 1280, height: 800 }]]) {
  await Promise.all(Object.entries(VARIANTEN).map(async ([n, css]) => {
    const s = await (await b.newContext({ viewport, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage();
    await s.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle' });
    await s.addStyleTag({ content: css });
    await s.waitForTimeout(700);
    await s.screenshot({ path: `${process.argv[2]}/${n}-${g}.png` });
  }));
}
await b.close();
server.close();
