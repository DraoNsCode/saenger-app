// Neuer Lernweg: So werden die Aufgaben bedient. Eine Aufgabe ist reine Daten (js/lernplan/themen/), hier entsteht
// daraus die Oberfläche. Gemeinsame Felder:
//   frage, hinweis, tipp (nur mit Hilfe), bild { abc, breite, scale, rechts, marke: [i], v }, klang (js/lernplan/spielen.js),
//   auto (false: nicht von selbst spielen), hoerText, vergleich [{ text, klang }],
//   optionen[].hoeren (so klingt diese Antwort: nach einer falschen Wahl stehen oben „Das Richtige“ und „Deine Wahl“),
//   gut / warum (Text nach richtiger / falscher Antwort), nachher (Klang nach der Antwort)
// Arten: wahl (Antworten als Text, Notenbild oder Klang), noten (im Notenbild antippen), beschriften (jeder Note eine
// Ziffer geben), taste (Klaviertaste), singen (selbst singen und vergleichen), dazu die Tipp-Arten in klopfen.js.
// Jede Art bekommt zwei Plätze (25.12.2026): oben die dunkle Bühne für die Frage und den Hörknopf, el das helle Blatt für
// Noten und Antworten.
import { h, icon, text } from '../ui.js';
import { zeichne, notenElemente } from '../noten.js';
import { audio, ton, jetzt } from '../klang.js';
import { spiele, halt, um } from './spielen.js';
import { NAMEN } from '../musik.js';
import { KLOPFARTEN } from './klopfen.js';

// ---------- gemeinsam ----------

export function notenKarte(el, bild) {
  const karte = h('div', { class: 'noten-karte lp-karte' });
  el.append(karte);
  zeichne(karte, bild.abc, { breite: bild.breite || 260, scale: bild.scale || 1.5, rechts: bild.rechts ?? 8, strecken: bild.strecken !== false });
  markiereBild(karte, bild);
  return karte;
}

export function markiereBild(karte, bild) {
  (bild.marke || []).forEach((m) => {
    const [v, i] = Array.isArray(m) ? m : [bild.v || 0, m];
    notenElemente(karte, v)[i]?.classList.add('markiert');
  });
}

function kopfteil(el, a) {
  el.append(h('h2', { class: 'frage' }, a.frage));
  if (a.hinweis) el.append(h('p', { class: 'frage-hinweis' }, text(a.hinweis)));
  if (a.tipp) el.append(h('p', { class: 'lp-tipp' }, h('strong', {}, 'Tipp: '), text(a.tipp)));
}

// Ein Knopf, hinter dem etwas klingt: immer mit dem orangen Kreis
export function hoerKnopf(beschriftung, fn, klasse = '') {
  return h('button', { class: `klang-knopf anhoeren ${klasse}`, type: 'button', onclick: fn }, h('span', { class: 'klang-kreis' }, icon('anhoeren', 22)), h('span', {}, beschriftung));
}

// Reihe mit „Noch einmal“ und den Vergleichsklängen
function hoerReihe(el, a, spieleHaupt) {
  const knoepfe = [];
  if (a.klang) knoepfe.push(hoerKnopf(a.hoerText || 'Noch einmal hören', spieleHaupt, 'lp-haupt-hoeren'));
  (a.vergleich || []).forEach((v) =>
    knoepfe.push(
      hoerKnopf(v.text, () => {
        halt();
        spiele(v.klang);
      })
    )
  );
  if (knoepfe.length) el.append(h('div', { class: 'lp-hoeren' }, ...knoepfe));
}

const VORLAUF = 0.6; // Sekunden, bis eine Aufgabe von selbst zu klingen beginnt

function spaeter(fn, sekunden = VORLAUF) {
  const t = setTimeout(fn, sekunden * 1000);
  return () => clearTimeout(t);
}

function rueckblickVon(a, mehr = {}) {
  return {
    frage: a.frage,
    bild: a.bild,
    klavier: a.klavier,
    anhoeren: a.klang || a.nachher ? () => spiele(a.nachher || a.klang) : null,
    ...mehr,
  };
}

// ---------- Klavier ----------

const SCHWARZ = new Set([1, 3, 6, 8, 10]);
const WEISS = { 0: 'c', 2: 'd', 4: 'e', 5: 'f', 7: 'g', 9: 'a', 11: 'h' };
const pc = (m) => ((m % 12) + 12) % 12;
export function schwarzeNamen(m) {
  const unten = WEISS[pc(m - 1)];
  const oben = WEISS[pc(m + 1)];
  return [unten + 'is', { h: 'b', e: 'es', a: 'as' }[oben] || oben + 'es'];
}

// { von, bis } in MIDI, beides weiße Tasten; an: hervorgehobene Tasten; namen: Namen auf den weißen Tasten zeigen
export function klavier({ von, bis, an = [], namen = false, beschriftet = {} }, beiTaste = null) {
  const weisse = [];
  const schwarze = [];
  for (let m = von; m <= bis; m++) (SCHWARZ.has(pc(m)) ? schwarze : weisse).push(m);
  const brett = h('div', {
    class: beiTaste ? 'optionen klaviatur mit-schwarz lp-klavier' : 'klaviatur bild lp-klavier',
    role: beiTaste ? 'group' : 'img',
    'aria-label': 'Klaviatur',
  });
  const knopf = (m, klasse, inhalt, name) => {
    const b = beiTaste
      ? h('button', { class: `taste ${klasse}`, type: 'button', 'aria-label': name }, inhalt)
      : h('div', { class: `taste ${klasse}` }, inhalt);
    b.dataset.midi = m;
    if (an.includes(m)) b.classList.add('markiert');
    if (beiTaste) b.addEventListener('click', () => beiTaste(m, b));
    brett.append(b);
    return b;
  };
  weisse.forEach((m, i) =>
    knopf(m, 'weiss', h('span', { class: 'tasten-name' + (namen || beschriftet[m] ? ' sichtbar' : '') }, beschriftet[m] || WEISS[pc(m)]), `Weiße Taste ${i + 1}`)
  );
  schwarze.forEach((m) => {
    const links = weisse.filter((w) => w < m).length;
    const b = knopf(m, 'schwarz', h('span', { class: 'tasten-name' }, beiTaste ? schwarzeNamen(m).join(' ') : ''), `Schwarze Taste rechts neben der weißen Taste ${links}`);
    b.style.left = `${(links / weisse.length) * 100}%`;
  });
  return brett;
}

// ---------- Auswahl ----------

const ERST = ['Erster', 'Zweiter', 'Dritter'];

function wahl(el, a, fertig, oben) {
  let beantwortet = false;
  const abbau = [];
  kopfteil(oben, a);
  const karte = a.bild ? notenKarte(el, a.bild) : null;
  if (a.klavier) el.append(klavier(a.klavier));
  const mitKlang = a.optionen.some((o) => o.klang);

  const knoepfe = [];
  const zeilen = [];
  const raster = h('div', { class: mitKlang ? 'optionen lp-klangwahl' : `optionen spalten-${a.spalten || 2}` });

  // Klingen die Antworten selbst, laufen sie der Reihe nach, und die klingende leuchtet
  const spieleHaupt = () => {
    halt();
    if (!mitKlang) return spiele(a.klang, { karte });
    const folge = [...(a.klang ? [{ klang: a.klang, pause: 0.9 }] : []), ...a.optionen.map((o) => ({ klang: o.klang, pause: 0.6, ohneBild: true }))];
    const ab = a.klang ? 1 : 0;
    spiele({ folge }, { karte, beiTeil: (n) => zeilen.forEach((z, i) => z.classList.toggle('klingt-gerade', n != null && i === n - ab)) });
  };
  hoerReihe(oben, mitKlang && !a.klang ? { ...a, klang: { folge: [] }, hoerText: a.hoerText || (a.optionen.length === 2 ? 'Beide noch einmal' : 'Alle noch einmal') } : a, spieleHaupt);
  el.append(raster);

  a.optionen.forEach((o, i) => {
    const b = h('button', { class: o.abc ? 'option mit-bild' : 'option', type: 'button', 'aria-keyshortcuts': String(i + 1) });
    if (o.klang) {
      const zeile = h(
        'div',
        { class: 'lp-klangzeile' },
        h(
          'button',
          {
            class: 'lp-klangknopf',
            type: 'button',
            'aria-label': `${o.text || ERST[i]} noch einmal hören`,
            onclick: () => {
              halt();
              zeilen.forEach((z) => z.classList.remove('klingt-gerade'));
              zeile.classList.add('klingt-gerade');
              const { ende } = spiele(o.klang);
              um(ende, () => zeile.classList.remove('klingt-gerade'));
            },
          },
          icon('anhoeren', 24)
        ),
        b
      );
      zeilen.push(zeile);
      raster.append(zeile);
    } else raster.append(b);
    if (o.abc) {
      const n = h('div', { class: 'option-noten' });
      b.append(n);
      zeichne(n, o.abc, { breite: o.breite || 170, scale: o.scale || 1.2, strecken: o.strecken !== false });
      b.setAttribute('aria-label', `Notenbild ${i + 1}`);
    } else b.append(h('span', { class: 'option-text' }, o.text || ERST[i]));
    b.addEventListener('click', () => waehle(b, o));
    knoepfe.push(b);
  });

  if ((a.klang || mitKlang) && a.auto !== false) abbau.push(spaeter(spieleHaupt));

  function waehle(b, o) {
    if (beantwortet) return;
    beantwortet = true;
    abbau.forEach((f) => f());
    halt();
    zeilen.forEach((z) => z.classList.remove('klingt-gerade'));
    const ok = o.wert === a.loesung;
    knoepfe.forEach((x) => x.setAttribute('aria-disabled', 'true'));
    raster.classList.add('beantwortet');
    b.classList.add(ok ? 'richtig' : 'falsch');
    const l = a.optionen.findIndex((x) => x.wert === a.loesung);
    if (!ok) knoepfe[l]?.classList.add('loesung');
    if (a.nachherKlavier) (karte || raster).after(klavier(a.nachherKlavier));
    if (a.nachher) {
      // Steht die Lösung als Notenbild unter den Antworten, leuchten dort die klingenden Noten
      const bildKarte = a.optionen[l]?.abc ? knoepfe[l] : karte;
      spiele(a.nachher, { karte: bildKarte });
    }
    const loes = a.optionen[l];
    // Den Unterschied hören: das Richtige und die eigene Wahl nebeneinander (BEWERTUNG.md, N4)
    if (!ok && o.hoeren && loes.hoeren) {
      const vergleiche = (text, x, knopf, klasse) => hoerKnopf(text, () => { halt(); spiele(x.hoeren, { karte: x.abc ? knopf : null }); }, klasse);
      oben.querySelector('.lp-haupt-hoeren')?.parentElement.replaceChildren(vergleiche('Das Richtige', loes, knoepfe[l], 'lp-das-richtige'), vergleiche('Deine Wahl', o, b, 'lp-deine-wahl'));
    }
    fertig({
      richtig: ok,
      text: ok ? a.gut || null : a.warum,
      rueckblick: rueckblickVon(a, {
        loesung: loes?.abc ? { abc: loes.abc, breite: loes.breite, scale: loes.scale } : { text: loes?.text || ERST[l] },
        klavier: a.nachherKlavier || a.klavier,
      }),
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
    abbau.forEach((f) => f());
    document.removeEventListener('keydown', taste);
  };
}

// ---------- Im Notenbild antippen ----------

// Notenköpfe einer Stimme mit ihrer Lage auf der Karte. i zählt Noten und Pausen, wie in js/lernplan/zeile.js.
function koepfe(karte, v) {
  const r0 = karte.getBoundingClientRect();
  return notenElemente(karte, v)
    .map((el, i) => {
      const kopf = [...el.querySelectorAll('[data-name]')].find((p) => /^[\^_=]*[A-Ga-g][,']*$/.test(p.getAttribute('data-name')));
      if (!kopf) return null;
      const r = kopf.getBoundingClientRect();
      const ganz = el.getBoundingClientRect();
      return { v, i, el, x: r.left + r.width / 2 - r0.left, y: r.top + r.height / 2 - r0.top, oben: ganz.top - r0.top, unten: ganz.bottom - r0.top, b: r.width };
    })
    .filter(Boolean);
}

// ziel: [i] oder [[v, i]]; gruppen: [[i …]] Noten, die zusammen angetippt werden (ein Schlag); nur: auf diese beschränken (Hilfe)
// v: Stimme im Bild; alleStimmen: jede Stimme lässt sich antippen; mehrere: mehr als eine Note suchen
// stopp: die Musik hält an, erst danach wird getippt
function noten(el, a, fertig, oben) {
  const abbau = [];
  const eigene = a.v || 0;
  const norm = (x) => (Array.isArray(x) ? x : [eigene, x]);
  const ziel = a.ziel.map(norm);
  const schluessel = ([v, i]) => `${v}:${i}`;
  const zielSatz = new Set(ziel.map(schluessel));
  let beantwortet = false;
  let frei = !a.stopp;
  const gewaehlt = new Map();

  kopfteil(oben, a);
  const karte = notenKarte(el, a.bild);
  karte.classList.add('antippbar');
  const status = a.stopp ? h('p', { class: 'tipp-status lp-status', 'aria-live': 'polite' }, 'Lies mit …') : null;
  if (status) el.append(status);
  const spieleHaupt = () => {
    halt();
    if (!a.stopp) return spiele(a.klang, { karte });
    frei = false;
    gewaehlt.clear();
    zeichneWahl();
    status.textContent = 'Lies mit …';
    const { ende } = spiele(a.klang);
    um(ende, () => {
      frei = true;
      status.textContent = a.danach || 'Tipp auf die Note, die du zuletzt gehört hast.';
    });
  };
  hoerReihe(oben, a, spieleHaupt);
  const weiter = h('button', { class: 'knopf haupt breit lp-fertig', type: 'button', disabled: true }, a.knopf || 'Fertig');
  el.append(weiter);
  if (a.klang && a.auto !== false) abbau.push(spaeter(spieleHaupt, a.stopp ? 1.4 : VORLAUF));

  const ebene = h('div', { class: 'lp-marken', 'aria-hidden': 'true' });
  karte.append(ebene);

  const alle = () => (a.alleStimmen ? [0, 1, 2, 3] : [eigene]).flatMap((v) => koepfe(karte, v));
  const erlaubt = (n) => !a.nur || a.nur.map(norm).map(schluessel).includes(schluessel([n.v, n.i])) || zielSatz.has(schluessel([n.v, n.i]));
  const gruppe = (n) => {
    const g = a.gruppen?.find((x) => x.includes(n.i));
    return g ? g.map((i) => [n.v, i]) : [[n.v, n.i]];
  };

  function marke(paare, klasse) {
    const lage = alle().filter((n) => paare.some((p) => schluessel(p) === schluessel([n.v, n.i])));
    if (!lage.length) return;
    const b = Math.max(lage[0].b, 12);
    const x0 = Math.min(...lage.map((n) => n.x)) - b * 1.1;
    const x1 = Math.max(...lage.map((n) => n.x)) + b * 1.1;
    const y0 = Math.min(...lage.map((n) => Math.min(n.oben, n.y - b))) - 4;
    const y1 = Math.max(...lage.map((n) => Math.max(n.y + b, a.alleStimmen || eigene ? n.y + b : n.unten))) + 4;
    ebene.append(h('span', { class: `lp-marke ${klasse}`, style: `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px` }));
  }
  function zeichneWahl() {
    ebene.replaceChildren();
    if (a.nur && !beantwortet) {
      const schon = new Set();
      [...a.nur.map(norm), ...ziel].forEach((p) => {
        if (schon.has(schluessel(p))) return;
        schon.add(schluessel(p));
        marke(gruppe({ v: p[0], i: p[1] }), 'moeglich');
      });
    }
    if (!beantwortet) gewaehlt.forEach((paare) => marke(paare, 'gewaehlt'));
    else {
      gewaehlt.forEach((paare) => marke(paare, paare.some((p) => zielSatz.has(schluessel(p))) ? 'richtig' : 'falsch'));
      ziel.forEach((p) => {
        const paare = gruppe({ v: p[0], i: p[1] });
        if (![...gewaehlt.values()].some((g) => g.some((q) => schluessel(q) === schluessel(p)))) marke(paare, 'loesung');
      });
    }
    weiter.disabled = beantwortet || !gewaehlt.size;
  }
  function nimm(n) {
    const paare = gruppe(n);
    const s = schluessel(paare[0]);
    if (a.mehrere) {
      if (gewaehlt.has(s)) gewaehlt.delete(s);
      else gewaehlt.set(s, paare);
    } else {
      gewaehlt.clear();
      gewaehlt.set(s, paare);
    }
    zeichneWahl();
  }

  karte.addEventListener('click', (e) => {
    if (beantwortet || !frei) return;
    const r0 = karte.getBoundingClientRect();
    const x = e.clientX - r0.left;
    const y = e.clientY - r0.top;
    const hoehe = a.alleStimmen ? 1 : 0.35; // bei einer Stimme zählt vor allem, wo man waagerecht tippt
    let beste = null;
    let abstand = 60;
    for (const n of alle().filter(erlaubt)) {
      const d = Math.hypot(n.x - x, (n.y - y) * hoehe);
      if (d < abstand) {
        abstand = d;
        beste = n;
      }
    }
    if (beste) nimm(beste);
  });

  const taste = (e) => {
    if (beantwortet || !frei || !['ArrowLeft', 'ArrowRight'].includes(e.key) || a.mehrere) return;
    e.preventDefault();
    const liste = alle().filter(erlaubt);
    const jetzige = [...gewaehlt.values()][0]?.[0];
    const j = jetzige ? liste.findIndex((n) => n.v === jetzige[0] && n.i === jetzige[1]) : -1;
    const n = liste[(j + (e.key === 'ArrowRight' ? 1 : -1) + liste.length) % liste.length];
    if (n) nimm(n);
  };
  document.addEventListener('keydown', taste);
  const neu = () => requestAnimationFrame(zeichneWahl); // erst wenn die Seite eingepasst ist (passeEin in runde.js)
  window.addEventListener('resize', neu);
  requestAnimationFrame(neu);

  weiter.addEventListener('click', () => {
    if (beantwortet) return;
    const getippt = [...gewaehlt.values()].flat();
    const treffer = new Set(getippt.map(schluessel).filter((s) => zielSatz.has(s)));
    // Bei Gruppen (ein Schlag aus mehreren Noten) reicht eine Note der Gruppe
    const falsch = [...gewaehlt.values()].filter((paare) => !paare.some((p) => zielSatz.has(schluessel(p))));
    const fehlt = ziel.filter((p) => !treffer.has(schluessel(p)) && !a.gruppen);
    const ok = !falsch.length && !fehlt.length && gewaehlt.size > 0;
    beantwortet = true;
    abbau.forEach((f) => f());
    halt();
    weiter.hidden = true;
    if (status) status.hidden = true;
    karte.classList.remove('antippbar');
    zeichneWahl();
    if (a.nachher) spiele(a.nachher, { karte });
    const erste = getippt[0];
    const warum = typeof a.warum === 'function' ? a.warum(erste, getippt) : a.warum;
    fertig({ richtig: ok, text: ok ? a.gut || null : warum, rueckblick: rueckblickVon(a, { bild: { ...a.bild, marke: ziel }, loesung: null }) });
    requestAnimationFrame(zeichneWahl); // die Karte kann gerade geschrumpft sein
  });

  return () => {
    abbau.forEach((f) => f());
    document.removeEventListener('keydown', taste);
    window.removeEventListener('resize', neu);
  };
}

// ---------- Jeder Note ihre Ziffer geben ----------

function beschriften(el, a, fertig, oben) {
  kopfteil(oben, a);
  const karte = notenKarte(el, a.bild);
  const ebene = h('div', { class: 'lp-marken' });
  karte.append(ebene);
  const tasten = h('div', { class: 'optionen lp-ziffern', role: 'group', 'aria-label': 'Ziffern' });
  el.append(tasten);
  let n = 0;
  let fehler = 0;
  const gesetzt = []; // [{ i, wert, ok }]
  const els = notenElemente(karte, 0);
  function zeichneEbene() {
    const lage = koepfe(karte, 0);
    const tief = Math.max(...lage.map((x) => x.unten));
    ebene.replaceChildren(
      ...gesetzt.map((g) => {
        const l = lage.find((x) => x.i === g.i);
        return h('span', { class: `lp-ziffer ${g.ok ? 'gut' : 'daneben'}`, style: `left:${l.x}px;top:${tief + 4}px` }, g.wert);
      })
    );
    els.forEach((e, i) => e.classList.toggle('markiert', n < a.stellen.length && i === a.stellen[n].i));
  }
  a.werte.forEach((w) => {
    const b = h('button', { class: 'option', type: 'button' }, w);
    b.dataset.wert = w;
    b.addEventListener('click', () => {
      if (n >= a.stellen.length) return;
      const s = a.stellen[n];
      const ok = w === s.wert;
      if (!ok) fehler++;
      ton(s.m, jetzt() + 0.02, 0.6);
      gesetzt.push({ i: s.i, wert: s.wert, ok });
      n++;
      zeichneEbene();
      if (n === a.stellen.length) {
        tasten.classList.add('beantwortet');
        tasten.querySelectorAll('button').forEach((x) => (x.disabled = true));
        window.removeEventListener('resize', zeichneEbene);
        spaeter(() => a.nachher && spiele(a.nachher, { karte }), 0.8);
        fertig({
          richtig: fehler <= (a.erlaubt || 0),
          text: fehler === 0 ? a.gut || null : `${fehler === 1 ? 'Eine Ziffer war' : `${fehler} Ziffern waren`} anders. Rot steht, was richtig gewesen wäre.${fehler <= (a.erlaubt || 0) ? '' : ` ${a.warum}`}`,
          rueckblick: rueckblickVon(a, { loesung: { text: a.stellen.map((x) => x.wert).join(' ') } }),
        });
        requestAnimationFrame(zeichneEbene);
      }
    });
    tasten.append(b);
  });
  audio();
  window.addEventListener('resize', zeichneEbene);
  requestAnimationFrame(zeichneEbene);
  return () => window.removeEventListener('resize', zeichneEbene);
}

// ---------- Klaviertaste ----------

// ziel: [midi …] alle richtigen Tasten; tasten: { von, bis }
function taste(el, a, fertig, oben) {
  let beantwortet = false;
  kopfteil(oben, a);
  if (a.bild) notenKarte(el, a.bild);
  const brett = klavier(a.tasten, (m, b) => {
    ton(m, jetzt() + 0.02, 0.9);
    if (beantwortet) return;
    beantwortet = true;
    const ok = a.ziel.includes(m);
    brett.classList.add('beantwortet');
    b.classList.add(ok ? 'richtig' : 'falsch');
    brett.querySelectorAll('.taste').forEach((x) => {
      if (a.ziel.includes(+x.dataset.midi) && x !== b) x.classList.add('loesung');
    });
    const name = SCHWARZ.has(pc(m)) ? schwarzeNamen(m).join(' oder ') : WEISS[pc(m)];
    fertig({
      richtig: ok,
      text: ok ? a.gut || null : `Das war die Taste ${name}. ${a.warum}`,
      rueckblick: rueckblickVon(a, { klavier: { ...a.tasten, an: a.ziel, namen: true }, loesung: { text: a.loesungText } }),
    });
  });
  el.append(brett);
  return () => {};
}

// ---------- Selbst singen ----------

// klang: was man vor dem Singen hört; nachher: zum Vergleichen. Die App prüft nichts, man schätzt sich selbst ein.
function singen(el, a, fertig, oben) {
  let beantwortet = false;
  kopfteil(oben, a);
  const karte = a.bild ? notenKarte(el, a.bild) : null;
  const abstopp = spaeter(() => spiele(a.klang, { karte: a.mitBild ? karte : null }));
  const antworten = h('div', { class: 'optionen spalten-2', role: 'group', 'aria-label': 'Wie war es?', hidden: true });
  const frage = h('p', { class: 'frage-hinweis', hidden: true }, a.trefferFrage || 'Hast du es getroffen?');
  const vergleichen = h(
    'button',
    {
      class: 'knopf haupt loesung-hoeren',
      type: 'button',
      onclick: () => {
        abstopp();
        halt();
        spiele(a.nachher, { karte });
        antworten.hidden = false;
        frage.hidden = false;
        vergleichen.classList.replace('haupt', 'zweit');
        vergleichen.textContent = 'Noch einmal vergleichen';
        window.dispatchEvent(new Event('resize')); // die Seite ist gewachsen: neu einpassen (passeEin in runde.js)
      },
    },
    'Vergleichen'
  );
  hoerReihe(oben, a, () => {
    abstopp();
    halt();
    spiele(a.klang, { karte: a.mitBild ? karte : null });
  });
  el.append(h('div', { class: 'singen-knoepfe' }, vergleichen), frage, antworten);
  const antwort = (getroffen) => {
    if (beantwortet) return;
    beantwortet = true;
    antworten.querySelectorAll('button').forEach((b) => (b.disabled = true));
    fertig({ richtig: true, selbst: true, titel: getroffen ? 'Schön.' : 'Gut verglichen.', text: getroffen ? null : 'Hör es dir noch einmal an und sing leise mit.' });
  };
  antworten.append(
    h('button', { class: 'option', type: 'button', onclick: () => antwort(true) }, h('span', { class: 'option-text' }, 'Getroffen')),
    h('button', { class: 'option', type: 'button', onclick: () => antwort(false) }, h('span', { class: 'option-text' }, 'Noch nicht'))
  );
  return abstopp;
}

export const ARTEN = { wahl, noten, beschriften, taste, singen, ...KLOPFARTEN };

// Eine Aufgabe zeigen, el: das Blatt, oben: die Bühne. Liefert die Funktion zum Aufräumen.
export function zeigeArt(el, a, fertig, oben) {
  document.dispatchEvent(new CustomEvent('lernplan:aufgabe', { detail: a })); // für den Klick-Test (pruefung/klicktest-uebungen.mjs)
  const abbau = ARTEN[a.art || 'wahl'](el, a, fertig, oben);
  return () => {
    if (abbau) abbau();
    halt();
  };
}

// Hilfe nach zwei misslungenen Runden (Daniel, 16.12.2026: „Ja, mit Hilfe“): weniger Antworten und ein Tipp.
// Der Tipp steht an der Aufgabe, die Auswahl wird hier kleiner. Tipp-Aufgaben richten ihre Hilfe selbst ein.
export function mitHilfe(a) {
  const b = { ...a };
  const zufaellig = (liste, n) => [...liste].sort(() => Math.random() - 0.5).slice(0, n);
  if ((a.art || 'wahl') === 'wahl' && a.optionen.length > 2) {
    const andere = a.optionen.filter((o) => o.wert !== a.loesung);
    const nah = a.naheliegend ? andere.filter((o) => a.naheliegend.includes(o.wert)) : andere;
    const bleiben = new Set([a.loesung, ...zufaellig(nah.length ? nah : andere, a.optionen.length > 4 ? 2 : 1).map((o) => o.wert)]);
    b.optionen = a.optionen.filter((o) => bleiben.has(o.wert));
    if (b.optionen.length < (a.spalten || 2)) b.spalten = b.optionen.length;
  }
  if (a.art === 'noten' && !a.nur && a.moeglich) {
    const ziele = new Set(a.ziel.map(String));
    b.nur = zufaellig(a.moeglich.filter((i) => !ziele.has(String(i))), 2);
  }
  return b;
}

export { NAMEN };
