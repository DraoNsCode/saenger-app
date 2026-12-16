// Neuer Lernweg: Klang aus Daten spielen und die klingenden Noten im Bild zeigen.
// klang: {
//   spuren: [{ noten: [{ t, d, m, i?, s? }], art?, staerke?, v? }]   t und d in Vierteln, v: Stimme im Notenbild
//   tempo:  Viertel je Minute
//   ein:    so viele Klicks vorher (Einzählen), takt: Klicks je Takt, schlag: Länge eines Klicks in Vierteln,
//   klicks: so viele leise Klicks während der Musik, stumm: [Nummern dieser Klicks, die ausfallen], laut: Klicks deutlich
//   folge:  statt spuren mehrere Klänge nacheinander [{ klang, pause? }]
// }
import { audio, ton, klick, klicks, stopAlles, sichtbarAb } from '../klang.js';
import { notenElemente } from '../noten.js';

let zeitgeber = [];
let bilder = new Set();

// Alles anhalten: Töne, Zeitgeber, Markierungen
export function halt() {
  zeitgeber.forEach(clearTimeout);
  zeitgeber = [];
  bilder.forEach((el) => el.querySelectorAll('.klingt').forEach((x) => x.classList.remove('klingt')));
  bilder = new Set();
  stopAlles();
}

// Etwas tun, wenn eine Audio-Zeit zu hören ist
export function um(zeit, fn) {
  zeitgeber.push(setTimeout(fn, Math.max(0, sichtbarAb(zeit) - performance.now())));
}

// Dauer in Sekunden, ohne zu spielen
export function laenge(k) {
  if (k.folge) return k.folge.reduce((s, x) => s + laenge(x.klang) + (x.pause ?? 0.5), 0);
  const sps = 60 / (k.tempo || 80);
  const noten = k.spuren.flatMap((s) => s.noten);
  const bis = Math.max(0, ...noten.map((n) => n.t + n.d), (k.klicks || 0) * (k.schlag || 1));
  return ((k.ein || 0) * (k.schlag || 1) + bis) * sps;
}

// Spielt ab start (Audio-Zeit). Liefert { beginn, ende, sps }: beginn ist die Zeit der ersten Note nach dem Einzählen.
export function spiele(k, { start = null, karte = null, beiTeil = null } = {}) {
  const c = audio();
  let t0 = start ?? c.currentTime + 0.12;
  if (k.folge) {
    let ende = t0;
    k.folge.forEach((x, n) => {
      if (beiTeil) um(t0, () => beiTeil(n));
      ende = spiele(x.klang, { start: t0, karte: x.ohneBild ? null : karte }).ende;
      t0 = ende + (x.pause ?? 0.5);
    });
    if (beiTeil) um(ende, () => beiTeil(null));
    return { beginn: start, ende };
  }
  const sps = 60 / (k.tempo || 80);
  const schlag = (k.schlag || 1) * sps;
  const takt = k.takt || 4;
  if (k.ein) klicks(t0, 60 / schlag, k.ein, takt);
  const beginn = t0 + (k.ein || 0) * schlag;
  for (let i = 0; i < (k.klicks || 0); i++) {
    if ((k.stumm || []).includes(i)) continue;
    if (k.laut) klick(beginn + i * schlag, ((k.ein || 0) + i) % takt === 0);
    else klicks(beginn + i * schlag, 60, 1, takt, true);
  }
  let ende = beginn + (k.klicks || 0) * schlag;
  k.spuren.forEach((s) => {
    const els = karte && s.v != null ? notenElemente(karte, s.v) : null;
    if (els) bilder.add(karte);
    s.noten.forEach((n) => {
      const von = beginn + n.t * sps;
      const bis = von + n.d * sps;
      const art = s.art || 'klavier';
      ton(n.m, von, n.d * sps * (art === 'orgel' ? 0.92 : 0.95), { art, staerke: (s.staerke ?? 0.55) * (n.s ?? 1) });
      if (bis > ende) ende = bis;
      if (els && n.i != null && els[n.i]) {
        // Gebundene Noten leuchten zusammen
        const gemeint = els.slice(n.i, (n.bis ?? n.i) + 1);
        um(von, () => gemeint.forEach((e) => e.classList.add('klingt')));
        um(bis - 0.03, () => gemeint.forEach((e) => e.classList.remove('klingt')));
      }
    });
  });
  return { beginn, ende, sps };
}
