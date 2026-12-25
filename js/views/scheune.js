// Die Scheune (23.12.2026): alle Abzeichen in einem gemalten Bild statt in zwei Regalen (Daniel: „ein zusammenhängendes
// Bild (z.B. Scheune) …, in dem die Abzeichen gesammelt werden“). Dritter Teil von „Üben“, weil die Abzeichen nur dafür
// gelten. Einzelheiten sind Claudes Wahl: Jedes Ding ist eine Ebene über der leeren Scheune (js/scheune-daten.js). Wie im
// Garten ist nur zu sehen, was man sich erübt hat; was noch fehlt, steht in der Liste. Antippen erklärt, wofür es etwas gibt.
import { h, icon, blatt, hilfeBlatt, bogen, abschnitt, uebenUmschalter } from '../ui.js';
import { alleAbzeichen, neueAbzeichen, naechsteZiele, GRUPPEN } from '../abzeichen.js';
import { zustand, aendere, stationOffen, naechsteStation } from '../speicher.js';
import { THEMEN, station } from '../lernplan/plan.js';
import { themaFrei } from '../gezielt.js';
import { ORT, BREITE, HOEHE, RAUM, DINGE } from '../scheune-daten.js';
import { balken } from './weg.js';

const DING = new Map(DINGE.map((d) => [d.id, d.stufen]));
const adresse = (bild) => new URL(`../../${ORT}${bild}`, import.meta.url).href;
const prozent = (v, ganz) => `${((v / ganz) * 100).toFixed(3)}%`;
const lage = ([x, y, b, hoch]) => `left:${prozent(x, BREITE)};top:${prozent(y, HOEHE)};width:${prozent(b, BREITE)};height:${prozent(hoch, HOEHE)}`;
const TIPP = 128; // mindestens 48 Punkte auf einem 390 Punkte breiten Handy

export function datumText(iso) {
  const [j, m, t] = iso.split('-');
  return `${Number(t)}.${Number(m)}.${j}`;
}

// Ein Abzeichen als einzelnes Bild. stufe: 1 oder 2, ohne Angabe die erreichte
export function abzeichenBild(a, stufe = Math.max(1, a.anzahl), leer = false) {
  const { bild, lage, ding } = DING.get(a.id)[stufe - 1];
  // Am rechten Rand des Scheunenbilds (1024 breit) ist der Schatten abgeschnitten. Einzeln gezeigt läuft er weich aus.
  const weich = lage[0] + lage[2] >= 1024 ? `linear-gradient(to right, #000 ${Math.round((100 * ding[2]) / lage[2])}%, transparent)` : null;
  const style = weich && `-webkit-mask-image: ${weich}; mask-image: ${weich}`;
  return h('span', { class: `abz-bild${leer ? ' leer' : ''}`, 'aria-hidden': 'true' }, h('img', { src: adresse(bild), alt: '', loading: 'lazy', decoding: 'async', style }));
}

const standText = (s) => `Bisher ${s.ist} von ${s.soll} ${s.einheit}`;
// Wo man eine Station üben kann; null, solange sie noch nicht offen ist
const adresseDer = (s) => (themaFrei(s.themaId) && stationOffen(s.id) ? `#/frei/${s.id}` : stationOffen(s.id) ? `#/station/${s.id}` : null);

// Die Stufen eines Abzeichens: erreicht mit Datum, sonst der Stand
export function stufenListe(a) {
  return h(
    'ul',
    { class: 'abz-stufen' },
    ...a.stufen.map((s) => {
      let stand = null;
      if (s.erreicht) stand = s.datum ? `Seit dem ${datumText(s.datum)}` : null;
      else if (s.soll) stand = standText(s);
      else if (s.uebung) stand = !s.ab ? 'Erst nach der Ernte' : s.reif ? 'Jetzt möglich' : `Möglich ab dem ${datumText(s.ab)}`;
      return h(
        'li',
        { class: s.erreicht ? 'an' : '' },
        h('span', { class: 'abz-haken' }, s.erreicht ? icon('haken', 14) : null, h('span', { class: 'sr' }, s.erreicht ? 'Erreicht: ' : 'Noch offen: ')),
        h('span', {}, s.titel ? h('strong', {}, s.titel) : null, s.text, stand ? h('small', {}, stand) : null)
      );
    })
  );
}

// Antippen: was es ist, wofür es das gibt und wie weit man ist
function abzeichenBlatt(a) {
  const da = a.anzahl > 0;
  const geheim = a.gruppe === 'gaeste' && !da;
  const letzte = a.stufen[Math.max(0, a.anzahl - 1)];
  const uebungen = !da && a.stufen[0].uebungen;
  const zwei = a.stufen[1];
  const hier = a.themaId && !da && naechsteStation()?.themaId === a.themaId ? naechsteStation() : null;
  let zu;
  const los = (href, text) => h('div', { class: 'knopfreihe' }, h('a', { class: 'knopf haupt', href, onclick: () => zu() }, text));
  zu = blatt(
    h(
      'div',
      { class: 'blatt-inhalt abz-blatt' },
      geheim ? null : abzeichenBild(a, undefined, !da),
      h('p', { class: 'blatt-ueber' }, GRUPPEN.find((g) => g.id === a.gruppe).titel),
      h('h2', { class: 'blatt-titel' }, geheim ? 'Hier fehlt noch ein Tier' : a.name),
      geheim ? h('p', {}, `Hinweis: ${a.hinweis}`) : da && letzte.bild ? h('p', {}, letzte.bild) : null,
      geheim ? null : stufenListe(a),
      uebungen
        ? h(
            'ul',
            { class: 'abz-uebungen' },
            ...uebungen.map(({ station: s, ok }) => {
              const href = adresseDer(s);
              return h(
                'li',
                {},
                h('span', { class: `abz-haken${ok ? ' an' : ''}` }, ok ? icon('haken', 14) : null, h('span', { class: 'sr' }, ok ? 'Geschafft: ' : 'Noch offen: ')),
                !ok && href ? h('a', { href, onclick: () => zu() }, s.titel) : h('span', {}, s.titel, !ok ? h('small', {}, `Kommt in Thema ${THEMEN.findIndex((t) => t.id === s.themaId) + 1}`) : null)
              );
            })
          )
        : null,
      hier ? los(`#/station/${hier.id}`, 'Weiterüben') : null,
      zwei?.reif && !zwei.erreicht ? los(`#/frei/${station(zwei.uebung).id}`, '„Alles gemischt“ üben') : null
    )
  );
}

const nameOderTier = (a) => (a.gruppe === 'gaeste' && !a.anzahl ? 'Noch ein Tier' : a.name);

// Eine Zeile unter dem Bild, führt zum Blatt
function zeile(a, { text, f = null }) {
  const da = a.anzahl > 0;
  const geheim = a.gruppe === 'gaeste' && !da;
  return h(
    'li',
    {},
    h(
      'button',
      { class: 'abz-zeile', type: 'button', onclick: () => abzeichenBlatt(a) },
      geheim ? h('span', { class: 'abz-bild geheim', 'aria-hidden': 'true' }, '?') : abzeichenBild(a, undefined, !da),
      h('span', { class: 'abz-zeile-text' }, h('strong', {}, nameOderTier(a)), h('span', {}, text), f ? balken({ geschafft: f.ist, gesamt: f.soll }, standText(f)) : null),
      h('span', { class: 'themen-pfeil', 'aria-hidden': 'true' }, icon('weiter', 20))
    )
  );
}

function listenText(a) {
  if (a.gruppe === 'gaeste') return a.anzahl ? a.stufen[0].text : `Hinweis: ${a.hinweis}`;
  if (a.anzahl === a.stufen.length) return a.stufen.at(-1).titel || 'Erreicht';
  if (a.anzahl) return a.stufen[0].titel;
  return a.stufen[0].text;
}

const HILFE = {
  titel: 'Deine Scheune',
  absaetze: [
    'Hier sammelst du Abzeichen für das, was du unter „Üben“ geschafft hast. Am Anfang ist sie leer. Tippe etwas an, um zu sehen, wofür du es bekommen hast. Was noch kommen kann, steht unter dem Bild bei „Alle Abzeichen als Liste“.',
    ...GRUPPEN.map((g) => `**${g.titel}:** ${g.text}`),
  ],
};

export function zeigeScheune(wurzel) {
  neueAbzeichen(); // was sich aus dem Fortschritt ergibt, aber noch nicht eingetragen ist
  const alle = alleAbzeichen();
  const je = new Map(alle.map((a) => [a.id, a]));
  const da = alle.filter((a) => a.anzahl);
  const reiche = alle.filter((a) => a.gruppe === 'ernte' && a.anzahl === 2).length;
  // Neu seit dem letzten Besuch: leuchtet einmal auf
  const schluessel = (a) => `in-scheune-${a.id}-${a.anzahl}`;
  const neu = new Set(da.filter((a) => !zustand().gesehen[schluessel(a)]).map((a) => a.id));
  if (neu.size) aendere((s) => da.forEach((a) => (s.gesehen[schluessel(a)] = true)));

  // ---------- Das Bild ----------
  const bild = h('div', { class: 'scheune', style: `aspect-ratio:${BREITE}/${HOEHE}` }, h('img', { class: 'scheune-raum', src: adresse(RAUM), alt: '' }));
  const tippen = [];
  const leuchten = [];
  for (const { id, stufen } of DINGE) {
    const a = je.get(id);
    if (!a.anzahl) continue;
    const s = stufen[a.anzahl - 1];
    const el = h('img', { class: `scheune-ding${neu.has(id) ? ' neu' : ''}`, src: adresse(s.bild), alt: '', style: lage(s.lage) });
    bild.append(el);
    const [x, y, b, hoch] = s.ding;
    const breit = Math.max(b, TIPP);
    const tief = Math.max(hoch, TIPP);
    const wo = [Math.min(Math.max(0, x + (b - breit) / 2), BREITE - breit), Math.min(Math.max(0, y + (hoch - tief) / 2), HOEHE - tief), breit, tief];
    if (neu.has(id)) {
      const schein = h('span', { class: 'garten-schein', style: lage(s.ding) });
      bild.append(schein);
      leuchten.push({ el, schein });
    }
    const stand = a.stufen.length > 1 ? a.stufen[a.anzahl - 1].titel : 'erreicht';
    tippen.push({ flaeche: breit * tief, el: h('button', { class: 'scheune-platz', type: 'button', style: lage(wo), 'aria-label': `${a.name}, ${stand}`, onclick: () => abzeichenBlatt(a) }) });
  }
  // Kleines liegt beim Antippen über Großem (Glocke über der Wimpelkette)
  bild.append(...tippen.sort((p, q) => q.flaeche - p.flaeche).map((t) => t.el));

  // ---------- Darunter ----------
  const ziele = naechsteZiele(alle);
  const liste = h(
    'details',
    { class: 'scheune-liste' },
    h('summary', {}, 'Alle Abzeichen als Liste'),
    ...GRUPPEN.flatMap((g) => {
      const teil = alle.filter((a) => a.gruppe === g.id);
      return [abschnitt(`${g.titel} · ${teil.filter((a) => a.anzahl).length} von ${teil.length}`), h('p', { class: 'unterzeile' }, g.text), h('ul', { class: 'abz-zeilen' }, ...teil.map((a) => zeile(a, { text: listenText(a) })))];
    })
  );
  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-scheune' },
      h(
        'header',
        { class: 'garten-kopf' },
        h('h1', { class: 'sr' }, 'Deine Scheune'),
        uebenUmschalter('scheune'),
        h('button', { class: 'hilfe-knopf', type: 'button', 'aria-label': 'Kurz erklärt: Deine Scheune', onclick: () => hilfeBlatt(HILFE) }, icon('hilfe', 22))
      ),
      bild,
      bogen(
        h('p', { class: 'scheune-stand' }, da.length ? `${da.length} von ${alle.length} Abzeichen${reiche ? `, ${reiche} von ${THEMEN.length} reichen Ernten` : ''}` : 'Noch ist die Scheune leer. Mit der ersten geschafften Station kommt ein Tier.'),
        ziele.length ? abschnitt('Bald so weit') : null,
        ziele.length ? h('ul', { class: 'abz-zeilen' }, ...ziele.map(({ abzeichen, stufe }) => zeile(abzeichen, stufe.soll ? { text: `${stufe.text} ${standText(stufe)}`, f: stufe } : { text: `Reiche Ernte: Du kannst „Alles gemischt“ in Thema ${THEMEN.findIndex((t) => t.id === abzeichen.themaId) + 1} jetzt noch einmal üben.` }))) : null,
        liste
      )
    )
  );

  // Das Neue leuchtet auf, sobald es zu sehen ist. Nach einer Runde rollt das Bild dorthin.
  const seher = new IntersectionObserver(
    (treffer) => {
      for (const { target, isIntersecting } of treffer) {
        if (!isIntersecting) continue;
        seher.unobserve(target);
        const n = leuchten.find((x) => x.el === target);
        const los = () => setTimeout(() => [n.el, n.schein].forEach((x) => x.classList.add('da')), 350);
        target.decode().then(los, los);
      }
    },
    { threshold: 0.4 }
  );
  const start = requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (leuchten.length && leuchten.length <= 3) leuchten[0].el.scrollIntoView({ block: 'center' });
      leuchten.forEach(({ el }) => seher.observe(el));
    })
  );
  return () => {
    cancelAnimationFrame(start);
    seher.disconnect();
  };
}
