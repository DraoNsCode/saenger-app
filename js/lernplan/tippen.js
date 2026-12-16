// Vergleicht getippte Zeiten mit den Zielzeiten (aus dem früheren js/uebungen/tippen.js übernommen).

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
