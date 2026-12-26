// Das Bild auf der Ergebnisseite (25.12.2026): Was durch die Runde im Garten gewachsen ist, genau in der Mitte, mit einem
// Pinselrand in den dunklen Grund gemalt (Daniel: „Ansonsten schau, dass das Item aus dem Garten immer mittig ist und füge es
// evtl. als Animation von neu zu geschafft ein“). Zuerst ist die Stelle zu sehen, wie sie vor der Runde war, dann wächst das Neue.
// Bilder und Maße: js/garten-daten.js; „ding“ ist das Gewachsene selbst (garten/bau/mitte.py). Aussehen: css/form.css.
import { ORT, BREITE, BEREICH_HOCH, OBEN_HOCH, OBEN_DECKT, BEREICHE } from './garten-daten.js';
import { waechst } from './garten.js';
import { h } from './ui.js';

const adresse = (bild) => new URL(`../${ORT}${bild}`, import.meta.url).href;
const alleEbenen = () => BEREICHE.flatMap((b) => b.ebenen.map((e) => ({ b, e })));

// Was gerade im Garten steht. Vor dem Eintragen einer Runde aufrufen und an gartenBild geben.
export const gewachsenes = () => new Set(alleEbenen().filter(({ b, e }) => waechst(e.wann, b.thema)).map(({ e }) => e.bild));

const SICHT = 1.95; // so viel Umgebung ist zu sehen, gemessen an der größeren Seite des Dings
const MINDESTENS = 270; // darunter würde das gemalte Bild unscharf
const NAEHER = 220; // so nah darf es am Gartenrand heran
const RAND_INNEN = 0.86; // so viel von der Breite lässt der Pinselrand stehen
const GROSS = ['ganz', 'weg', 'bereich']; // große Stücke zuerst: Sie kommen zusammen mit dem der Station

function lade(bild) {
  const i = new Image();
  i.src = adresse(bild);
  return i.decode().then(() => i);
}

// Welcher Ausschnitt [x, y, Seite] zu sehen ist: immer das Ding in der Mitte. Steht es nah am Gartenrand, rückt das Bild näher
// heran, statt über den Rand hinaus zu zeigen.
export function blickAuf([x, y, breit, hoch, achse, fest]) {
  const mx = x + breit / 2;
  const gross = Math.max(breit, hoch);
  const wunsch = Math.min(BREITE, Math.max(MINDESTENS, gross * SICHT));
  const bisRand = (2 * Math.min(mx, BREITE - mx)) / RAND_INNEN;
  const sicht = fest ? fest : achse ? gross * 1.25 : Math.min(wunsch, Math.max(bisRand, NAEHER, gross * 0.6));
  return [mx - sicht / 2, y + hoch / 2 - sicht / 2, sicht];
}

// Was im Ausschnitt zu sehen ist, von hinten nach vorn wie in js/views/garten.js: der Bereich darüber, der eigene, der darunter.
// Darüber und darunter geht der echte Garten weiter. steht(ebene) sagt, was schon gewachsen ist.
export async function malteile(b, ding, blick, steht) {
  const [bx, by, sicht] = blick;
  const teile = [];
  for (const n of BEREICHE.slice(Math.max(0, BEREICHE.indexOf(b) - 1), BEREICHE.indexOf(b) + 2).reverse()) {
    const dy = n.y - b.y;
    const da = ([x, y, w, t]) => x < bx + 2 * sicht && x + w > bx - sicht && y + dy < by + sicht && y + dy + t > by;
    const dazu = (bild, lage, ab = 0, e = null) => da(lage) && teile.push({ bild, lage: [lage[0], lage[1] + dy, lage[2], lage[3]], ab: ab + dy, e });
    dazu(n.grund, [0, 0, BREITE, BEREICH_HOCH], n.oben ? OBEN_DECKT : 0);
    if (n.oben) dazu(n.oben, [0, 0, BREITE, OBEN_HOCH]);
    for (const e of n.ebenen) if (steht(e, n)) dazu(e.bild, e.lage, -BEREICH_HOCH, e);
  }
  const bilder = await Promise.all(teile.map((t) => lade(t.bild)));
  return teile.map((t, i) => ({ ...t, bild: bilder[i], ding: t.e === ding }));
}

// Neben dem Garten ist nichts. Reicht der Ausschnitt trotzdem etwas darüber hinaus, geht dort der Boden gespiegelt weiter, ohne
// das Ding selbst, sonst stünde es zweimal da. Was der Rand mitten durchschneidet (Pavillon, Laube, Schuppen, Heuwagen), hat eine
// Achse (ding[4]) und wird an ihr gespiegelt, dann steht es ganz da. Nach oben und unten ist nur unter der Obstwiese und über der
// Kapelle Schluss.
export function male(flaeche, teile, [x0, y0, sicht], [, , , , achse, , ab = 0] = []) {
  const c = flaeche.getContext('2d');
  const z = flaeche.width / sicht;
  c.imageSmoothingQuality = 'high';
  const links = achse && achse < BREITE / 2 ? achse : 0;
  const rechts = achse && !links ? achse : BREITE;
  const boden = Math.max(...teile.map((t) => t.lage[1] + t.lage[3]));
  const decke = Math.min(...teile.map((t) => t.lage[1]));
  for (const i of [-1, 1, 0]) {
    if (i < 0 ? x0 >= links : i > 0 ? x0 + sicht <= rechts : false) continue;
    for (const j of [-1, 1, 0]) {
      if (j < 0 ? y0 >= decke : j > 0 ? y0 + sicht <= boden : false) continue;
      for (const { bild, lage, ab: oben, ding } of teile) {
        if ((i || j) && ding && !achse) continue;
        const von = i && ding ? Math.max(links, ab) : links;
        // ein Bildpunkt mehr, sonst bleibt an der Spiegelkante eine feine Linie
        const dx = i > 0 ? 2 * rechts - 2 : i < 0 ? 2 * links + 2 : 0;
        const dy = j > 0 ? 2 * boden - 2 : j < 0 ? 2 * decke + 2 : 0;
        c.setTransform(i ? -z : z, 0, 0, j ? -z : z, (dx - x0) * z, (dy - y0) * z);
        c.save();
        c.beginPath();
        c.rect(von, oben, rechts - von, 4 * BEREICH_HOCH);
        c.clip();
        c.drawImage(bild, ...lage);
        c.restore();
      }
    }
  }
}

// vorher: was schon da war. Liefert { el, neu } oder null, wenn die Station nichts in den Garten bringt.
export function gartenBild(stationId, vorher) {
  const alle = alleEbenen();
  // Nach der letzten Pflichtstation öffnet sich auch die Kapelle. Das verrät dieses Bild nicht, dafür gibt es die Feier (js/views/kapelle.js).
  const kapelleNeu = alle.some(({ b, e }) => e.wann === 'weg' && !vorher.has(e.bild) && waechst(e.wann, b.thema));
  const neue = alle.filter(({ b, e }) => !vorher.has(e.bild) && waechst(e.wann, b.thema) && !(kapelleNeu && !b.thema));
  const rang = (e) => (GROSS.indexOf(e.wann) + 1 || (e.wann === stationId ? 8 : 9));
  const { b, e } = neue.sort((p, q) => rang(p.e) - rang(q.e))[0] || alle.find((x) => x.e.wann === stationId && vorher.has(x.e.bild)) || {};
  if (!e) return null;
  const neu = neue.length > 0;
  const blick = blickAuf(e.ding);

  const flaechen = [0, 1].map(() => h('canvas', { width: 720, height: 720 }));
  const el = h('div', { class: 'garten-bild', role: 'img', 'aria-label': neu ? 'Dein Garten: Hier ist etwas Neues gewachsen' : 'Eine Stelle in deinem Garten' }, h('div', { class: 'garten-bild-rand' }, ...flaechen), h('span', { class: 'garten-schein' }));
  malteile(b, e, blick, (q, n) => waechst(q.wann, n.thema))
    .then((teile) => {
      male(flaechen[0], teile.filter((t) => !t.e || vorher.has(t.e.bild)), blick, e.ding);
      male(flaechen[1], teile, blick, e.ding);
      el.classList.add(neu ? 'waechst' : 'steht');
    })
    .catch(() => el.classList.add('ohne-bild')); // etwa ohne Netz: Dann bleibt die Bühne leer
  return { el, neu };
}
