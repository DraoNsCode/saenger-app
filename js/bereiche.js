// Welcher Bereich des Gartens zu welchem Thema gehört (garten/garten.json). Seit 10.12.2026 (Claudes Wahl,
// ENTSCHEIDUNGEN.md „Fünf Störungen“) steht der Garten nicht mehr als Streifen über den Seiten, sondern als rundes Bild
// des Bereichs neben dem Thema, zu dem er gehört. Die Bilder sind die Streifen aus garten/streifen/.
import { h } from './ui.js';

let ordner = null;
const warten = [];

fetch('garten/garten.json')
  .then((r) => r.json())
  .then((d) => {
    ordner = new Map(d.bereiche.filter((b) => b.thema).map((b) => [b.thema, b.ordner || b.platzhalter]));
  })
  .catch(() => {
    ordner = new Map();
  })
  .finally(() => warten.splice(0).forEach((f) => f()));

function bild(themaId) {
  const o = ordner && ordner.get(themaId);
  return o ? `url("${new URL(`garten/streifen/${o}.webp`, document.baseURI).href}")` : null;
}

// art: 'klein' (Liste), 'gross' (Kopf und Karte), 'winzig' (gesperrte Themen). zustand: 'frei', 'jetzt', 'gesperrt'
export function medaillon(themaId, { art = 'klein', zustand = 'frei' } = {}) {
  const el = h('span', { class: `medaillon ${art} ${zustand}`, 'aria-hidden': 'true' });
  const setzen = () => {
    const b = bild(themaId);
    if (b) el.style.setProperty('--bild', b);
  };
  if (ordner) setzen();
  else warten.push(setzen);
  return el;
}
