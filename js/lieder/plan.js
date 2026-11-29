// Chorlieder anhören: aus der Klangfassung (js/lieder/musicxml.js) einen Zeitplan in Sekunden machen.
// Rein rechnerisch, ohne Klang, damit die Prüfung ohne Browser läuft.

const STANDARD_TEMPO = 90; // Viertel pro Minute, wenn die Noten keine Zahl angeben (Claudes Wahl)
const EPS = 1e-6;

// Stellen im Ablauf zum Auswählen: [{ pos, takt, text }]. Kommt ein Takt mehrmals vor, steht das dabei.
export function stellen(kf) {
  const schon = new Map();
  return kf.ablauf.map((ti, pos) => {
    const mal = (schon.get(ti) || 0) + 1;
    schon.set(ti, mal);
    const { n, l, z, t } = kf.takte[ti];
    // Auftakt: Takt 0 oder ein kürzerer erster Takt. Zählt das Notenprogramm ihn als Takt 1, bleibt die Nummer wie im Druck.
    const auftakt = n === '0' || (ti === 0 && l < (z * 4) / t - EPS);
    const name = auftakt ? (n === '0' || !n ? 'Auftakt' : `Takt ${n} (Auftakt)`) : `Takt ${n}`;
    return { pos, takt: ti, text: mal > 1 ? `${name}, beim ${mal}. Mal` : name };
  });
}

// Zeitplan für den Ausschnitt von Stelle `von` bis Stelle `bis` (beide eingeschlossen, Positionen im Ablauf).
// Ergebnis: { takte: [{ pos, takt, zeit, ende }], noten: [{ zeit, dauer, midi, linie }], ende }, Zeiten in Sekunden ab dem Ausschnitt.
export function plane(kf, { von = 0, bis = null } = {}) {
  const letzte = kf.ablauf.length - 1;
  bis = bis == null ? letzte : Math.min(Math.max(bis, von), letzte);
  // Noten je Takt und Linie
  const jeTakt = kf.takte.map(() => []);
  kf.linien.forEach((l, li) => {
    for (const [ti, ab, dauer, midi, bogen] of l.noten) jeTakt[ti]?.push({ li, ab, dauer, midi, bogen });
  });
  const tempoJeTakt = kf.takte.map(() => []);
  for (const [ti, ab, bpm] of kf.tempo || []) tempoJeTakt[ti]?.push([ab, bpm]);
  tempoJeTakt.forEach((t) => t.sort((a, b) => a[0] - b[0]));

  let bpm = STANDARD_TEMPO;
  let zeit = 0;
  let nullpunkt = null;
  const takte = [];
  const noten = [];
  const offen = new Map(); // Haltebogen: Linie|Ton -> Note

  for (let pos = 0; pos <= bis; pos++) {
    const ti = kf.ablauf[pos];
    const t = kf.takte[ti];
    const wechsel = tempoJeTakt[ti];
    // Zeit innerhalb des Taktes: stückweise mit den Tempowechseln
    const anfangsTempo = bpm;
    const sek = (ab) => {
      let s = 0;
      let p = 0;
      let b = anfangsTempo;
      for (const [w, neu] of wechsel) {
        if (w > ab) break;
        s += ((w - p) * 60) / b;
        p = w;
        b = neu;
      }
      return s + ((ab - p) * 60) / b;
    };
    if (wechsel.length) bpm = wechsel[wechsel.length - 1][1];
    const dabei = pos >= von;
    if (dabei && nullpunkt == null) nullpunkt = zeit;
    if (dabei) {
      takte.push({ pos, takt: ti, zeit: zeit - nullpunkt, ende: zeit + sek(t.l) - nullpunkt });
      for (const n of jeTakt[ti]) {
        const start = zeit + sek(n.ab) - nullpunkt;
        const ende = zeit + sek(n.ab + n.dauer) - nullpunkt;
        const schl = `${n.li}|${n.midi}`;
        const vorher = offen.get(schl);
        if (vorher && Math.abs(vorher.zeit + vorher.dauer - start) < 0.01) {
          vorher.dauer = ende - vorher.zeit;
          if (!n.bogen) offen.delete(schl);
          continue;
        }
        const note = { zeit: start, dauer: ende - start, midi: n.midi, linie: n.li };
        noten.push(note);
        if (n.bogen) offen.set(schl, note);
        else offen.delete(schl);
      }
    }
    zeit += sek(t.l);
  }
  noten.sort((a, b) => a.zeit - b.zeit || b.midi - a.midi);
  return { takte, noten, ende: takte.length ? takte[takte.length - 1].ende : 0 };
}

// Einsatzton: der Klang am Anfang des Ausschnitts und der erste eigene Ton.
// linien: Indizes der eigenen Linien. Ergebnis: { akkord: [MIDI], eigener: MIDI | null }
export function einsatz(plan, eigene, mitsingend) {
  const chor = plan.noten.filter((n) => mitsingend.includes(n.linie));
  if (!chor.length) return { akkord: [], eigener: null };
  const t0 = chor[0].zeit;
  const akkord = [...new Set(chor.filter((n) => n.zeit < t0 + 0.05).map((n) => n.midi))].sort((a, b) => a - b);
  const meine = plan.noten.find((n) => eigene.includes(n.linie));
  return { akkord, eigener: meine ? meine.midi : null };
}

// Einzählen: Schläge eines Taktes (6/8 und 9/8 in punktierten Vierteln, sonst nach dem Nenner)
export function einzaehlen(kf, pos = 0) {
  const t = kf.takte[kf.ablauf[pos]] || { z: 4, t: 4 };
  if (t.t === 8 && t.z % 3 === 0 && t.z > 3) return { anzahl: t.z / 3, schlag: 1.5 };
  return { anzahl: t.z, schlag: 4 / t.t };
}

// Tempo am Anfang des Ausschnitts (Viertel pro Minute), für das Einzählen
export function tempoBei(kf, pos = 0) {
  let bpm = STANDARD_TEMPO;
  for (let p = 0; p <= pos && p < kf.ablauf.length; p++) {
    const ti = kf.ablauf[p];
    for (const [t, ab, b] of kf.tempo || []) if (t === ti && (p < pos || ab < EPS)) bpm = b;
  }
  return bpm;
}
