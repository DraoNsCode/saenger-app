// Chorlieder anhören: spielt einen Zeitplan (js/lieder/plan.js) ab. Je Linie ein eigener Regler, damit sich
// „Alle Stimmen“, „Meine Stimme laut“, „Nur meine Stimme“ und „Ohne meine Stimme“ während des Spielens umschalten lassen.
// Geplant wird immer nur gut eine Sekunde voraus, damit auch lange Lieder auf dem Handy flüssig laufen.
import { audio, kanal, ton, klick } from '../klang.js';

const VORAUS = 1.2; // Sekunden
const TAKT_MS = 60;

// mischung(linie) -> { laut: 0 … 1, art: 'orgel' | 'klavier' }
export function spieleLied(plan, { linien, mischung, tempoFaktor = 1, einzaehlen = null, schleife = false, melde = () => {} }) {
  const c = audio();
  const regler = linien.map((_, i) => kanal(mischung(i).laut));
  let anfang = c.currentTime + 0.15;
  if (einzaehlen) {
    const abstand = (60 / einzaehlen.tempo / tempoFaktor) * einzaehlen.schlag;
    for (let k = 0; k < einzaehlen.anzahl; k++) klick(anfang + k * abstand, k === 0);
    anfang += einzaehlen.anzahl * abstand;
  }
  let naechste = 0;
  let letzterTakt = -1;
  let aus = false;

  const planen = () => {
    const bis = c.currentTime + VORAUS;
    while (naechste < plan.noten.length) {
      const n = plan.noten[naechste];
      const start = anfang + n.zeit / tempoFaktor;
      if (start > bis) break;
      naechste++;
      const m = mischung(n.linie);
      if (m.laut <= 0 || start < c.currentTime - 0.02) continue;
      const dauer = n.dauer / tempoFaktor;
      // kurz absetzen, damit wiederholte Töne hörbar neu beginnen
      const klingt = Math.max(0.06, dauer - Math.min(0.08, dauer * 0.12));
      ton(n.midi, start, klingt, { art: m.art, staerke: m.art === 'klavier' ? 0.5 : 0.42, ziel: regler[n.linie] });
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
  schritt();

  function stopp() {
    if (aus) return;
    aus = true;
    clearInterval(zeitgeber);
    const t = c.currentTime;
    for (const r of regler) {
      r.gain.cancelScheduledValues(t);
      r.gain.setTargetAtTime(0, t, 0.03);
      setTimeout(() => r.disconnect(), 400);
    }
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
