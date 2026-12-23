// Chorlieder üben (Baustein D): Lieder aus dem Repertoire. Die Noten sind nicht öffentlich (ENTSCHEIDUNGEN.md, 26.11.2026),
// man sieht sie nur angemeldet. Eine eigene Anmeldung gibt es hier nicht, die App läuft als Ganzes über Konten (27.11.2026).
// Stufe 1: Liste und PDF ansehen, mit den Zettel-Liedern aus der Dirigenten-App (28.11.2026).
// Stufe 2 (28.11.2026): Anhören, das ganze Lied und die eigene Stimme, Lied für Lied, sobald es übertragen ist
// (UEBEN.md, „Die Noten: vom PDF zum Klang“). Lieder der Woche: vorerst nicht (27.11.2026).
// Aufbau der Lied-Seite, Arten des Anhörens und Klang: Claudes Wahl, Daniel prüft (README.md, „Stand“).
// Seit 08.12.2026 stehen die Noten in der Lied-Seite statt hinter einem Link (Daniel, ENTSCHEIDUNGEN.md), gezeichnet mit
// PDF.js (js/lieder/noten.js). Die Abspielleiste bleibt dabei sichtbar: auf dem Handy fest am unteren Rand, auf breiten
// Bildschirmen rechts neben den Noten (Claudes Wahl).
// Mitlaufender Takt (Daniel, 08.12.2026): Beim Abspielen ist der klingende Takt in den Noten markiert, Antippen eines
// Takts startet dort und setzt „Von“ auf ihn (js/lieder/noten.js). Nur bei Liedern mit Lage der Takte (takte[].r).
import { h, icon, seitenKopf, blatt } from '../ui.js';
import { zustand, aendere, merkeBereich } from '../speicher.js';
import { stopAlles, audio, ton, akkord } from '../klang.js';
import { abmelden, lieder, filtere, meldung, klang, HERKUNFT } from '../konto.js';
import { plane, stellen, einsatz, hatLage, stelleFuer } from '../lieder/plan.js';
import { spieleLied } from '../lieder/abspielen.js';
import { notenAnsicht } from '../lieder/noten.js';
import { liedAngehoert } from '../abzeichen.js';

let suche = '';
let herkunft = null;

const zurueckZurListe = () => h('a', { class: 'zurueck-link', href: '#/ueben/lieder' }, icon('zurueck', 20), 'Chorlieder');

// Zuletzt geöffnete Lieder (Kennungen, neueste zuerst), im Übe-Zustand und damit im Konto. Gemerkt werden mehr als gezeigt,
// weil die Lieder unter „Meine Lieder“ hier nicht noch einmal stehen.
const ZULETZT = 3;
const ZULETZT_GEMERKT = 12;
function zuletztGeuebt() {
  return zustand().ueben?.lieder || [];
}
function merkeLied(kennung) {
  aendere((z) => {
    z.ueben = z.ueben || { ablauf: {} };
    z.ueben.lieder = [kennung, ...(z.ueben.lieder || []).filter((k) => k !== kennung)].slice(0, ZULETZT_GEMERKT);
    merkeBereich(z, 'lieder');
  });
}

// „Meine Lieder“ (Claudes Wahl, 23.12.2026): Lieder mit Stern, die neuesten zuerst. Auch das Entfernen steht mit Zeit da,
// damit es beim Abgleich zweier Geräte gilt (js/abgleich.js).
const istGemerkt = (kennung) => !!zustand().ueben?.gemerkt?.[kennung]?.an;
function gemerkteLieder() {
  return Object.entries(zustand().ueben?.gemerkt || {})
    .filter(([, g]) => g.an)
    .sort((a, b) => b[1].am - a[1].am)
    .map(([kennung]) => kennung);
}
function sternKnopf(lied) {
  const knopf = h('button', { class: 'stern-knopf', type: 'button' });
  const zeichne = () => {
    const an = istGemerkt(lied.kennung);
    knopf.setAttribute('aria-pressed', an ? 'true' : 'false');
    knopf.setAttribute('aria-label', 'In „Meine Lieder“ merken');
    knopf.replaceChildren(icon(an ? 'sternVoll' : 'stern', 24), h('span', { 'aria-hidden': 'true' }, an ? 'Gemerkt' : 'Merken'));
  };
  knopf.onclick = () => {
    const an = !istGemerkt(lied.kennung);
    aendere((z) => {
      z.ueben = z.ueben || { ablauf: {} };
      z.ueben.gemerkt = { ...z.ueben.gemerkt, [lied.kennung]: { an, am: Date.now() } };
    });
    zeichne();
  };
  zeichne();
  return knopf;
}

function fehlerBehandeln(e, wiederholen, zeile, liste) {
  // Anmeldung abgelaufen: zurück zur Anmeldung der App
  if (e.art === 'anmelden') {
    abmelden();
    location.hash = '#/weg';
    return;
  }
  zeile.textContent = meldung(e);
  liste.replaceChildren(h('li', {}, h('button', { class: 'knopf zweit', type: 'button', onclick: wiederholen }, 'Noch einmal versuchen')));
}

export function zeigeLieder(wurzel) {
  // Eigener Reiter „Lieder“ seit 10.12.2026 (Claudes Wahl), deshalb ohne Rückweg. Die Erklärung steht hinter dem „?“.
  const kopf = seitenKopf({
    titel: 'Chorlieder',
    hilfe: {
      titel: 'Chorlieder',
      absaetze: [
        'Tippe auf ein Lied. Dort kannst du es mit allen Stimmen hören oder deine Stimme üben und siehst die Noten.',
        'Mit dem **Stern** in einem Lied merkst du es dir. Es steht dann hier oben unter „Meine Lieder“.',
        'Du kannst auch nach einem Stichwort suchen, zum Beispiel „Trost“. Die Stichwörter stehen klein unter dem Titel.',
        'Vor dem Titel steht die Nummer im Chorliederbuch: **D** für deutsche Lieder, **R** für russische. Nummern mit **Z** sind Lieder, die nicht im Buch stehen, sondern auf einem eigenen Blatt (Zettel).',
        'Der Lautsprecher rechts zeigt: Dieses Lied kannst du anhören. Steht rechts „ohne Ton“, kann die App es noch nicht abspielen.',
      ],
    },
  });
  zeigeListe(wurzel, kopf);
}

// Eine Zeile: das ganze Lied ist ein Knopf zur Lied-Seite (Anhören, Stimme üben, Noten).
// Seit 10.12.2026 (Claudes Wahl) kompakt: Nummer links in einer eigenen Spalte, Titel daneben, rechts der Klang.
const liedZeile = (l) =>
  h(
    'li',
    {},
    h(
      'a',
      { class: 'lied' + (l.zettel ? ' zettel' : ''), href: `#/ueben/lied/${l.id}` },
      h('span', { class: 'lied-kennung' }, l.kennung),
      h(
        'span',
        { class: 'lied-text' },
        h('span', { class: 'lied-titel' }, l.titel),
        l.kategorie || l.zettel ? h('span', { class: 'lied-kategorie' }, l.zettel ? h('span', { class: 'lied-marke' }, 'Zettel') : null, l.kategorie || null) : null
      ),
      l.anhoeren ? h('span', { class: 'lied-symbol', title: 'zum Anhören' }, icon('anhoeren', 22)) : h('span', { class: 'lied-ohne' }, 'ohne Ton')
    )
  );

function zeigeListe(wurzel, kopf) {
  const liste = h('ul', { class: 'lieder-liste', 'aria-live': 'polite' });
  const eigene = h('div', { class: 'lieder-zuletzt', hidden: true });
  const zustandZeile = h('p', { class: 'sb-status' }, 'Lieder werden geladen …');
  const eingabe = h('input', { class: 'eingabe', type: 'search', placeholder: 'Nummer (z. B. 47) oder Titel', value: suche, 'aria-label': 'Lied suchen' });
  let alle = [];

  const neu = () => zeigeListe(wurzel, kopf);
  const herkunftKnopf = ([wert, text]) =>
    h('button', { type: 'button', class: 'chip' + (herkunft === wert ? ' an' : ''), 'aria-pressed': herkunft === wert ? 'true' : 'false', onclick: () => { herkunft = wert; neu(); } }, text);

  const fuelle = () => {
    const treffer = filtere(alle, suche, herkunft);
    liste.replaceChildren(...treffer.map(liedZeile));
    const zahl = (n) => `${n} ${n === 1 ? 'Lied' : 'Lieder'}`;
    zustandZeile.textContent = !alle.length ? '' : treffer.length === alle.length ? zahl(alle.length) : `${zahl(treffer.length)} gefunden`;
    // Die eigenen Lieder: nur ohne Suche, damit die Trefferliste oben steht
    const finde = (kennungen) => kennungen.map((k) => alle.find((l) => l.kennung === k)).filter(Boolean);
    const meine = finde(gemerkteLieder());
    const zuletzt = finde(zuletztGeuebt()).filter((l) => !meine.includes(l)).slice(0, ZULETZT);
    const teil = (titel, lieder) => (lieder.length ? [h('h2', { class: 'sb-abschnitt' }, titel), h('ul', { class: 'lieder-liste' }, ...lieder.map(liedZeile))] : []);
    eigene.hidden = !(meine.length || zuletzt.length) || !!suche.trim() || herkunft != null;
    eigene.replaceChildren(
      ...teil('Meine Lieder', meine),
      ...teil('Zuletzt geöffnet', zuletzt),
      ...(meine.length ? [] : [h('p', { class: 'lieder-merken' }, icon('stern', 18), h('span', {}, 'Tippe in einem Lied auf den Stern, dann bleibt es hier oben stehen.'))]),
      h('h2', { class: 'sb-abschnitt' }, 'Alle Lieder')
    );
  };
  eingabe.addEventListener('input', () => {
    suche = eingabe.value;
    fuelle();
  });

  wurzel.replaceChildren(
    h(
      'section',
      { class: 'seite seite-lieder' },
      ...kopf,
      h('div', { class: 'lieder-filter' }, eingabe, h('div', { class: 'sb-varianten' }, ...HERKUNFT.map(herkunftKnopf))),
      eigene,
      zustandZeile,
      liste
    )
  );

  lieder()
    .then((d) => {
      alle = d.lieder;
      fuelle();
    })
    .catch((e) => fehlerBehandeln(e, neu, zustandZeile, liste));
}

// ---------- Ein Lied: Noten und Anhören ----------

// Namen und Erklärungen nennen die gewählte Stimme: „Meine Stimme laut“ bei der eigenen, sonst etwa „Alt laut“
const ARTEN = [
  { id: 'alle', name: () => 'Alle Stimmen', text: () => 'Alle Stimmen gleich laut. So lernst du das Lied kennen.' },
  { id: 'laut', name: (n) => (n ? `${n} laut` : 'Meine Stimme laut'), text: (n) => (n ? `Der ${n} laut, die anderen leise.` : 'Deine Stimme laut, die anderen leise. So lernst du deine Stimme.') },
  { id: 'nur', name: (n) => (n ? `Nur ${n}` : 'Nur meine Stimme'), text: (n) => (n ? `Nur der ${n}, ohne die anderen.` : 'Nur deine Stimme, ohne die anderen.') },
  { id: 'ohne', name: (n) => (n ? `Ohne ${n}` : 'Ohne meine Stimme'), text: (n) => (n ? `Die anderen Stimmen spielen, der ${n} nicht.` : 'Die anderen Stimmen spielen, deine nicht. Du singst deine Stimme dazu.') },
];
const ROLLEN = ['S', 'A', 'T', 'B'];
const ROLLEN_NAME = { S: 'Sopran', A: 'Alt', T: 'Tenor', B: 'Bass' };
let art = 'laut';
let tempoFaktor = 1;

export function zeigeLied(wurzel, id) {
  const status = h('p', { class: 'sb-status' }, 'Lied wird geladen …');
  const platz = h('ul', { class: 'lieder-liste' });
  wurzel.replaceChildren(h('section', { class: 'seite' }, zurueckZurListe(), status, platz));
  let aufraeumen = null;
  let weg = false;
  lieder()
    .then(async (d) => {
      const lied = d.lieder.find((l) => String(l.id) === String(id));
      if (!lied) {
        status.textContent = 'Dieses Lied gibt es nicht (mehr).';
        return;
      }
      const k = lied.anhoeren ? await klang(lied.kennung) : null;
      if (weg) return;
      aufraeumen = liedSeite(wurzel, lied, k);
    })
    .catch((e) => fehlerBehandeln(e, () => zeigeLied(wurzel, id), status, platz));
  return () => {
    weg = true;
    if (aufraeumen) aufraeumen();
  };
}

// Aufbau: Kopf, dann Noten und daneben (breit) oder darunter (Handy) Abspielleiste und Einstellungen.
function liedSeite(wurzel, lied, k) {
  const kopfZeile = [lied.kennung, lied.zettel ? 'Zettel-Lied' : null, lied.kategorie].filter(Boolean).join(' · ');
  const kopf = [
    zurueckZurListe(),
    h('header', { class: 'seiten-kopf mit-zurueck' }, h('div', {}, h('h1', {}, lied.titel), h('p', { class: 'unterzeile' }, kopfZeile)), sternKnopf(lied)),
  ];
  // Auf dem Handy verdeckt die feste Abspielleiste den unteren Rand: so viel Platz fehlt einer Notenseite
  const untenFrei = () => {
    const l = wurzel.querySelector('.lied-leiste');
    return l && getComputedStyle(l).position === 'fixed' ? l.offsetHeight : 0;
  };
  const noten = lied.noten ? notenAnsicht(lied.noten, { titel: `Noten zu ${lied.titel}`, untenFrei }) : null;
  const ohneNoten = lied.noten ? null : h('p', { class: 'lied-ohne-noten' }, 'Zu diesem Lied gibt es keine Noten.');
  const hatKlang = !!k?.daten?.linien?.length;
  merkeLied(lied.kennung);
  const anhoeren = hatKlang ? anhoerTeil(k.daten, k.geprueft, noten) : null;
  const seitenteil = anhoeren
    ? h('div', { class: 'lied-seitenteil' }, anhoeren.leiste, ohneNoten, anhoeren.einstellungen)
    : h('div', { class: 'lied-seitenteil' }, h('div', { class: 'sb-box' }, 'Dieses Lied gibt es nicht zum Anhören.', lied.noten ? ' Die Noten siehst du hier.' : ''), ohneNoten);
  const klasse = ['seite', 'lied-seite', noten ? 'mit-noten' : '', anhoeren ? 'mit-leiste' : ''].filter(Boolean).join(' ');
  // Ohne Klang stehen Hinweis und Noten untereinander, sonst Noten zuerst
  const raster = h('div', { class: 'lied-raster' }, ...(anhoeren ? [noten?.el, seitenteil] : [seitenteil, noten?.el]));
  wurzel.replaceChildren(h('section', { class: klasse }, ...kopf, raster));
  return () => {
    if (noten) noten.aufraeumen();
    if (anhoeren) anhoeren.aufraeumen();
  };
}

function anhoerTeil(kf, geprueft, noten = null) {
  const linien = kf.linien;
  const chor = linien.map((l, i) => (l.rolle !== 'klavier' ? i : -1)).filter((i) => i >= 0);
  const vorhanden = ROLLEN.filter((r) => linien.some((l) => l.rolle === r));
  const eigeneStimme = zustand().stimme;
  let rolle = vorhanden.includes(eigeneStimme) ? eigeneStimme : vorhanden[0] || null;
  let teilLinie = null; // bei geteilter Stimme: Index der Linie oder null für beide
  let mitKlavier = true;
  const stellenListe = stellen(kf);
  let von = 0;
  let bis = stellenListe.length - 1;
  let schleife = false;
  let spieler = null;
  let plan = null;

  const eigene = () => {
    const l = linien.map((x, i) => (x.rolle === rolle ? i : -1)).filter((i) => i >= 0);
    return teilLinie != null && l.includes(teilLinie) ? [teilLinie] : l;
  };
  const mischung = (i) => {
    const l = linien[i];
    if (l.rolle === 'klavier') return { laut: mitKlavier && art !== 'nur' ? 0.55 : 0, art: 'klavier' };
    const meine = eigene().includes(i);
    if (art === 'alle' || !rolle) return { laut: 0.8, art: 'orgel' };
    if (art === 'laut') return meine ? { laut: 1, art: 'klavier' } : { laut: 0.22, art: 'orgel' };
    if (art === 'nur') return meine ? { laut: 1, art: 'klavier' } : { laut: 0, art: 'orgel' };
    return meine ? { laut: 0, art: 'orgel' } : { laut: 0.8, art: 'orgel' };
  };

  // Bedienelemente
  const artText = h('p', { class: 'lied-art-text' });
  const artWahl = h('div', { class: 'sb-varianten', role: 'radiogroup', 'aria-label': 'Was du hörst' });
  const rollenWahl = h('div', { class: 'sb-varianten', role: 'radiogroup', 'aria-label': 'Welche Stimme' });
  const teilWahl = h('div', { class: 'sb-varianten', role: 'radiogroup', 'aria-label': 'Welche Linie', hidden: true });
  const startKnopf = h('button', { class: 'knopf haupt lied-start', type: 'button' }, 'Start');
  const einsatzKnopf = h('button', { class: 'knopf zweit lied-einsatz', type: 'button' }, 'Einsatzton');
  const artKnopf = h('button', { class: 'lied-art-knopf', type: 'button' });
  const tempoAnzeige = h('span', { class: 'lied-tempo-wert', 'aria-live': 'polite' });
  const langsamer = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Langsamer' }, '−');
  const schneller = h('button', { class: 'knopf zweit klein', type: 'button', 'aria-label': 'Schneller' }, '+');
  const status = h('p', { class: 'sb-status', 'aria-live': 'polite' });
  const balken = h('div', { class: 'lied-fortschritt-balken' });
  const fortschritt = h('div', { class: 'lied-fortschritt', 'aria-hidden': 'true' }, balken);
  const vonWahl = h('select', { class: 'eingabe', 'aria-label': 'Ab' }, ...stellenListe.map((s) => h('option', { value: s.pos }, s.text)));
  const bisWahl = h('select', { class: 'eingabe', 'aria-label': 'Bis' }, ...stellenListe.map((s) => h('option', { value: s.pos }, s.text)));
  bisWahl.value = String(bis);
  const schleifeFeld = h('input', { type: 'checkbox', id: 'lied-schleife' });
  const klavierFeld = h('input', { type: 'checkbox', id: 'lied-klavier' });
  klavierFeld.checked = mitKlavier;

  const zeit = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const neuPlanen = () => {
    plan = plane(kf, { von, bis });
    return plan;
  };
  neuPlanen();
  const ruhe = () => {
    status.textContent = `${stellenListe[von].text} bis ${stellenListe[bis].text} · ${zeit(plan.ende / tempoFaktor)}`;
    balken.style.width = '0%';
  };
  ruhe();

  const zeigeTempo = () => tempoAnzeige.replaceChildren(h('small', {}, 'Tempo'), tempoFaktor === 1 ? 'normal' : `${Math.round(tempoFaktor * 100)} %`);
  zeigeTempo();

  const aufhoeren = (text) => {
    if (spieler) spieler.stopp();
    spieler = null;
    stopAlles();
    startKnopf.textContent = 'Start';
    startKnopf.classList.replace('zweit', 'haupt');
    einsatzKnopf.disabled = false;
    if (noten) noten.markiere(null);
    if (text) status.textContent = text;
    else ruhe();
  };

  const starten = (abPos = von) => {
    if (spieler) spieler.stopp();
    stopAlles();
    const p = abPos === von ? neuPlanen() : plane(kf, { von: abPos, bis });
    startKnopf.textContent = 'Stopp';
    startKnopf.classList.replace('haupt', 'zweit');
    einsatzKnopf.disabled = true;
    status.textContent = 'Läuft.';
    const gesamt = plan.ende;
    const versatz = plan.ende - p.ende;
    spieler = spieleLied(p, {
      linien,
      mischung,
      tempoFaktor,
      schleife: schleife && abPos === von,
      melde: (e) => {
        if (e.art === 'takt') {
          const s = stellenListe[e.takt.pos];
          status.textContent = `${s.text} · ${zeit((versatz + e.takt.zeit) / tempoFaktor)} von ${zeit(gesamt / tempoFaktor)}`;
          balken.style.width = `${Math.min(100, ((versatz + e.takt.ende) / gesamt) * 100)}%`;
          aktuell = e.takt.pos;
          if (noten) noten.markiere(e.takt.takt);
        } else if (e.art === 'ende') {
          spieler = null;
          // Bis zum Ende angehört: Fundstück „Gesangbuch“ in der Gartenscheune (Baustein F)
          const neu = liedAngehoert();
          aufhoeren(neu.some((n) => n.fund.id === 'gesangbuch') ? 'Fertig. Neues Fundstück: ein Gesangbuch. Du findest es unter „Ich“.' : 'Fertig. Mit „Start“ hörst du es noch einmal.');
        }
      },
    });
  };
  let aktuell = von;

  // Während des Spielens umstellen: Mischung sofort, Tempo und Stelle durch neuen Start an der aktuellen Stelle
  const mischen = () => spieler && spieler.mische();
  const neuAnStelle = () => {
    if (spieler) starten(Math.max(von, Math.min(aktuell, bis)));
    else ruhe();
  };

  startKnopf.onclick = () => (spieler ? aufhoeren(von ? `Gestoppt. „Start“ beginnt wieder bei ${stellenListe[von].text}. Von vorn: in den Noten den ersten Takt antippen.` : 'Gestoppt. „Start“ beginnt wieder vorn.') : starten());
  // Antippen eines Takts in den Noten: ab dort spielen, „Von“ steht dann auf diesem Takt
  if (noten && hatLage(kf))
    noten.takte(kf, (ti) => {
      const pos = stelleFuer(kf, ti, spieler ? aktuell : null);
      if (pos < 0) return;
      von = pos;
      vonWahl.value = String(von);
      if (bis < von) {
        bis = stellenListe.length - 1;
        bisWahl.value = String(bis);
      }
      starten();
    });
  einsatzKnopf.onclick = () => {
    const e = einsatz(neuPlanen(), eigene(), chor);
    const c = audio();
    const t = c.currentTime + 0.1;
    if (e.akkord.length) akkord(e.akkord, t, 1.4, { art: 'orgel', staerke: 0.35 });
    if (e.eigener != null) ton(e.eigener, t + 1.6, 1.4, { art: 'klavier', staerke: 0.6 });
    status.textContent = rolle ? `Du hörst den Akkord vom Anfang, dann den ersten Ton für ${ROLLEN_NAME[rolle]}.` : 'Du hörst den Akkord vom Anfang.';
  };
  langsamer.onclick = () => {
    tempoFaktor = Math.max(0.5, +(tempoFaktor - 0.1).toFixed(2));
    zeigeTempo();
    neuAnStelle();
  };
  schneller.onclick = () => {
    tempoFaktor = Math.min(1.5, +(tempoFaktor + 0.1).toFixed(2));
    zeigeTempo();
    neuAnStelle();
  };
  vonWahl.onchange = () => {
    von = Number(vonWahl.value);
    if (bis < von) {
      bis = von;
      bisWahl.value = String(bis);
    }
    if (spieler) starten();
    else {
      neuPlanen();
      ruhe();
    }
  };
  bisWahl.onchange = () => {
    bis = Number(bisWahl.value);
    if (bis < von) {
      von = bis;
      vonWahl.value = String(von);
    }
    neuPlanen();
    if (spieler) starten();
    else ruhe();
  };
  schleifeFeld.onchange = () => {
    schleife = schleifeFeld.checked;
    if (spieler) starten();
  };
  klavierFeld.onchange = () => {
    mitKlavier = klavierFeld.checked;
    mischen();
  };

  const chip = (an, text, beiKlick) => h('button', { type: 'button', role: 'radio', class: 'chip' + (an ? ' an' : ''), 'aria-checked': an ? 'true' : 'false', onclick: beiKlick }, text);
  const zeichneWahl = () => {
    const andere = rolle && rolle !== eigeneStimme ? ROLLEN_NAME[rolle] : null;
    artWahl.replaceChildren(...ARTEN.map((a) => chip(art === a.id, a.name(andere), () => { art = a.id; zeichneWahl(); mischen(); })));
    const gewaehlt = ARTEN.find((a) => a.id === art);
    artText.textContent = gewaehlt.text(andere);
    // In der Leiste: was gerade klingt. Antippen öffnet die Einstellungen als Blatt.
    artKnopf.replaceChildren(h('span', { class: 'lied-du-hoerst' }, 'Du hörst:'), h('span', {}, gewaehlt.name(andere)), h('span', { class: 'lied-aendern' }, 'ändern'));
    rollenWahl.replaceChildren(
      ...vorhanden.map((r) => chip(rolle === r, r === eigeneStimme ? `${ROLLEN_NAME[r]} (deine Stimme)` : ROLLEN_NAME[r], () => { rolle = r; teilLinie = null; zeichneWahl(); mischen(); }))
    );
    const geteilt = linien.map((l, i) => ({ l, i })).filter(({ l }) => l.rolle === rolle);
    teilWahl.hidden = geteilt.length < 2;
    if (geteilt.length > 1) {
      teilWahl.replaceChildren(
        h('p', { class: 'lied-art-text' }, 'Hier teilt sich die Stimme. Wenn du nicht weißt, welche du singst, frag die Chorleitung.'),
        chip(teilLinie == null, `${ROLLEN_NAME[rolle]} 1 und 2`, () => { teilLinie = null; zeichneWahl(); mischen(); }),
        ...geteilt.map(({ l, i }) => chip(teilLinie === i, l.name, () => { teilLinie = i; zeichneWahl(); mischen(); }))
      );
    }
  };
  zeichneWahl();

  const schalter = (feld, text) => h('label', { class: 'schalter-zeile', for: feld.id }, feld, h('span', {}, text));
  const hatKlavier = linien.some((l) => l.rolle === 'klavier');
  // Abspielleiste: Start, Einsatzton, Tempo, wo es gerade ist. Bleibt sichtbar, während man die Noten liest.
  const leiste = h(
    'div',
    { class: 'lied-leiste', role: 'region', 'aria-label': 'Abspielen' },
    h('div', { class: 'lied-leiste-oben' }, artKnopf, status),
    fortschritt,
    h('div', { class: 'lied-leiste-knoepfe' }, startKnopf, einsatzKnopf, h('div', { class: 'lied-tempo' }, langsamer, tempoAnzeige, schneller))
  );
  const einstellungen = h(
    'div',
    { class: 'lied-anhoeren' },
    vorhanden.length ? h('p', { class: 'lied-frage' }, 'Welche Stimme?') : null,
    vorhanden.length ? rollenWahl : null,
    teilWahl,
    h('p', { class: 'lied-frage' }, 'Was möchtest du hören?'),
    artWahl,
    artText,
    h(
      'details',
      { class: 'lied-stelle' },
      h('summary', {}, 'Eine Stelle üben'),
      h('div', { class: 'lied-stelle-felder' }, h('label', { class: 'feld' }, 'Von', vonWahl), h('label', { class: 'feld' }, 'Bis', bisWahl)),
      noten && hatLage(kf) ? h('p', { class: 'lied-art-text' }, 'Statt „Von“ zu wählen, kannst du auch in den Noten auf die Stelle tippen. Das Lied spielt dann ab dort.') : null,
      schalter(schleifeFeld, 'Diese Stelle immer wieder spielen')
    ),
    hatKlavier ? schalter(klavierFeld, 'Mit Klavierbegleitung') : null,
    h(
      'details',
      { class: 'lied-tipp' },
      h('summary', {}, 'So übst du ein Lied'),
      h(
        'ol',
        { class: 'lied-schritte' },
        h('li', {}, 'Hör es mit „Alle Stimmen“, um es kennenzulernen.'),
        h('li', {}, 'Lerne deine Stimme mit „Meine Stimme laut“. Wenn nötig langsamer und Stelle für Stelle.'),
        h('li', {}, 'Sing mit „Ohne meine Stimme“ zu den anderen.'),
        h('li', {}, 'Tippe auf „Einsatzton“. Er gibt dir den ersten Ton. Sing dann allein. Danach hörst du mit „Nur meine Stimme“, ob du richtig gesungen hast.')
      )
    ),
    // Fast alle Lieder sind automatisch aus dem Chorliederbuch übertragen (08.12.2026): ein ruhiger Hinweis statt einer Warnung
    geprueft ? null : h('p', { class: 'lied-hinweis' }, 'Die Töne wurden vom Computer aus den Noten gelesen. Einzelne Töne können falsch sein. Dann gelten die gedruckten Noten und das, was ihr in der Probe singt.')
  );
  // Handy und Tablet: Die Einstellungen kommen als Blatt über die Noten (23.12.2026, Claudes Wahl), damit man beim Umstellen
  // seine Stelle nicht verliert. Sie stehen weiter auch unter den Noten; solange das Blatt offen ist, liegen sie darin.
  const platz = document.createComment('Einstellungen');
  artKnopf.onclick = () => {
    if (platz.parentNode) return;
    einstellungen.replaceWith(platz);
    blatt(h('div', { class: 'blatt-inhalt' }, einstellungen), { beiSchliessen: () => setTimeout(() => platz.replaceWith(einstellungen), 180) });
  };
  return { leiste, einstellungen, aufraeumen: () => aufhoeren() };
}
