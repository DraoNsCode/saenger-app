// Ein Chorlied: Noten ansehen und dabei anhören (Daniel, 08.12.2026: in derselben Ansicht).
// Die Noten zeichnet js/lieder/noten.js mit PDF.js. Mitlaufender Takt (Daniel, 08.12.2026): Der klingende Takt ist markiert,
// Antippen eines Takts spielt ab dort, „Start“ beginnt danach wieder dort. Nur bei Liedern mit Lage der Takte (takte[].r).
// Aufbau (Claudes Wahl, 23.12.2026, ENTSCHEIDUNGEN.md „Lieder-Bereich“): Ein schmaler Kopf bleibt oben stehen, die
// Abspielleiste unten, dazwischen nur Noten. Alles, was man beim Üben ständig braucht, steht offen in der Leiste: was man
// hört, wo man ist, Start, Einsatzton, eine Stelle wiederholen, Tempo. Selteneres (andere Stimme, Klavier, Tipps) liegt
// hinter „Stimme“. Ab 960 Punkten Breite steht beides rechts neben den Noten.
import { h, icon, blatt } from '../ui.js';
import { zustand } from '../speicher.js';
import { stopAlles, audio, ton, akkord } from '../klang.js';
import { lieder, klang, noten as notenLaden, meldung } from '../konto.js';
import { plane, stellen, einsatz, hatLage, stelleFuer, stelleAus, stelleBei, sprungUm } from '../lieder/plan.js';
import { spieleLied } from '../lieder/abspielen.js';
import { notenAnsicht } from '../lieder/noten.js';
import { merkeGeoeffnet, liedWahl, merkeWahl } from '../lieder/merken.js';
import { mischungFuer } from '../lieder/mischung.js';
import { wachHalten } from '../lieder/wach.js';
import { playerName, playerText, zeigePlayer, playerPause, playerWeg } from '../player.js';
import { sternKnopf, fehlerBehandeln } from './lieder.js';

const zurueckZurListe = () => h('a', { class: 'lied-zurueck', href: '#/ueben/lieder', 'aria-label': 'Zurück zu den Chorliedern' }, icon('zurueck', 26));

export function zeigeLied(wurzel, id) {
  const status = h('p', { class: 'sb-status' }, 'Lied wird geladen …');
  const platz = h('ul', { class: 'lied-fehler' });
  wurzel.replaceChildren(h('section', { class: 'seite lied-seite' }, h('header', { class: 'lied-kopf' }, zurueckZurListe()), status, platz));
  let aufraeumen = null;
  let weg = false;
  lieder()
    .then(async (d) => {
      const lied = d.lieder.find((l) => String(l.id) === String(id));
      if (!lied) {
        status.textContent = 'Dieses Lied gibt es nicht (mehr).';
        return;
      }
      merkeGeoeffnet(lied.kennung); // vor dem Laden, damit es auf dem Gerät bleibt (js/lieder/geraet.js)
      let klangFehler = null;
      const k = lied.anhoeren
        ? await klang(lied.kennung).catch((e) => {
            // Sind die Noten da, zeigt die Seite wenigstens sie
            if (e.art === 'anmelden' || (d.vomGeraet && !lied.aufGeraet)) throw e;
            klangFehler = e;
            return null;
          })
        : null;
      if (weg) return;
      aufraeumen = liedSeite(wurzel, lied, k, klangFehler && { text: meldung(klangFehler), nochmal: () => zeigeLied(wurzel, id) });
    })
    .catch((e) => {
      if (weg) return;
      fehlerBehandeln(e, () => zeigeLied(wurzel, id), status, platz);
      if (e.art === 'netz') status.textContent = 'Dieses Lied ist nicht auf deinem Gerät. Dafür brauchst du Internet.';
    });
  return () => {
    weg = true;
    if (aufraeumen) aufraeumen();
  };
}

function liedSeite(wurzel, lied, k, klangFehler = null) {
  const fest = (el, art) => (el && getComputedStyle(el).position === art ? el.offsetHeight : 0);
  // Was Kopf und Abspielleiste von den Noten verdecken
  const untenFrei = () => fest(wurzel.querySelector('.lied-leiste'), 'fixed');
  const obenFrei = () => fest(wurzel.querySelector('.lied-kopf'), 'sticky');
  const hatNoten = !!lied.noten || !!lied.hatNoten;
  const noten = hatNoten ? notenAnsicht({ url: lied.noten, laden: () => notenLaden(lied) }, { titel: `Noten zu ${lied.titel}`, untenFrei, obenFrei }) : null;
  // Die Links auf die PDFs gelten drei Stunden. Kommt man später zurück, einen neuen holen (sonst nimmt lieder() die Liste aus dem Speicher)
  const frischerLink = () => {
    if (document.hidden) return;
    lieder()
      .then((d) => {
        const neu = d.lieder.find((l) => l.id === lied.id)?.noten;
        if (neu) noten.adresse(neu);
      })
      .catch(() => {});
  };
  if (noten) document.addEventListener('visibilitychange', frischerLink);
  const ohneNoten = hatNoten ? null : h('p', { class: 'lied-ohne-noten' }, 'Zu diesem Lied gibt es keine Noten.');
  const hatKlang = !!k?.daten?.linien?.length;
  const spiel = hatKlang ? abspielTeil(lied, k.daten, k.geprueft, noten) : null;

  const kopf = h(
    'header',
    { class: 'lied-kopf' },
    zurueckZurListe(),
    h('div', { class: 'lied-kopf-text' }, h('h1', {}, lied.titel), h('p', {}, [lied.kennung, lied.zettel ? 'Zettel' : null, lied.kategorie].filter(Boolean).join(' · '))),
    sternKnopf(lied, { text: true }),
    spiel?.stimmKnopf
  );
  const seitenteil = spiel
    ? h('div', { class: 'lied-seitenteil' }, spiel.leiste, ohneNoten, spiel.einstellungen)
    : h('div', { class: 'lied-seitenteil' }, h('p', { class: 'lied-nur-noten' }, klangFehler ? `Anhören geht gerade nicht. ${klangFehler.text}` : 'Dieses Lied kann die App noch nicht abspielen.'), klangFehler ? h('button', { class: 'knopf zweit', type: 'button', onclick: klangFehler.nochmal }, 'Noch einmal versuchen') : null, ohneNoten);
  const klasse = ['seite', 'lied-seite', noten ? 'mit-noten' : '', spiel ? 'mit-leiste' : ''].filter(Boolean).join(' ');
  const raster = h('div', { class: 'lied-raster' }, ...(spiel ? [noten?.el, seitenteil] : [seitenteil, noten?.el]).filter(Boolean));
  const seite = h('section', { class: klasse }, kopf, raster);
  wurzel.replaceChildren(seite);

  // Unter den Noten so viel Platz lassen, wie die Leiste gerade hoch ist
  const beobachter = new ResizeObserver(() => seite.style.setProperty('--leiste-hoehe', `${untenFrei()}px`));
  if (spiel) beobachter.observe(spiel.leiste);
  return () => {
    beobachter.disconnect();
    document.removeEventListener('visibilitychange', frischerLink);
    if (noten) noten.aufraeumen();
    if (spiel) spiel.aufraeumen();
  };
}

const ROLLEN = ['S', 'A', 'T', 'B'];
const ROLLEN_NAME = { S: 'Sopran', A: 'Alt', T: 'Tenor', B: 'Bass' };
// Was man hört. Zwei kurze Zeilen, damit alle vier auf dem schmalsten Handy nebeneinander passen.
const ARTEN = [
  { id: 'alle', zeilen: () => ['Alle', 'Stimmen'], lang: () => 'Alle Stimmen gleich laut' },
  { id: 'laut', zeilen: (n) => [n, 'laut'], lang: (n) => `${n} laut, die anderen leise` },
  { id: 'nur', zeilen: (n) => ['Nur', n], lang: (n) => `Nur ${n}` },
  { id: 'ohne', zeilen: (n) => ['Ohne', n], lang: (n) => `Alle außer ${n}, zum Mitsingen` },
];

function abspielTeil(lied, kf, geprueft, noten) {
  const linien = kf.linien;
  const chor = linien.map((l, i) => (l.rolle !== 'klavier' ? i : -1)).filter((i) => i >= 0);
  const vorhanden = ROLLEN.filter((r) => linien.some((l) => l.rolle === r));
  const eigeneStimme = zustand().stimme;
  const stellenListe = stellen(kf);
  const letzte = stellenListe.length - 1;
  const ganz = plane(kf); // das ganze Lied, für die Zeiten
  const antippbar = !!noten && hatLage(kf);

  // Gewählt, je Lied gemerkt (js/lieder/merken.js)
  const wahl = liedWahl(lied.kennung);
  let rolle = [wahl.rolle, eigeneStimme, vorhanden[0]].find((r) => vorhanden.includes(r)) || null;
  let teilLinie = linien[wahl.linie]?.rolle === rolle ? wahl.linie : null; // bei geteilter Stimme: eine Linie oder null für beide
  let art = ARTEN.some((a) => a.id === wahl.art) ? wahl.art : 'alle'; // zuerst alle Stimmen (Daniel, 26.12.2026)
  let tempo = wahl.tempo >= 0.5 && wahl.tempo <= 1.5 ? wahl.tempo : 1;
  let mitKlavier = wahl.klavier ?? true;
  const merke = (w) => merkeWahl(lied.kennung, w);

  // Stand
  let anfang = 0; // hier beginnt „Start“ (Stelle im Ablauf)
  let stelle = null; // { von, bis }: wird wiederholt
  let spieler = null;
  let aktuell = 0; // klingt gerade
  let weiterAb = null; // hier wurde gestoppt
  let fach = null; // offenes Fach über der Leiste: 'stelle' | 'tempo'
  let erster = null; // beim Wählen einer Stelle: der erste angetippte Takt (Taktindex)
  let zieht = false; // der Finger ist auf dem Zeitstrahl

  const eigene = () => {
    const l = linien.map((x, i) => (x.rolle === rolle ? i : -1)).filter((i) => i >= 0);
    return teilLinie != null && l.includes(teilLinie) ? [teilLinie] : l;
  };
  const mischung = (i) => mischungFuer(linien, { art, eigene: rolle ? eigene() : [], mitKlavier })[i];

  // ---------- Bedienelemente ----------
  // Knopf mit Zeichen und Wort darunter
  const knopf = (name, zeichen, wort, attrs = {}) =>
    h('button', { class: `lied-knopf ${name}`, type: 'button', ...attrs }, h('span', { class: 'lied-knopf-zeichen' }, typeof zeichen === 'string' ? icon(zeichen, 26) : zeichen), h('span', { class: 'lied-knopf-wort' }, wort));
  const vonVorn = knopf('lied-vorn', 'anfang', 'Zum Anfang');
  const einsatzKnopf = knopf('lied-einsatz', 'einsatz', 'Einsatzton');
  const startKnopf = knopf('lied-start', 'abspielen', 'Start');
  const stelleKnopf = knopf('lied-stelle', 'schleife', 'Stelle', { 'aria-expanded': 'false' });
  const tempoWert = h('b', {});
  const tempoKnopf = knopf('lied-tempo', tempoWert, 'Tempo', { 'aria-expanded': 'false' });
  const artWahl = h('div', { class: 'lied-arten', role: 'group', 'aria-label': 'Was du hörst' });
  const ort = h('div', { class: 'lied-ort' });
  const zeitText = h('span', { class: 'lied-zeit' });
  const strahl = h('input', { class: 'lied-strahl', type: 'range', min: 0, max: Math.max(1, letzte), step: 1, value: 0, 'aria-label': 'Stelle im Lied' });
  const fachPlatz = h('div', { class: 'lied-fach', hidden: true });
  const stimmKnopf = h('button', { class: 'lied-stimm-knopf', type: 'button', 'aria-label': 'Stimme wählen und Tipps' }, icon('ich', 24), h('span', { 'aria-hidden': 'true' }, 'Stimme'));

  // ---------- Anzeige ----------
  const zeit = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const zeitAn = (pos) => ganz.takte[pos].zeit / tempo;
  const zeigeStrahl = (pos) => {
    strahl.value = String(pos);
    strahl.setAttribute('aria-valuetext', stellenListe[pos].text);
    const p = (x) => `${(x / Math.max(1, letzte)) * 100}%`;
    strahl.style.setProperty('--bis', p(pos));
    strahl.classList.toggle('mit-stelle', !!stelle);
    if (stelle) {
      strahl.style.setProperty('--sv', p(stelle.von));
      strahl.style.setProperty('--sb', p(stelle.bis));
    }
    zeitText.textContent = `${zeit(zeitAn(pos))} / ${zeit(ganz.ende / tempo)}`;
  };
  const kurz = (pos) => stellenListe[pos].text.split(' (')[0];
  // Links über dem Zeitstrahl: beim Spielen der Takt, sonst wo „Start“ beginnt und ob man weiterhören kann
  const zeigeOrt = (hinweis = null) => {
    if (spieler) ort.replaceChildren(stellenListe[aktuell].text);
    else if (hinweis) ort.replaceChildren(hinweis);
    else if (weiterAb != null)
      ort.replaceChildren(h('button', { class: 'lied-weiter', type: 'button', onclick: () => starten(weiterAb) }, `Weiter ab ${kurz(weiterAb)}`));
    else if (anfang) ort.replaceChildren(`Start ab ${stellenListe[anfang].text}`);
    else ort.replaceChildren(antippbar ? 'Tippe in die Noten, um dort zu starten' : stellenListe[0].text);
  };
  const zeigeStart = () => {
    startKnopf.classList.toggle('laeuft', !!spieler);
    startKnopf.firstChild.replaceChildren(icon(spieler ? 'stopp' : 'abspielen', 30));
    startKnopf.lastChild.textContent = spieler ? 'Stopp' : anfang ? `Ab ${kurz(anfang)}` : 'Start'; // sagt auch, wo es losgeht
    einsatzKnopf.disabled = !!spieler;
    vonVorn.disabled = !spieler && anfang === (stelle?.von ?? 0) && weiterAb == null;
  };
  const zeigeStand = (hinweis) => {
    zeigeStart();
    zeigeOrt(hinweis);
    if (!zieht) zeigeStrahl(spieler ? aktuell : anfang);
  };

  // ---------- Player des Geräts (js/player.js) ----------
  playerName(lied.titel);
  // Übt man eine Stelle, zeigt der Zeitstrahl dort nur sie
  const spanne = () => ({ von: stelle?.von ?? 0, bis: stelle?.bis ?? letzte });
  const sekundeAn = (pos) => (ganz.takte[pos].zeit - ganz.takte[spanne().von].zeit) / tempo;
  // Zweite Zeile, etwa „Bass laut · Takt 5 bis Takt 8 · 80 %“
  const wasLaeuft = () => {
    const hoert = rolle ? ARTEN.find((a) => a.id === art).zeilen(ROLLEN_NAME[rolle]).join(' ') : 'Alle Stimmen';
    const [a, b] = [kurz(spanne().von), kurz(spanne().bis)];
    return [hoert, stelle && (a === b ? a : `${a} bis ${b}`), tempo !== 1 && `${Math.round(tempo * 100)} %`].filter(Boolean).join(' · ');
  };
  const imPlayer = () => {
    const { von, bis } = spanne();
    zeigePlayer({
      titel: lied.titel,
      was: wasLaeuft(),
      dauer: (ganz.takte[bis].ende - ganz.takte[von].zeit) / tempo,
      stelle: sekundeAn(aktuell),
      spiele: () => starten(weiterAb ?? anfang),
      pause: () => stopp(),
      springe: (zu, um) => springe(zu == null ? sprungUm(ganz, spieler ? aktuell : (weiterAb ?? anfang), um * tempo, spanne()) : stelleBei(ganz, ganz.takte[spanne().von].zeit + zu * tempo, spanne())),
      anfang: () => springe(spanne().von),
    });
  };
  const springe = (pos) => {
    if (spieler) return starten(pos);
    aktuell = pos;
    weiterAb = pos !== anfang ? pos : null;
    zeigeStand();
    playerPause(sekundeAn(pos));
  };

  // ---------- Abspielen ----------
  const beende = () => {
    if (spieler) spieler.stopp();
    spieler = null;
    stopAlles();
    if (noten) noten.markiere(null);
    wachHalten(false);
  };
  const stopp = () => {
    weiterAb = aktuell !== anfang ? aktuell : null;
    beende();
    zeigeStand();
    playerPause(sekundeAn(aktuell));
  };
  const starten = (ab = anfang) => {
    if (spieler) spieler.stopp();
    stopAlles();
    aktuell = ab;
    weiterAb = null;
    wachHalten(true);
    spieler = spieleLied(plane(kf, { von: ab, bis: stelle ? stelle.bis : letzte }), {
      linien,
      mischung,
      tempoFaktor: tempo,
      schleife: !!stelle && ab === stelle.von,
      melde: (e) => {
        if (e.art === 'takt') {
          aktuell = e.takt.pos;
          zeigeStand();
          if (noten) noten.markiere(e.takt.takt);
        } else if (e.art === 'neu') {
          aktuell = stelle.von;
          imPlayer();
        } else if (e.art === 'ende') {
          if (stelle) return starten(stelle.von); // mitten in der Stelle begonnen: danach läuft sie ganz
          beende();
          zeigeStand('Zu Ende');
          playerPause(sekundeAn(anfang));
        }
      },
    });
    imPlayer();
    zeigeStand();
  };
  // Umstellen, während es spielt: an derselben Stelle weiter
  const neuAnStelle = () => (spieler ? starten(aktuell) : zeigeStand());
  // Neue Stelle für „Start“. Liegt sie außerhalb der Stelle, die man übt, gilt wieder das ganze Lied.
  const setzeAnfang = (pos) => {
    if (stelle && (pos < stelle.von || pos > stelle.bis)) {
      setzeStelle(null);
      if (fach === 'stelle') oeffne(null); // sonst wählte das nächste Antippen eine neue Stelle
    }
    anfang = pos;
    weiterAb = null;
  };
  const setzeStelle = (s) => {
    stelle = s;
    erster = null;
    if (s) anfang = s.von;
    weiterAb = null;
    if (noten) noten.stelle(s ? [...new Set(kf.ablauf.slice(s.von, s.bis + 1))] : []);
    stelleKnopf.classList.toggle('an', !!s);
    if (fach === 'stelle') zeigeFach();
  };

  startKnopf.onclick = () => (spieler ? stopp() : starten());
  vonVorn.onclick = () => {
    anfang = stelle?.von ?? 0;
    weiterAb = null;
    if (spieler) starten();
    else zeigeStand();
  };
  einsatzKnopf.onclick = () => {
    const p = plane(kf, { von: anfang, bis: stelle ? stelle.bis : letzte });
    const e = einsatz(p, eigene(), chor);
    // Teilt sich die Stimme und sind beide gewählt, kommen beide Töne nacheinander
    const toene = rolle ? [...new Set(eigene().map((i) => einsatz(p, [i], chor).eigener).filter((m) => m != null))] : [];
    const c = audio();
    const t = c.currentTime + 0.1;
    stopAlles();
    if (e.akkord.length) akkord(e.akkord, t, 1.4, { art: 'chor', staerke: 0.24 });
    toene.forEach((m, i) => ton(m, t + 1.6 * (i + 1), 1.4, { art: 'stimme', staerke: 0.45 }));
    zeigeOrt(!rolle ? 'So klingt es ab hier' : !toene.length ? `${ROLLEN_NAME[rolle]} singt hier nicht` : `Erst alle, dann ${toene.length > 1 ? 'die Töne' : 'der Ton'} für ${ROLLEN_NAME[rolle]}`);
  };
  strahl.oninput = () => {
    zieht = true;
    const pos = Number(strahl.value);
    zeigeStrahl(pos);
    ort.replaceChildren(stellenListe[pos].text);
  };
  strahl.onchange = () => {
    zieht = false;
    setzeAnfang(Number(strahl.value));
    if (spieler) starten();
    else zeigeStand();
  };
  if (antippbar)
    noten.takte(kf, (ti) => {
      if (fach === 'stelle' && !stelle) return waehleTakt(ti);
      const pos = stelleFuer(kf, ti, spieler ? aktuell : null);
      if (pos < 0) return;
      // Beim Üben einer Stelle: dasselbe Mal nehmen, das in der Stelle liegt
      const drin = stelle ? kf.ablauf.findIndex((t, p) => t === ti && p >= stelle.von && p <= stelle.bis) : -1;
      setzeAnfang(drin >= 0 ? drin : pos);
      starten();
    });

  // ---------- Fächer über der Leiste: Stelle und Tempo ----------
  const waehleTakt = (ti) => {
    if (erster == null) {
      if (spieler) stopp();
      erster = ti;
      noten.stelle([ti]);
      zeigeFach();
      return;
    }
    const s = stelleAus(kf, erster, ti);
    if (!s) return;
    setzeStelle(s);
    starten();
  };
  const stellenFach = () => {
    if (stelle) {
      const [a, b] = [kurz(stelle.von), kurz(stelle.bis)];
      return [
        h('p', { class: 'lied-fach-text' }, h('strong', {}, a === b ? a : `${a} bis ${b}`), ' läuft immer wieder.'),
        h('div', { class: 'lied-fach-knoepfe' },
          h('button', { class: 'knopf zweit klein', type: 'button', onclick: () => { if (spieler) stopp(); setzeStelle(null); zeigeStand(); } }, 'Andere Stelle'),
          h('button', { class: 'knopf zweit klein', type: 'button', onclick: () => { const an = spieler ? aktuell : 0; setzeStelle(null); anfang = 0; oeffne(null); if (spieler) starten(an); else zeigeStand(); } }, 'Ganzes Lied')),
      ];
    }
    // Auch ohne Antippen wählbar: für Lieder ohne Lage der Takte, mit Tastatur und mit Vorlesehilfe
    const auswahl = (name, wert) => h('select', { class: 'eingabe', 'aria-label': name }, ...stellenListe.map((s) => h('option', { value: s.pos, selected: s.pos === wert }, s.text)));
    const von = auswahl('Von', erster != null ? kf.ablauf.indexOf(erster) : anfang);
    const bis = auswahl('Bis', letzte);
    const text = !antippbar ? 'Welche Stelle möchtest du wiederholen?' : erster == null ? 'Stelle wiederholen: Tippe in die Noten, wo sie anfängt.' : 'Jetzt dorthin, wo sie aufhört.';
    return [
      h('p', { class: 'lied-fach-text', 'aria-live': 'polite' }, h('strong', {}, text)),
      h('div', { class: 'lied-fach-felder' + (antippbar ? ' nebenbei' : '') },
        antippbar ? h('span', {}, 'oder') : null, von, h('span', {}, 'bis'), bis,
        h('button', { class: 'knopf zweit klein', type: 'button', onclick: () => { const [a, b] = [Number(von.value), Number(bis.value)]; setzeStelle({ von: Math.min(a, b), bis: Math.max(a, b) }); starten(); } }, 'Los')),
    ];
  };
  const tempoFach = () => {
    const setze = (t) => {
      tempo = Math.min(1.5, Math.max(0.5, +t.toFixed(2)));
      merke({ tempo });
      zeigeTempo();
      zeigeFach();
      neuAnStelle();
    };
    const schritt = (zeichen, wort, um) => h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': wort, disabled: tempo + um < 0.49 || tempo + um > 1.51, onclick: () => setze(tempo + um) }, zeichen);
    return [
      h('div', { class: 'lied-tempo-zeile' },
        schritt('−', 'Langsamer', -0.1), h('strong', { 'aria-live': 'polite' }, `${Math.round(tempo * 100)} %`), schritt('+', 'Schneller', 0.1),
        h('button', { class: 'knopf zweit klein', type: 'button', disabled: tempo === 1, onclick: () => setze(1) }, 'Normal')),
    ];
  };
  const zeigeFach = () => {
    fachPlatz.hidden = !fach;
    fachPlatz.replaceChildren(...(fach === 'stelle' ? stellenFach() : fach === 'tempo' ? tempoFach() : []), fach ? h('button', { class: 'icon-knopf lied-fach-zu', type: 'button', 'aria-label': 'Schließen', onclick: () => oeffne(null) }, icon('schliessen', 20)) : '');
    stelleKnopf.setAttribute('aria-expanded', fach === 'stelle' ? 'true' : 'false');
    tempoKnopf.setAttribute('aria-expanded', fach === 'tempo' ? 'true' : 'false');
  };
  const oeffne = (name) => {
    fach = fach === name ? null : name;
    if (erster != null) {
      erster = null;
      noten.stelle([]);
    }
    zeigeFach();
  };
  stelleKnopf.onclick = () => oeffne('stelle');
  tempoKnopf.onclick = () => oeffne('tempo');
  const zeigeTempo = () => {
    tempoWert.textContent = `${Math.round(tempo * 100)} %`;
    tempoKnopf.classList.toggle('an', tempo !== 1);
  };

  // ---------- Was man hört und welche Stimme ----------
  const chip = (an, text, beiKlick) => h('button', { type: 'button', role: 'radio', class: 'chip' + (an ? ' an' : ''), 'aria-checked': an ? 'true' : 'false', onclick: beiKlick }, text);
  const rollenWahl = h('div', { class: 'sb-varianten', role: 'radiogroup', 'aria-label': 'Welche Stimme' });
  const teilWahl = h('div', { hidden: true });
  const schritte = h('ol', { class: 'lied-schritte' });
  const waehle = (w) => {
    if ('rolle' in w) [rolle, teilLinie] = [w.rolle, null];
    if ('linie' in w) teilLinie = w.linie;
    if ('art' in w) art = w.art;
    // Die eigene Stimme steht in den Einstellungen und wird hier nicht festgehalten
    merke({ ...('art' in w && { art }), rolle: rolle === eigeneStimme ? null : rolle, linie: teilLinie });
    zeichneWahl();
    if (spieler) spieler.mische();
    playerText(wasLaeuft());
  };
  const zeichneWahl = () => {
    const name = ROLLEN_NAME[rolle];
    artWahl.hidden = !rolle;
    if (rolle)
      artWahl.replaceChildren(
        ...ARTEN.map((a) => {
          const [oben, unten] = a.zeilen(name);
          return h('button', { type: 'button', class: 'lied-art', 'data-art': a.id, 'aria-pressed': art === a.id ? 'true' : 'false', 'aria-label': a.lang(name), onclick: () => waehle({ art: a.id }) }, h('span', {}, oben), h('span', {}, unten));
        })
      );
    rollenWahl.replaceChildren(...vorhanden.map((r) => chip(rolle === r, r === eigeneStimme ? `${ROLLEN_NAME[r]} (deine Stimme)` : ROLLEN_NAME[r], () => waehle({ rolle: r }))));
    const geteilt = linien.map((l, i) => ({ l, i })).filter(({ l }) => l.rolle === rolle);
    teilWahl.hidden = geteilt.length < 2;
    if (geteilt.length > 1)
      teilWahl.replaceChildren(
        h('p', { class: 'lied-klein' }, 'Hier teilt sich die Stimme. Wenn du nicht weißt, welche du singst, frag die Chorleitung.'),
        h('div', { class: 'sb-varianten', role: 'radiogroup', 'aria-label': 'Welche Linie' }, chip(teilLinie == null, 'Beide', () => waehle({ linie: null })), ...geteilt.map(({ l, i }) => chip(teilLinie === i, l.name, () => waehle({ linie: i }))))
      );
    klavierText.textContent = name ? `Mit Klavierbegleitung (nicht bei „Nur ${name}“)` : 'Mit Klavierbegleitung';
    schritte.replaceChildren(
      ...(rolle
        ? [
            'Hör das Lied mit „Alle Stimmen“ an, um es kennenzulernen.',
            `Lerne deine Stimme mit „${name} laut“. Stell das Tempo langsamer, wenn es zu schnell geht.`,
            'Wiederhole schwere Stellen: Tippe auf „Stelle“ und dann in die Noten, wo sie anfängt und wo sie aufhört.',
            `Sing mit „Ohne ${name}“ zu den anderen.`,
            `Zum Schluss: Hör dir mit „Einsatzton“ deinen ersten Ton an und sing allein. Mit „Nur ${name}“ prüfst du, ob es gestimmt hat.`,
          ]
        : ['Hör das Lied ein paarmal an.', 'Stell das Tempo langsamer, wenn es zu schnell geht.', 'Wiederhole schwere Stellen: Tippe auf „Stelle“ und wähle, wo sie anfängt und wo sie aufhört.']
      ).map((t) => h('li', {}, t))
    );
  };

  const klavierText = h('span', {});
  const klavierFeld = h('input', { type: 'checkbox', id: 'lied-klavier' });
  klavierFeld.checked = mitKlavier;
  klavierFeld.onchange = () => {
    mitKlavier = klavierFeld.checked;
    merke({ klavier: mitKlavier });
    if (spieler) spieler.mische();
  };
  const einstellungen = h(
    'div',
    { class: 'lied-einstellungen' },
    vorhanden.length ? h('h2', { class: 'abschnitt' }, 'Welche Stimme übst du?') : null,
    vorhanden.length ? rollenWahl : null,
    teilWahl,
    linien.some((l) => l.rolle === 'klavier') ? h('label', { class: 'schalter-zeile', for: klavierFeld.id }, klavierFeld, klavierText) : null,
    h('h2', { class: 'abschnitt' }, 'So übst du ein Lied'),
    schritte,
    // Fast alle Lieder sind automatisch aus dem Chorliederbuch übertragen (08.12.2026): ein ruhiger Hinweis statt einer Warnung
    geprueft ? null : h('p', { class: 'lied-klein' }, 'Die Töne wurden vom Computer aus den Noten gelesen. Einzelne Töne können falsch sein. Dann gelten die gedruckten Noten und das, was ihr in der Probe singt.')
  );
  // Handy und Tablet: als Blatt über den Noten. Es liegt sonst unsichtbar in der Seite; am PC steht es rechts.
  const platz = document.createComment('Einstellungen');
  stimmKnopf.onclick = () => {
    if (platz.parentNode) return;
    einstellungen.replaceWith(platz);
    blatt(h('div', { class: 'blatt-inhalt' }, einstellungen), { beiSchliessen: () => setTimeout(() => platz.replaceWith(einstellungen), 180) });
  };

  // Leertaste startet und stoppt (PC), solange kein Feld und kein Knopf gewählt ist
  const taste = (e) => {
    if (e.key !== ' ' || e.target.closest('button, input, select, a') || document.querySelector('.blatt-huelle')) return;
    e.preventDefault();
    startKnopf.click();
  };
  document.addEventListener('keydown', taste);

  zeichneWahl();
  zeigeTempo();
  zeigeStand();
  const leiste = h(
    'div',
    { class: 'lied-leiste', role: 'region', 'aria-label': 'Abspielen' },
    fachPlatz,
    artWahl,
    h('div', { class: 'lied-lauf' }, h('div', { class: 'lied-lauf-text' }, ort, zeitText), strahl),
    h('div', { class: 'lied-knoepfe' }, vonVorn, einsatzKnopf, startKnopf, stelleKnopf, tempoKnopf)
  );
  return {
    leiste,
    einstellungen,
    stimmKnopf,
    aufraeumen: () => {
      document.removeEventListener('keydown', taste);
      beende();
      playerWeg();
    },
  };
}
