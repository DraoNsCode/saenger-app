// Am Ziel: die Feier, wenn alle 14 Themen geschafft sind (Daniel, 26.12.2026, ENTSCHEIDUNGEN.md, „Am Ziel“).
// Nach der letzten Pflichtstation läuft sie von selbst an (js/lernplan/runde.js): Im Abendgarten gehen die Laternen an, die Ansicht
// geht den Weg hinauf, der Nebel zieht ab, in der Kapelle geht Licht an, dazu festliche Musik. Am Ende steht ein Fenster: alle
// Themen geschafft, und in den Themen gibt es weitere Übungen.
// Adresse: #/kapelle. Aussehen: css/form.css, „Am Ziel“. Musik: klang/feier.mp3 (klang/bau/feier.py). Einzelheiten sind Claudes Wahl.
import { h } from '../ui.js';
import { ORT, BREITE, BEREICH_HOCH, OBEN_HOCH, OBEN_DECKT, NEBEL, BEREICHE } from '../garten-daten.js';
import { waechst, feierNeues } from '../garten.js';
import { zustand, aendere, naechsteStation, stationGeschafft } from '../speicher.js';
import { THEMEN, alleStationen } from '../lernplan/plan.js';
import { geheZu, GARTEN } from '../verlauf.js';
import { ladeMusik, spieleMusik, stopAlles } from '../klang.js';
import { wachHalten } from '../lieder/wach.js';
import { kapelleGezeigt } from './garten.js';

const MUSIK = new URL('../../klang/feier.mp3', import.meta.url).href;
// Wann was geschieht, in Sekunden der Musik (120 Schläge in der Minute): Bei 1 setzt der Choral ein, bei 13 seine zweite Zeile,
// bei 20 kommt er zur Ruhe, danach folgt das Nachspiel bis etwa 38.
const ZEIT = { laternen: 1, hinauf: 2.6, nebel: 11, licht: 20, fenster: 23 };

const adresse = (bild) => new URL(`../../${ORT}${bild}`, import.meta.url).href;
const pz = (v, ganz) => `${((v / ganz) * 100).toFixed(4)}%`;
const amPc = () => window.matchMedia('(min-width: 1000px)').matches;
const ruhig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Die letzten beiden Bereiche des Gartens ----------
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

// Was es nach dem Weg noch gibt
function weitereUebungen() {
  const offen = alleStationen().filter((s) => s.freiwillig && !stationGeschafft(s.id));
  const themen = new Set(offen.map((s) => s.themaId)).size;
  if (!offen.length) return 'Auch alle freiwilligen Übungen sind geschafft. Du kannst jedes Thema jederzeit wiederholen.';
  const wo = themen === THEMEN.length ? 'In allen Themen' : themen === 1 ? 'In einem Thema' : `In ${themen} Themen`;
  return `${wo} gibt es noch weitere Übungen, ${offen.length === 1 ? 'eine ist' : `${offen.length} sind`} für dich noch offen. Sie sind freiwillig, und mit jeder wächst in deinem Garten etwas Neues.`;
}

const aufzaehlung = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0]);

export function zeigeKapelle(wurzel) {
  const { welt, laternen, licht, nebel } = malWelt();
  const ruf = h('div', { class: 'kap-ruf', 'aria-live': 'polite' });
  const karte = h('div', { class: 'kap-karte' });
  const zu = h('button', { class: 'kap-zu', type: 'button' }, 'Überspringen');
  const szene = h('section', { class: 'kap-szene', 'aria-label': 'Der Weg zur Kapelle' }, h('h1', { class: 'sr' }, 'Der Weg zur Kapelle'), h('div', { class: 'kap-blick' }, welt), karte, ruf, zu);
  wurzel.replaceChildren(szene);
  const ausScheune = feierNeues.splice(0);

  let weg = false;
  let abbruch = false;
  let oben = 0; // Bildpunkt im Garten, der am oberen Rand steht
  let leiser = null; // blendet die Musik aus
  const faktor = () => welt.offsetWidth / BREITE;
  const stelle = (y) => {
    oben = y;
    welt.style.transform = `translateY(${-y * faktor()}px)`;
  };
  const hoehe = () => szene.clientHeight / faktor();
  const AM_ZIEL = () => (amPc() ? 90 : 0);
  const beiGroesse = () => stelle(oben);
  window.addEventListener('resize', beiGroesse);

  // Alles richtet sich nach der Zeit seit dem ersten Ton
  let ab = 0;
  const zeit = () => (performance.now() - ab) / 1000;
  const bis = (s) =>
    new Promise((ok) => {
      const f = () => (weg || abbruch || zeit() >= s ? ok() : requestAnimationFrame(f));
      f();
    });
  const fahre = (nach, ende) =>
    new Promise((ok) => {
      const von = oben;
      const los = zeit();
      const f = () => {
        if (weg || abbruch) return ok();
        const p = Math.min(1, (zeit() - los) / (ende - los));
        stelle(von + (nach - von) * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2));
        if (p < 1) requestAnimationFrame(f);
        else ok();
      };
      f();
    });

  // Von jetzt an gilt die Kapelle als besucht
  const besucht = () => {
    if (naechsteStation()) return; // nur zum Ausprobieren offen
    if (!zustand().gesehen.kapelle) aendere((s) => (s.gesehen.kapelle = true));
    kapelleGezeigt();
  };

  const fenster = () => {
    zu.hidden = true;
    stelle(AM_ZIEL());
    laternen.classList.add('an');
    nebel.classList.add('weg');
    licht.classList.add('an');
    ruf.replaceChildren('Du bist am Ziel');
    ruf.classList.add('am-ziel', 'an');
    besucht();
    const ueben = h('button', { class: 'knopf haupt', type: 'button', onclick: () => geheZu('#/themen') }, 'Weitere Übungen ansehen');
    karte.replaceChildren(
      h('p', { class: 'kap-ueber' }, 'Du bist am Ziel'),
      h('h2', {}, 'Du hast alle 14\u00a0Themen geschafft.'),
      h('p', {}, weitereUebungen()),
      ausScheune.length ? h('p', { class: 'kap-scheune' }, `${ausScheune.length > 1 ? 'Neue Abzeichen' : 'Neues Abzeichen'} in deiner Scheune: ${aufzaehlung(ausScheune)}.`) : '',
      ueben,
      h('button', { class: 'knopf text', type: 'button', onclick: () => geheZu(GARTEN) }, 'Zum Garten')
    );
    karte.classList.add('an');
    wachHalten(false);
    // Auf kleinen Handys rückt das Bild nach oben, damit das Fenster die offene Tür nicht verdeckt
    const verdeckt = amPc() ? 0 : TUER[1] + 140 - (szene.clientHeight - karte.offsetHeight + 20) / faktor();
    if (verdeckt > 0) {
      welt.style.transition = ruhig() ? '' : 'transform 0.9s ease';
      stelle(verdeckt);
    }
    ueben.focus({ preventScroll: true });
  };

  (async () => {
    // Erst losgehen, wenn Bilder und Musik da sind, höchstens aber nach vier Sekunden
    stelle(ABEND.y + 300 - hoehe() * (amPc() ? 0.5 : 0.28));
    let puffer = null;
    const musik = ladeMusik(MUSIK).then((p) => (puffer = p));
    await Promise.race([Promise.allSettled([musik, ...[...welt.querySelectorAll('img')].map((i) => i.decode())]), new Promise((ok) => setTimeout(ok, 4000))]);
    if (weg) return;
    if (puffer && !abbruch) leiser = await spieleMusik(puffer).catch(() => null);
    if (weg) return leiser?.();
    ab = performance.now();
    szene.classList.add('da');
    wachHalten(true);
    if (!ruhig()) {
      ruf.replaceChildren('Alle 14 Themen geschafft', h('small', {}, 'Die Laternen leuchten dir den Weg.'));
      ruf.classList.add('an');
      const nachUnten = fahre(TIEF - hoehe(), ZEIT.hinauf);
      await bis(ZEIT.laternen);
      laternen.classList.add('an');
      await nachUnten;
      const hinauf = fahre(AM_ZIEL(), ZEIT.licht);
      await bis(ZEIT.hinauf + 3);
      if (!amPc()) ruf.classList.remove('an'); // am PC steht es auf dem Blatt, nicht im Bild
      await bis(ZEIT.nebel);
      nebel.classList.add('weg');
      await hinauf;
      licht.classList.add('an');
      ruf.replaceChildren('Du bist am Ziel');
      ruf.classList.add('am-ziel', 'an');
      await bis(ZEIT.fenster);
    }
    if (!weg) fenster();
  })();
  zu.addEventListener('click', () => {
    abbruch = true;
    leiser?.();
  });

  return () => {
    weg = true;
    window.removeEventListener('resize', beiGroesse);
    if (leiser) leiser();
    else stopAlles();
    wachHalten(false);
  };
}
