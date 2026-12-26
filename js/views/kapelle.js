// Am Ziel: die Feier, wenn alle 14 Themen geschafft sind (Daniel, 26.12.2026: „A, dann B“, ENTSCHEIDUNGEN.md).
//   A  Der Weg leuchtet: Im Abendgarten gehen die Laternen an, die Ansicht geht den Weg hinauf, der Nebel zieht ab, in der
//      Kapelle geht Licht an, die Glocken läuten.
//   B  Das Schlusslied: durch die offene Tür in die Kapelle. Dort singt man ein ganzes Lied aus dem Chorliederbuch mit, die
//      eigene Stimme ist lauter, der klingende Takt läuft in den Noten mit.
// Adressen: #/kapelle (A, danach B), #/kapelle/lied (gleich hinein). Aussehen: css/form.css, „Am Ziel“.
// Einzelheiten und das Lied sind Claudes Wahl. Titel und Noten stehen nie im Repository, die App holt sie nach der Anmeldung.
import { h } from '../ui.js';
import { ORT, BREITE, BEREICH_HOCH, OBEN_HOCH, OBEN_DECKT, NEBEL, BEREICHE } from '../garten-daten.js';
import { waechst } from '../garten.js';
import { zustand, aendere, naechsteStation } from '../speicher.js';
import { geheZu, GARTEN } from '../verlauf.js';
import { audio, akkord, ton, glocke, stopAlles } from '../klang.js';
import { lieder, klang, noten as notenLaden, meldung } from '../konto.js';
import { plane, einsatz, hatLage } from '../lieder/plan.js';
import { spieleLied } from '../lieder/abspielen.js';
import { mischungFuer } from '../lieder/mischung.js';
import { notenAnsicht } from '../lieder/noten.js';
import { wachHalten } from '../lieder/wach.js';
import { kapelleGezeigt } from './garten.js';

// Ein Loblied, vierstimmig, eine Seite, rund 40 Sekunden, gilt in der Dirigenten-App als erlernt, alle Takte am 23.12.2026
// mit dem Buch verglichen (Claudes Annahme, bis Daniel ein anderes nennt)
export const SCHLUSSLIED = 'D 92';

const adresse = (bild) => new URL(`../../${ORT}${bild}`, import.meta.url).href;
const INNEN = new URL('../../bilder/kapelle-innen.webp', import.meta.url).href;
const pz = (v, ganz) => `${((v / ganz) * 100).toFixed(4)}%`;
const STIMMEN = { S: 'Sopran', A: 'Alt', T: 'Tenor', B: 'Bass' };
const amPc = () => window.matchMedia('(min-width: 1000px)').matches;
const ruhig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- A: die letzten beiden Bereiche des Gartens ----------
const [ABEND, KAPELLE] = BEREICHE.slice(-2);
const LATERNEN = 'neues-lied-gemischt';
const TIEF = ABEND.y + BEREICH_HOCH;
const NEBEL_BIS = ABEND.y + 150; // reicht wie im Garten etwas über die Grenze
const TUER = [498, 850]; // Mitte der offenen Tür

function malWelt() {
  const bild = (datei, klasse, style) => h('img', { class: klasse, src: adresse(datei), alt: '', style });
  const welt = h('div', { class: 'kap-welt', style: `aspect-ratio:${BREITE}/${TIEF}` });
  let laternen;
  let licht;
  for (const b of [KAPELLE, ABEND]) {
    const el = h(
      'div',
      { class: 'kap-bereich', style: `top:${pz(b.y, TIEF)};height:${pz(BEREICH_HOCH, TIEF)}` },
      bild(b.grund, 'kap-grund', b.oben ? `clip-path:inset(${pz(OBEN_DECKT, BEREICH_HOCH)} 0 0 0)` : null),
      b.oben ? bild(b.oben, 'kap-oben', `height:${pz(OBEN_HOCH, BEREICH_HOCH)}`) : null
    );
    for (const e of b.ebenen) {
      const istLicht = e.wann === 'weg';
      const istLaterne = e.wann === LATERNEN;
      if (!istLicht && !istLaterne && !waechst(e.wann, b.thema)) continue;
      const [x, y, breit, hoch] = e.lage;
      const img = bild(e.bild, istLicht ? 'kap-licht' : istLaterne ? 'kap-laternen' : '', `left:${pz(x, BREITE)};top:${pz(y, BEREICH_HOCH)};width:${pz(breit, BREITE)};height:${pz(hoch, BEREICH_HOCH)}`);
      if (istLicht) licht = img;
      if (istLaterne) laternen = img;
      el.append(img);
    }
    welt.append(el);
  }
  const nebel = h(
    'div',
    { class: 'kap-nebel', style: `height:${pz(NEBEL_BIS, TIEF)}` },
    h('div', { class: 'kap-nebel-decke', style: `background-image:url("${adresse(NEBEL.decke)}")` }),
    h('div', { class: 'kap-nebel-rand', style: `background-image:url("${adresse(NEBEL.rand)}")` })
  );
  welt.append(nebel);
  return { welt, laternen, licht, nebel };
}

// Zwei Glocken im Wechsel, am Ende leiser
function laeuten(schlaege = 9) {
  const t = audio().currentTime + 0.1;
  for (let i = 0; i < schlaege; i++) glocke(t + i * 0.95, i % 2 ? 392 : 329.6, 1 - 0.75 * Math.max(0, (i - schlaege + 4) / 4));
}

export function zeigeKapelle(wurzel, { gleichLied = false } = {}) {
  let weg = false;
  let raum = null;
  let szene = null;
  const inDenGarten = () => geheZu(GARTEN);
  const lied = ladeLied(); // gleich holen, damit es in der Kapelle bereitliegt
  // Von jetzt an gilt die Kapelle als besucht, sobald der Weg zu Ende gegangen ist
  const besucht = () => {
    if (naechsteStation()) return; // nur zum Ausprobieren offen
    if (!zustand().gesehen.kapelle) aendere((s) => (s.gesehen.kapelle = true));
    kapelleGezeigt();
  };
  const hinein = () => {
    if (weg) return;
    besucht();
    raum = schlusslied(wurzel, lied, inDenGarten);
  };
  if (gleichLied) hinein();
  else szene = derWegLeuchtet(wurzel, { besucht, hinein, inDenGarten });
  return () => {
    weg = true;
    szene?.();
    raum?.();
    stopAlles();
    wachHalten(false);
  };
}

function derWegLeuchtet(wurzel, { besucht, hinein, inDenGarten }) {
  const { welt, laternen, licht, nebel } = malWelt();
  const ruf = h('div', { class: 'kap-ruf', 'aria-live': 'polite' });
  const karte = h('div', { class: 'kap-karte' });
  const warm = h('div', { class: 'kap-warm' });
  const zu = h('button', { class: 'kap-zu', type: 'button' }, 'Überspringen');
  const blick = h('div', { class: 'kap-blick' }, welt, warm);
  const szene = h('section', { class: 'kap-szene', 'aria-label': 'Der Weg zur Kapelle' }, h('h1', { class: 'sr' }, 'Der Weg zur Kapelle'), blick, karte, ruf, zu);
  wurzel.replaceChildren(szene);

  let weg = false;
  let abbruch = false;
  let oben = 0; // Bildpunkt im Garten, der am oberen Rand steht
  const faktor = () => welt.offsetWidth / BREITE;
  const stelle = (y) => {
    oben = y;
    welt.style.transform = `translateY(${-y * faktor()}px)`;
  };
  const hoehe = () => szene.clientHeight / faktor();
  const AM_ZIEL = () => (amPc() ? 90 : 0);
  const beiGroesse = () => stelle(oben);
  window.addEventListener('resize', beiGroesse);

  const zeit = () => performance.now();
  const warte = (ms) =>
    new Promise((ok) => {
      const ab = zeit();
      const f = () => (weg || abbruch || zeit() - ab >= ms ? ok() : requestAnimationFrame(f));
      f();
    });
  const fahre = (nach, ms) =>
    new Promise((ok) => {
      const von = oben;
      const ab = zeit();
      const f = () => {
        if (weg || abbruch) return ok();
        const p = Math.min(1, (zeit() - ab) / ms);
        stelle(von + (nach - von) * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2));
        if (p < 1) requestAnimationFrame(f);
        else ok();
      };
      f();
    });

  const schluss = () => {
    zu.hidden = true;
    stelle(AM_ZIEL());
    laternen.classList.add('an');
    nebel.classList.add('weg');
    licht.classList.add('an');
    ruf.replaceChildren('Du bist am Ziel');
    ruf.classList.add('am-ziel');
    besucht();
    const rein = h('button', { class: 'knopf haupt', type: 'button', onclick: durchDieTuer }, 'In die Kapelle');
    karte.replaceChildren(
      h('p', { class: 'kap-ueber' }, 'Du bist am Ziel'),
      h('h2', {}, 'Du hast den ganzen Weg geschafft.'),
      h('p', {}, 'Du kannst jetzt deine Stimme mitlesen, deinen Ton finden und ein neues Lied selbst vorbereiten. In der Kapelle wartet noch ein Lied auf dich.'),
      rein,
      h('button', { class: 'knopf text', type: 'button', onclick: inDenGarten }, 'Zum Garten')
    );
    karte.classList.add('an');
    wachHalten(false);
    // Auf kleinen Handys rückt das Bild nach oben, damit die Karte die offene Tür nicht verdeckt
    const verdeckt = amPc() ? 0 : TUER[1] + 140 - (szene.clientHeight - karte.offsetHeight + 20) / faktor();
    if (verdeckt > 0) {
      welt.style.transition = ruhig() ? '' : 'transform 0.9s ease';
      stelle(verdeckt);
    }
    rein.focus({ preventScroll: true });
  };

  async function durchDieTuer() {
    stopAlles();
    karte.inert = true;
    karte.classList.remove('an');
    ruf.classList.remove('an');
    abbruch = false;
    if (!ruhig()) {
      const f = faktor();
      welt.style.transformOrigin = `${TUER[0] * f}px ${TUER[1] * f}px`;
      welt.style.transition = 'transform 2.4s ease-in';
      welt.style.transform = `translateY(${-oben * f}px) scale(5)`;
      await warte(1300);
      warm.classList.add('an');
      await warte(1200);
    }
    if (weg) return;
    hinein(); // ersetzt die Szene, die Kapelle blendet selbst auf
  }

  (async () => {
    // Erst losgehen, wenn die Bilder da sind, höchstens aber nach vier Sekunden
    stelle(ABEND.y + 300 - hoehe() * (amPc() ? 0.5 : 0.28));
    await Promise.race([Promise.allSettled([...welt.querySelectorAll('img')].map((i) => i.decode())), new Promise((ok) => setTimeout(ok, 4000))]);
    if (weg) return;
    szene.classList.add('da');
    wachHalten(true);
    if (!ruhig()) {
      ruf.replaceChildren('Alle 14 Themen geschafft', h('small', {}, 'Die Laternen leuchten dir den Weg.'));
      ruf.classList.add('an');
      await fahre(TIEF - hoehe(), 1800);
      laternen.classList.add('an');
      await warte(1500);
      if (!amPc()) ruf.classList.remove('an'); // am PC steht es auf dem Blatt, nicht im Bild
      const uhr = setTimeout(() => nebel.classList.add('weg'), 2600);
      await fahre(AM_ZIEL(), 6800);
      if (weg) return clearTimeout(uhr);
    }
    licht.classList.add('an');
    ruf.replaceChildren('Du bist am Ziel');
    ruf.classList.add('am-ziel', 'an');
    if (!abbruch) laeuten();
    await warte(2400);
    if (!weg) schluss();
  })();
  zu.addEventListener('click', () => (abbruch = true));

  return () => {
    weg = true;
    window.removeEventListener('resize', beiGroesse);
  };
}

// ---------- B: das Schlusslied ----------
// { lied, daten } oder { fehler }. Fängt Fehler selbst, damit ein frühes Laden nicht ins Leere wirft.
async function ladeLied() {
  try {
    const d = await lieder();
    const lied = d.lieder.find((l) => l.kennung === SCHLUSSLIED);
    if (!lied) return { fehler: 'Das Schlusslied lässt sich gerade nicht finden.' };
    const k = await klang(SCHLUSSLIED);
    if (!k?.daten?.linien?.length) return { fehler: 'Das Schlusslied lässt sich gerade nicht abspielen.' };
    return { lied, daten: k.daten };
  } catch (e) {
    return { fehler: e?.art === 'netz' ? 'Für das Schlusslied brauchst du Internet.' : meldung(e) };
  }
}

function schlusslied(wurzel, laden, inDenGarten) {
  const titel = h('h1', {}, 'Das Schlusslied');
  const ueber = h('p', { class: 'kap-ueber' }, 'In der Kapelle');
  const satz = h('p', { class: 'kap-satz', 'aria-live': 'polite' }, 'Das Lied wird geladen …');
  const kopf = h('div', { class: 'kap-kopf' }, ueber, titel, satz);
  const platz = h('div', { class: 'kap-noten' });
  const zumGarten = h('button', { class: 'knopf text', type: 'button', onclick: inDenGarten }, 'Zum Garten');
  const leiste = h('div', { class: 'kap-leiste' }, zumGarten);
  const seite = h('section', { class: 'kap-raum' }, h('div', { class: 'kap-innen', style: `background-image:url("${INNEN}")`, 'aria-hidden': 'true' }), h('div', { class: 'kap-blatt' }, kopf, platz, leiste));
  wurzel.replaceChildren(seite);
  window.scrollTo({ top: 0 });

  let weg = false;
  let noten = null;
  let spieler = null;
  let uhr = null;
  let laeuft = false;

  const halt = () => {
    clearTimeout(uhr);
    spieler?.stopp();
    spieler = null;
    laeuft = false;
    stopAlles();
    noten?.markiere(null);
    wachHalten(false);
  };

  function bereit({ lied, daten }) {
    const linien = daten.linien;
    const meine = zustand().stimme;
    const chor = linien.map((l, i) => (l.rolle !== 'klavier' ? i : -1)).filter((i) => i >= 0);
    const eigene = chor.filter((i) => linien[i].rolle === meine);
    // Wie „eigene Stimme laut“ auf der Lied-Seite (js/views/lied.js)
    const mischung = (i) => mischungFuer(linien, { art: 'laut', eigene })[i];
    const plan = plane(daten);

    ueber.textContent = 'Das Schlusslied';
    titel.textContent = lied.titel;
    const EINLADUNG = `Hör erst kurz zu: Du bekommst deinen Anfangston. Danach beginnt das Lied, sing mit! Den ${STIMMEN[meine]} hörst du lauter als die anderen.`;
    satz.textContent = EINLADUNG;
    noten = notenAnsicht({ url: lied.noten, laden: () => notenLaden(lied) }, { titel: `Noten zu ${lied.titel}`, untenFrei: () => leiste.offsetHeight + (amPc() ? kopf.offsetHeight + 40 : 0) });
    if (hatLage(daten)) noten.takte(daten, null);
    platz.replaceChildren(noten.el);

    const singen = h('button', { class: 'knopf haupt', type: 'button', onclick: () => (laeuft ? stopp() : los()) }, 'Mitsingen');
    const zeigeKnoepfe = (zuEnde = false) => {
      singen.textContent = laeuft ? 'Stopp' : zuEnde ? 'Noch einmal singen' : 'Mitsingen';
      leiste.replaceChildren(singen, zumGarten);
    };
    const stopp = () => {
      halt();
      satz.textContent = EINLADUNG;
      zeigeKnoepfe();
    };
    const los = () => {
      halt();
      laeuft = true;
      zeigeKnoepfe();
      wachHalten(true);
      // Die Noten nach oben, damit man möglichst viel davon sieht
      window.scrollTo({ top: Math.max(0, platz.getBoundingClientRect().top + window.scrollY - 8), behavior: ruhig() ? 'instant' : 'smooth' });
      // Der Chor gibt den Ton an wie vor jedem Lied: erst alle, dann der eigene
      const e = einsatz(plan, eigene, chor);
      const t = audio().currentTime + 0.1;
      if (e.akkord.length) akkord(e.akkord, t, 1.5, { art: 'chor', staerke: 0.24 });
      if (e.eigener != null) ton(e.eigener, t + 1.7, 1.5, { art: 'stimme', staerke: 0.45 });
      uhr = setTimeout(() => {
        spieler = spieleLied(plan, {
          linien,
          mischung,
          melde: (m) => {
            if (m.art === 'takt') noten.markiere(m.takt.takt);
            else if (m.art === 'ende') {
              halt();
              ueber.textContent = 'Dein Weg ist geschafft';
              satz.replaceChildren('Das war ein ganzes Chorlied. Alle anderen findest du jederzeit unter ', h('a', { href: '#/ueben/lieder' }, 'Lieder'), '.');
              zeigeKnoepfe(true);
              window.scrollTo({ top: 0, behavior: ruhig() ? 'instant' : 'smooth' });
            }
          },
        });
      }, 3700);
    };
    zeigeKnoepfe();
    singen.focus({ preventScroll: true });
  }

  function gehtNicht(text) {
    satz.textContent = `${text} Du kannst jederzeit wiederkommen: Tippe im Garten auf die Kapelle.`;
    const nochmal = h('button', { class: 'knopf haupt', type: 'button', onclick: () => hole(ladeLied()) }, 'Noch einmal versuchen');
    leiste.replaceChildren(nochmal, zumGarten);
  }
  const hole = (was) => {
    satz.textContent = 'Das Lied wird geladen …';
    was.then((e) => !weg && (e.fehler ? gehtNicht(e.fehler) : bereit(e)));
  };
  hole(laden);

  return () => {
    weg = true;
    halt();
    noten?.aufraeumen();
  };
}
