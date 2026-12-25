// Klang im Browser: einfache Klavier- und Orgeltöne, Klicks zum Einzählen, Zeitmessung beim Tippen.
// Alles wird mit der Web-Audio-Schnittstelle erzeugt, ohne Klangdateien.

let ctx = null;
let ausgang = null; // Lautstärke der ganzen App
let gruppe = null; // alles, was gerade klingt oder geplant ist (siehe stopAlles)
let lautstaerke = 0.8;
const laufend = new Set();

const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Handys geben Klang nur frei, wenn er in einer Berührung startet. Ein Ton aus einem Zeitgeber oder nach einem
// Seitenwechsel bleibt sonst stumm. klangFreischalten() hängt sich deshalb an jede Berührung und Taste:
// - der Klang läuft als Wiedergabe, auch wenn das iPhone auf lautlos steht (Audio Session, ab iOS 17),
// - ein angehaltener Klang wird fortgesetzt,
// - beim ersten Mal spielt ein unhörbar kurzer, stiller Ton (das schaltet den Klang unter iOS frei).
// Seit 10.12.2026 (Daniel: „Beim ersten Öffnen der App funktioniert der Ton oft nicht“):
// - Freigegeben wird nur bei Ereignissen, die der Browser als Berührung zählt (touchend, pointerup, click, keydown).
//   pointerdown zählt bei Fingern nicht; dort wird ein schon vorhandener Klang nur geweckt.
// - Hängt der Klang fest („interrupted“, etwa nach einem Anruf, einer anderen App oder dem Hintergrund) oder ist er
//   geschlossen, setzt die nächste Berührung ihn neu auf, statt vergeblich auf ihn zu warten.
let freigeschaltet = false;
function freischalten() {
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
  } catch (e) {
    /* ältere Browser */
  }
  if (ctx && (ctx.state === 'interrupted' || ctx.state === 'closed')) abschalten();
  // Außer auf dem iPhone öffnet eine Berührung den Klang nicht: Android zeigt sonst schon beim ersten Antippen der App
  // den Player (Daniel, 10.12.2026: „Der Player wird nach wie vor angezeigt, sobald ich die App öffne“). Dort darf der
  // Klang nach einer Berührung auch später beginnen, er geht also erst beim ersten Ton auf (audio()).
  if (!ctx && !IOS) return;
  const c = audio();
  if (c.state !== 'running') c.resume().catch(() => {});
  if (!freigeschaltet) {
    const stille = c.createBufferSource();
    stille.buffer = c.createBuffer(1, 1, 22050);
    stille.connect(c.destination);
    stille.start(0);
    freigeschaltet = true;
  }
}

function wecken() {
  if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
  ruheAb();
}

// Ruhe (10.12.2026, Daniel: „durchgehend eine Playerbenachrichtigung“): Android zeigt eine Wiedergabe-Benachrichtigung,
// solange der Klang offen ist, auch wenn nichts zu hören ist. Ist RUHE_MS lang nichts erklungen, nichts geplant und
// nichts berührt worden, oder geht die App ohne Klang in den Hintergrund, wird der Klang geschlossen; der nächste Ton
// öffnet ihn neu. Auf dem iPhone nur angehalten: Dort darf ein neuer Klang nur in einer Berührung beginnen, und ein
// Ton, der beim Antippen startet (Klaviertaste), bliebe sonst stumm.
const RUHE_MS = 10000;
let ruheZeitgeber = null;
function ruheAb() {
  clearTimeout(ruheZeitgeber);
  ruheZeitgeber = ctx ? setTimeout(ruhen, RUHE_MS) : null;
}
function ruhen() {
  if (!ctx) return;
  if (laufend.size) return ruheAb();
  if (IOS) {
    if (ctx.state === 'running') ctx.suspend().catch(() => {});
  } else {
    abschalten();
  }
}
function abschalten() {
  const alt = ctx;
  ctx = null;
  ausgang = null;
  gruppe = null;
  freigeschaltet = false;
  clearTimeout(ruheZeitgeber);
  laufend.clear();
  if (alt && alt.state !== 'closed') alt.close().catch(() => {});
}

export function klangFreischalten() {
  for (const art of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(art, freischalten, { capture: true, passive: true });
  document.addEventListener('pointerdown', wecken, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      if (!laufend.size) ruhen();
    } else if (laufend.size && ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
  });
}

export function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
    const komp = ctx.createDynamicsCompressor();
    komp.threshold.value = -16;
    komp.ratio.value = 3;
    ausgang = ctx.createGain();
    ausgang.gain.value = lautstaerke;
    ausgang.connect(komp);
    komp.connect(ctx.destination);
    neueGruppe();
  }
  // „interrupted“ gibt es unter iOS nach Anrufen oder App-Wechsel
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
  ruheAb();
  return ctx;
}

// Für den Klick-Test und die Fehlersuche: 'zu', wenn kein Klang offen ist, sonst sein Zustand ('running' usw.)
export function klangZustand() {
  return ctx ? ctx.state : 'zu';
}

export function setzeLautstaerke(wert) {
  lautstaerke = wert;
  if (ausgang) ausgang.gain.value = wert;
}

export function jetzt() {
  return audio().currentTime;
}

function merke(quelle) {
  laufend.add(quelle);
  quelle.onended = () => {
    laufend.delete(quelle);
    if (!laufend.size) ruheAb(); // die Ruhe zählt ab dem letzten Ton
  };
}

function neueGruppe() {
  gruppe = ctx.createGain();
  gruppe.connect(ausgang);
}

// Blendet einen Regler in einer Zehntelsekunde aus und liefert die Audio-Zeit, ab der nichts mehr zu hören ist.
// Die 10 ms Vorlauf: Beginnt das Ausblenden in der Vergangenheit, springt der Klang doch wieder.
const VORLAUF = 0.01;
const ABKLINGEN = 0.02; // wie beim normalen Ende eines Orgeltons
export function ausblenden(regler) {
  // Die Uhr des Reglers, nicht ctx: Nach einem Anruf kann der Klang schon neu aufgesetzt sein (freischalten)
  const start = regler.context.currentTime + VORLAUF;
  regler.gain.setTargetAtTime(0, start, ABKLINGEN);
  setTimeout(() => regler.disconnect(), 400);
  return start + ABKLINGEN * 7;
}

// Alles anhalten. Ein Ton, der mitten in der Schwingung endet, knackt (Daniel, 15.12.2026). Deshalb wird die ganze
// Gruppe kurz ausgeblendet, erst danach enden die Töne. Was gleich danach beginnt, läuft über eine neue Gruppe und
// klingt sofort in voller Stärke. Die Töne bleiben in „laufend“, bis sie wirklich zu Ende sind (merke()).
export function stopAlles() {
  if (!ctx || !laufend.size) return;
  const ende = ausblenden(gruppe);
  neueGruppe();
  for (const q of laufend) {
    try {
      q.stop(ende);
    } catch (e) {
      /* schon beendet */
    }
  }
}

const TEILTOENE = {
  klavier: [1, 0.42, 0.24, 0.13, 0.07, 0.04],
  orgel: [1, 0.32, 0.16, 0.07],
};

// Alle Töne schwingen in demselben Raster: Jeder beginnt am Anfang einer vollen Schwingung, gezählt ab dem Start des Klangs
// (höchstens eine Schwingung, also ein paar Millisekunden vor `start`, die Hüllkurve ist dort noch auf 0). Setzt eine zweite
// Stimme auf demselben Ton ein, verstärken sich beide. Vorher löschten sie sich je nach Augenblick teilweise aus, der Ton
// wurde bis zu 10 dB leiser (gemessen am 23.12.2026). Oszillatoren rechnen die Frequenz mit einfacher Genauigkeit.
function rasterStart(start, f) {
  const g = Math.fround(f);
  return Math.max(0, Math.floor(start * g) / g);
}

// Orgelton als eine einzige Schwingung mit reinen Teiltönen: ein Oszillator statt vier, das entlastet das Handy
let orgelWelle = null;
function welleOrgel(c) {
  if (orgelWelle?.c !== c) {
    const sinus = new Float32Array([0, ...TEILTOENE.orgel]);
    orgelWelle = { c, welle: c.createPeriodicWave(new Float32Array(sinus.length), sinus, { disableNormalization: true }) };
  }
  return orgelWelle.welle;
}

// Eigener Regler, z. B. je Stimme beim Anhören der Chorlieder. Töne mit { ziel } laufen darüber.
export function kanal(wert = 1) {
  const c = audio();
  const g = c.createGain();
  g.gain.value = wert;
  g.connect(gruppe);
  return g;
}

// Der Klang der Chorlieder: 'chor' für alle Stimmen, 'stimme' für die eigene bei „laut“ und „Nur“ (etwas heller, mit Anschlag).
// Bis 26.12.2026 waren es Orgel und ein obertonreicher Klavierton. Daniel: „Bei höherer Lautstärke übersteuern die Stimmen
// auf dem Handy und knarzen, vor allem bei Bass laut.“ Jetzt wird die Schwingung je Tonhöhe berechnet:
// - Unter etwa 230 Hz wird sie schwächer. Ein Handylautsprecher kann das nicht abgeben, er scheppert nur. Den Ton erkennt
//   das Ohr an den Obertönen.
// - Obertöne nehmen gleichmäßig ab und enden weich. Viele fast gleich starke Obertöne klingen bei tiefen Tönen wie ein Schnarren.
// - Die Teiltöne sind gegeneinander verschoben, damit sie sich nicht zu einer hohen Spitze addieren.
// - Jede Tonhöhe ist für das Ohr ungefähr gleich laut.
// In der App gilt FARBE. Daniel sucht statt dieser berechneten Töne einen ganz anderen Klang (geruest/klaenge.html). neigung: wie schnell die Obertöne abnehmen.
// hoch: ab hier (Hz) enden sie. bleibt/fall: worauf und wie schnell (s) der Anschlag der eigenen Stimme zurückgeht.
export const KLANGFARBEN = {
  weich: { pegel: 1, neigung: 1.25, hoch: 1300, an: 0.025, aus: 0.03, bleibt: 0.72, fall: 0.25 },
  gesang: { pegel: 0.85, neigung: 0.7, hoch: 1500, an: 0.09, aus: 0.06, bleibt: 0.9, fall: 0.3, vokal: true, beben: 22 },
  gezupft: { pegel: 1.5, neigung: 0.95, hoch: 2400, an: 0.004, aus: 0.07, bleibt: 0.1, fall: 0.4, alle: true },
};
const FARBE = 'weich';
const TIEF = 230;

// Was das Ohr von einer Frequenz mitbekommt (Bewertung A), 1 bei 1000 Hz
function gehoer(f) {
  const q = f * f;
  return (1.2589 * 12194 ** 2 * q * q) / ((q + 20.6 ** 2) * Math.sqrt((q + 107.7 ** 2) * (q + 737.9 ** 2)) * (q + 12194 ** 2));
}

// Teiltöne einer Tonhöhe: [Sinus-Anteil, Cosinus-Anteil] je Teilton
export function teiltoene(m, eigen, farbe = FARBE) {
  const k = KLANGFARBEN[farbe];
  const f0 = 440 * 2 ** ((m - 69) / 12);
  const hoch = k.hoch * (eigen ? 1.35 : 1);
  const a = [];
  for (let n = 1; n <= 16 && n * f0 < 5000; n++) {
    const f = n * f0;
    let w = n ** -k.neigung / Math.sqrt(1 + (TIEF / f) ** 4) / Math.sqrt(1 + (f / hoch) ** 4);
    if (k.vokal) w *= 0.12 + Math.exp(-(((f - 620) / 260) ** 2)) + 0.6 * Math.exp(-(((f - 1080) / 220) ** 2)); // etwa ein offenes „o“
    a.push(w);
  }
  const laut = Math.sqrt(a.reduce((s, w, i) => s + (w * gehoer((i + 1) * f0)) ** 2, 0));
  // Ganz gleich laut hieße, tiefe Töne weit anzuheben. Deshalb nicht ganz.
  const mass = (0.62 * k.pegel) / laut ** 0.88;
  return a.map((w, i) => {
    const phase = (-Math.PI * i * (i + 1)) / a.length;
    return [w * mass * Math.cos(phase), w * mass * Math.sin(phase)];
  });
}

// Eine Schwingung je Tonhöhe, für jeden Klang (AudioContext) neu
let chorWellen = null;
function welleChor(c, m, eigen, farbe) {
  if (chorWellen?.c !== c) chorWellen = { c, je: new Map() };
  const name = `${farbe} ${m} ${eigen}`;
  if (!chorWellen.je.has(name)) {
    const t = teiltoene(m, eigen, farbe);
    const welle = c.createPeriodicWave(new Float32Array([0, ...t.map((x) => x[1])]), new Float32Array([0, ...t.map((x) => x[0])]), { disableNormalization: true });
    chorWellen.je.set(name, welle);
  }
  return chorWellen.je.get(name);
}

// Ein Ton. m = MIDI-Nummer, start in Sekunden (Audio-Zeit), dauer in Sekunden. art: 'klavier', 'orgel',
// 'chor' oder 'stimme' (Klang der Chorlieder, siehe KLANGFARBEN)
export function ton(m, start, dauer, { art = 'klavier', staerke = 0.55, ziel = null, farbe = FARBE } = {}) {
  const c = audio();
  const f = 440 * 2 ** ((m - 69) / 12);
  const huelle = c.createGain();
  huelle.connect(ziel || gruppe);
  const spitze = staerke * 0.3;
  const k = art === 'chor' || art === 'stimme' ? KLANGFARBEN[farbe] : null;
  const anschlag = k ? Math.min(k.an, dauer / 3) : art === 'orgel' ? 0.012 : 0.004;
  huelle.gain.value = 0; // auch vor `start` still, die Schwingung läuft dort schon (rasterStart)
  huelle.gain.setValueAtTime(0, start);
  huelle.gain.linearRampToValueAtTime(spitze, start + anschlag);
  huelle.gain.setValueAtTime(spitze, Math.max(start + anschlag, start + dauer - 0.005));
  huelle.gain.setTargetAtTime(0, start + dauer, k ? k.aus : art === 'klavier' ? 0.07 : 0.02);

  const los = rasterStart(start, f);
  const schwinger = () => {
    const o = c.createOscillator();
    o.start(los);
    o.stop(start + dauer + 0.4);
    merke(o);
    return o;
  };
  if (art === 'orgel') {
    const o = schwinger();
    o.setPeriodicWave(welleOrgel(c));
    o.frequency.value = f;
    o.connect(huelle);
    return;
  }
  if (k) {
    const o = schwinger();
    o.setPeriodicWave(welleChor(c, m, art === 'stimme', farbe));
    o.frequency.value = f;
    if (k.beben) {
      const lfo = schwinger();
      lfo.frequency.value = 5.2;
      const hub = c.createGain(); // Cent
      hub.gain.setValueAtTime(0, start);
      hub.gain.setTargetAtTime(k.beben, start + 0.15, 0.15);
      lfo.connect(hub);
      hub.connect(o.detune);
    }
    if (art === 'stimme' || k.alle) {
      const g = c.createGain();
      g.gain.setValueAtTime(1, start);
      g.gain.setTargetAtTime(k.bleibt, start + anschlag, k.fall);
      o.connect(g);
      g.connect(huelle);
    } else {
      o.connect(huelle);
    }
    return;
  }
  // Klavier: Jeder Teilton klingt für sich ab. Die Teiltöne sind reine Vielfache, sonst reiben sie sich mit den anderen Stimmen
  const abkling = Math.max(0.35, 1.5 - (m - 48) * 0.022);
  TEILTOENE.klavier.forEach((a, i) => {
    const o = schwinger();
    o.type = 'sine';
    o.frequency.value = f * (i + 1);
    const g = c.createGain();
    g.gain.setValueAtTime(a, start);
    g.gain.setTargetAtTime(a * 0.08, start + 0.01, abkling / (1 + i * 0.8));
    o.connect(g);
    g.connect(huelle);
  });
}

// Mehrere Töne zugleich
export function akkord(liste, start, dauer, optionen) {
  liste.forEach((m) => ton(m, start, dauer, { staerke: 0.4, ...optionen }));
}

// Kirchenglocke für die Kapelle (js/views/kapelle.js): berechnet, keine Aufnahme. Teiltöne [Vielfaches, laut, Sekunden]:
// Unterton, Prime, Mollterz, Quinte, Oktave und drei hohe, die nur beim Anschlag klingen.
const GLOCKE = [[0.5, 0.5, 5], [1, 0.8, 3.6], [1.19, 0.55, 2.6], [1.5, 0.25, 1.8], [2, 0.7, 2], [2.52, 0.2, 1.1], [3.01, 0.22, 0.9], [4.1, 0.12, 0.5]];
export function glocke(start, schlagton, staerke = 1) {
  const c = audio();
  for (const [mal, laut, lang] of GLOCKE) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = schlagton * mal;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(laut * staerke * 0.09, start + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, start + lang);
    o.connect(g).connect(gruppe);
    o.start(start);
    o.stop(start + lang + 0.05);
    merke(o);
  }
}

export function klick(t, betont = false) {
  const c = audio();
  const o = c.createOscillator();
  o.type = 'triangle';
  o.frequency.value = betont ? 1760 : 1320;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(betont ? 0.45 : 0.28, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(g);
  g.connect(gruppe);
  o.start(t);
  o.stop(t + 0.07);
  merke(o);
}

// Folge von Tönen: [{ midi, schlaege }] (midi null = Pause). Liefert die Startzeiten.
export function spieleFolge(folge, { tempo = 80, start = null, art = 'klavier', staerke } = {}) {
  const c = audio();
  const sps = 60 / tempo;
  let t = start ?? c.currentTime + 0.12;
  const zeiten = [];
  for (const n of folge) {
    zeiten.push(t);
    const dauer = n.schlaege * sps;
    if (n.midi != null) {
      const klingt = art === 'orgel' ? dauer * 0.92 : dauer * 0.95;
      if (Array.isArray(n.midi)) akkord(n.midi, t, klingt, { art });
      else ton(n.midi, t, klingt, { art, staerke });
    }
    t += dauer;
  }
  return { zeiten, ende: t, sps };
}

// Klicks im Takt. Liefert die Zeiten der Klicks.
export function klicks(start, tempo, anzahl, schlaegeProTakt = 4, leise = false) {
  const sps = 60 / tempo;
  const zeiten = [];
  for (let i = 0; i < anzahl; i++) {
    const t = start + i * sps;
    zeiten.push(t);
    if (!leise) klick(t, i % schlaegeProTakt === 0);
    else leiserKlick(t);
  }
  return zeiten;
}

function leiserKlick(t) {
  const c = audio();
  const o = c.createOscillator();
  o.type = 'triangle';
  o.frequency.value = 1100;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.1, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  o.connect(g);
  g.connect(gruppe);
  o.start(t);
  o.stop(t + 0.05);
  merke(o);
}

// Wie viele Sekunden nach dem Berechnen kommt ein Ton aus dem Gerät? Nimmt den größeren Wert aus dem, was der
// Zeitstempel der Ausgabe ergibt, und dem, was das Gerät selbst meldet (outputLatency, sonst baseLatency).
// So wird die gemeldete Verzögerung sicher ausgeglichen, aber nicht doppelt.
export function ausgabeVerzug(c, nun = performance.now()) {
  const gemeldet = c.outputLatency || c.baseLatency || 0;
  const ts = c.getOutputTimestamp ? c.getOutputTimestamp() : null;
  if (!ts || !(ts.performanceTime > 0)) return gemeldet;
  const gemessen = c.currentTime - (ts.contextTime + (nun - ts.performanceTime) / 1000);
  return gemessen > gemeldet && gemessen < 1 ? gemessen : gemeldet;
}

// Zu welchem Zeitpunkt (Audio-Zeit) hat die Person getippt – so, wie sie den Klang gehört hat?
export function zeitAusEreignis(ev) {
  const c = audio();
  const nun = performance.now();
  const wann = ev && typeof ev.timeStamp === 'number' && ev.timeStamp > 0 ? ev.timeStamp : nun;
  return c.currentTime - (nun - wann) / 1000 - ausgabeVerzug(c, nun);
}

// Wann (performance.now) ist eine Audio-Zeit zu hören? Für Markierungen im Notenbild.
export function sichtbarAb(audioZeit) {
  const c = audio();
  const nun = performance.now();
  return nun + (audioZeit - c.currentTime + ausgabeVerzug(c, nun)) * 1000;
}
