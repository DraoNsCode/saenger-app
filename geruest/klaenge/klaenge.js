// Echte Aufnahmen statt berechneter Töne, zum Vergleichen für Daniel (26.12.2026). Vorschlag, noch nicht in der App.
// Liegt absichtlich nicht unter js/: Der Service Worker gibt von dort den Code der zuletzt gestarteten App heraus.
// Herkunft und Lizenz der Aufnahmen: LIZENZ.md.
import { teiltoene } from '../../js/klang.js?ton=2'; // nur für „wie jetzt“

// Je Klang eine Datei mit allen Tönen hintereinander. Ton: [MIDI, Beginn, Dauer, Verstimmung in Cent, Einstieg, Schleife von, bis] (s)
const LISTE = {
  'klavier': { pegel: 1.188, toene: [[35,0.252,5.59998,-4.8,0],[40,5.91197,5.59998,-1.8,0],[43,11.57195,5.59998,-1.4,0],[45,17.23193,5.59998,-0.8,0],[48,22.8919,5.59998,2.8,0],[50,28.55188,5.59998,2.9,0],[55,34.21186,5.59998,3.0,0],[57,39.87184,5.59998,3.3,0],[60,45.53181,5.59998,5.0,0],[62,51.19179,5.59998,4.6,0],[67,56.85177,5.59998,3.9,0],[69,62.51175,5.59998,5.2,0],[72,68.17172,4.32209,4.4,0],[76,72.55381,5.39907,5.7,0],[79,78.01288,5.59998,6.6,0],[80,83.67286,3.14136,8.2,0],[85,86.87422,3.88107,6.4,0]] },
  'chor-a': { pegel: 0.632, toene: [[39,0.252,2.3112,-33.9,0.045,1.20975,2.061187],[42,2.6232,2.53293,-15.6,0.065,0.672531,2.282906],[45,5.21612,3.02982,-10.1,0.128,0.902961,2.779805],[48,8.30594,3.26503,-25.1,0.02,1.424,3.015031],[51,11.63098,3.39603,-40.0,0.095,1.377406,3.146031],[54,15.08701,3.28435,-21.7,0.064,1.068619,3.034338],[57,18.43136,2.85891,-28.0,0.067,0.914312,2.608906],[60,21.35027,2.80499,-5.5,0.057,1.298921,2.554984],[63,24.21526,2.68361,-27.3,0,1.025084,2.433584],[66,26.95887,3.00091,-10.6,0.036,0.560969,2.750906],[69,30.01977,2.67365,5.5,0.078,0.655994,2.42365],[72,32.75342,1.90971,-1.1,0,0.561728,1.659697],[75,34.72313,2.54363,-23.9,0.033,0.734,2.293625],[78,37.32676,1.97231,-4.3,0,0.465797,1.722297],[81,39.35907,2.56533,-11.8,0.102,0.825981,2.315325]] },
  'orgel': { pegel: 0.692, toene: [[36,0.252,3.02766,7.8,0.005,1.112109,2.777687],[39,3.33966,4.02075,13.7,0.021,1.976621,3.770771],[42,7.42041,4.41057,8.0,0,2.09805,4.16059],[45,11.89098,4.40769,10.0,0,1.41254,4.15771],[48,16.35866,5.23723,8.6,0,2.600272,4.987256],[51,21.6559,4.68401,8.0,0.079,2.128367,4.434036],[54,26.39991,4.49347,8.1,0.022,1.392925,4.243492],[57,30.95338,4.40776,8.4,0,2.210068,4.157778],[60,35.42113,4.34571,6.6,0.026,2.059093,4.095737],[63,39.82685,3.37787,8.7,0.157,1.023673,3.127891],[66,43.26472,2.75637,6.4,0,0.955964,2.506395],[69,46.08109,3.8205,7.5,0,2.170703,3.570522],[72,49.96159,2.87902,4.9,0,0.622834,2.629048],[75,52.90061,3.07694,8.1,0,1.580068,2.826961],[78,56.03755,3.03971,6.3,0,1.258934,2.789728],[81,59.13726,3.11474,8.6,0,1.182086,2.864762],[84,62.312,2.74322,7.0,0,0.618277,2.493243]] },
  'streicher': { pegel: 1.155, toene: [[36,0.252,6.67043,0.2,0.41,2.141837,6.420431],[38,6.98243,5.86837,1.7,0.069,1.688322,5.618367],[43,12.91079,6.73259,-0.2,0.051,3.799206,6.482585],[47,19.70338,6.02483,0.8,0.172,2.409161,5.77483],[50,25.78821,6.74367,6.4,0.174,3.191406,6.493673],[53,32.59188,6.42395,0.0,0.143,3.573129,6.173946],[57,39.07583,4.51002,-2.6,0.22,1.941383,4.260023],[59,43.64585,7.71007,-1.2,0.077,4.000204,7.460068],[62,51.41592,9.63805,2.3,0.223,2.755692,9.38805],[66,61.11397,6.8756,-0.0,0.271,2.134104,6.625601],[69,68.04957,5.73349,-4.3,0.126,2.771859,5.483492],[72,73.84306,6.89224,1.8,0.135,3.660612,6.642245],[76,80.79531,5.50578,1.9,0.276,2.663333,5.255782],[79,86.36109,4.51964,0.1,0.209,2.255374,4.269637],[83,90.94073,8.14293,3.1,0.051,2.850499,7.892925]] },
};
const MARKE = 0.101; // Ein kurzer Pieps am Anfang jeder Datei. MP3-Leser setzen den Anfang verschieden, daran erkennt man die Lage.
const AUS = { klavier: 0.09, 'chor-a': 0.09, orgel: 0.06, streicher: 0.1 }; // so schnell verklingt ein Ton (s)

let ctx, ziel, hall;
const dateien = new Map();
export const uhr = () => ctx?.currentTime ?? 0;

export function oeffne() {
  if (ctx) return ctx.resume();
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch (e) { /* ältere Browser */ }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  ziel = ctx.createGain();
  // Schützt vor Übersteuern, wenn viele laute Töne zusammenkommen
  const grenze = ctx.createDynamicsCompressor();
  grenze.threshold.value = -10;
  grenze.ratio.value = 4;
  ziel.connect(grenze);
  grenze.connect(ctx.destination);
  // Raum: gerechneter Nachhall von gut einer Sekunde, hohe Töne verklingen schneller
  const n = Math.round(ctx.sampleRate * 1.5);
  const raum = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let k = 0; k < 2; k++) {
    const d = raum.getChannelData(k);
    let tief = 0;
    for (let i = 0; i < n; i++) {
      const t = i / ctx.sampleRate;
      tief += (Math.random() * 2 - 1 - tief) * (0.5 * Math.exp(-t * 2.2) + 0.06);
      d[i] = t < 0.012 ? 0 : tief * Math.exp(-t * 4.6);
    }
  }
  hall = ctx.createGain();
  hall.gain.value = 0.32;
  const faltung = ctx.createConvolver();
  faltung.buffer = raum;
  const ohneTief = ctx.createBiquadFilter();
  ohneTief.type = 'highpass';
  ohneTief.frequency.value = 220;
  hall.connect(ohneTief);
  ohneTief.connect(faltung);
  faltung.connect(ziel);
  return ctx.resume();
}

export function lade(name) {
  if (name === 'jetzt') return Promise.resolve();
  if (!dateien.has(name)) {
    const lauf = (async () => {
      const r = await fetch(new URL(`${name}.mp3`, import.meta.url));
      if (!r.ok) throw new Error(`${name}: ${r.status}`);
      const daten = await ctx.decodeAudioData(await r.arrayBuffer());
      const d = daten.getChannelData(0);
      let wo = 0;
      for (let i = 0; i < 0.25 * daten.sampleRate; i++) if (Math.abs(d[i]) > Math.abs(d[wo])) wo = i;
      return { daten, versatz: wo / daten.sampleRate - MARKE };
    })();
    lauf.catch(() => dateien.delete(name));
    dateien.set(name, lauf);
    lauf.then((x) => dateien.set(name, x), () => {});
  }
  return Promise.resolve(dateien.get(name));
}

export function regler(wert) {
  const g = ctx.createGain();
  g.gain.value = wert;
  g.connect(ziel);
  g.connect(hall);
  return g;
}

export function ton(name, m, start, dauer, wohin, eigen = false) {
  const h = ctx.createGain();
  h.connect(wohin);
  h.gain.value = 0;
  h.gain.setValueAtTime(0, start);
  let q;
  if (name === 'jetzt') {
    const t = teiltoene(m, eigen, 'weich');
    q = ctx.createOscillator();
    q.setPeriodicWave(ctx.createPeriodicWave(new Float32Array([0, ...t.map((x) => x[1])]), new Float32Array([0, ...t.map((x) => x[0])]), { disableNormalization: true }));
    q.frequency.value = 440 * 2 ** ((m - 69) / 12);
    h.gain.linearRampToValueAtTime(0.18, start + 0.025);
    h.gain.setTargetAtTime(0, start + dauer, 0.03);
    q.start(start);
  } else {
    const { daten, versatz } = dateien.get(name);
    const { pegel, toene } = LISTE[name];
    const [wurzel, ab, lang, cent, einstieg, von, bis] = toene.reduce((a, b) => (Math.abs(b[0] - m) < Math.abs(a[0] - m) ? b : a));
    q = ctx.createBufferSource();
    q.buffer = daten;
    const schnell = 2 ** ((m - wurzel - cent / 100) / 12);
    q.playbackRate.value = schnell;
    const anfang = ab + versatz + einstieg;
    if (bis) {
      q.loop = true;
      q.loopStart = ab + versatz + von;
      q.loopEnd = ab + versatz + bis;
      q.start(start, anfang);
    } else q.start(start, anfang, lang - einstieg);
    h.gain.linearRampToValueAtTime(pegel, start + (einstieg > 0.02 ? 0.035 : 0.004));
    h.gain.setTargetAtTime(0, start + dauer, AUS[name]);
  }
  q.connect(h);
  q.stop(start + dauer + 0.7);
  q.onended = () => h.disconnect();
}
