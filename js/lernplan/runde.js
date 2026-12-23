// Eine Runde: Erklärung in kleinen Schritten, dann die Aufgaben, dann das Ergebnis.
// Geschafft ist sie ab 6 von 8 richtigen Antworten, bei Tipp-Übungen ab 3 von 4 (noetigeRichtige in plan.js).
// Nach zwei misslungenen Runden gibt es Hilfe: dieselbe Station mit weniger Antworten und einem Tipp, sie zählt auch
// als geschafft (Daniel, 16.12.2026, ENTSCHEIDUNGEN.md).
import { h, icon, text, blatt, bestaetigen } from '../ui.js';
import { audio } from '../klang.js';
import { zustand, aendere, ergebnisErfassen, stationStand, stationSichtbar } from '../speicher.js';
import { neueAbzeichen } from '../abzeichen.js';
import { abzeichenBild } from '../views/scheune.js';
import { waehler, mischPlan } from '../auswahl.js';
import { zeigeArt, mitHilfe, notenKarte, klavier } from './arten.js';
import { spiele, halt } from './spielen.js';
import { thema, pflichtStationen, freieZu, aufgabenZahl, noetigeRichtige, HILFE_AB } from './plan.js';

const LOB = ['Richtig.', 'Genau.', 'Stimmt.', 'Gut gemacht.'];
const ENG = ['eng', 'enger', 'engst']; // rückt zusammen, wenn eine Aufgabe nicht auf den Bildschirm passt

// ---------- Erklärung ----------

// Eine Karte: { text, bild?(k), klavier?, hoeren?: [{ text, klang }](k) }
export function wissenKarten(station, k) {
  return (station.wissen || []).map((w) => (typeof w === 'function' ? w(k) : w)).filter(Boolean);
}

function karteInhalt(w) {
  const el = h('div', { class: 'lp-wissen' });
  [].concat(w.text).forEach((t) => el.append(h('p', {}, text(t))));
  let karte = null;
  requestAnimationFrame(() => {
    if (w.bild) {
      karte = notenKarte(el, w.bild);
      if (w.bild.unter) karte.append(h('p', { class: 'beispiel-text' }, w.bild.unter));
    }
    if (w.klavier) el.append(klavier({ namen: true, ...w.klavier }));
    if (w.hoeren) {
      el.append(
        h(
          'div',
          { class: 'lp-hoeren' },
          ...w.hoeren.map((x) =>
            h('button', { class: 'knopf zweit anhoeren', type: 'button', onclick: () => { halt(); spiele(x.klang, { karte }); } }, icon('anhoeren', 22), x.text)
          )
        )
      );
    }
  });
  return el;
}

// Alle Karten untereinander, zum Nachschlagen
export function wissenBlatt(station, k) {
  const karten = wissenKarten(station, k);
  const inhalt = h('div', { class: 'blatt-inhalt' }, h('h2', { class: 'blatt-titel' }, station.titel), h('p', { class: 'lp-was' }, station.was), ...karten.map(karteInhalt));
  blatt(inhalt, { beiSchliessen: halt });
}

// Vor der ersten Runde: eine Karte nach der anderen
function zeigeWissen(body, station, k, los, passeEin) {
  const karten = wissenKarten(station, k);
  let i = 0;
  const zeige = () => {
    halt();
    const letzte = i === karten.length - 1;
    body.replaceChildren(
      h('p', { class: 'aufgabe-art' }, karten.length > 1 ? `Kurz erklärt, ${i + 1} von ${karten.length}` : 'Kurz erklärt'),
      karteInhalt(karten[i]),
      h(
        'div',
        { class: 'lp-wissen-knoepfe' },
        i ? h('button', { class: 'knopf zweit', type: 'button', onclick: () => { i--; zeige(); } }, 'Zurück') : null,
        h('button', { class: 'knopf haupt', type: 'button', onclick: () => { if (letzte) { halt(); los(); } else { i++; zeige(); } } }, letzte ? 'Los geht’s' : 'Weiter')
      )
    );
    requestAnimationFrame(passeEin); // nach dem Bild, das karteInhalt im selben Schritt zeichnet
    window.scrollTo({ top: 0 });
    body.querySelector('.knopf.haupt').focus({ preventScroll: true });
  };
  zeige();
}

// ---------- Rückblick ----------

function rueckblickEl(fehler, offen) {
  const zeichnen = [];
  const eintraege = fehler.map((f) => {
    const li = h('li', { class: 'rueckblick-aufgabe' }, h('p', { class: 'rueckblick-frage' }, f.frage));
    const bild = (b) => {
      const platz = h('div', {});
      li.append(platz);
      zeichnen.push(() => notenKarte(platz, { ...b, scale: Math.min(b.scale || 1.5, 1.3) }));
    };
    if (f.bild) bild(f.bild);
    if (f.klavier) li.append(klavier(f.klavier));
    if (f.loesung?.abc) {
      li.append(h('p', { class: 'rueckblick-loesung' }, 'Richtig ist dieses Bild:'));
      bild(f.loesung);
    } else if (f.loesung?.text) li.append(h('p', { class: 'rueckblick-loesung' }, 'Richtig: ', h('strong', {}, f.loesung.text)));
    if (f.text) li.append(h('p', { class: 'rueckblick-warum' }, text(f.text)));
    if (f.anhoeren) li.append(h('button', { class: 'knopf zweit klein', type: 'button', onclick: () => { halt(); f.anhoeren(); } }, icon('anhoeren', 20), 'Anhören'));
    return li;
  });
  const el = h(
    'details',
    { class: 'rueckblick', open: offen },
    h('summary', {}, `Das war noch schwierig (${fehler.length === 1 ? 'eine Aufgabe' : `${fehler.length} Aufgaben`})`),
    h('ol', { class: 'rueckblick-liste' }, ...eintraege)
  );
  let gezeichnet = false;
  const alle = () => {
    if (gezeichnet || !el.open || !el.isConnected) return;
    gezeichnet = true;
    zeichnen.forEach((z) => z());
  };
  el.addEventListener('toggle', alle);
  requestAnimationFrame(alle);
  return el;
}

// Neue Abzeichen für die Scheune: Bild, Name, wofür
function abzeichenEl(neu) {
  return h(
    'div',
    { class: 'neue-abzeichen' },
    h('h3', {}, 'Neu in deiner Scheune'),
    ...neu.map(({ abzeichen: a, stufe, nr }) => h('div', { class: 'abzeichen-neu' }, abzeichenBild(a, nr), h('div', {}, h('strong', {}, nr === 2 ? `${a.name}: reiche Ernte` : a.name), h('span', {}, stufe.text)))),
    h('a', { class: 'text-knopf abzeichen-wo', href: '#/scheune' }, 'In der Scheune ansehen')
  );
}

// ---------- Runde ----------

// Aufgaben einer Station würfeln. nr: wievielte Aufgabe dieser Station in der Runde, ab 0.
export function aufgabenPlan(station) {
  if (!station.mischung) return Array.from({ length: aufgabenZahl(station) }, () => station);
  const paare = pflichtStationen(thema(station.themaId)).map((s) => ({ uebung: s.id, station: s, tippen: !!s.tippen }));
  return mischPlan(paare).map((p) => p.station);
}

export function aufgabenGeber(plan, k, hilfe) {
  const zahl = new Map();
  plan.forEach((s) => zahl.set(s.id, (zahl.get(s.id) || 0) + 1));
  const waehle = waehler(zahl);
  const nr = new Map();
  const speicher = new Map();
  return (station) => {
    const n = nr.get(station.id) || 0;
    nr.set(station.id, n + 1);
    if (!speicher.has(station.id)) speicher.set(station.id, {});
    const um = { hilfe, nr: n, anzahl: zahl.get(station.id), runde: speicher.get(station.id) };
    const erzeuge = () => station.neu(k, um);
    const a = station.tippen || station.reihe ? erzeuge() : waehle(station.id, erzeuge);
    if (!hilfe) return { ...a, tipp: null };
    return mitHilfe(a);
  };
}

// opt: { station, hilfe: mit Hilfe beginnen, ausThemen: aus dem Reiter „Themen“, zurueck() und zurueckText,
//        weiter(): was nach einer geschafften Runde als Nächstes kommt, { text, los } oder null }
export function starteStation(wurzel, opt) {
  const { station, zurueck, zurueckText = 'Zum Garten', weiter = null, hilfe = false, ausThemen = false } = opt;
  const k = { stimme: zustand().stimme || 'S' };
  audio();
  const plan = aufgabenPlan(station);
  const anzahl = plan.length;
  const gib = aufgabenGeber(plan, k, hilfe);
  let i = 0;
  let richtig = 0;
  let selbst = 0;
  let aufraeumen = null;
  let fussTaste = null;
  const ergebnisse = [];
  const fehler = [];

  const punkte = h('div', { class: 'fortschritt', 'aria-label': `Aufgabe 1 von ${anzahl}` }, ...plan.map(() => h('span', { class: 'fp' })));
  const schliessen = h('button', { class: 'icon-knopf', type: 'button', 'aria-label': 'Runde beenden' }, icon('schliessen'));
  const frage = h('button', { class: 'icon-knopf', type: 'button', 'aria-label': 'Kurz erklärt' }, icon('hilfe'));
  const body = h('div', { class: 'runde-body' });
  const fuss = h('footer', { class: 'runde-fuss', hidden: true, 'aria-live': 'polite' });
  const ueber = h('p', { class: 'runde-titel' }, station.mischung ? `Alles gemischt: ${thema(station.themaId).titel}` : station.titel, hilfe ? h('span', { class: 'runde-stufe' }, 'Mit Hilfe') : null);
  const seite = h('section', { class: 'runde lp-runde' }, h('header', { class: 'runde-kopf' }, schliessen, punkte, frage), ueber, body, fuss);
  wurzel.replaceChildren(seite);

  schliessen.addEventListener('click', async () => {
    if (i > 0 && i < anzahl && !(await bestaetigen('Runde beenden? Diese Runde wird nicht gezählt.', 'Beenden', 'Weiter üben'))) return;
    allesWeg();
    zurueck();
  });
  frage.addEventListener('click', () => {
    halt();
    wissenBlatt(mitWissen(plan[Math.min(i, anzahl - 1)]), k);
  });

  function allesWeg() {
    if (aufraeumen) aufraeumen();
    aufraeumen = null;
    if (fussTaste) document.removeEventListener('keydown', fussTaste);
    fussTaste = null;
    window.removeEventListener('resize', passeEin);
    seite.classList.remove(...ENG);
    halt();
  }

  // Passt die Seite nicht auf den Bildschirm, rückt sie zusammen. Reicht das nicht, wird zuletzt das Notenbild kleiner.
  function passeEin() {
    seite.classList.remove(...ENG);
    const huelle = body.querySelector(':scope > .noten-karte .noten-huelle, :scope > .lp-wissen .noten-huelle');
    if (huelle) huelle.style.width = '';
    const platz = parseFloat(getComputedStyle(seite).minHeight);
    const zuviel = () => seite.getBoundingClientRect().height - platz;
    for (const e of fuss.hidden ? ENG.slice(0, 1) : ENG) {
      if (zuviel() <= 0.1) return;
      seite.classList.add(e);
    }
    if (!huelle || !window.matchMedia('(max-width: 999px)').matches || zuviel() <= 0.1) return; // Breite wie in css/app.css
    const { width, height } = huelle.getBoundingClientRect();
    huelle.style.width = `${Math.floor(width * Math.max(0.6, 1 - (zuviel() + 1) / height))}px`;
  }

  function zeigeAufgabe() {
    allesWeg();
    body.replaceChildren();
    fuss.hidden = true;
    fuss.className = 'runde-fuss';
    punkte.setAttribute('aria-label', `Aufgabe ${i + 1} von ${anzahl}`);
    [...punkte.children].forEach((p, j) => p.classList.toggle('jetzt', j === i));
    if (station.mischung) body.append(h('p', { class: 'aufgabe-art' }, plan[i].titel));
    aufraeumen = zeigeArt(body, gib(plan[i]), fertig);
    passeEin();
    window.addEventListener('resize', passeEin);
    window.scrollTo({ top: 0 });
  }

  function fertig({ richtig: ok, text: t, titel = null, selbst: s = false, rueckblick = null }) {
    if (s) selbst++;
    else if (!ok) fehler.push({ ...(rueckblick || { frage: plan[i].titel }), text: t });
    ergebnisse.push(ok);
    if (ok) richtig++;
    punkte.children[i].classList.remove('jetzt');
    punkte.children[i].classList.add(ok ? 'gut' : 'schlecht');
    const knopf = h('button', { class: 'knopf haupt', type: 'button' }, i + 1 < anzahl ? 'Weiter' : 'Ergebnis');
    fuss.className = 'runde-fuss ' + (ok ? 'ist-richtig' : 'ist-falsch');
    fuss.replaceChildren(h('div', { class: 'fuss-text' }, h('strong', {}, titel || (ok ? LOB[Math.floor(Math.random() * LOB.length)] : 'Nicht ganz.')), t ? h('span', {}, ' ', text(t)) : null), knopf);
    fuss.hidden = false;
    passeEin();
    const naechste = () => {
      if (fussTaste) document.removeEventListener('keydown', fussTaste);
      fussTaste = null;
      i++;
      if (i < anzahl) zeigeAufgabe();
      else ende();
    };
    knopf.addEventListener('click', naechste);
    fussTaste = (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      naechste();
    };
    setTimeout(() => fussTaste && document.addEventListener('keydown', fussTaste), 150);
    knopf.focus({ preventScroll: true });
    const letztes = body.lastElementChild;
    if (letztes) {
      const verdeckt = letztes.getBoundingClientRect().bottom - (window.innerHeight - fuss.offsetHeight) + 8;
      if (verdeckt > 0) window.scrollBy({ top: verdeckt, behavior: 'smooth' });
    }
  }

  function ende() {
    allesWeg();
    const noetig = noetigeRichtige(anzahl);
    neueAbzeichen(); // früher Erreichtes still eintragen, damit unten nur steht, was aus dieser Runde kommt
    const danebenVorher = stationStand(station.id).daneben || 0;
    const { geschafft, neu } = ergebnisErfassen({ station: station.id, richtig, gesamt: anzahl });
    const abzeichen = neueAbzeichen({ stunde: new Date().getHours(), station: station.id, geschafft, danebenVorher });
    const stand = stationStand(station.id);
    const hilfeAnbieten = !geschafft && !station.freiwillig && !stand.geschafft && stand.daneben >= HILFE_AB;
    const nochmal = (mit) => () => starteStation(wurzel, { ...opt, hilfe: mit });
    let satz;
    if (geschafft) {
      satz = selbst === anzahl ? 'Du hast alles verglichen. Die Runde ist geschafft.' : neu ? (station.freiwillig ? 'Die freiwillige Station ist geschafft.' : 'Die Station ist geschafft.') : richtig === anzahl ? 'Alles richtig.' : 'Die Runde ist geschafft.';
      // Nur beim ersten Mal (BEWERTUNG.md, W10)
      const frei = neu && !ausThemen && !station.freiwillig && !station.mischung && freieZu(station).some((f) => stationSichtbar(f.id));
      if (frei && !zustand().einstellungen.freiwilligErklaert) {
        satz += ' Dazu gibt es jetzt freiwillige Übungen. Du findest sie, wenn du im Garten auf diese Station tippst.';
        aendere((z) => (z.einstellungen.freiwilligErklaert = true));
      }
    } else {
      satz = `Ab ${noetig} richtigen Antworten ist die Runde geschafft.`;
      if (stand.geschafft) satz += ' Was du schon geschafft hast, bleibt geschafft.';
      else if (hilfeAnbieten) satz += ' Möchtest du Hilfe? Dann gibt es weniger Antworten und zu jeder Aufgabe einen Tipp. Auch so zählt die Station als geschafft.';
      else satz += ' Versuch es gleich noch einmal.';
    }
    const knoepfe = [];
    const naechste = geschafft && weiter ? weiter() : null;
    if (hilfeAnbieten) {
      knoepfe.push(h('button', { class: 'knopf haupt', type: 'button', onclick: nochmal(true) }, 'Mit Hilfe üben'));
      knoepfe.push(h('button', { class: 'knopf zweit', type: 'button', onclick: nochmal(false) }, 'Noch einmal ohne Hilfe'));
    } else if (naechste) {
      knoepfe.push(h('button', { class: 'knopf haupt', type: 'button', onclick: naechste.los }, naechste.text));
      knoepfe.push(h('button', { class: 'knopf zweit', type: 'button', onclick: nochmal(hilfe && !geschafft) }, 'Noch einmal'));
    } else knoepfe.push(h('button', { class: 'knopf haupt', type: 'button', onclick: nochmal(hilfe && !geschafft) }, 'Noch einmal'));
    knoepfe.push(h('button', { class: 'knopf text', type: 'button', onclick: zurueck }, zurueckText));
    seite.replaceChildren(
      h(
        'div',
        { class: 'ergebnis' + (geschafft ? ' geschafft' : '') },
        h('p', { class: 'runde-titel' }, station.titel),
        h('h1', { class: 'ergebnis-zahl' }, selbst === anzahl ? `${anzahl} von ${anzahl}` : `${richtig} von ${anzahl}`),
        h('div', { class: 'ergebnis-punkte', 'aria-hidden': 'true' }, ...ergebnisse.map((ok) => h('span', { class: 'fp ' + (ok ? 'gut' : 'schlecht') }))),
        h('p', { class: 'ergebnis-satz' }, satz),
        abzeichen.length ? abzeichenEl(abzeichen) : null,
        h('div', { class: 'knopfspalte' }, ...knoepfe),
        fehler.length ? rueckblickEl(fehler, !geschafft) : null
      )
    );
    window.scrollTo({ top: 0 });
    seite.querySelector('.knopf.haupt').focus({ preventScroll: true });
  }

  const hatWissen = !station.mischung && wissenKarten(station, k).length > 0;
  if (hatWissen && !(zustand().plan.gesehen || {})[station.id]) {
    aendere((s) => (s.plan.gesehen[station.id] = true));
    window.addEventListener('resize', passeEin);
    zeigeWissen(body, station, k, zeigeAufgabe, passeEin);
  } else zeigeAufgabe();

  return allesWeg;
}

// Das „?“ zeigt bei freiwilligen Stationen auch die Erklärung der Pflichtstation, zu der sie gehören
export function mitWissen(station) {
  if (!station.freiwillig) return station;
  return { ...station, wissen: [...(station.wissen || []), ...(station.zuStation?.wissen || [])] };
}
