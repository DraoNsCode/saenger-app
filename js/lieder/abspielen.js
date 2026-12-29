// Chorlieder anhören: spielt einen Zeitplan (js/lieder/plan.js) ab. Je Linie ein eigener Regler, damit sich
// „Alle Stimmen“, „Meine Stimme laut“, „Nur meine Stimme“ und „Ohne meine Stimme“ während des Spielens umschalten lassen.
// Geplant wird immer nur gut eine Sekunde voraus, damit auch lange Lieder auf dem Handy flüssig laufen.
import { audio, ausblenden, kanal, ton } from '../klang.js';

const VORAUS = 1.2; // Sekunden
// Bei dunklem Bildschirm oder in einer anderen App weckt der Browser die Seite nur noch etwa einmal je Sekunde
const VORAUS_HINTERGRUND = 5;
const TAKT_MS = 60;

const STAERKE = { chor: 0.42, stimme: 0.45, klavier: 0.5 };

// mischung(linie) -> { laut: 0 … 1, art: 'chor' | 'stimme' | 'klavier' } (js/lieder/mischung.js)
// Ohne Einzählen (Daniel, 08.12.2026): das Lied beginnt sofort.
export function spieleLied(plan, { linien, mischung, tempoFaktor = 1, schleife = false, melde = () => {} }) {
  const c = audio();
  const regler = linien.map((_, i) => kanal(mischung(i).laut));
  let anfang = c.currentTime + 0.15;
  let naechste = 0;
  let letzterTakt = -1;
  let aus = false;

  const planen = () => {
    const bis = c.currentTime + (document.hidden ? VORAUS_HINTERGRUND : VORAUS);
    while (naechste < plan.noten.length) {
      const n = plan.noten[naechste];
      const start = anfang + n.zeit / tempoFaktor;
      if (start > bis) break;
      naechste++;
      const m = mischung(n.linie);
      if (m.laut <= 0 || start < c.currentTime - 0.02) continue;
      const dauer = n.dauer / tempoFaktor;
      // Nur vor demselben Ton absetzen, damit er hörbar neu beginnt. Sonst gebunden, wie gesungen: Der Ton endet genau, wo
      // der nächste beginnt. Bis 23.12.2026 riss der Klang nach jedem Ton kurz ab.
      const klingt = n.wieder ? Math.max(0.06, dauer - Math.min(0.08, dauer * 0.12)) : Math.max(0.06, dauer - 0.01);
      ton(n.midi, start, klingt, { art: m.art, staerke: STAERKE[m.art], ziel: regler[n.linie] });
    }
  };

  const schritt = () => {
    if (aus) return;
    planen();
    const imLied = (c.currentTime - (c.outputLatency || 0) - anfang) * tempoFaktor;
    if (imLied >= 0) {
      let k = letzterTakt < 0 ? 0 : letzterTakt;
      while (k + 1 < plan.takte.length && plan.takte[k + 1].zeit <= imLied) k++;
      if (k !== letzterTakt) {
        letzterTakt = k;
        melde({ art: 'takt', index: k, takt: plan.takte[k] });
      }
    }
    if (imLied >= plan.ende + 0.05) {
      if (schleife) {
        // kurze Pause, dann von vorn
        anfang = c.currentTime + 0.6;
        naechste = 0;
        letzterTakt = -1;
        melde({ art: 'neu' });
      } else {
        stopp();
        melde({ art: 'ende' });
      }
    }
  };

  const zeitgeber = setInterval(schritt, TAKT_MS);
  document.addEventListener('visibilitychange', schritt); // beim Weggehen gleich weit genug vorausplanen
  schritt();

  function stopp() {
    if (aus) return;
    aus = true;
    clearInterval(zeitgeber);
    document.removeEventListener('visibilitychange', schritt);
    regler.forEach(ausblenden);
  }

  return {
    stopp,
    // Mischung neu einstellen, während das Lied läuft
    mische() {
      const t = c.currentTime;
      regler.forEach((r, i) => r.gain.setTargetAtTime(mischung(i).laut, t, 0.05));
    },
    get takt() {
      return letzterTakt;
    },
  };
}
