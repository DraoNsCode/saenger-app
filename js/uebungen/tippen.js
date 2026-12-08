// Gemeinsamer Ablauf für Übungen, bei denen man im Takt tippt.
import { h, hatTastatur } from '../ui.js';
import { zeichne } from '../noten.js';
import { audio, klicks, stopAlles, zeitAusEreignis, sichtbarAb } from '../klang.js';

// Ein zweiter Tipper so kurz nach einem gewerteten ist ein Prellen des Fingers oder der Taste.
const PRELLEN = 0.1;
// Ein Tipper so nah an einem verfehlten Ziel ist ein ungenauer Tipper, kein zusätzlicher.
const UNGENAU = 0.3;

const median = (werte) => [...werte].sort((a, b) => a - b)[Math.floor(werte.length / 2)];

// Vergleicht getippte Zeiten mit den Zielzeiten. ende: Ende des letzten Takts.
// Ein kleiner gleichbleibender Versatz (z. B. durch Kopfhörer) wird herausgerechnet.
// Jeder zusätzliche Tipper bis zum Ende zählt (BEWERTUNG.md, K1).
export function vergleiche(ziele, taps, toleranz, ende) {
  const erstes = ziele[0];
  const letztes = ziele[ziele.length - 1];
  const schluss = ende ?? letztes + 0.8;
  const echte = [...taps].sort((a, b) => a - b).reduce((liste, t) => {
    if (!liste.length || t - liste[liste.length - 1] >= PRELLEN) liste.push(t);
    return liste;
  }, []);
  const abstand = (t) => ziele.reduce((beste, z) => (Math.abs(t - z) < Math.abs(beste) ? t - z : beste), Infinity);
  const abw = echte.map(abstand).filter((d) => Math.abs(d) < 0.3);
  let versatz = abw.length >= 3 ? median(abw) : 0;
  versatz = Math.max(-0.2, Math.min(0.2, versatz));
  // Was erst auf die nächste Eins nach dem Ende fällt, gehört nicht mehr dazu.
  const relevant = echte.filter((t) => t - versatz >= erstes - 0.35 && t - versatz <= schluss - 0.2);
  const benutzt = new Set();
  const treffer = ziele.map((z) => {
    let bi = -1;
    let bd = Infinity;
    relevant.forEach((t, i) => {
      if (benutzt.has(i)) return;
      const d = Math.abs(t - versatz - z);
      if (d < bd) {
        bd = d;
        bi = i;
      }
    });
    if (bi >= 0 && bd <= toleranz) {
      benutzt.add(bi);
      return true;
    }
    return false;
  });
  const rest = relevant.map((t, i) => ({ t: t - versatz, i })).filter((x) => !benutzt.has(x.i));
  ziele.forEach((z, zi) => {
    if (treffer[zi]) return;
    let k = -1;
    rest.forEach((x, i) => {
      if (Math.abs(x.t - z) <= UNGENAU && (k < 0 || Math.abs(x.t - z) < Math.abs(rest[k].t - z))) k = i;
    });
    if (k >= 0) rest.splice(k, 1);
  });

  // Gleichmäßig verschoben: genau so viele Tipper wie Ziele, alle etwa gleich weit daneben.
  let verschoben = null;
  const alle = echte.filter((t) => t >= erstes - 0.45 && t <= schluss + 0.35);
  if (alle.length === ziele.length && alle.length >= 2) {
    const d = alle.map((t, i) => t - ziele[i]);
    const m = median(d);
    if (Math.abs(m) > 0.12 && Math.abs(m) <= 0.6 && d.every((x) => Math.abs(x - m) <= 0.1)) verschoben = m;
  }
  return {
    treffer,
    anzahl: treffer.filter(Boolean).length,
    extra: rest.length,
    extraZeiten: rest.map((x) => x.t),
    versatz,
    verschoben,
  };
}

const HALTEN = {
  1: ['einer Viertel', ''],
  1.5: ['einer punktierten Viertel', ' und hältst dann anderthalb Schläge'],
  2: ['einer Halben', ' und hältst dann zwei Schläge'],
  3: ['einer punktierten Halben', ' und hältst dann drei Schläge'],
  4: ['einer Ganzen', ' und hältst dann vier Schläge'],
};

// Sagt, warum ein zusätzlicher Tipper falsch war. noten: [{ beginn, d (in Schlägen), pause }]
export function halteHinweis(zeiten, noten, start, sps) {
  for (const t of zeiten) {
    const schlag = (t - start) / sps;
    const n = noten.find((x) => schlag > x.beginn + 0.25 && schlag < x.beginn + x.d - 0.25);
    const pause = n ? n.pause : noten.some((x) => x.pause && Math.abs(schlag - x.beginn) <= 0.25);
    if (pause) return 'Bei einer Pause tippst du nicht.';
    if (n && HALTEN[n.d]) return `Bei ${HALTEN[n.d][0]} tippst du nur einmal${HALTEN[n.d][1]}.`;
  }
  return '';
}

// Die Rückmeldung zu einer Klopfaufgabe. klick: Läuft ein Klick mit? hinweis: Grund für zusätzliche Tipper.
export function tippText(e, richtig, wort, { klick = true, hinweis = '' } = {}) {
  if (!richtig && e.verschoben != null && e.anzahl < e.treffer.length) {
    const wann = e.verschoben > 0 ? 'spät' : 'früh';
    return `Du tippst gleichmäßig, aber etwas zu ${wann}. Tippe genau ${klick ? 'mit dem Klick' : 'auf den Schlag'}.`;
  }
  return trefferText(e, wort) + (e.extra > 0 && hinweis ? ` ${hinweis}` : '');
}

// cfg: { frage, hinweis, abc, breite, scale, tempo, takt, punkte (Anzahl Schlag-Punkte oder 0),
//        spiele(start) -> { ende, mitlesen: [{ zeit, index }] }, ziele(start) -> [Zeiten],
//        toleranz, bewerte(ergebnis) -> { richtig, text }, zeige(ergebnis, el), anhoeren() }
export function tippAufgabe(el, cfg, fertig) {
  const timer = [];
  let taps = [];
  let aktiv = false;

  const frage = h('h2', { class: 'frage' }, cfg.frage);
  const hinweis = cfg.hinweis ? h('p', { class: 'frage-hinweis' }, cfg.hinweis) : null;
  const karte = h('div', { class: 'noten-karte' });
  const punkte = cfg.punkte
    ? h('div', { class: 'schlag-punkte', 'aria-hidden': 'true' }, ...Array.from({ length: cfg.punkte }, () => h('span', { class: 'schlag-punkt' })))
    : null;
  const status = h('p', { class: 'tipp-status', 'aria-live': 'polite' }, 'Drück auf Start. Nach dem Einzählen tippst du mit.');
  const startKnopf = h('button', { class: 'knopf haupt breit' }, 'Start');
  const flaeche = h('button', { class: 'tipp-flaeche', disabled: true, 'aria-label': 'Tippen' }, h('span', {}, 'Hier tippen'), hatTastatur() ? h('small', {}, 'oder Leertaste') : null);
  const nachherReihe = h('div', { class: 'knopfreihe nachher' });

  el.append(frage);
  if (hinweis) el.append(hinweis);
  el.append(karte);
  if (punkte) karte.after(punkte);
  el.append(status, startKnopf, flaeche, nachherReihe);
  zeichne(karte, cfg.abc, { breite: cfg.breite || 260, scale: cfg.scale || 1.5 });
  const notenEls = [...karte.querySelectorAll('.abcjs-note, .abcjs-rest')];

  const tippen = (ev) => {
    if (!aktiv) return;
    taps.push(zeitAusEreignis(ev));
    flaeche.classList.add('gedrueckt');
    timer.push(setTimeout(() => flaeche.classList.remove('gedrueckt'), 90));
  };
  flaeche.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    tippen(e);
  });
  const taste = (e) => {
    if ((e.code === 'Space' || e.key === ' ') && !e.repeat) {
      if (aktiv) {
        e.preventDefault();
        tippen(e);
      }
    }
  };
  document.addEventListener('keydown', taste);

  const um = (audioZeit, fn) => {
    const ms = Math.max(0, sichtbarAb(audioZeit) - performance.now());
    timer.push(setTimeout(fn, ms));
  };

  startKnopf.addEventListener('click', () => {
    const c = audio();
    startKnopf.hidden = true;
    flaeche.disabled = false;
    taps = [];
    aktiv = true;
    flaeche.focus({ preventScroll: true });
    const sps = 60 / cfg.tempo;
    const t0 = c.currentTime + 0.3;
    const ein = klicks(t0, cfg.tempo, cfg.takt, cfg.takt);
    ein.forEach((t, i) => um(t, () => (status.innerHTML = `<span class="zaehlen">${i + 1}</span>`)));
    const beginn = t0 + cfg.takt * sps;
    const { ende, mitlesen = [] } = cfg.spiele(beginn);
    const ziele = cfg.ziele(beginn);
    um(beginn, () => (status.textContent = 'Jetzt mittippen'));
    mitlesen.forEach(({ zeit, index, punkt }) =>
      um(zeit, () => {
        if (index != null) {
          karte.querySelectorAll('.klingt').forEach((x) => x.classList.remove('klingt'));
          if (notenEls[index]) notenEls[index].classList.add('klingt');
        }
        if (punkte && punkt != null) {
          punkte.querySelectorAll('.an').forEach((x) => x.classList.remove('an'));
          const p = punkte.children[punkt];
          if (p) p.classList.add('an');
        }
      })
    );
    um(ende + 0.35, () => {
      aktiv = false;
      flaeche.disabled = true;
      karte.querySelectorAll('.klingt').forEach((x) => x.classList.remove('klingt'));
      if (punkte) punkte.querySelectorAll('.an').forEach((x) => x.classList.remove('an'));
      const ergebnis = { ...vergleiche(ziele, taps, cfg.toleranz, ende), start: beginn };
      cfg.zeige(ergebnis, { karte, punkte, notenEls });
      const { richtig, text } = cfg.bewerte(ergebnis);
      status.textContent = '';
      if (cfg.anhoeren) {
        nachherReihe.append(
          h('button', { class: 'knopf zweit', onclick: () => cfg.anhoeren() }, 'Richtig anhören')
        );
      }
      // Für den Rückblick auf der Ergebnisseite (BEWERTUNG.md, W3)
      fertig({ richtig, text, rueckblick: { frage: cfg.frage, abc: cfg.abc, breite: cfg.breite || 260, scale: cfg.scale || 1.5, anhoeren: cfg.anhoeren } });
    });
  });

  return () => {
    aktiv = false;
    timer.forEach(clearTimeout);
    document.removeEventListener('keydown', taste);
    stopAlles();
  };
}

// Zählt Treffer als Text
function trefferText(e, wort) {
  const gesamt = e.treffer.length;
  let t = `${e.anzahl} von ${gesamt} ${wort} getroffen.`;
  if (e.extra > 0) t += e.extra === 1 ? ' Einmal zu viel getippt.' : ` ${e.extra}-mal zu viel getippt.`;
  return t;
}
