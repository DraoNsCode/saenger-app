// Aufgaben, bei denen man im Takt tippt. Alle haben dieselbe Bedienung: eine einzige große Fläche.
// Antippen startet, dann zählt die App ein, dann tippt man auf dieselbe Fläche (Daniel, 16.12.2026, zu „Im Schlag
// bleiben“: „Die Übung muss vereinfacht werden, es ist zu viel drum herum“). Danach ein Satz Rückmeldung.
//   schlag:  bei jedem Schlag einmal tippen, auch wenn es still wird. { anzahl, still: [von, bis) in Schlägen }
//   klopfen: den Rhythmus im Bild klopfen. { ziele: [Viertel], noten: [{ beginn, d, pause }], dauer }
//   einsatz: einmal tippen, wenn man einsetzt. { ziel: Viertel, ziffer: 'die 1' }
//   halten:  den Finger so lange auflegen, wie der Ton dauert. { toene: [{ t, d, m, i }], dauer }
// klang: siehe js/lernplan/spielen.js. zaehlen: die Fläche zählt mit (Hilfe).
import { h, icon, text, hatTastatur } from '../ui.js';
import { zeichne, notenElemente } from '../noten.js';
import { audio, zeitAusEreignis, ton, kanal, ausblenden, jetzt } from '../klang.js';
import { vergleiche, halteHinweis } from './tippen.js';
import { spiele, halt, um } from './spielen.js';

// oben: die dunkle Bühne für die Frage, el: das helle Blatt für Noten und Fläche
function buehne(el, oben, a, { sagt, waehrend, fertigIn, beiEnde, druck = null }) {
  oben.append(h('h2', { class: 'frage' }, a.frage));
  if (a.hinweis) oben.append(h('p', { class: 'frage-hinweis' }, text(a.hinweis)));
  if (a.tipp) oben.append(h('p', { class: 'lp-tipp' }, h('strong', {}, 'Tipp: '), text(a.tipp)));
  let karte = null;
  if (a.bild) {
    karte = h('div', { class: 'noten-karte lp-karte' });
    el.append(karte);
    zeichne(karte, a.bild.abc, { breite: a.bild.breite || 280, scale: a.bild.scale || 1.4, rechts: a.bild.rechts ?? 8, strecken: true });
    (a.bild.marke || []).forEach((i) => notenElemente(karte, a.bild.v || 0)[i]?.classList.add('markiert'));
  }
  const gross = h('strong', {}, 'Start');
  const klein = h('small', {}, a.startText || 'Antippen, dann zählt die App ein');
  const flaeche = h('button', { class: 'tipp-flaeche lp-flaeche', type: 'button' }, gross, klein);
  el.append(flaeche);
  const nachher = h('div', { class: 'lp-hoeren' });
  el.append(nachher);

  let lauf = null;
  let vorbei = false;
  const zeige = (g, k = '', zahl = false) => {
    gross.textContent = g;
    gross.classList.toggle('zahl', zahl);
    klein.textContent = k;
  };

  function los() {
    if (lauf || vorbei) return;
    const c = audio();
    const k = a.klang;
    const schlag = ((k.schlag || 1) * 60) / (k.tempo || 80);
    const takt = k.takt || 4;
    const ein = k.ein || 4;
    const t0 = c.currentTime + 0.35;
    flaeche.classList.add('laeuft');
    lauf = { tipps: [], enden: [], beginn: t0 + ein * schlag, schlag, sps: 60 / (k.tempo || 80) };
    for (let i = 0; i < ein; i++) um(t0 + i * schlag, () => zeige(String((i % takt) + 1), 'Hör zu', true));
    spiele(k, { start: t0, karte: a.mitlesen ? karte : null });
    const dauer = fertigIn(lauf);
    const schlaege = Math.ceil(dauer / schlag - 1e-6);
    for (let i = 0; i < schlaege; i++) {
      um(lauf.beginn + i * schlag, () => {
        const s = waehrend(i);
        if (a.zaehlen) zeige(String(((ein + i) % takt) + 1), s, true);
        else zeige(s);
        if (a.pulsieren) {
          flaeche.classList.remove('puls');
          void flaeche.offsetWidth;
          flaeche.classList.add('puls');
        }
      });
    }
    um(lauf.beginn + dauer + 0.35, ende);
  }

  function ende() {
    const l = lauf;
    lauf = null;
    vorbei = true;
    flaeche.classList.remove('laeuft', 'gedrueckt', 'puls');
    flaeche.disabled = true;
    flaeche.hidden = true;
    const e = beiEnde(l, { karte, els: karte ? notenElemente(karte, a.bild.v || 0) : [] });
    if (a.nachher) {
      const knopf = h('button', { class: 'klang-knopf anhoeren', type: 'button' }, h('span', { class: 'klang-kreis' }, icon('anhoeren', 22)), h('span', {}, a.nachherText || 'So klingt es richtig'));
      knopf.addEventListener('click', () => {
        halt();
        spiele(a.nachher, { karte });
      });
      nachher.append(knopf);
      if (a.gleichHoeren) spiele(a.nachher, { karte });
    }
    sagt({ ...e, rueckblick: { frage: a.frage, bild: a.bild, anhoeren: a.nachher ? () => spiele(a.nachher) : null, loesung: null } });
  }

  const ab = (ev) => {
    if (!lauf) return;
    const t = zeitAusEreignis(ev);
    lauf.tipps.push(t);
    flaeche.classList.add('gedrueckt');
    if (druck) druck.ab(lauf, t);
  };
  const auf = (ev) => {
    if (!lauf || !flaeche.classList.contains('gedrueckt')) return;
    lauf.enden.push(zeitAusEreignis(ev));
    flaeche.classList.remove('gedrueckt');
    if (druck) druck.auf();
  };
  // Der Start braucht einen ganzen Tipp, damit er nicht schon als Schlag zählt
  flaeche.addEventListener('click', () => los());
  flaeche.addEventListener('pointerdown', (e) => {
    if (!lauf) return;
    e.preventDefault();
    try {
      flaeche.setPointerCapture(e.pointerId);
    } catch (f) {
      /* nicht nötig */
    }
    ab(e);
  });
  for (const art of ['pointerup', 'pointercancel']) flaeche.addEventListener(art, auf);
  flaeche.addEventListener('contextmenu', (e) => e.preventDefault());
  const unten = (e) => {
    if (!lauf || (e.key !== ' ' && e.key !== 'Enter')) return;
    e.preventDefault();
    if (!e.repeat) ab(e);
  };
  const taste = (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (lauf) e.preventDefault();
    auf(e);
  };
  document.addEventListener('keydown', unten);
  document.addEventListener('keyup', taste);
  if (hatTastatur()) klein.textContent += '. Mit Tastatur: Leertaste';
  return () => {
    lauf = null;
    vorbei = true;
    document.removeEventListener('keydown', unten);
    document.removeEventListener('keyup', taste);
  };
}

const median = (w) => [...w].sort((x, y) => x - y)[Math.floor(w.length / 2)];

// „Im Schlag bleiben“: Die Tipps zählen der Reihe nach, nicht nach dem nächsten Schlag. Sonst sähe schneller aus wie langsamer.
// tipps in Sekunden ab dem ersten Schlag, s: Sekunden je Schlag
export function schlagUrteil(tipps, { s, anzahl, still }) {
  const t = tipps.filter((x) => x > -0.45 * s).sort((x, y) => x - y);
  const [ab, bis] = still || [anzahl, anzahl];
  if (t.length < 3) return { richtig: false, text: 'Tipp bei jedem Schlag einmal auf die Fläche.' };
  if (t.length > anzahl + 2) return { richtig: false, text: 'Das war zu oft. Tipp nur einmal je Schlag.' };
  if (still && t.filter((x) => x > (ab - 0.5) * s && x < (bis - 0.5) * s).length < bis - ab - 1) return { richtig: false, text: 'Tipp auch in der Stille weiter.' };
  if (t.length < anzahl - 2) return { richtig: false, text: 'Du hast Schläge ausgelassen.' };
  const k0 = Math.round(t[0] / s);
  const weg = t.map((x, i) => x - (k0 + i) * s);
  const vorher = weg.slice(0, Math.max(2, ab - k0));
  const versatz = median(vorher);
  // Wer gleichmäßig etwas vor oder nach dem Schlag tippt, ist trotzdem im Schlag (Verzögerung des Geräts)
  if (Math.abs(versatz) > 0.28 * s || vorher.some((x) => Math.abs(x - versatz) > 0.27 * s))
    return { richtig: false, text: still ? 'Schon vor der Stille warst du neben dem Schlag. Tipp so gleichmäßig weiter, wie eingezählt wird.' : 'Das war noch ungleichmäßig. Tipp so gleichmäßig weiter, wie eingezählt wird.' };
  if (!still) {
    const schluss = weg[weg.length - 1] - versatz;
    if (Math.abs(schluss) <= 0.3 * s) return { richtig: true, text: 'Du bist im Schlag geblieben.' };
    return { richtig: false, text: schluss < 0 ? 'Du bist schneller geworden.' : 'Du bist langsamer geworden.' };
  }
  const danach = (weg[bis - k0] ?? weg[weg.length - 1]) - versatz;
  const grenze = 0.28 * s;
  if (Math.abs(danach) <= grenze) return { richtig: true, text: 'Du bist im Schlag geblieben.' };
  return { richtig: false, text: danach < 0 ? 'In der Stille bist du schneller geworden.' : 'In der Stille bist du langsamer geworden.' };
}

function schlag(el, a, fertig, oben) {
  const still = a.still;
  return buehne(el, oben, { startText: 'Antippen, dann hörst du erst nur zu', ...a }, {
    sagt: fertig,
    waehrend: (i) => (still && i >= still[0] && i < still[1] ? 'Still. Tipp weiter!' : 'Tipp mit!'),
    fertigIn: (l) => a.anzahl * l.schlag,
    beiEnde: (l) => schlagUrteil(l.tipps.map((t) => t - l.beginn), { s: l.schlag, anzahl: a.anzahl, still }),
  });
}

export function klopfUrteil(e, { n, hinweis = '' }) {
  const richtig = e.anzahl >= Math.ceil(n * 0.8) && e.extra <= (n >= 8 ? 1 : 0);
  if (richtig) return { richtig, text: e.anzahl === n && !e.extra ? 'Jede Note hat gepasst.' : 'Fast jede Note hat gepasst.' };
  if (e.verschoben != null) return { richtig, text: `Du klopfst gleichmäßig, aber etwas zu ${e.verschoben > 0 ? 'spät' : 'früh'}. Klopf genau mit dem Schlag.` };
  if (e.getippt === 0) return { richtig, text: 'Klopf für jede Note einmal auf die Fläche.' };
  if (e.extra > 0) return { richtig, text: hinweis || 'Du hast öfter geklopft, als Noten dastehen.' };
  return { richtig, text: 'Rot sind die Noten, die noch nicht gepasst haben.' };
}

function klopfen(el, a, fertig, oben) {
  return buehne(el, oben, a, {
    sagt: fertig,
    waehrend: () => (a.zaehlen ? 'Klopf mit' : a.ohneSchlag ? 'Klopf weiter!' : 'Klopf!'),
    fertigIn: (l) => a.dauer * l.sps,
    beiEnde: (l, { els }) => {
      const ziele = a.ziele.map((z) => l.beginn + z * l.sps);
      const e = vergleiche(ziele, l.tipps, a.toleranz || 0.15, l.beginn + a.dauer * l.sps);
      a.stellen.forEach((i, n) => els[i]?.classList.add(e.treffer[n] ? 'treffer' : 'daneben'));
      const hinweis = halteHinweis(e.extraZeiten, a.noten, l.beginn, l.sps).replace(/tippst/g, 'klopfst');
      return klopfUrteil({ ...e, getippt: l.tipps.filter((t) => t > l.beginn - 0.4).length }, { n: ziele.length, hinweis });
    },
  });
}

// Einmal tippen, wenn man einsetzt. diff in Schlägen: negativ = zu früh
export function einsatzUrteil(diff, { wo }) {
  if (diff == null) return { richtig: false, text: `Du hast nicht getippt. Dein Ton kam auf ${wo}.` };
  if (Math.abs(diff) <= 0.3) return { richtig: true, text: `Genau auf ${wo}.` };
  const n = Math.round(Math.abs(diff));
  const richtung = diff < 0 ? 'früh' : 'spät';
  if (n < 1) return { richtig: false, text: `Knapp: Du warst etwas zu ${richtung}. Dein Ton kam auf ${wo}.` };
  return { richtig: false, text: `Du warst ${n === 1 ? 'einen Schlag' : `${n} Schläge`} zu ${richtung}. Dein Ton kam auf ${wo}.` };
}

function einsatz(el, a, fertig, oben) {
  return buehne(el, oben, a, {
    sagt: fertig,
    waehrend: () => 'Zähl mit',
    fertigIn: (l) => a.ziel * l.sps + 1.5 * l.schlag,
    beiEnde: (l, { els }) => {
      // Der erste Tipp nach dem Einzählen gilt
      const t = l.tipps.find((x) => x > l.beginn - 0.3 * l.schlag);
      const diff = t == null ? null : (t - 0.03 - (l.beginn + a.ziel * l.sps)) / l.schlag;
      els.at(a.stelle)?.classList.add('treffer');
      return einsatzUrteil(diff, a);
    },
  });
}

const ZAHL = ['ersten', 'zweiten', 'dritten', 'vierten', 'fünften', 'sechsten'];

// Jeden Ton so lange halten, wie er dasteht. drucke: [[ab, auf]] in Sekunden ab der ersten Note, s: Sekunden je Viertel
export function halteUrteil(drucke, toene, s) {
  const ergebnisse = toene.map((z) => {
    const d = drucke.find(([ab]) => Math.abs(ab - z.t * s) < Math.min(0.6 * s, 0.45));
    if (!d) return 'fehlt';
    const weg = d[1] - (z.t + z.d) * s;
    if (Math.abs(weg) <= 0.36 * s) return 'gut';
    return weg < 0 ? 'kurz' : 'lang';
  });
  const i = ergebnisse.findIndex((x) => x !== 'gut');
  if (i < 0) return { ergebnisse, richtig: true, text: 'Jeder Ton war richtig lang.' };
  const zaehle = `Er dauert ${toene[i].d === 1 ? 'einen Schlag' : `${toene[i].d} Schläge`}.`;
  const text = {
    fehlt: `Beim ${ZAHL[i]} Ton hast du nicht rechtzeitig gedrückt.`,
    kurz: `Den ${ZAHL[i]} Ton hast du zu früh losgelassen. ${zaehle}`,
    lang: `Den ${ZAHL[i]} Ton hast du zu lang gehalten. ${zaehle}`,
  }[ergebnisse[i]];
  return { ergebnisse, richtig: false, text };
}

function halten(el, a, fertig, oben) {
  let regler = null;
  const loslassen = () => {
    if (regler) ausblenden(regler);
    regler = null;
  };
  const abbau = buehne(el, oben, a, {
    sagt: fertig,
    waehrend: (i) => {
      // Nur mit Hilfe sagt die Fläche, wann man hält und wann man loslässt
      const n = a.toene.find((x) => i >= x.t && i < x.t + x.d);
      return a.zaehlen ? (n ? 'Halten' : 'Loslassen') : 'Jetzt du';
    },
    fertigIn: (l) => a.dauer * l.sps,
    beiEnde: (l, { els }) => {
      loslassen();
      const drucke = l.tipps.map((t, i) => [t - l.beginn, (l.enden[i] ?? l.beginn + (a.dauer + 2) * l.sps) - l.beginn]);
      const e = halteUrteil(drucke, a.toene, l.sps);
      a.toene.forEach((n, i) => els[n.i]?.classList.add(e.ergebnisse[i] === 'gut' ? 'treffer' : 'daneben'));
      return e;
    },
    druck: {
      // Solange der Finger liegt, klingt der Ton
      ab(l, t) {
        loslassen();
        const jetztSchlag = (t - l.beginn) / l.sps;
        const n = a.toene.reduce((b, x) => (Math.abs(x.t - jetztSchlag) < Math.abs(b.t - jetztSchlag) ? x : b), a.toene[0]);
        regler = kanal(1);
        ton(n.m, jetzt() + 0.01, 8, { art: 'orgel', staerke: 0.5, ziel: regler });
      },
      auf: loslassen,
    },
  });
  return () => {
    loslassen();
    abbau();
  };
}

export const KLOPFARTEN = { schlag, klopfen, einsatz, halten };
