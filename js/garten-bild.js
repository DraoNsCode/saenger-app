// Das Bild auf der Ergebnisseite (25.12.2026): Was durch die Runde im Garten gewachsen ist, genau in der Mitte, mit einem
// Pinselrand in den dunklen Grund gemalt (Daniel: „Ansonsten schau, dass das Item aus dem Garten immer mittig ist und füge es
// evtl. als Animation von neu zu geschafft ein“). Zuerst ist die Stelle zu sehen, wie sie vor der Runde war, dann wächst das Neue.
// Bilder und Maße: js/garten-daten.js; „ding“ ist das Gewachsene selbst (garten/bau/mitte.py). Aussehen: css/form.css.
import { ORT, BREITE, BEREICH_HOCH, BEREICHE } from './garten-daten.js';
import { waechst } from './garten.js';
import { h } from './ui.js';

const adresse = (bild) => new URL(`../${ORT}${bild}`, import.meta.url).href;
const alleEbenen = () => BEREICHE.flatMap((b) => b.ebenen.map((e) => ({ b, e })));

// Was gerade im Garten steht. Vor dem Eintragen einer Runde aufrufen und an gartenBild geben.
export const gewachsenes = () => new Set(alleEbenen().filter(({ b, e }) => waechst(e.wann, b.thema)).map(({ e }) => e.bild));

const SICHT = 1.95; // so viel Umgebung ist zu sehen, gemessen an der größeren Seite des Dings
const MINDESTENS = 320; // darunter würde das gemalte Bild unscharf
const GROSS = ['ganz', 'weg', 'bereich']; // große Stücke zuerst: Sie kommen zusammen mit dem der Station

function lade(bild) {
  const i = new Image();
  i.src = adresse(bild);
  return i.decode().then(() => i);
}

// Die Umgebung hört am Gartenrand auf. Damit das Ding trotzdem in der Mitte steht, geht es dort gespiegelt weiter.
function male(flaeche, bilder, [x0, y0, sicht]) {
  const c = flaeche.getContext('2d');
  const z = flaeche.width / sicht;
  c.imageSmoothingQuality = 'high';
  for (const i of [-1, 1, 0]) {
    for (const j of [-1, 1, 0]) {
      // ein Bildpunkt mehr, sonst bleibt an der Spiegelkante eine feine Linie
      c.setTransform(i ? -z : z, 0, 0, j ? -z : z, ((i > 0 ? 2 * BREITE - 2 : i < 0 ? 2 : 0) - x0) * z, ((j > 0 ? 2 * BEREICH_HOCH - 2 : j < 0 ? 2 : 0) - y0) * z);
      for (const { bild, lage } of bilder) c.drawImage(bild, ...lage);
    }
  }
}

// vorher: was schon da war. Liefert { el, neu } oder null, wenn die Station nichts in den Garten bringt.
export function gartenBild(stationId, vorher) {
  const alle = alleEbenen();
  const neue = alle.filter(({ b, e }) => !vorher.has(e.bild) && waechst(e.wann, b.thema));
  const rang = (e) => (GROSS.indexOf(e.wann) + 1 || (e.wann === stationId ? 8 : 9));
  const { b, e } = neue.sort((p, q) => rang(p.e) - rang(q.e))[0] || alle.find((x) => x.e.wann === stationId && vorher.has(x.e.bild)) || {};
  if (!e) return null;
  const neu = neue.length > 0;
  const [x, y, breit, hoch] = e.ding;
  const sicht = Math.min(BREITE, Math.max(MINDESTENS, Math.max(breit, hoch) * SICHT));
  const blick = [x + breit / 2 - sicht / 2, y + hoch / 2 - sicht / 2, sicht];

  const flaechen = [0, 1].map(() => h('canvas', { width: 720, height: 720 }));
  const el = h('div', { class: 'garten-bild', role: 'img', 'aria-label': neu ? 'Dein Garten: Hier ist etwas Neues gewachsen' : 'Eine Stelle in deinem Garten' }, h('div', { class: 'garten-bild-rand' }, ...flaechen), h('span', { class: 'garten-schein' }));
  // Nur laden, was im Ausschnitt liegt, das Gespiegelte liegt gleich daneben
  const nah = ([a, c, w, t]) => a < blick[0] + 2 * sicht && a + w > blick[0] - sicht && c < blick[1] + 2 * sicht && c + t > blick[1] - sicht;
  const ebenen = b.ebenen.filter((q) => waechst(q.wann, b.thema) && nah(q.lage));
  Promise.all([lade(b.grund), ...ebenen.map((q) => lade(q.bild))])
    .then(([grund, ...bilder]) => {
      const boden = { bild: grund, lage: [0, 0, BREITE, BEREICH_HOCH] };
      const teile = ebenen.map((q, i) => ({ bild: bilder[i], lage: q.lage, alt: vorher.has(q.bild) }));
      male(flaechen[0], [boden, ...teile.filter((t) => t.alt)], blick);
      male(flaechen[1], [boden, ...teile], blick);
      el.classList.add(neu ? 'waechst' : 'steht');
    })
    .catch(() => el.classList.add('ohne-bild')); // etwa ohne Netz: Dann bleibt die Bühne leer
  return { el, neu };
}
