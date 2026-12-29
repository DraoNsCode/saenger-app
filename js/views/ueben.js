// Übe-Teil: nicht als Spiel gedacht, sondern als Hilfe beim eigenen Üben (ENTSCHEIDUNGEN.md, 15.11.2026).
// Zwei Bereiche: „Besser singen“ (Stimmbildung) und „Chorlieder üben“. Inhalte: js/ueben/stimmbildung.js.
// Seit 10.12.2026 (Claudes Wahl) ist jeder ein eigener Reiter („Singen“, „Lieder“), die Übersicht darüber gibt es nicht mehr. Der Reiter „Üben“ (seit 23.12.2026) meint Garten und Themen.
// Aufbau von „Singen“ seit 23.12.2026 (Claudes Wahl, ENTSCHEIDUNGEN.md „Singen-Bereich“): oben das Einsingen, darunter
// drei Teile (Wo hakt es?, Übungen, Nachlesen). In einer Übung stehen die Noten oben, die Bedienung unten.
// Seit 25.12.2026 steht das Einsingen auf der dunklen Bühne, alles andere auf dem Blatt (css/form.css).
import { h, icon, seitenKopf, bogen, abschnitt, text } from '../ui.js';
import { zustand, aendere } from '../speicher.js';
import { zeichne, notenElemente, entmarkiere } from '../noten.js';
import { sichtbarAb, stopAlles } from '../klang.js';
import { STIMMEN } from '../musik.js';
import { lieder } from '../konto.js';
import { zuletztGeoeffnet } from '../lieder/merken.js';
import { wachHalten } from '../lieder/wach.js';
import { zeigePlayer, playerPause, playerWeg } from '../player.js';
import { GRUPPEN, BEGLEITUNG, UEBUNGEN, ERKLAERUNGEN, RAT, ABLAEUFE } from '../ueben/stimmbildung.js';
import { starte, plane, dauer, notierterTon, abcFuerStimme, visuelleVerschiebung } from '../ueben/spieler.js';
import { zeigeLieder } from './lieder.js';
import { zeigeLied } from './lied.js';

const uebung = (id) => UEBUNGEN.find((u) => u.id === id);
const erklaerung = (id) => ERKLAERUNGEN.find((e) => e.id === id);
const rat = (id) => RAT.find((r) => r.id === id);

// „sirene~2“ meint die Variante 2 der Übung (gezählt ab 0)
function zerlege(ziel = '') {
  const [id, n] = ziel.split('~');
  const u = uebung(id);
  const variante = n != null && u?.varianten?.[+n] ? +n : null;
  return { u, variante, v: variante != null ? u.varianten[variante] : null };
}
// „einsingen-kurz“ ist die kurze Fassung von „einsingen“
function zerlegeAblauf(ziel = '') {
  const kurz = ziel.endsWith('-kurz');
  const a = ABLAEUFE.find((x) => x.id === ziel.replace(/-kurz$/, ''));
  return a && (!kurz || a.laengen) ? { a, kurz } : null;
}

export function zeigeUeben(wurzel, teil, id) {
  if (teil === 'uebung' && zerlege(id).u) return zeigeUebung(wurzel, zerlege(id));
  if (teil === 'erklaerung' && erklaerung(id)) return zeigeErklaerung(wurzel, erklaerung(id));
  if (teil === 'rat' && rat(id)) return zeigeRat(wurzel, rat(id));
  if (teil === 'ablauf' && zerlegeAblauf(id)) return zeigeAblauf(wurzel, zerlegeAblauf(id));
  if (teil === 'lieder') return zeigeLieder(wurzel, id);
  if (teil === 'lied' && id) return zeigeLied(wurzel, id);
  return zeigeSingen(wurzel, id);
}

export function seitenTitel(teil, id) {
  if (teil === 'singen') return 'Besser singen';
  if (teil === 'uebung') return zerlege(id).u?.titel;
  if (teil === 'erklaerung') return erklaerung(id)?.titel;
  if (teil === 'rat') return rat(id)?.titel;
  if (teil === 'ablauf') return zerlegeAblauf(id)?.a.titel;
  if (teil === 'lieder') return 'Chorlieder üben';
  if (teil === 'lied') return 'Chorlied';
  return 'Üben';
}

// Der Rückweg führt dorthin, woher man kam: in den Teil der Übersicht oder zu „Wo hakt es?“
const UEBERSICHT = ['#/ueben/singen', 'Besser singen'];
let herkunft = UEBERSICHT;
// Eine Erklärung führt zur Seite zurück, auf der ihr Link stand, auch zu einer Übung
let davor = UEBERSICHT;

const mitStimme = (t) => t.replaceAll('{stimme}', STIMMEN[zustand().stimme].name);

// Noten und Begleitung einer Übung oder ihrer Variante
function klangVon(u, v) {
  return { b: v?.begleitung || u.begleitung, abc: v?.abc || (v?.begleitung ? null : u.abc) };
}
// Dauer in Minuten: aus der Begleitung gerechnet, ohne Begleitung aus den Angaben, sonst eine Minute
export function minuten(u, v, stimme) {
  const { b, abc } = klangVon(u, v);
  const s = dauer(b, abc, stimme);
  return s != null ? s / 60 : v?.minuten || u.minuten || 1;
}
const minutenText = (m) => `${Math.max(1, Math.round(m))} Min.`;

// ---------- Übersicht ----------

const zeile = ({ href, titel, klein = null, rechts = null }) =>
  h(
    'li',
    {},
    h(
      'a',
      { class: 'sb-eintrag', href },
      h('span', { class: 'sb-eintrag-text' }, h('span', { class: 'sb-titel' }, titel), klein ? h('span', { class: 'sb-wozu' }, klein) : null),
      rechts ? h('span', { class: 'sb-zeit' }, rechts) : null,
      icon('weiter', 18)
    )
  );
const uebungsZeile = (ziel) => {
  const { u, v } = zerlege(ziel);
  return zeile({ href: `#/ueben/uebung/${ziel}`, titel: v ? `${u.titel}: ${v.name}` : u.titel, klein: u.kurz, rechts: minutenText(minuten(u, v, zustand().stimme)) });
};
const lesenZeile = (e, mitKurz = false) => zeile({ href: `#/ueben/erklaerung/${e.id}`, titel: e.titel, klein: mitKurz ? e.kurz : null });
const liste = (...zeilen) => h('ul', { class: 'sb-liste' }, ...zeilen);

const TEILE = [
  ['', 'Wo hakt es?', () => liste(...RAT.map((r) => zeile({ href: `#/ueben/rat/${r.id}`, titel: r.titel })))],
  [
    'uebungen',
    'Übungen',
    () =>
      h(
        'div',
        { class: 'sb-themen' },
        ...GRUPPEN.map((g) => h('div', { class: 'sb-thema' }, abschnitt(g.titel), liste(...g.themen.flatMap((t) => UEBUNGEN.filter((u) => u.thema === t)).map((u) => uebungsZeile(u.id)))))
      ),
  ],
  ['nachlesen', 'Nachlesen', () => liste(...ERKLAERUNGEN.map((e) => lesenZeile(e, true)))],
];

function zeigeSingen(wurzel, teilId = '') {
  const [id, , inhalt] = TEILE.find((t) => t[0] === teilId) || TEILE[0];
  const adresse = (t) => '#/ueben/singen' + (t ? '/' + t : '');
  davor = herkunft = [adresse(id), 'Besser singen'];
  const [einsingen, nachher] = ABLAEUFE;
  const laenge = (kurz) => {
    const alle = ablaufAuswahl(einsingen, nummerVon(einsingen), kurz);
    return minutenText(alle.reduce((s, x) => s + schrittMinuten(x), 0));
  };
  // Zwei runde Knöpfe mit der Dauer darin (Daniel, 25.12.2026: „Lass dann doch lieber die runden“)
  const rund = (href, name, dauer) => {
    const [zahl, einheit] = dauer.split(' ');
    return h('a', { class: 'klang-knopf rund', href, 'aria-label': `${name}, ${dauer}` }, h('span', { class: 'klang-kreis' }, h('b', {}, zahl), h('small', {}, einheit)), h('span', {}, icon('abspielen', 13), name));
  };
  const einsingenKarte = h(
    'div',
    { class: 'einsingen-karte' },
    h('h2', {}, einsingen.titel),
    h('p', {}, einsingen.kurz),
    h('div', { class: 'einsingen-knoepfe' }, rund('#/ueben/ablauf/einsingen-kurz', 'Kurz', laenge(true)), rund('#/ueben/ablauf/einsingen', 'Ausführlich', laenge(false)))
  );
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-singen' },
      seitenKopf({
        titel: 'Besser singen',
        vogel: 'singen',
        dazu: [einsingenKarte],
        hilfe: {
          titel: 'Besser singen',
          absaetze: [
            'Hier wärmst du deine Stimme auf und übst, was dir beim Singen schwerfällt. Die App spielt dazu, du singst mit. Sie hört dich nicht.',
            '**Einsingen zu Hause** führt dich durch mehrere Übungen hintereinander, gut vor dem Üben oder vor der Probe. Die Übungen wechseln von Mal zu Mal.',
            '**Wo hakt es?** Du wählst, was dir schwerfällt, und bekommst Tipps und passende Übungen.',
            'Das ersetzt keinen Gesangslehrer, hilft aber beim Üben zu Hause.',
          ],
        },
      }),
      bogen(
        h('div', { class: 'nachher-zeile' }, liste(zeile({ href: '#/ueben/ablauf/nachher', titel: nachher.titel, klein: nachher.kurz }))),
        h('nav', { class: 'umschalter sb-umschalter', 'aria-label': 'Besser singen' }, ...TEILE.map(([t, name]) => h('a', { href: adresse(t), class: 'umschalter-teil', 'aria-current': t === id ? 'page' : null }, name))),
        inhalt()
      )
    )
  );
}

// ---------- Wo hakt es? ----------

function zeigeRat(wurzel, r) {
  const zurueck = herkunft[0].startsWith('#/ueben/singen') ? herkunft : UEBERSICHT;
  davor = herkunft = [`#/ueben/rat/${r.id}`, r.titel];
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-rat' },
      seitenKopf({ titel: r.titel, zurueck, vogel: 'hoch' }),
      bogen(
        h('p', { class: 'sb-wozu-gross' }, r.woran),
        r.achtung ? h('div', { class: 'sb-box achtung' }, h('strong', {}, 'Achtung: '), r.achtung) : null,
        abschnitt('Das hilft gleich'),
        h('ul', { class: 'sb-hilft' }, ...r.hilft.map((t) => h('li', {}, icon('haken', 20), h('span', {}, mitStimme(t))))),
        r.lieder ? h('a', { class: 'knopf zweit', href: '#/ueben/lieder' }, icon('lieder', 20), 'Zu den Liedern') : null,
        abschnitt('Dazu üben'),
        r.hinweis ? h('p', { class: 'sb-hinweis' }, r.hinweis) : null,
        liste(...r.ueben.map(uebungsZeile)),
        abschnitt('Nachlesen'),
        liste(...r.lesen.map((id) => lesenZeile(erklaerung(id))))
      )
    )
  );
}

function zeigeErklaerung(wurzel, e) {
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite' },
      seitenKopf({ titel: e.titel, zurueck: davor, vogel: 'hoch' }),
      bogen(
        h('p', { class: 'sb-kurz' }, e.kurz),
        ...e.absaetze.map((a) => h('p', { class: 'sb-absatz' }, mitStimme(a))),
        ...(e.passtZu?.length ? [abschnitt('Dazu üben'), liste(...e.passtZu.map(uebungsZeile))] : [])
      )
    )
  );
}

// ---------- Eine Übung ----------

// Was man gerade tut, groß in der Leiste. „anfangston“ und „klicks“ haben eigene Worte.
const PHASE = { hoeren: 'Hör den Ton …', zuhoeren: 'Hör zu', einatmen: 'Einatmen …', vorzaehlen: 'Vier Klicks warten', mitsingen: 'Sing mit', imkopf: 'Nur im Kopf', allein: 'Jetzt allein' };

// Inhalt einer Übung mit Begleitung. variante: Index oder null. beiWahl(i): eine Variante wurde gewählt, null blendet die Wahl aus.
// ablauf: { weiter, letzter } im Einsingen, dann steht „Weiter“ mit in der Leiste.
// Gibt { el, aufraeumen } zurück.
function uebungsInhalt(u, { variante = null, beiWahl = null, ablauf = null } = {}) {
  const stimme = zustand().stimme;
  const v = variante != null ? u.varianten[variante] : null;
  const { b, abc } = klangVon(u, v);
  const mitKlang = b.art !== 'keine';
  let spieler = null;
  let tempoFaktor = 1;
  const merker = [];

  const notenFeld = h('div', { class: 'sb-noten' });
  const zeigeNoten = (verschiebung = 0) => {
    if (!abc) return [];
    zeichne(notenFeld, abcFuerStimme(abc, stimme, b.art), { breite: 300, scale: 1.4, transponieren: visuelleVerschiebung(stimme, b.art, verschiebung) });
    const el = notenElemente(notenFeld, 0);
    if (b.stumm) el.slice(b.stumm[0], b.stumm[1] + 1).forEach((x) => x.classList.add('stumm'));
    return el;
  };
  // Von Anfang an in der Tonart zeigen, in der es beginnt, damit sich beim Start nichts unerwartet ändert (W12).
  let elemente = zeigeNoten(abc && b.art !== 'klicks' ? (plane(b, stimme, notierterTon(abc))[0]?.verschiebung ?? 0) : 0);

  // ---- Leiste: Stand, Tempo, Knöpfe ----
  const status = h('p', { class: 'sb-status', 'aria-live': 'polite' });
  const lauf = h('span', { class: 'sb-lauf', 'aria-hidden': 'true' });
  const knopf = (art, wort, onclick, zeichen = null) => h('button', { class: `knopf ${art}`, type: 'button', onclick }, zeichen ? icon(zeichen, 20) : null, wort);
  const startKnopf = knopf('haupt', 'Start', () => los(), 'abspielen');
  const stoppKnopf = knopf('zweit', 'Stopp', () => aufhoeren('Gestoppt.'), 'stopp');
  const nochmalKnopf = knopf('zweit', 'Noch mal', () => {
    spieler?.nochmal();
    nochmalKnopf.disabled = true; // bis zum nächsten Durchgang
  });
  const umkehrKnopf = knopf('zweit', 'Nicht höher', () => {
    spieler?.nichtHoeher();
    zeigeKnoepfe();
  });
  const weiterKnopf = ablauf ? knopf('haupt', ablauf.letzter ? 'Fertig' : 'Weiter', ablauf.weiter) : null;
  const knoepfe = h('div', { class: 'sb-knoepfe' });
  let gespielt = !mitKlang;

  const zeigeKnoepfe = () => {
    const laeuft = !!spieler;
    const hatHoehen = laeuft && b.art !== 'klicks' && b.art !== 'anfangston';
    umkehrKnopf.hidden = !(laeuft && spieler.kannHoeher);
    // Im Einsingen ist nach dem Singen „Weiter“ der wichtige Knopf, vorher „Start“
    startKnopf.classList.toggle('haupt', !ablauf || !gespielt);
    startKnopf.classList.toggle('zweit', !!ablauf && gespielt);
    weiterKnopf?.classList.toggle('haupt', gespielt);
    weiterKnopf?.classList.toggle('zweit', !gespielt);
    const neu = laeuft ? [stoppKnopf, hatHoehen ? nochmalKnopf : null, hatHoehen ? umkehrKnopf : null] : [mitKlang ? startKnopf : null, weiterKnopf];
    const soll = neu.filter(Boolean);
    if (soll.length !== knoepfe.children.length || soll.some((k, i) => k !== knoepfe.children[i])) knoepfe.replaceChildren(...soll);
  };

  const tempoWert = h('span', { class: 'sb-tempo-wert' });
  const stelleTempo = (schritt) => {
    tempoFaktor = Math.min(1.5, Math.max(0.6, +(tempoFaktor + schritt).toFixed(2)));
    tempoWert.textContent = `${Math.round(tempoFaktor * 100)} %`;
    spieler?.setzeTempo(tempoFaktor); // gilt ab dem nächsten Durchgang
  };
  stelleTempo(0);
  const tempo =
    mitKlang && b.art !== 'anfangston'
      ? h(
          'div',
          { class: 'sb-tempo', role: 'group', 'aria-label': 'Tempo' },
          h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Langsamer', onclick: () => stelleTempo(-0.1) }, '−'),
          h('span', { class: 'sb-tempo-mitte' }, h('small', {}, 'Tempo'), tempoWert),
          h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Schneller', onclick: () => stelleTempo(0.1) }, '+')
        )
      : null;

  const bereit = BEGLEITUNG[b.art]?.bereit || '';
  const setzeStatus = (t, gross = false) => {
    status.textContent = t;
    status.classList.toggle('gross', gross);
  };
  setzeStatus(bereit);

  function aufhoeren(meldung = bereit) {
    spieler?.stopp();
    spieler = null;
    stopAlles();
    wachHalten(!!ablauf); // im Einsingen bleibt der Bildschirm auch zwischen den Übungen an
    merker.forEach(clearTimeout);
    merker.length = 0;
    entmarkiere(notenFeld, 'markiert');
    lauf.style.width = '0';
    setzeStatus(meldung);
    zeigeKnoepfe();
    playerPause();
  }

  // Erst tun, wenn der Ton dazu wirklich zu hören ist
  const beiTon = (zeit, tu) => merker.push(setTimeout(tu, Math.max(0, sichtbarAb(zeit) - performance.now())));

  function los() {
    gespielt = true;
    wachHalten(true);
    if (b.art === 'klicks') setzeStatus('Mach mit', true);
    spieler = starte(b, {
      abc,
      stimme,
      tempoFaktor,
      melde: (e) => {
        if (e.art === 'durchgang') {
          if (b.art === 'klicks') return;
          lauf.style.width = `${(100 * (e.nr + 1)) / e.gesamt}%`;
          if (abc) elemente = zeigeNoten(e.verschiebung);
          nochmalKnopf.disabled = false;
          queueMicrotask(zeigeKnoepfe); // danach steht der Durchgang im Spieler
        } else if (e.art === 'phase') {
          beiTon(e.zeit, () => setzeStatus(b.art === 'anfangston' ? 'Jetzt du' : PHASE[e.name], true));
        } else if (e.art === 'note') {
          const el = elemente[e.index];
          if (!el) return;
          beiTon(e.zeit, () => {
            entmarkiere(notenFeld, 'markiert');
            el.classList.add('markiert');
          });
        } else if (e.art === 'ende') aufhoeren(b.art === 'anfangston' ? bereit : 'Fertig.');
      },
    });
    zeigeKnoepfe();
    // Im Player des Geräts: ohne Zeitstrahl, weil „Noch mal“ und „Nicht höher“ die Länge ändern
    zeigePlayer({ titel: u.titel, was: v?.name, spiele: () => los(), pause: () => aufhoeren('Gestoppt.') });
  }

  // ---- Seite: Wozu, Varianten, Noten, Leiste, dann der Text ----
  const schritte = u.schritte?.length ? h('ol', { class: 'sb-schritte' }, ...u.schritte.map((s) => h('li', {}, s))) : null;
  const wahl =
    beiWahl && u.varianten?.length
      ? h(
          'div',
          { class: 'sb-varianten eine-zeile', role: 'group', 'aria-label': 'Varianten' },
          ...[{ name: 'Grundübung' }, ...u.varianten].map((x, i) => {
            const an = i - 1 === (variante ?? -1);
            return h('button', { type: 'button', class: 'chip' + (an ? ' an' : ''), 'aria-pressed': an ? 'true' : 'false', onclick: () => beiWahl(i ? i - 1 : null) }, x.name);
          })
        )
      : null;
  zeigeKnoepfe();
  const leiste =
    mitKlang || ablauf
      ? h('div', { class: 'sb-steuerung' }, h('div', { class: 'sb-bahn' }, lauf), mitKlang ? h('div', { class: 'sb-stand' }, status, tempo) : null, knoepfe)
      : null;
  const el = h(
    'div',
    { class: 'sb-uebung' + (abc || leiste ? ' mit-spalten' : '') },
    h('p', { class: 'sb-wozu-gross' }, u.wozu),
    wahl,
    v ? h('div', { class: 'sb-variante-text' }, h('strong', {}, v.name + ': '), v.text) : null,
    abc || leiste ? h('div', { class: 'spalte sb-spielen' }, abc ? notenFeld : null, leiste) : null,
    h(
      'div',
      { class: 'spalte sb-text' },
      schritte && v?.eigen
        ? h('details', { class: 'sb-klappe' }, h('summary', {}, 'Die Grundübung dazu'), schritte)
        : schritte && [h('h2', { class: 'sb-abschnitt' }, v ? 'So geht die Grundübung' : 'So geht’s'), schritte],
      u.achtung ? h('div', { class: 'sb-box achtung' }, h('strong', {}, 'Achtung: '), u.achtung) : null,
      h(
        'dl',
        { class: 'sb-merke' },
        h('div', { class: 'gelingt' }, h('dt', {}, 'Es gelingt, wenn'), h('dd', {}, v?.gelingt || u.gelingt)),
        h('div', {}, h('dt', {}, 'Typischer Fehler'), h('dd', {}, u.fehler)),
        h('div', {}, h('dt', {}, 'Was hilft'), h('dd', {}, u.hilft)),
        u.tipp ? h('div', {}, h('dt', {}, 'Tipp'), h('dd', {}, u.tipp)) : null
      )
    )
  );
  return {
    el,
    aufraeumen: () => {
      aufhoeren();
      playerWeg();
      wachHalten(false);
    },
  };
}

// Hinter dem „?“: wie die Begleitung läuft
const begleitungHilfe = (u, v) => {
  const { b } = klangVon(u, v);
  const absaetze = BEGLEITUNG[b.tonarten?.[1] < b.tonarten?.[0] ? 'abwaerts' : b.art]?.hilfe;
  return absaetze ? { titel: 'So läuft die Begleitung', absaetze } : null;
};

function zeigeUebung(wurzel, { u, variante: beginn }) {
  let aufraeumen = null;
  const zurueck = herkunft;
  const zeichneSeite = (variante) => {
    davor = [`#/ueben/uebung/${u.id}${variante == null ? '' : '~' + variante}`, u.titel];
    const rollt = wurzel.querySelector('.sb-varianten')?.scrollLeft || 0;
    if (aufraeumen) aufraeumen();
    const inhalt = uebungsInhalt(u, { variante, beiWahl: zeichneSeite });
    aufraeumen = inhalt.aufraeumen;
    const erkl = ERKLAERUNGEN.filter((e) => e.passtZu?.includes(u.id));
    wurzel.replaceChildren(
      h(
        'section',
        { class: 'seite seite-uebung' },
        seitenKopf({ titel: u.titel, zurueck, hilfe: begleitungHilfe(u, u.varianten?.[variante]), vogel: 'hoch' }),
        bogen(inhalt.el, ...(erkl.length ? [abschnitt('Nachlesen'), liste(...erkl.map((e) => lesenZeile(e)))] : []))
      )
    );
    // Die Reihe der Varianten bleibt, wo sie war, und zeigt die gewählte ganz
    const reihe = wurzel.querySelector('.sb-varianten');
    const an = reihe?.querySelector('.an');
    if (an) reihe.scrollLeft = Math.min(Math.max(rollt, an.offsetLeft + an.offsetWidth + 24 - reihe.clientWidth), Math.max(0, an.offsetLeft - 24));
  };
  zeichneSeite(beginn);
  return () => aufraeumen && aufraeumen();
}

// ---------- Einsingen und Nach dem Singen ----------

const nummerVon = (a) => zustand().ueben?.ablauf?.[a.id] || 0;
// Welche Übung ein Ablauf in diesem Durchgang wählt: reihum. kurz: nur die Schritte der kurzen Fassung
export function ablaufAuswahl(a, nummer, kurz = false) {
  return a.schritte.filter((s) => !kurz || s.kurz).map((s) => ({ name: s.name, ...s.wahl[nummer % s.wahl.length] }));
}
function schrittMinuten(s) {
  const u = uebung(s.uebung);
  return minuten(u, u.varianten?.[s.variante], zustand().stimme);
}

function zeigeAblauf(wurzel, { a, kurz }) {
  const schritte = ablaufAuswahl(a, nummerVon(a), kurz);
  let aufraeumen = null;
  let gezaehlt = false;

  const zeigeSchritt = (i) => {
    if (aufraeumen) aufraeumen();
    aufraeumen = null;
    // Erst wer die erste Übung gemacht hat, bekommt beim nächsten Mal andere. Nur hineinschauen zählt nicht.
    if (i > 0 && !gezaehlt) {
      gezaehlt = true;
      aendere((s) => {
        s.ueben = s.ueben || { ablauf: {} };
        s.ueben.ablauf[a.id] = nummerVon(a) + 1;
      });
    }
    window.scrollTo({ top: 0 });
    if (i >= schritte.length) return zeigeSchluss(wurzel, a);
    const s = schritte[i];
    const u = uebung(s.uebung);
    const v = s.variante != null ? u.varianten[s.variante] : null;
    const inhalt = uebungsInhalt(u, { variante: s.variante ?? null, ablauf: { weiter: () => zeigeSchritt(i + 1), letzter: i === schritte.length - 1 } });
    aufraeumen = inhalt.aufraeumen;
    wachHalten(true);
    wurzel.replaceChildren(
      h(
        'section',
        { class: 'seite seite-uebung' },
        seitenKopf({
          titel: v ? `${u.titel}: ${v.name}` : u.titel,
          hilfe: begleitungHilfe(u, v),
          vogel: 'hoch',
          oben: h(
            'div',
            { class: 'ablauf-oben' },
            h('a', { class: 'zurueck-link', href: herkunft[0] }, icon('zurueck', 20), 'Beenden'),
            h(
              'div',
              { class: 'ablauf-schritte' },
              ...schritte.map((x, n) =>
                n < i
                  ? h('button', { type: 'button', class: 'fertig', 'aria-label': `Zurück zu Schritt ${n + 1}: ${x.name}`, onclick: () => zeigeSchritt(n) })
                  : h('span', { class: n === i ? 'jetzt' : null })
              )
            ),
            h('p', { class: 'ablauf-schritt' }, `Schritt ${i + 1} von ${schritte.length} · ${s.name}`)
          ),
        }),
        bogen(inhalt.el)
      )
    );
  };
  zeigeSchritt(0);
  return () => aufraeumen && aufraeumen();
}

// Nach dem Einsingen geht es mit einem Lied weiter, dafür hat man sich eingesungen
function zeigeSchluss(wurzel, a) {
  const einsingen = a.id === 'einsingen';
  const zuletzt = h('div', {});
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-schluss' },
      seitenKopf({ titel: einsingen ? 'Eingesungen' : 'Geschafft', zurueck: herkunft, vogel: 'singen' }),
      bogen(
        h('p', { class: 'sb-wozu-gross' }, a.schluss),
        zuletzt,
        h(
          'div',
          { class: 'knopfspalte ablauf-ende' },
          einsingen ? h('a', { class: 'knopf haupt', href: '#/ueben/lieder' }, icon('lieder', 20), 'Zu den Liedern') : null,
          h('a', { class: `knopf ${einsingen ? 'zweit' : 'haupt'}`, href: '#/ueben/singen' }, 'Zurück zu „Besser singen“')
        )
      )
    )
  );
  if (!einsingen || !zuletztGeoeffnet().length) return;
  lieder()
    .then((d) => {
      const drei = zuletztGeoeffnet().map((k) => d.lieder.find((l) => l.kennung === k)).filter(Boolean).slice(0, 3);
      if (drei.length) zuletzt.replaceChildren(abschnitt('Zuletzt geöffnet'), liste(...drei.map((l) => zeile({ href: `#/ueben/lied/${l.id}`, titel: l.titel, klein: l.kennung }))));
    })
    .catch(() => {}); // ohne Netz bleibt der Weg zur Liste
}
