// Der neue Klostergarten (Neustart, GARTEN-NEUSTART.md), Vorschlag von Claude ab 11.12.2026. Seit 15.12.2026 zeigt ihn
// #/weg (Daniel: „Ja, umschalten“, ENTSCHEIDUNGEN.md „Garten: Neustart“); der alte Garten (garten.js) liegt unter #/garten-alt.
// Ein durchgehendes gemaltes Bild (garten/neu/web/kachel-*.webp, aus garten/neu/plan/ausgabe.py). „voll“ ist eingebacken;
// je Beet liegt darüber die Ebene „frisch“ (Station nicht geschafft) oder „jung“ (geschafft, aber noch nicht alle
// freiwilligen). Stationen, Schilder und Knöpfe sind HTML über dem Bild wie im bisherigen Garten (js/views/garten.js):
// „Zu mir“ nur nach dem Wegscrollen, „Weiter“ nur im eigenen Bereich, Schild öffnet die Liste der Etappe.
import { h, icon } from '../ui.js';
import { THEMEN, noetigeStationen, freiwilligeZu } from '../lernweg.js';
import { stationGeschafft, naechsteStation, fortschrittGesamt, etappeErreicht } from '../speicher.js';
import { stationBlatt } from './weg.js';
import { etappenBlatt, pflegeIn } from './garten.js';
import { naechsterVorschlag } from '../gezielt.js';

const BASIS = new URL('../../garten/neu/web/', import.meta.url).href;
let daten = null;

// Stufe eines Beets: frisch, jung oder voll (wie garten/buehne.js, Stufe 0 bis 2)
function stufe(s) {
  if (!stationGeschafft(s.id)) return 'frisch';
  const frei = s.mischung ? [] : freiwilligeZu(s);
  return frei.length && !frei.every((f) => stationGeschafft(f.id)) ? 'jung' : 'voll';
}

function stationUndThema(id) {
  for (let ti = 0; ti < THEMEN.length; ti++) {
    const s = noetigeStationen(THEMEN[ti]).find((x) => x.id === id);
    if (s) return { s, t: THEMEN[ti], ti };
  }
  return null;
}

export function zeigeGartenNeu(wurzel) {
  const naechste = naechsteStation();
  const f = fortschrittGesamt();
  const kopf = h(
    'header',
    { class: 'seiten-kopf' },
    h('div', {}, h('h1', {}, 'Dein Weg'), h('p', { class: 'unterzeile' }, `${f.geschafft} von ${f.gesamt} Stationen geschafft`))
  );
  const weg = h('div', { class: 'garten-weg' }, h('p', { class: 'garten-laden' }, 'Der Garten wird geladen …'));
  const zuMir = h('button', { class: 'knopf zweit', type: 'button', hidden: true }, 'Zu mir');
  const weiter = naechste ? h('a', { class: 'knopf haupt', href: `#/station/${naechste.id}`, hidden: true }, `Weiter: ${naechste.titel}`) : null;
  const vorschlag = naechste ? null : naechsterVorschlag();
  const heuteUeben = vorschlag ? h('a', { class: 'knopf haupt', href: `#/heute/${vorschlag.station.id}` }, 'Heute üben') : null;
  const leiste = h('div', { class: 'weiter-leiste garten-leiste gn-leiste', hidden: !heuteUeben }, h('div', { class: 'garten-knoepfe' }, zuMir, weiter, heuteUeben));
  wurzel.replaceChildren(h('section', { class: 'seite seite-garten gn-seite' }, kopf, weg), leiste);

  let aus = false;
  let bild = null;
  let eigenerBereich = null; // [y0, y1] im Bild
  const aufraeumen = () => {
    aus = true;
    window.removeEventListener('scroll', knoepfe);
  };

  const aktuellesEl = () => weg.querySelector('.gb-station.aktuell');
  function knoepfe() {
    const a = aktuellesEl();
    if (!a || !bild || !eigenerBereich) {
      zuMir.hidden = true;
      if (weiter) weiter.hidden = true;
    } else {
      const r = bild.getBoundingClientRect();
      const skala = r.height / daten.hoehe;
      const oben = r.top + eigenerBereich[0] * skala;
      const unten = r.top + eigenerBereich[1] * skala;
      const mitte = window.innerHeight * 0.45;
      const da = oben <= mitte && unten >= mitte;
      zuMir.hidden = da;
      if (weiter) weiter.hidden = !da;
    }
    leiste.hidden = zuMir.hidden && (!weiter || weiter.hidden) && !heuteUeben;
  }
  function springeZuMir(sanft) {
    const a = aktuellesEl();
    // Alles geschafft: oben bei der Kapelle (am Ziel) öffnen, nicht unten am Anfang (frische Prüfung, 12.12.2026)
    const ziel = a ? a.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5 : naechste ? document.body.scrollHeight : 0;
    window.scrollTo({ top: Math.max(0, ziel), behavior: sanft ? 'smooth' : 'instant' });
  }
  zuMir.onclick = () => springeZuMir(true);

  const prozent = (v, ganz) => `${((v / ganz) * 100).toFixed(4)}%`;

  (daten ? Promise.resolve(daten) : fetch(BASIS + 'garten.json').then((r) => r.json()).then((d) => (daten = d))).then((d) => {
    if (aus) return;
    const B = d.breite, H = d.hoehe;
    bild = h('div', { class: 'gn', style: `aspect-ratio:${B}/${H}` });
    // Kacheln: die um die eigene Station sofort, die übrigen beim Hinscrollen
    const hier = (naechste && d.stationen.find((st) => st.id === naechste.id)?.y) ?? H;
    for (const k of d.kacheln) {
      const nah = Math.abs(k.y + k.h / 2 - hier) < 1800;
      bild.append(h('img', { class: 'gn-kachel', src: BASIS + k.datei, alt: '', loading: nah ? 'eager' : 'lazy', decoding: 'async', style: `top:${prozent(k.y, H)};height:${prozent(k.h, H)}` }));
    }
    // Ebenen je Beet
    for (const st of d.stationen) {
      const su = stationUndThema(st.id);
      if (!su) continue;
      const e = d.ebenen[st.id]?.[stufe(su.s)];
      if (!e) continue; // voll: steht schon im Bild
      const [x, y, w, hh] = e.lage;
      bild.append(h('img', { class: 'gn-ebene', src: BASIS + e.datei, alt: '', loading: Math.abs(y - hier) < 1800 ? 'eager' : 'lazy', decoding: 'async', style: `left:${prozent(x, B)};top:${prozent(y, H)};width:${prozent(w, B)};height:${prozent(hh, H)}` }));
    }
    // Name am aktuellen Stein: unter dem Stein, sonst darüber, sonst daneben zum eigenen Beet hin, so dass er keinen
    // anderen Stein verdeckt (im Kreuzgang liegen die Steine eng). Gerechnet in Punkten der jetzigen Breite.
    const k = B / Math.max(320, weg.clientWidth);
    function namenLage(st, titel) {
      const w = Math.min(190, 7.6 * titel.length + 22), hName = 26, r = 24, luft = 10;
      const andere = d.stationen.filter((o) => o.id !== st.id).map((o) => [(o.x - st.x) / k, (o.y - st.y) / k]);
      const frei = (x0, y0, x1, y1) => andere.every(([x, y]) => x + 28 <= x0 || x - 28 >= x1 || y + 28 <= y0 || y - 28 >= y1); // Stein samt Häkchen
      const rand = st.x < B * 0.3 ? ' links' : st.x > B * 0.7 ? ' rechts' : '';
      if (frei(-w / 2, r + luft, w / 2, r + luft + hName)) return rand;
      if (frei(-w / 2, -r - luft - hName, w / 2, -r - luft)) return ' oben' + rand;
      const beet = d.ebenen[st.id]?.frisch?.lage;
      const zumBeet = beet && beet[0] + beet[2] / 2 < st.x ? 'l' : 'r';
      const passt = (seite) => (seite === 'l' ? st.x / k - r - luft - w > 0 : (B - st.x) / k - r - luft - w > 0);
      // Name auf die Seite weg vom eigenen Beet (fünfte Prüfung, 15.12.2026: der Name verdeckte das Beet)
      const wegVomBeet = zumBeet === 'l' ? 'r' : 'l';
      return ' seite-' + (passt(wegVomBeet) ? wegVomBeet : zumBeet);
    }
    // Stationen
    const pflegeJe = new Map(THEMEN.map((t) => [t.id, pflegeIn(t)]));
    for (const st of d.stationen) {
      const su = stationUndThema(st.id);
      if (!su) continue;
      const { s, t, ti } = su;
      const fertig = stationGeschafft(s.id);
      const dran = naechste && naechste.id === s.id;
      const z = fertig ? 'geschafft' : dran ? 'aktuell' : etappeErreicht(t.id) ? 'offen' : 'zu';
      const pflege = pflegeJe.get(t.id).steine.has(s.id);
      const knopf = h('button', {
        class: `gb-station ${z}${s.mischung ? ' abschluss' : ''}${pflege ? ' pflege' : ''}`,
        type: 'button',
        style: `left:${prozent(st.x, B)};top:${prozent(st.y, H)}`,
        'aria-label': `${s.titel}, ${{ geschafft: 'geschafft', aktuell: 'als Nächstes', offen: 'noch nicht offen', zu: 'noch nicht erreicht' }[z]}${pflege ? ', zum Wiederholen' : ''}`,
      });
      if (dran) knopf.append(h('span', { class: `gb-station-name${namenLage(st, s.titel)}`, 'aria-hidden': 'true' }, s.titel));
      knopf.onclick = () => stationBlatt(s, t, ti, fertig ? 'geschafft' : dran ? 'naechste' : 'gesperrt');
      bild.append(knopf);
    }
    // Schilder: je Bereich unten am Eingang (man geht von unten nach oben), wo kein Beet und kein Stein liegt
    // (Platz berechnet in garten/neu/plan/ausgabe.py), die Kapelle nur als Aufschrift oben im Himmel
    for (const b of d.bereiche) {
      const erste = d.stationen.find((st) => st.y >= b.y[0] && st.y < b.y[1]);
      const su = erste ? stationUndThema(erste.id) : null;
      const top = prozent(su ? b.schild.y : b.y[0] + 60, H);
      const seite = su && b.schild.seite === 'rechts' ? ';left:auto;right:10px' : '';
      if (su && naechste && su.t.id === naechste.themaId) eigenerBereich = b.y;
      const pflege = su ? pflegeJe.get(su.t.id).anzahl : 0;
      const name = su ? `${su.ti + 1}  ${su.t.titel}` : 'Am Ziel: die Kapelle';
      bild.append(
        su
          ? h('button', { class: 'gb-schild', type: 'button', style: `top:${top}${seite}`, 'aria-label': pflege ? `${name}, zum Wiederholen` : null, onclick: () => etappenBlatt(su.t, su.ti) }, name, pflege ? h('span', { class: 'gb-schild-pflege' }, icon('giesskanne', 20)) : null)
          : h('span', { class: 'gb-schild nur-text', style: `top:${top}` }, name)
      );
    }
    weg.replaceChildren(bild);
    // Der Name am aktuellen Stein darf kein Bereichsschild und keinen Stein überdecken (vierte Prüfung: am Anfang
    // überlappten Name und Schild). Gemessen an der fertigen Seite; sonst die nächste Lage, sonst wie gerechnet.
    function nameFrei() {
      const n = bild.querySelector('.gb-station-name');
      if (!n) return;
      const andere = [...bild.querySelectorAll('.gb-schild, .gb-station')].filter((e) => !e.contains(n)).map((e) => e.getBoundingClientRect());
      const frei = () => { const r = n.getBoundingClientRect(); return andere.every((s) => r.right <= s.left || r.left >= s.right || r.bottom <= s.top || r.top >= s.bottom); };
      if (frei()) return;
      const vorher = n.className;
      const rand = [...n.classList].filter((c) => c === 'links' || c === 'rechts');
      for (const lage of [[], ['oben'], ['seite-l'], ['seite-r']]) {
        n.className = ['gb-station-name', ...lage, ...(lage[0]?.startsWith('seite') ? [] : rand)].join(' ');
        if (frei()) return;
      }
      n.className = vorher;
    }
    requestAnimationFrame(() => { nameFrei(); springeZuMir(false); knoepfe(); });
    window.addEventListener('scroll', knoepfe, { passive: true });
  }).catch(() => {
    if (aus) return;
    // Ohne Bild bleibt der Weg zur nächsten Station offen (frische Prüfung, 11.12.2026)
    weg.replaceChildren(h('p', { class: 'garten-laden' }, 'Der Garten konnte nicht geladen werden. Dein Fortschritt ist gespeichert. Prüfe die Internetverbindung und lade die Seite neu.'));
    if (weiter) weiter.hidden = false;
    leiste.hidden = !weiter && !heuteUeben;
  });

  return aufraeumen;
}
