// Drei Richtungen für die Optik der ganzen App (Vorschlag von Claude, 25.12.2026, nicht entschieden). Gezeigt mit aufnehmen.mjs.
import { A2 } from './a2.mjs';
const b = (n) => `url('/geruest/optik/${n}.webp')`;
const v = (n) => `url('/bilder/anfang-${n}.webp')`;
const PC = '@media (min-width: 1000px)';
const MOBIL = '@media (max-width: 999px)';

// Umbau für alle: Alles unter dem Seitenkopf kommt auf einen Bogen, Lieder und Aufgaben bekommen am PC zwei Spalten
const UMBAU = `
  addEventListener('optik', () => {
    const s = document.querySelector('.seite:not(.seite-garten):not(.lied-seite)');
    const k = s?.querySelector(':scope > .kopf');
    if (k && !s.querySelector('.bogen')) {
      const d = document.createElement('div'); d.className = 'bogen';
      while (k.nextSibling) d.append(k.nextSibling);
      s.append(d);
      const u = s.querySelector(':scope > .umschalter'); if (u) k.prepend(u);
    }
    const alle = [...document.querySelectorAll('.lieder-eigene .abschnitt')].pop();
    const liste = document.querySelector('.bogen > .lieder-liste');
    if (alle && liste) { const r = document.createElement('div'); r.className = 'lieder-alle'; liste.before(r); r.append(alle, liste); }
    const e = document.querySelector('.runde > .ergebnis');
    if (e && !document.querySelector('.bild')) { const i = document.createElement('div'); i.className = 'bild'; e.before(i); }
    const q = document.querySelector('.runde-body > .frage');
    const t = document.querySelector('.runde-titel'); if (t && q && t.textContent === q.textContent) t.style.visibility = 'hidden';
    document.body.classList.toggle('mit-noten', !!document.querySelector('.runde-body .noten-karte'));
    document.body.classList.toggle('nur-hoeren', !!q && !document.querySelector('.runde-body .noten-karte'));
  });`;

const GEMEINSAM = `
  html, body { min-height: 100%; }
  .seite::before, .runde::before { display: none !important; }
  .bogen { box-sizing: border-box; }
  .bogen .lieder-filter { box-shadow: none !important; clip-path: none !important; } .bogen .lieder-filter::before, .bogen .lieder-filter::after { display: none !important; }
  .knopfspalte { background: none !important; } .knopfspalte::before { display: none !important; }
  ${MOBIL} {
    #inhalt { max-width: none; }
    body:not(.in-runde) #inhalt:not(:has(.seite-garten, .lied-seite)) { padding-inline: 0; }
    .seite:not(.seite-garten):not(.lied-seite) { display: flex; flex-direction: column; min-height: 100dvh; }
    .bogen { flex: 1; padding: 20px 18px 120px; }
    .kopf { padding-inline: 20px !important; }
  }
  ${PC} {
    #inhalt > .seite { max-width: 1120px; width: 100%; }
    body[data-ansicht=lieder] .lied-karte { width: 100% !important; height: auto !important; flex: none !important; box-sizing: border-box; padding: 11px 14px; margin-bottom: 6px; }
    body[data-ansicht=singen] .seite-singen { display: block; } body[data-ansicht=singen] .bogen { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 36px; align-content: start; }
    .mit-noten .noten-huelle { zoom: 1.5; }
    .lieder-filter { grid-column: 1 / -1; }
    body[data-ansicht=lieder] .bogen { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: 8px 36px; align-items: start; }
    body[data-ansicht=lieder] .lieder-liste { grid-template-columns: 1fr !important; display: block !important; }
    body[data-ansicht=lieder] .lieder-reihe { flex-direction: column; display: flex; gap: 0; margin: 0; padding: 0; overflow: visible; }
    body[data-ansicht=lieder] .lied-karte { width: auto; min-height: 0; flex-direction: row; display: flex; align-items: center; gap: 12px; }
    body.in-runde #inhalt { max-width: none; padding: 0; }
    .runde { box-sizing: border-box; min-height: 100dvh; }
  }
  .kopf:has(> .umschalter) { flex-wrap: wrap; } .kopf > .umschalter { flex: 1 1 100%; margin: 0 !important; } .kopf:has(> .umschalter)::before { display: none; }
  .seite-singen > *, .seite-einstellungen > * { max-width: none !important; width: 100%; box-sizing: border-box; margin-inline: 0 !important; } .seite-einstellungen { max-width: 1120px !important; }
  .lieder-reihe > * { max-width: none !important; }
  ${PC} { .lieder-reihe { width: 100% !important; } #inhalt > .lied-seite { margin-inline: auto !important; }
    body[data-ansicht=einstellungen] .bogen { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; align-content: start; } body[data-ansicht=einstellungen] .bogen > :first-child { grid-column: 1 / -1; } }
`;

const A = `${GEMEINSAM}
  :root { --papier: #f6f4ea; --blatt: #fffefa; --gold: #c8571b; --gold-tief: #b04a12; --linie: #dddcc8; --creme: #f6e9c6; --nacht: #22392a; }
  body { background: #22392a ${b('a-grund')} center / cover fixed !important; }
  .kopf { position: relative; min-height: 132px; align-items: flex-end !important; padding-bottom: 20px; margin-bottom: 0 !important; isolation: isolate; }
  .kopf::before { content: ''; position: absolute; z-index: -1; inset: 0 0 -26px auto; width: 270px; -webkit-mask-image: linear-gradient(90deg, transparent, #000 45%); mask-image: linear-gradient(90deg, transparent, #000 45%); }
  [data-ansicht=lieder] .kopf::before { background: ${v('lieder')} 50% 40% / 330px auto; }
  [data-ansicht=singen] .kopf::before { background: ${v('singen')} 100% 40% / 225px auto; width: 190px; }
  [data-ansicht=themen] .kopf::before { background: none; }
  .kopf h1, .kopf-zeile { color: var(--creme); text-shadow: 0 1px 10px rgba(0,0,0,.55); }
  .kopf:not(:has(> .umschalter)) .hilfe-knopf { position: absolute; right: 12px; top: 10px; }
  .kopf .hilfe-knopf { width: 40px; height: 40px; background: rgba(20,34,24,.55); border-color: rgba(246,233,198,.5); color: var(--creme); }
  .bogen { position: relative; background: var(--papier); border-radius: 26px 26px 0 0; box-shadow: 0 -8px 30px rgba(0,0,0,.28); }
  .bogen .lieder-filter { background: none !important; position: static; margin: 0; padding: 0; }
  .bogen > .abschnitt:first-child { margin-top: 0; }
  .bogen .knopf.haupt, .runde .knopf.haupt { background: var(--moos); }
  .einsingen-karte { background: linear-gradient(120deg, #d3621f, #b94c12) !important; }
  .einsingen-knoepfe .knopf { color: #8d3a0d !important; }
  .umschalter { background: rgba(38,57,42,.12); }
  .kopf .umschalter { background: rgba(12,24,16,.5); }
  .kopf .umschalter-teil:not([aria-current]) { color: var(--creme); }
  .reiter { background: #1b2f22 !important; border-color: rgba(246,233,198,.14) !important; }
  .reiter a, .reiter a:hover { color: rgba(246,233,198,.78) !important; background: none; }
  .reiter a[aria-current=page] { color: var(--creme) !important; }
  .reiter a[aria-current=page] .reiter-zeichen { background: var(--creme); color: var(--nacht); }
  /* Üben */
  .garten-kopf { background: linear-gradient(#1b2f22 82%, rgba(27,47,34,0)) !important; padding-bottom: 14px !important; box-shadow: none !important; }
  .bogen .heute-karte .knopf.haupt { background: var(--creme); color: var(--nacht); }
  .seite > .zurueck-link { background: none !important; color: var(--creme) !important; padding-left: 18px; }
  .garten-seite .knopf.haupt { background: var(--moos) !important; color: #fff !important; }
  .garten-ort-text strong, .garten-ort-text span, .garten-ort-pfeil { color: var(--creme) !important; }
  .garten-kopf .umschalter { background: rgba(12,24,16,.5); }
  .garten-kopf .umschalter-teil:not([aria-current]) { color: var(--creme); }
  .garten-kopf .hilfe-knopf { background: rgba(20,34,24,.55); border-color: rgba(246,233,198,.5); color: var(--creme); }
  .weiter-leiste { background: none !important; }
  .weiter-leiste .knopf.haupt { background: var(--creme); color: var(--nacht); border-color: var(--creme); }
  /* Aufgabe */
  .runde, .runde-kopf, .runde-body { background: none !important; }
  .runde .icon-knopf, .runde-titel, .frage { color: var(--creme) !important; }
  .frage { font: 600 1.75rem/1.15 var(--titel) !important; }
  .runde-titel { opacity: .8; }
  .fp { border-color: rgba(246,233,198,.55) !important; } .fp.gut { background: #9cc26f !important; border-color: #9cc26f !important; } .fp.jetzt { border-color: #f08a45 !important; background: #f08a45 !important; }
  .noten-karte { border: 0 !important; border-radius: 18px !important; box-shadow: 0 14px 40px rgba(0,0,0,.35) !important; background: #fffefa !important; }
  .option { border-color: transparent !important; background: #f6f4ea !important; box-shadow: 0 3px 0 rgba(0,0,0,.28); }
  .nur-hoeren .lp-haupt-hoeren { background: #d3621f; border-color: #d3621f; color: #fff; }
  .ergebnis { color: var(--tinte); }
  .bild { background: ${b('a-bluete')} 46% 40% / cover; }
  ${MOBIL} {
    .garten-kopf { padding-inline: 14px; }
    body.in-runde #inhalt { padding-inline: 18px; }
    .mit-noten .runde-body { gap: 18px; }
    body.nur-hoeren::before { content: ''; position: fixed; z-index: -1; inset: 205px 0 236px; margin-inline: auto; width: min(100%, calc((100dvh - 441px) * 1.663)); background: ${b('a-hoch')} 50% 82% / auto 300% no-repeat; --m: linear-gradient(transparent, #000 14%, #000 86%, transparent), linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); -webkit-mask: var(--m); mask: var(--m); -webkit-mask-composite: source-in; mask-composite: intersect; }
    .nur-hoeren .lp-haupt-hoeren { min-height: 64px; border-radius: 32px; padding-inline: 26px; }
    .bild { height: 50dvh; margin: 0 -18px -26px; }
    .ergebnis { position: relative; margin: 0 -18px; min-height: calc(50dvh + 26px); box-sizing: border-box; padding: 22px 20px 20px !important; background: var(--papier); border-radius: 26px 26px 0 0; }
    .ergebnis .runde-titel { color: var(--tinte-2) !important; }
  }
  ${PC} {
    :root { --leiste: 216px; }
    .reiter { background: rgba(14,27,18,.5) !important; }
    .reiter-marke::before { height: 92px !important; background: ${b('a-bluete')} 52% 34% / 260px auto !important; -webkit-mask-image: linear-gradient(#000 55%, transparent) !important; mask-image: linear-gradient(#000 55%, transparent) !important; }
    .reiter-marke span { color: var(--creme) !important; margin-top: 4px !important; }
    .reiter a[aria-current=page] { background: var(--creme) !important; color: var(--nacht) !important; }
    #inhalt { padding-bottom: 0 !important; }
    #inhalt > .seite:not(.seite-garten):not(.lied-seite) { display: flex; flex-direction: column; min-height: 100dvh; }
    .kopf { min-height: 176px; }
    .kopf h1 { font-size: 3rem; padding-left: 8px; }
    .kopf::before { width: 520px; inset: 0 0 -26px auto; }
    [data-ansicht=lieder] .kopf::before { background-size: 520px auto; background-position: 50% 34%; }
    [data-ansicht=singen] .kopf::before { width: 520px; background-size: 520px auto; background-position: 50% 42%; }
    .garten-tafel .knopf.haupt { background: var(--moos) !important; color: #fff !important; }
    .seite-garten { grid-template-columns: minmax(0, 1fr) 340px !important; }
    .bogen { flex: 1; padding: 30px 36px 48px; }
    .garten-spalte .garten-ort-text strong { color: var(--creme); }
    /* Aufgabe: Bühne in der Mitte */
    .runde { display: flex; flex-direction: column; max-width: 1060px; margin: 0 auto; padding: 0 28px 36px; }
    .runde-kopf { padding-top: 22px; }
    .runde-body { flex: 1; display: flex !important; flex-direction: column; justify-content: center; gap: 26px; max-width: none; }
    .frage { font-size: 2.6rem !important; text-align: center; margin: 0; }
    .mit-noten .noten-karte { width: 100%; box-sizing: border-box; padding: 34px 40px !important; }
    .optionen, .optionen.spalten-1 { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)) !important; grid-auto-flow: column; gap: 16px; width: 100%; }
    .option { min-height: 84px !important; font-size: 1.25rem; position: relative; }
    .option::before { content: attr(aria-keyshortcuts); position: absolute; left: 14px; top: 12px; width: 26px; height: 26px; border: 1.5px solid var(--linie); border-radius: 7px; font: 700 .85rem/24px var(--schrift); color: var(--tinte-3); text-align: center; }
    body.nur-hoeren { background: #22392a ${b('a-hoch')} 0 92% / 46vw auto no-repeat !important; }
    body.nur-hoeren::before { content: ''; position: fixed; z-index: -1; inset: 0 0 0 26vw; background: linear-gradient(90deg, transparent, #2a4231 20vw); }
    .nur-hoeren .runde { max-width: none; padding-left: 47vw; padding-right: 7vw; }
    .nur-hoeren .optionen { grid-template-columns: 1fr !important; grid-auto-flow: row; }
    .nur-hoeren .frage, .nur-hoeren .lp-hoeren { text-align: left; justify-content: flex-start; }
    .runde:has(.ergebnis) { display: grid; grid-template-columns: 52% 1fr; max-width: none; padding: 0; }
    .ergebnis { align-self: center; justify-self: center; width: min(440px, 88%); padding: 34px !important; border-radius: 24px; background: var(--papier); box-shadow: 0 24px 60px rgba(0,0,0,.4); }
    .ergebnis .runde-titel { color: var(--tinte-2) !important; }
    .bild { -webkit-mask-image: linear-gradient(90deg, #000 78%, transparent); mask-image: linear-gradient(90deg, #000 78%, transparent); }
  }
  @media (min-width: 1700px) and (min-height: 950px) { .runde-body > *, .runde-kopf, .runde-titel, .runde .ergebnis { zoom: 1.25; } }
  /* Lied: Noten hell auf dunklem Grund */
  ${PC} { .garten-kopf { background: none !important; } .lied-seitenteil { background: var(--papier); border-radius: 22px; padding: 14px !important; } }
  .lied-noten :is(.noten-seite, .noten-stand, span) { color: var(--creme) !important; }
  .lied-kopf, .lied-noten-kopf { background: none !important; }
  .lied-kopf, .lied-kopf * { color: var(--creme) !important; }
  .lied-blaettern, .lied-blaettern span, .lied-pdf, .lied-werkzeug, .lied-werkzeug * { color: var(--creme); }
`;

const B = `${GEMEINSAM}
  :root { --papier: #f8f2e3; --blatt: #f8f2e3; --tinte: #231b12; --tinte-2: #5a4b38; --tinte-3: #6f5f49; --linie: #cfc0a0; --moos: #a3281c; --gruen: #a3281c; --gruen-hell: #f0dfc4; --gold: #a3281c; --gold-tief: #a3281c; --schatten: none; --rad: 2px; }
  body { background: #f8f2e3 !important; }
  .kopf { justify-content: center; text-align: center; position: relative; }
  .kopf h1 { font-size: 2.7rem; letter-spacing: .01em; }
  .kopf h1::first-letter { color: #a3281c; }
  .kopf .hilfe-knopf { position: absolute; right: 16px; top: 18px; background: none; border: 0; }
  .kopf::after { content: ''; position: absolute; left: 20px; right: 20px; bottom: 0; height: 3px; border-block: 1px solid #231b12; }
  .kopf { padding-bottom: 14px; margin-bottom: 0 !important; }
  .bogen::before { content: ''; display: block; height: 150px; margin: 0 0 14px; background: center / contain no-repeat; mix-blend-mode: multiply; }
  [data-ansicht=lieder] .bogen::before { background-image: ${b('b-buch')}; }
  [data-ansicht=singen] .bogen::before { background-image: ${b('b-drei')}; background-size: 330px auto; }
  [data-ansicht=themen] .bogen::before { display: none; }
  .abschnitt { font: 600 1.25rem/1.2 var(--titel) !important; font-style: italic !important; text-transform: none !important; letter-spacing: 0 !important; color: #a3281c !important; text-align: center; }
  .lieder-liste, .sb-liste, .themen-liste, .heute-karte { border: 0 !important; background: none !important; box-shadow: none !important; border-radius: 0 !important; }
  .lied-titel, .sb-titel { font: 600 1.28rem/1.2 var(--titel) !important; }
  .lied { flex-direction: row-reverse; } .lied .lied-kennung { background: none !important; color: #a3281c !important; font: 600 1.15rem var(--titel) !important; min-width: 0 !important; width: auto !important; padding: 0 !important; }
  .lieder-liste li { border: 0 !important; } .lied-text { flex: 1; } .lied-kategorie { display: none; }
  .lied-titel { display: flex; align-items: baseline; gap: 8px; } .lied .lied-titel::after { content: ''; flex: 1; border-bottom: 2px dotted #b7a582; }
  .lied-karte { background: none !important; border: 1px solid #231b12 !important; border-radius: 0 !important; } .lied-karte .lied-kennung { background: none !important; color: #a3281c !important; padding: 0 !important; }
  .eingabe { background-color: transparent !important; border: 0 !important; border-bottom: 1.5px solid #231b12 !important; border-radius: 0 !important; }
  .chip { background: none !important; border: 0 !important; border-radius: 0 !important; font: 600 1.12rem var(--titel) !important; color: #5a4b38 !important; } .chip.an { color: #a3281c !important; box-shadow: inset 0 -2px 0 #a3281c; }
  .bogen .lieder-filter { position: static; background: none !important; margin: 0; }
  .einsingen-karte { background: none !important; color: var(--tinte) !important; border: 1px solid #231b12; outline: 1px solid #231b12; outline-offset: -6px; border-radius: 0 !important; box-shadow: none !important; padding: 22px !important; text-align: center; }
  .einsingen-knoepfe .knopf { background: #a3281c !important; color: #fff8ea !important; border-radius: 0 !important; } .einsingen-knoepfe small { color: #f5dcc8 !important; }
  .umschalter { background: none !important; box-shadow: none !important; } .umschalter-teil { font: 600 1.15rem var(--titel) !important; background: none !important; box-shadow: none !important; border-radius: 0 !important; } .umschalter-teil[aria-current=page] { color: #a3281c !important; border-bottom: 2px solid #a3281c; }
  .reiter { background: #f8f2e3 !important; border-top: 3px double #231b12 !important; box-shadow: none !important; }
  .reiter a { font: 600 1.05rem var(--titel) !important; } .reiter a[aria-current=page] { color: #a3281c !important; } .reiter-zeichen { background: none !important; }
  .knopf { border-radius: 0 !important; } .knopf.haupt { font: 600 1.25rem var(--titel) !important; }
  .garten-kopf, .weiter-leiste { background: #f8f2e3 !important; } .garten { filter: sepia(.18) saturate(.92); }
  .runde, .runde-kopf, .runde-body, .noten-karte { background: none !important; } .noten-karte { border: 0 !important; box-shadow: none !important; }
  .frage { font: 600 1.9rem/1.15 var(--titel) !important; } .runde-titel { font-style: italic; color: #a3281c !important; }
  .option { background: none !important; border: 1px solid #231b12 !important; border-radius: 0 !important; font: 600 1.35rem var(--titel) !important; }
  .fp { border-radius: 50% !important; }
  .nur-hoeren .runde-body::before { content: ''; display: block; height: 210px; background: ${b('b-zweig')} center / contain no-repeat; mix-blend-mode: multiply; }
  .bild { background: ${b('b-zweig')} center / contain no-repeat; mix-blend-mode: multiply; }
  .ergebnis-zahl { font-size: 3.6rem !important; color: #a3281c; }
  ${MOBIL} { .bild { height: 34dvh; } }
  ${PC} {
    /* Ein aufgeschlagenes Buch auf rotem Leinen, die Reiter sind Lesezeichen */
    body { background: #5d1a16 radial-gradient(circle at 50% 30%, #7a2620, #46110f) !important; }
    .reiter { position: fixed; inset: 0 auto auto 50% !important; transform: translateX(-50%) !important; width: auto !important; flex-direction: row !important; gap: 10px !important; padding: 0 !important; background: none !important; border: 0 !important; overflow: visible !important; }
    .reiter-marke { display: none !important; }
    .reiter a { height: 58px !important; padding: 12px 22px 4px !important; background: #e3cfa3 !important; border-radius: 0 0 6px 6px !important; font-size: 1.15rem !important; } .reiter a[aria-current=page] { background: #f8f2e3 !important; height: 70px !important; } .reiter-zeichen { display: none; }
    #inhalt { margin-left: 0 !important; padding: 84px 40px 32px !important; }
    #inhalt > .seite, .runde { position: relative; max-width: 1240px !important; box-sizing: border-box; min-height: calc(100dvh - 116px) !important; margin: 0 auto; background: linear-gradient(90deg, transparent 47%, rgba(70,45,15,.2) 49.8%, rgba(70,45,15,.28) 50%, rgba(70,45,15,.2) 50.2%, transparent 53%), #f8f2e3 !important; border-radius: 4px; box-shadow: 0 0 0 5px #efe3c6, 0 0 0 6px #b79d6c, 0 0 0 11px #efe3c6, 0 26px 60px rgba(0,0,0,.5); }
    body.in-runde #inhalt { padding: 32px 40px !important; max-width: none; } .runde { min-height: calc(100dvh - 64px) !important; }
    #inhalt > .seite:not(.seite-garten):not(.lied-seite) { display: grid; grid-template-columns: 1fr 1fr; align-content: start; }
    #inhalt > .seite:not(.seite-garten):not(.lied-seite) > * { grid-column: 1 / -1; }
    body:not(.in-runde) #inhalt::before { content: ''; position: fixed; inset: 0 0 auto; height: 58px; z-index: 40; background: #5d1a16; box-shadow: 0 4px 12px rgba(0,0,0,.35); } .reiter { z-index: 41 !important; }
    .kopf { width: 50%; box-sizing: border-box; padding: 34px 40px 14px !important; } .kopf::after { left: 60px; right: 60px; }
    .bogen { padding: 20px 0 40px !important; } .bogen::before { height: 200px; }
    body[data-ansicht=lieder] .bogen { grid-template-columns: 1fr 1fr; gap: 0; } body[data-ansicht=lieder] .bogen > * { padding: 0 56px; } .lieder-filter { grid-column: 1; } .lieder-eigene { grid-column: 1; } .lieder-alle { grid-column: 2; grid-row: 1 / span 6; margin-top: -90px; }
    body[data-ansicht=lieder] .lied-karte { border: 0 !important; padding: 6px 0; }
    body[data-ansicht=singen] .bogen { display: grid; grid-template-columns: 1fr 1fr; } body[data-ansicht=singen] .bogen::before { grid-column: 1; } body[data-ansicht=singen] .bogen > .spalte { padding: 0 56px; } body[data-ansicht=singen] .bogen > .spalte:last-child { grid-column: 2; grid-row: 1 / span 4; margin-top: -80px; }
    .runde:not(:has(.ergebnis)) { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto auto 1fr; }
    .runde-kopf, .runde-titel { grid-column: 1 / -1; } .runde-body { grid-column: 1 / -1; display: grid !important; grid-template-columns: 1fr 1fr; align-items: center; max-width: none; margin: 0; }
    .runde-body > .frage, .runde-body > .noten-karte, .runde-body > .lp-hoeren, .nur-hoeren .runde-body::before { grid-column: 1; margin-inline: 50px; } .runde-body > .optionen { grid-column: 2; grid-row: 1 / span 4; display: grid !important; grid-template-columns: 1fr !important; gap: 18px; margin: 0 70px; } .option { min-height: 78px !important; }
    .runde:has(.ergebnis) { display: grid; grid-template-columns: 1fr 1fr; align-items: center; } .bild { height: 70%; margin: 0 40px; } .ergebnis { padding: 0 80px !important; }
    .seite-garten { padding: 24px 44px !important; grid-template-columns: 1fr 1fr !important; gap: 90px !important; } .garten-spalte .garten-kopf { top: 76px !important; } .garten-tafel { top: 100px !important; border: 0 !important; }
    body[data-ansicht=singen] .bogen { gap: 0; } .lieder-filter { flex-wrap: wrap !important; display: flex !important; } .lieder-filter .eingabe { flex: 1 1 100% !important; } .garten-seite { top: 84px !important; border: 0 !important; background: none !important; }
    .lied-seite { padding: 10px 44px 30px !important; }
  }
`;

const C = `${GEMEINSAM}
  :root { --papier: #ffffff; --blatt: #ffffff; --tinte: #16263a; --tinte-2: #43546a; --tinte-3: #5b6b80; --linie: #dfe6ee; --moos: #16263a; --gruen: #2f7d3a; --gruen-hell: #e4f5d6; --rad: 20px; --titel: var(--schrift); --f: #aedd8a; --f2: #e9f7dd; }
  body[data-ansicht=lieder], body[data-ansicht=lied] { --f: #78beed; --f2: #e3f2fc; } body[data-ansicht=singen], body[data-ansicht=uebung], body[data-ansicht=ergebnis] { --f: #fbdc80; --f2: #fff5d6; } body[data-ansicht=einstellungen] { --f: #f7b79a; --f2: #fdebe2; }
  body { background: var(--f) !important; }
  h1, h2, .frage, strong { font-weight: 700 !important; }
  .kopf { min-height: 150px; position: relative; align-items: flex-end !important; padding-bottom: 26px; margin: 0 !important; isolation: isolate; }
  .kopf h1 { font-size: 2.2rem; letter-spacing: -.02em; max-width: 7em; }
  .kopf::before { content: ''; position: absolute; z-index: -1; right: 0; bottom: -22px; width: 280px; height: 172px; background: right bottom / 306px auto no-repeat; }
  [data-ansicht=lieder] .kopf::before { background-image: ${b('c-blau')}; } [data-ansicht=singen] .kopf::before { background-image: ${b('c-gelb')}; } .kopf h1 { max-width: 4.6em !important; line-height: 1 !important; }
  .kopf .hilfe-knopf { position: absolute; left: 20px; top: 18px; width: 38px; height: 38px; background: rgba(255,255,255,.6); border: 0; color: #16263a; }
  .bogen { position: relative; background: #fff; border-radius: 30px 30px 0 0; padding-top: 24px; }
  .bogen .lieder-filter { position: static; background: none !important; margin: 0; } .eingabe { background-color: var(--f2) !important; border: 0 !important; border-radius: 26px !important; }
  .chip { border: 0 !important; background: var(--f2) !important; } .chip.an { background: #16263a !important; }
  .abschnitt { text-transform: none !important; letter-spacing: 0 !important; font-size: 1.15rem !important; color: #16263a !important; }
  .lieder-liste, .sb-liste, .themen-liste { border: 0 !important; box-shadow: none !important; } .lied-kennung { background: var(--f2) !important; color: #16263a !important; border-radius: 14px !important; } .lied-karte { background: var(--f2) !important; border: 0 !important; box-shadow: none !important; } .lied-karte .lied-kennung { background: none !important; padding: 0 !important; }
  .einsingen-karte { background: #e8642c !important; border-radius: 24px !important; } .einsingen-knoepfe .knopf { border-radius: 18px !important; color: #16263a !important; }
  .sb-eintrag { background: var(--f2) !important; border-radius: 18px !important; margin-bottom: 8px; } .sb-liste li { border: 0 !important; } .sb-liste { background: none !important; }
  .umschalter { background: var(--f2) !important; } .umschalter-teil[aria-current=page] { background: #16263a !important; color: #fff !important; }
  .knopf { border-radius: 30px !important; }
  .reiter { background: #fff !important; border: 0 !important; } .reiter a[aria-current=page] { color: #16263a !important; font-weight: 700; } .reiter a[aria-current=page] .reiter-zeichen { background: var(--f) !important; }
  .garten-kopf, .weiter-leiste { background: none !important; }
  .runde, .runde-kopf, .runde-body { background: none !important; } .noten-karte { background: #fff !important; border: 0 !important; border-radius: 26px !important; box-shadow: none !important; }
  .option { border: 0 !important; border-radius: 26px !important; box-shadow: 0 4px 0 rgba(22,38,58,.16); } .frage { font-size: 1.7rem !important; letter-spacing: -.01em; } .runde-titel { color: #16263a !important; }
  .fp { border: 0 !important; background: rgba(255,255,255,.65) !important; border-radius: 6px !important; transform: none !important; width: 24px !important; height: 8px !important; } .fp.gut { background: #2f7d3a !important; } .fp.jetzt { background: #16263a !important; }
  .nur-hoeren .runde-body::before { content: ''; display: block; height: 250px; background: ${b('c-gruen')} 92% 60% / 470px auto no-repeat; }
  .nur-hoeren .lp-haupt-hoeren { background: #e8642c; border-color: #e8642c; color: #fff; }
  .bild { background: #fbdc80 ${b('c-gelb')} right center / cover; }
  ${MOBIL} { body.in-runde #inhalt { padding-inline: 18px; } .bild { height: 40dvh; margin: 0 -18px; background-position: 78% 50%; } .garten-kopf { padding-inline: 14px; } }
  ${PC} {
    /* Leiste oben, ein breites Farbband, darunter Weiß */
    .reiter { inset: 0 0 auto 0 !important; width: auto !important; flex-direction: row !important; align-items: center; gap: 8px !important; height: 72px; padding: 0 calc(50% - 560px) !important; } .reiter-marke { margin: 0 auto 0 0 !important; } .reiter-marke::before { display: none !important; } .reiter-marke span { margin: 0 !important; padding: 0 !important; font-size: 1.4rem !important; } .reiter a { border-radius: 26px !important; padding: 0 20px 0 12px !important; } .reiter a[aria-current=page] { background: var(--f) !important; }
    #inhalt { margin-left: 0 !important; padding: 72px 0 0 !important; } body.in-runde #inhalt { padding: 0 !important; }
    #inhalt > .seite:not(.seite-garten):not(.lied-seite) { max-width: none; } .seite-garten, .lied-seite { max-width: 1120px !important; padding-top: 20px; } .garten-spalte .garten-kopf { top: 84px !important; } .garten-seite { top: 88px !important; } .lied-kopf { background: none !important; } .seite-garten { grid-template-columns: minmax(0, 1fr) 340px !important; }
    .nur-hoeren .runde-body::before { width: 460px; height: 270px; align-self: center; background: ${b('c-gruen')} 100% 50% / 500px auto no-repeat; }
    .kopf { min-height: 230px; padding-inline: calc(50% - 560px) !important; } .kopf h1 { font-size: 3.6rem; max-width: none !important; } .kopf::before { right: calc(50% - 580px); width: 620px; height: 250px; bottom: 0; background-size: 560px auto; background-position: right 62%; } .kopf .hilfe-knopf { left: calc(50% - 560px); }
    .bogen { border-radius: 0; padding: 32px calc(50% - 560px) 60px !important; min-height: 60dvh; }
    .runde { display: flex; flex-direction: column; max-width: 1080px; margin: 0 auto; padding: 0 28px 40px; } .runde-kopf { padding-top: 24px; } .runde-body { flex: 1; display: flex !important; flex-direction: column; justify-content: center; gap: 28px; max-width: none; } .frage { font-size: 3rem !important; text-align: center; margin: 0; } .noten-karte { padding: 36px 44px !important; width: 100%; box-sizing: border-box; }
    .optionen, .optionen.spalten-1 { display: grid !important; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)) !important; grid-auto-flow: column; gap: 18px; width: 100%; } .option { min-height: 96px !important; font-size: 1.35rem; }
    .runde:has(.ergebnis) { display: grid; grid-template-columns: 1fr 1fr; max-width: none; padding: 0; } .ergebnis { grid-column: 1; grid-row: 1; align-self: center; justify-self: center; width: min(460px, 88%); } .bild { grid-column: 2; }
  }
`;

export const RICHTUNGEN = { a: { css: A, js: UMBAU }, b: { css: B, js: UMBAU }, c: { css: C, js: UMBAU }, d: A2 };
