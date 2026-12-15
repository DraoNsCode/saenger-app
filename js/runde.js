// Eine Runde: mehrere Aufgaben hintereinander, Rückmeldung, Ergebnis.
import { hatTastatur, h, icon, text, blatt, bestaetigen } from './ui.js';
import { zeichne } from './noten.js';
import { audio, stopAlles } from './klang.js';
import { UEBUNGEN } from './uebungen/index.js';
import { STIMMEN } from './musik.js';
import { mischPlan, waehler } from './auswahl.js';
import { zustand, aendere, ergebnisErfassen, naechsteStation, stationSichtbar } from './speicher.js';
import { neueFunde } from './abzeichen.js';
import { noetigeRichtige, STUFEN_NAME, thema, station, freiwilligeZu, noetigeStationVon } from './lernweg.js';
import { beetAusschnitt } from '../garten/garten.js';
import { fundBild } from './views/abzeichen.js';

const LOB = ['Richtig.', 'Genau.', 'Stimmt.', 'Gut gemacht.'];

function waehleAus(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

// Station geschafft: das Beet der Station im Garten als runder Ausschnitt über der Zahl, dazu ein Satz (Farbwelt B,
// OPTIK.md „Stichprobe“, 07.12.2026). Bei einer freiwilligen Station ist es das Beet ihrer nötigen Station.
function beetZeigen(el, stationId) {
  const s = station(stationId);
  if (!s) return;
  const noetig = s.freiwillig ? noetigeStationVon(s) : s;
  if (!noetig) return;
  const geschafft = new Set(Object.entries(zustand().stationen || {}).filter(([, v]) => v && v.geschafft).map(([k]) => k));
  beetAusschnitt(new URL('../', import.meta.url).href, s.themaId, noetig.id, geschafft, 150)
    .then((b) => {
      if (!b || !el.isConnected) return;
      el.classList.add('mit-beet');
      el.style.setProperty('--beet', `url("${b.bild}")`);
      el.style.setProperty('--beet-lage', b.lage);
      el.style.setProperty('--beet-groesse', b.groesse);
      const satz =
        b.stufe === 2
          ? `Im Garten jetzt in voller Pracht: ${b.name}.`
          : `Im Garten treibt aus: ${b.name}.`;
      el.querySelector('.runde-titel').after(h('p', { class: 'beet-satz' }, satz));
    })
    .catch(() => {});
}

// Erklärung einer Übung (für das Blatt und vor der ersten Runde)
// Absätze sind Text oder { text, stufen, schluessel }: gezeigt wird nur, was zur Stufe und zum eigenen
// Schlüssel passt (BEWERTUNG.md, W6). Ohne Stufe (Reiter „Themen“) kommen alle Stufen.
export function absaetze(u, stufe, schluessel) {
  return u.erklaerung
    .filter((a) => typeof a === 'string' || ((!stufe || !a.stufen || a.stufen.includes(stufe)) && (!a.schluessel || a.schluessel === schluessel)))
    .map((a) => (typeof a === 'string' ? a : a.text));
}

export function erklaerungInhalt(u, stufe = null) {
  const k = { stimme: zustand().stimme || 'S' };
  const teile = [h('h2', { class: 'blatt-titel' }, u.titel)];
  // Ohne Stufe nicht doppelt: Absätze, die sich nur durch die Stufe unterscheiden, erscheinen einmal
  const liste = absaetze(u, stufe, STIMMEN[k.stimme].schluessel);
  liste.filter((a, i) => !liste.some((b, j) => j !== i && b.startsWith(a) && (b.length > a.length || j < i))).forEach((absatz) => teile.push(h('p', { class: 'erklaerung' }, text(absatz))));
  const box = h('div', { class: 'erklaerung-beispiele' });
  teile.push(box);
  const inhalt = h('div', { class: 'erklaerung-inhalt' }, ...teile);
  const beispiele = u.beispiel ? [].concat(u.beispiel(k)) : [];
  // Beispiele mit Beschriftung (text) stehen als kleine Karten nebeneinander, die Beschriftung darunter als Text:
  // So überlappt nichts, auch am Handy nicht (BEWERTUNG.md, W7)
  if (beispiele.length && beispiele.every((b) => b.text)) box.classList.add('raster');
  // Erst zeichnen, wenn das Element im Dokument ist
  requestAnimationFrame(() =>
    beispiele.forEach((b) => {
      const karte = h('div', { class: 'noten-karte klein' });
      const bild = h('div');
      karte.append(bild);
      if (b.text) karte.append(h('p', { class: 'beispiel-text' }, b.text));
      box.appendChild(karte);
      zeichne(bild, b.abc, { breite: b.breite || 220, scale: b.scale || 1.4, unten: b.text ? 4 : 18 });
    })
  );
  return inhalt;
}

export function zeigeErklaerung(u, stufe = null) {
  const tasten = u.tippen
    ? 'Mit Tastatur: Die Leertaste tippt, die Eingabetaste geht weiter.'
    : u.id === 'klavier'
      ? 'Mit Tastatur: Die Eingabetaste geht weiter.'
      : 'Mit Tastatur: Die Zifferntasten 1, 2, 3 … wählen eine Antwort, die Eingabetaste geht weiter.';
  blatt(h('div', { class: 'blatt-inhalt' }, erklaerungInhalt(u, stufe), hatTastatur() ? h('p', { class: 'frage-hinweis' }, tasten) : null));
}

// Rückblick auf der Ergebnisseite (BEWERTUNG.md, W3, Claudes Wahl vom 08.12.2026): die falsch beantworteten Aufgaben
// mit Notenbild, Lösung und Erklärung, dazu „Erklärung ansehen“. Nach einer misslungenen Runde aufgeklappt,
// nach einer geschafften zugeklappt. Selbsteinschätzungen beim Singen kommen nicht vor.
function rueckblickEl(fehler, { offen, gemischt }) {
  const zeichnen = [];
  const bild = (abc, { breite = 200, scale = 1.4, markiere = null } = {}) => {
    const karte = h('div', { class: 'noten-karte klein' });
    // Kleiner als in der Aufgabe, damit mehrere Aufgaben übersichtlich untereinander passen
    zeichnen.push(() => {
      zeichne(karte, abc, { breite, scale: Math.min(scale, 1.3) });
      if (markiere) markiere(karte);
    });
    return karte;
  };
  const eintraege = fehler.map((f) => {
    const li = h('li', { class: 'rueckblick-aufgabe' });
    if (gemischt) li.append(h('p', { class: 'aufgabe-art' }, f.u.titel));
    li.append(h('p', { class: 'rueckblick-frage' }, f.frage));
    if (f.abc) li.append(bild(f.abc, f));
    if (f.bildEl) li.append(f.bildEl());
    const l = f.loesung;
    if (l && l.abc) li.append(h('p', { class: 'rueckblick-loesung' }, 'Richtig ist dieses Bild', l.label ? `: ${l.label}` : ':'), bild(l.abc, l));
    else if (l) li.append(h('p', { class: 'rueckblick-loesung' }, 'Richtig: ', h('strong', {}, l.text ?? l.label)));
    if (f.text) li.append(h('p', { class: 'rueckblick-warum' }, text(f.text)));
    if (f.anhoeren) {
      li.append(
        h('button', { class: 'knopf zweit klein', type: 'button', onclick: () => { stopAlles(); f.anhoeren(); } }, icon('anhoeren', 20), 'Anhören')
      );
    }
    return li;
  });
  // „Erklärung ansehen“ je Übung, die falsche Aufgaben hatte
  const arten = [];
  fehler.forEach((f) => {
    if (!arten.some((x) => x.u === f.u && x.stufe === f.stufe)) arten.push(f);
  });
  const erklaeren = arten.map((f) =>
    h('button', { class: 'knopf zweit', type: 'button', onclick: () => zeigeErklaerung(f.u, f.stufe) }, arten.length > 1 ? `Erklärung: ${f.u.titel}` : 'Erklärung ansehen')
  );
  const anzahl = fehler.length === 1 ? 'eine Aufgabe' : `${fehler.length} Aufgaben`;
  const el = h(
    'details',
    { class: 'rueckblick', open: offen },
    h('summary', {}, `Das war noch schwierig (${anzahl})`),
    h('ol', { class: 'rueckblick-liste' }, ...eintraege),
    h('div', { class: 'knopfspalte' }, ...erklaeren)
  );
  // Notenbilder erst zeichnen, wenn sie sichtbar sind: abcjs misst die Schrift, das geht nur im sichtbaren Bild
  let gezeichnet = false;
  const zeichneAlle = () => {
    if (gezeichnet || !el.open || !el.isConnected) return;
    gezeichnet = true;
    zeichnen.forEach((z) => z());
  };
  el.addEventListener('toggle', zeichneAlle);
  requestAnimationFrame(zeichneAlle);
  return el;
}

// Auswahl-Aufgabe zeichnen
function auswahl(body, a, fertig) {
  let beantwortet = false;
  body.append(h('h2', { class: 'frage' }, a.frage));
  if (a.hinweis) body.append(h('p', { class: 'frage-hinweis' }, a.hinweis));
  if (a.bild) {
    const karte = h('div', { class: 'noten-karte' });
    body.append(karte);
    zeichne(karte, a.bild.abc, { breite: a.bild.breite, scale: a.bild.scale, rechts: a.bild.rechts });
    if (a.bild.markiere) a.bild.markiere(karte);
  }
  // Ein Bild, das kein Notenbild ist, etwa eine Klaviatur (Etappe 5)
  if (a.bildEl) body.append(a.bildEl());
  let klangTimer = null;
  if (a.klang) {
    const knopf = h('button', { class: 'knopf zweit anhoeren', type: 'button' }, icon('anhoeren', 22), 'Anhören');
    knopf.addEventListener('click', () => {
      stopAlles();
      a.klang();
    });
    body.append(knopf);
    if (a.klangAuto) klangTimer = setTimeout(() => a.klang(), 350);
  }
  const raster = h('div', { class: `optionen spalten-${a.spalten || 2}` });
  body.append(raster);
  const knoepfe = a.optionen.map((o, i) => {
    const b = h('button', { class: o.abc ? 'option mit-bild' : 'option', type: 'button', 'aria-keyshortcuts': String(i + 1) });
    raster.append(b);
    if (o.abc) {
      const n = h('div', { class: 'option-noten' });
      b.append(n);
      // Gleich lange Systeme, damit die Bilder bündig untereinander stehen (BEWERTUNG.md, W7)
      zeichne(n, o.abc, { breite: o.breite || 120, scale: o.scale || 1.2, strecken: !!o.strecken });
      b.setAttribute('aria-label', o.label || `Notenbild ${i + 1}`);
      if (o.label) b.append(h('span', { class: 'option-text' }, o.label));
    } else {
      b.append(h('span', { class: 'option-text' }, o.text));
    }
    b.addEventListener('click', () => waehle(b, o));
    return b;
  });

  function waehle(b, o) {
    if (beantwortet) return;
    beantwortet = true;
    const ok = o.wert === a.loesung;
    knoepfe.forEach((x) => x.setAttribute('aria-disabled', 'true'));
    raster.classList.add('beantwortet');
    b.classList.add(ok ? 'richtig' : 'falsch');
    if (!ok) {
      const i = a.optionen.findIndex((x) => x.wert === a.loesung);
      if (knoepfe[i]) knoepfe[i].classList.add('loesung');
    }
    if (a.nachher) {
      stopAlles();
      a.nachher();
    }
    fertig({
      richtig: ok,
      text: ok ? a.nachherText || null : a.warum,
      // Für den Rückblick auf der Ergebnisseite (BEWERTUNG.md, W3)
      rueckblick: {
        frage: a.frage,
        abc: a.bild?.abc,
        breite: a.bild?.breite,
        scale: a.bild?.scale,
        markiere: a.bild?.markiere,
        bildEl: a.bildEl,
        loesung: a.optionen.find((x) => x.wert === a.loesung),
        anhoeren: a.klang,
      },
    });
  }

  const taste = (e) => {
    if (beantwortet || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= knoepfe.length) {
      e.preventDefault();
      knoepfe[n - 1].click();
    }
  };
  document.addEventListener('keydown', taste);
  return () => {
    clearTimeout(klangTimer);
    document.removeEventListener('keydown', taste);
  };
}

// Plan der Aufgaben. Eine gemischte Runde nimmt ihre Aufgaben aus den nötigen Stationen der Etappe
// (paare: [{ uebung, stufe }], siehe mischungsPaare in lernweg.js). Jede Station kommt mindestens einmal vor,
// eine Tipp-Übung höchstens einmal (js/auswahl.js).
function plane(uebungIds, stufe, paare) {
  if (stufe !== 'gemischt') {
    const u = UEBUNGEN[uebungIds[0]];
    return Array.from({ length: u.aufgaben }, () => ({ u, stufe }));
  }
  const mitArt = paare.map((p) => ({ ...p, tippen: !!UEBUNGEN[p.uebung].tippen }));
  return mischPlan(mitArt).map((p) => ({ u: UEBUNGEN[p.uebung], stufe: p.stufe }));
}

// Eine Aufgabe soll auf den Bildschirm passen, ohne dass die Seite rollt (Daniel, 15.12.2026). Passt sie nicht, rückt sie
// stufenweise zusammen (css/app.css, „Zu wenig Platz“): zuerst kleinere Abstände, nach der Antwort auch ohne Hinweise und
// zuletzt ohne die Antworten, um die es nicht mehr geht.
const ENG = ['eng', 'enger', 'engst'];

export function starteRunde(wurzel, opt) {
  // ausThemen, zurueckText, naechster: Runden aus dem Reiter „Themen“ (Baustein J, js/app.js)
  const { titel, themaId, stationId = null, uebungen, paare = null, stufe, zurueck, weiter, ausThemen = false, zurueckText = null, naechster = null } = opt;
  const k = { stimme: zustand().stimme || 'S' };
  audio();
  const plan = plane(uebungen, stufe, paare);
  const anzahl = plan.length;
  const artVon = (p) => `${p.u.id}:${p.stufe}`;
  const jeArt = new Map();
  plan.forEach((p) => jeArt.set(artVon(p), (jeArt.get(artVon(p)) || 0) + 1));
  const waehleAufgabe = waehler(jeArt);
  let i = 0;
  let richtig = 0;
  let aufraeumen = null;
  let fussTaste = null;
  const ergebnisse = [];

  const punkte = h('div', { class: 'fortschritt', 'aria-label': `Aufgabe 1 von ${anzahl}` }, ...plan.map(() => h('span', { class: 'fp' })));
  const schliessen = h('button', { class: 'icon-knopf', type: 'button', 'aria-label': 'Runde beenden' }, icon('schliessen'));
  const hilfe = h('button', { class: 'icon-knopf', type: 'button', 'aria-label': 'Kurz erklärt' }, icon('hilfe'));
  const kopf = h('header', { class: 'runde-kopf' }, schliessen, punkte, hilfe);
  // Unter dem Titel steht, was die Station übt (10.12.2026), statt „Leicht“, „Mittel“ oder „Schwer“:
  // Die Stufen sind nur interne Schlüssel (README.md, „Stufen nach Inhalt“).
  const st = stationId ? station(stationId) : null;
  const inhalt = st && !st.mischung ? UEBUNGEN[st.uebung]?.stufen?.[st.stufe] : stufe === 'gemischt' ? 'Alle Übungen gemischt' : STUFEN_NAME[stufe];
  const ueber = h('p', { class: 'runde-titel' }, titel, inhalt && inhalt !== titel ? h('span', { class: 'runde-stufe' }, inhalt) : null);
  const body = h('div', { class: 'runde-body' });
  const fuss = h('footer', { class: 'runde-fuss', hidden: true, 'aria-live': 'polite' });
  const seite = h('section', { class: 'runde' }, kopf, ueber, body, fuss);
  wurzel.replaceChildren(seite);

  schliessen.addEventListener('click', async () => {
    if (i > 0 && i < anzahl) {
      const ja = await bestaetigen('Runde beenden? Diese Runde wird nicht gezählt.', 'Beenden', 'Weiter üben');
      if (!ja) return;
    }
    aufraeumenAlles();
    zurueck();
  });
  hilfe.addEventListener('click', () => {
    const u = plan[Math.min(i, anzahl - 1)].u;
    zeigeErklaerung(u, plan[Math.min(i, anzahl - 1)].stufe);
  });

  function aufraeumenAlles() {
    if (aufraeumen) aufraeumen();
    aufraeumen = null;
    if (fussTaste) document.removeEventListener('keydown', fussTaste);
    fussTaste = null;
    window.removeEventListener('resize', passeEin);
    seite.classList.remove(...ENG);
    stopAlles();
  }

  function passeEin() {
    seite.classList.remove(...ENG);
    const platz = parseFloat(getComputedStyle(seite).minHeight); // 100dvh in Pixeln, auch mit Bruchteilen
    for (const stufeEng of fuss.hidden ? ENG.slice(0, 1) : ENG) {
      if (seite.getBoundingClientRect().height <= platz + 0.1) return;
      seite.classList.add(stufeEng);
    }
  }

  function zeigeAufgabe() {
    aufraeumenAlles();
    body.replaceChildren();
    fuss.hidden = true;
    fuss.className = 'runde-fuss';
    punkte.setAttribute('aria-label', `Aufgabe ${i + 1} von ${anzahl}`);
    [...punkte.children].forEach((p, j) => p.classList.toggle('jetzt', j === i));
    const { u, stufe: s } = plan[i];
    if (stufe === 'gemischt') body.append(h('p', { class: 'aufgabe-art' }, u.titel));
    // Tipp-Übungen würfeln ihren Rhythmus selbst, alle anderen werden ausgewogen gewählt
    const a = u.tippen ? u.neu(s, k) : waehleAufgabe(artVon(plan[i]), () => u.neu(s, k));
    aufraeumen = a.eigene ? a.eigene(body, fertig) : auswahl(body, a, fertig);
    passeEin();
    window.addEventListener('resize', passeEin);
    window.scrollTo({ top: 0 });
  }

  let selbst = 0; // Aufgaben mit Selbsteinschätzung: Die App hat nichts geprüft
  const fehler = []; // falsch beantwortete Aufgaben für den Rückblick (BEWERTUNG.md, W3)
  function fertig({ richtig: ok, text: t, titel: ueberschrift = null, rueckblick = null }) {
    if (ueberschrift) selbst++;
    else if (!ok) fehler.push({ u: plan[i].u, stufe: plan[i].stufe, text: t, ...(rueckblick || { frage: plan[i].u.titel }) });
    ergebnisse.push(ok);
    if (ok) richtig++;
    punkte.children[i].classList.remove('jetzt');
    punkte.children[i].classList.add(ok ? 'gut' : 'schlecht');
    const knopf = h('button', { class: 'knopf haupt', type: 'button' }, i + 1 < anzahl ? 'Weiter' : 'Ergebnis');
    fuss.className = 'runde-fuss ' + (ok ? 'ist-richtig' : 'ist-falsch');
    fuss.replaceChildren(
      h('div', { class: 'fuss-text' }, h('strong', {}, ueberschrift || (ok ? waehleAus(LOB) : 'Nicht ganz.')), t ? h('span', {}, ' ', text(t)) : null),
      knopf
    );
    fuss.hidden = false;
    passeEin();
    knopf.addEventListener('click', weiterZurNaechsten);
    fussTaste = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        weiterZurNaechsten();
      }
    };
    setTimeout(() => {
      if (fussTaste) document.addEventListener('keydown', fussTaste);
    }, 150);
    knopf.focus({ preventScroll: true });
    // Passt es trotzdem nicht, klebt die Leiste unten über der Seite: so weit schieben, dass die letzte Antwort darüber steht.
    const letztes = body.lastElementChild;
    if (letztes) {
      const verdeckt = letztes.getBoundingClientRect().bottom - (window.innerHeight - fuss.offsetHeight) + 8;
      if (verdeckt > 0) window.scrollBy({ top: verdeckt, behavior: 'smooth' });
    }
  }

  function weiterZurNaechsten() {
    if (fussTaste) document.removeEventListener('keydown', fussTaste);
    fussTaste = null;
    i++;
    if (i < anzahl) zeigeAufgabe();
    else ende();
  }

  function ende() {
    aufraeumenAlles();
    const uebungId = stufe === 'gemischt' ? null : uebungen[0];
    const { geschafft, stationNeu } = ergebnisErfassen({ themaId, uebungId, stufe, stationId, richtig, gesamt: anzahl });
    const neu = neueFunde({ stunde: new Date().getHours(), stationId, themaId, geschafft, ausThemen });
    const naechste = naechsteStation();
    const noetig = noetigeRichtige(anzahl);
    const st = stationId ? station(stationId) : null;
    const freiwillig = !!(st && st.freiwillig);
    const neueFreiwillige = st && !freiwillig ? freiwilligeZu(st).filter((f) => stationSichtbar(f.id)) : [];
    let satz;
    if (stationNeu && ausThemen) satz = 'Das ist jetzt geschafft.';
    else if (stationNeu && freiwillig) satz = 'Die freiwillige Station ist geschafft.';
    else if (stationNeu) {
      satz = naechste ? 'Die Station ist geschafft. Die nächste ist jetzt offen.' : 'Die Station ist geschafft.';
      // Nur beim ersten Mal (BEWERTUNG.md, W10)
      if (neueFreiwillige.length && !zustand().einstellungen.freiwilligErklaert) {
        satz +=
          ' Zu manchen Stationen gibt es jetzt freiwillige Zusatzübungen. Du findest sie, wenn du auf dem Weg noch einmal auf die geschaffte Station tippst. Mit ihnen wächst dein Garten noch voller.';
        aendere((s) => (s.einstellungen.freiwilligErklaert = true));
      }
    } else if (geschafft) satz = selbst === anzahl ? 'Du hast alle Töne verglichen. Die Runde ist geschafft.' : richtig === anzahl ? 'Alles richtig.' : 'Die Runde ist geschafft.';
    else satz = `Ab ${noetig} richtigen Antworten ist die Runde geschafft. Versuch es gleich noch einmal.`;
    // Pflege (Baustein J): Eine Runde daneben nimmt nichts weg
    if (!geschafft && stationId && zustand().stationen[stationId]?.geschafft) satz += ' Was du schon geschafft hast, bleibt geschafft.';

    const knoepfe = [];
    const vorschlag = naechster ? naechster() : null;
    if (stationId && stationNeu && !freiwillig && naechste && weiter) {
      knoepfe.push(h('button', { class: 'knopf haupt', type: 'button', onclick: () => weiter(naechste) }, 'Nächste Station'));
      knoepfe.push(h('button', { class: 'knopf zweit', type: 'button', onclick: () => starteRunde(wurzel, opt) }, 'Nochmal'));
    } else if (stationId && !ausThemen && weiter && naechste && naechste.id !== stationId && zustand().stationen[stationId]?.geschafft) {
      knoepfe.push(h('button', { class: 'knopf haupt', type: 'button', onclick: () => weiter(naechste) }, `Weiter: ${naechste.titel}`));
      knoepfe.push(h('button', { class: 'knopf zweit', type: 'button', onclick: () => starteRunde(wurzel, opt) }, 'Nochmal'));
    } else if (vorschlag) {
      knoepfe.push(h('button', { class: 'knopf haupt', type: 'button', onclick: vorschlag }, 'Nächster Vorschlag'));
      knoepfe.push(h('button', { class: 'knopf zweit', type: 'button', onclick: () => starteRunde(wurzel, opt) }, 'Nochmal'));
    } else {
      knoepfe.push(h('button', { class: 'knopf haupt', type: 'button', onclick: () => starteRunde(wurzel, opt) }, 'Nochmal'));
    }
    knoepfe.push(h('button', { class: 'knopf text', type: 'button', onclick: zurueck }, zurueckText || (stationId ? 'Zum Weg' : 'Zum Thema')));

    // Neue Fundstücke für die Gartenscheune (Baustein F): Bild, Name, wofür
    const abz = neu.length
      ? h(
          'div',
          { class: 'neue-abzeichen' },
          h('h3', {}, neu.length === 1 ? 'Neues Fundstück' : 'Neue Fundstücke'),
          ...neu.map((n) =>
            h(
              'div',
              { class: 'abzeichen-neu' },
              fundBild(n.fund, 1),
              h('div', {}, h('strong', {}, n.fund.anzahl > 1 ? `${n.fund.name}, jetzt ${n.fund.anzahl === 2 ? 'zweimal' : 'dreimal'} im Regal` : n.fund.name), h('span', {}, n.stufe.text))
            )
          ),
          h('p', { class: 'abzeichen-wo' }, neu.length === 1 ? 'Du findest es unter „Ich“ bei den Fundstücken.' : 'Du findest sie unter „Ich“ bei den Fundstücken.')
        )
      : null;

    seite.replaceChildren(
      h(
        'div',
        { class: 'ergebnis' + (geschafft ? ' geschafft' : '') },
        h('p', { class: 'runde-titel' }, titel),
        h('h1', { class: 'ergebnis-zahl' }, selbst === anzahl ? `${anzahl} Töne verglichen` : `${richtig} von ${anzahl}`),
        h('div', { class: 'ergebnis-punkte', 'aria-hidden': 'true' }, ...ergebnisse.map((ok) => h('span', { class: 'fp ' + (ok ? 'gut' : 'schlecht') }))),
        h('p', { class: 'ergebnis-satz' }, satz),
        abz,
        h('div', { class: 'knopfspalte' }, ...knoepfe),
        fehler.length ? rueckblickEl(fehler, { offen: !geschafft, gemischt: stufe === 'gemischt' }) : null
      )
    );
    window.scrollTo({ top: 0 });
    seite.querySelector('.knopf.haupt').focus({ preventScroll: true });
    if (geschafft && stationId) beetZeigen(seite.querySelector('.ergebnis'), stationId);
  }

  // Vor der ersten Runde einer Übung: kurz erklären
  const erste = plan[0].u;
  const eigen = erste.erklaerung.some((a) => a.stufen?.includes(plan[0].stufe) && a.stufen.length === 1);
  const marke = eigen ? `${erste.id}:${plan[0].stufe}` : erste.id;
  if (stufe !== 'gemischt' && !zustand().gesehen[marke]) {
    aendere((s) => {
      s.gesehen[erste.id] = true;
      s.gesehen[marke] = true;
    });
    body.replaceChildren(
      erklaerungInhalt(erste, plan[0].stufe),
      h('button', { class: 'knopf haupt breit', type: 'button', onclick: zeigeAufgabe }, 'Los geht’s')
    );
    body.querySelector('.knopf.haupt').focus({ preventScroll: true });
  } else {
    zeigeAufgabe();
  }

  return aufraeumenAlles;
}
