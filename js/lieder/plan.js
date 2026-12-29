// Chorlieder anhören: aus der Klangfassung (js/lieder/musicxml.js) einen Zeitplan in Sekunden machen.
// Rein rechnerisch, ohne Klang, damit die Prüfung ohne Browser läuft.

const STANDARD_TEMPO = 90; // Viertel pro Minute, wenn im Buch weder Zahl noch Tempowort steht (Claudes Wahl)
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
    return { pos, takt: ti, text: mal > 2 ? `${name} (${mal}. Durchgang)` : mal > 1 ? `${name} (Wiederholung)` : name };
  });
}

// Zeitplan für den Ausschnitt von Stelle `von` bis Stelle `bis` (beide eingeschlossen, Positionen im Ablauf).
// Ergebnis: { takte: [{ pos, takt, zeit, ende }], noten: [{ zeit, dauer, midi, linie, wieder? }], ende }, Zeiten in Sekunden ab dem Ausschnitt.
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
  // wieder: Dieselbe Linie singt gleich danach denselben Ton noch einmal (abspielen.js setzt davor kurz ab)
  const zuletzt = new Map();
  for (const n of noten) {
    const schl = `${n.linie}|${n.midi}`;
    const davor = zuletzt.get(schl);
    if (davor && n.zeit - davor.zeit - davor.dauer < 0.05) davor.wieder = true;
    zuletzt.set(schl, n);
  }
  return { takte, noten, ende: takte.length ? takte[takte.length - 1].ende : 0 };
}

// Für den Player des Geräts (js/player.js): Welche Stelle im Ablauf klingt bei dieser Sekunde? Gesprungen wird immer an einen
// Taktanfang. plan ist das ganze Lied, erlaubt sind die Stellen von `von` bis `bis`.
export function stelleBei(plan, sekunde, { von = 0, bis = plan.takte.length - 1 } = {}) {
  let k = von;
  while (k < bis && plan.takte[k + 1].zeit <= sekunde + 0.01) k++;
  return k;
}
// Um einige Sekunden vor oder zurück, mindestens einen Takt weit
export function sprungUm(plan, aktuell, um, { von = 0, bis = plan.takte.length - 1 } = {}) {
  const ziel = stelleBei(plan, plan.takte[aktuell].zeit + um, { von, bis });
  return Math.min(bis, Math.max(von, um < 0 ? Math.min(ziel, aktuell - 1) : Math.max(ziel, aktuell + 1)));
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

// Einzählen vor dem Start gibt es nicht mehr (Daniel, 08.12.2026: „Entferne die Klick-Einzähl-Funktion“).

// ---------- Lage im Notenbild (mitlaufender Takt, Daniel 08.12.2026) ----------
// takte[].r: [[Seite ab 1, x0, y0, x1, y1]] in PDF-Punkten von oben links, über alle Notenzeilen des Systems
// (aus dem Buchleser, werkzeug/buchfassung.mjs). Ein Takt über einen Zeilenwechsel hat zwei Rahmen.

export const hatLage = (kf) => !!kf?.takte?.length && kf.takte.every((t) => Array.isArray(t.r) && t.r.length > 0);

// Der Takt an einem Punkt einer Seite (Taktindex oder -1). Knapp daneben, etwa auf dem Liedtext unter dem System,
// zählt der nächste Takt, wenn er höchstens `rand` Punkte entfernt ist.
export function taktAn(kf, seite, x, y, rand = 18) {
  let best = -1;
  let abstand = Infinity;
  kf.takte.forEach((t, ti) => {
    for (const [s, x0, y0, x1, y1] of t.r || []) {
      if (s !== seite) continue;
      const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
      if (d < abstand) {
        abstand = d;
        best = ti;
      }
    }
  });
  return abstand <= rand ? best : -1;
}

// Eine Stelle zum Üben aus zwei angetippten Takten: { von, bis } im Ablauf. Kommen die Takte mehrmals vor, gilt das kürzeste
// Stück, sonst liefe eine Stelle rund um ein Wiederholungszeichen erst durch die ganze Wiederholung. Die Reihenfolge beim
// Antippen ist egal.
export function stelleAus(kf, a, b) {
  const kuerzeste = (x, y) => {
    let best = null;
    let von = -1;
    kf.ablauf.forEach((t, pos) => {
      if (t === x) von = pos;
      if (t === y && von >= 0 && (!best || pos - von < best.bis - best.von)) best = { von, bis: pos };
    });
    return best;
  };
  // Erst in der Reihenfolge der Noten suchen
  return a <= b ? kuerzeste(a, b) || kuerzeste(b, a) : kuerzeste(b, a) || kuerzeste(a, b);
}

// Stelle im Ablauf für einen angetippten Takt: beim ersten Mal. Während des Spielens (aktuell = Stelle, die gerade
// klingt) bei dem Mal, das der aktuellen Stelle am nächsten liegt, damit man in einer Wiederholung bleibt.
export function stelleFuer(kf, ti, aktuell = null) {
  const mal = kf.ablauf.map((t, pos) => (t === ti ? pos : -1)).filter((p) => p >= 0);
  if (!mal.length) return -1;
  if (aktuell == null) return mal[0];
  return mal.reduce((a, b) => (Math.abs(b - aktuell) < Math.abs(a - aktuell) ? b : a));
}
