// Verlauf für die Zurückgeste (Daniel, 23.12.2026: Man soll „nur zurück auf die Hauptansicht“ kommen, „nicht auf alle letzten
// Seiten, die man geöffnet hat“). Der Browser merkt sich deshalb nicht jede geöffnete Seite, sondern höchstens drei Stufen:
// Garten, Hauptansicht des Reiters, eine Seite darin. Öffnet man eine Seite auf derselben Stufe, ersetzt sie die vorige.
// Aus einem Lied geht es zu den Chorliedern, von dort zum Garten, dann aus der App (die Stufe dazwischen ist Claudes Wahl).
// Jeder Eintrag im Verlauf trägt seine Stufe in history.state.
export const GARTEN = '#/weg';

const HAUPTANSICHT = /^#\/(weg|einstellungen|ueben\/lieder|ueben\/singen(\/.+)?)$/;

function reiterVon(adresse) {
  if (/^#\/ueben\/lied(er$|\/)/.test(adresse)) return '#/ueben/lieder';
  if (/^#\/ueben(\/|$)/.test(adresse)) return '#/ueben/singen';
  if (adresse === '#/einstellungen') return adresse;
  return GARTEN;
}

// Die Stufen unter einer Seite und sie selbst, zum Beispiel Garten, Chorlieder, Lied
export function stufen(adresse) {
  const reiter = reiterVon(adresse);
  if (!adresse || adresse === '#/' || adresse === GARTEN) return [GARTEN];
  if (reiter === GARTEN || HAUPTANSICHT.test(adresse)) return [GARTEN, adresse];
  return [GARTEN, reiter, adresse];
}

// Was eine Zurückgeste von der Seite „von“ auf der Stufe „tiefe“ zeigt. eintrag: die Adresse, die dort im Verlauf steht.
// Sie gilt nur, wenn sie zum selben Reiter gehört (dann bleibt etwa bei „Singen“ der gewählte Teil offen).
export function rueckZiel(von, tiefe, eintrag) {
  const passt = HAUPTANSICHT.test(eintrag) && reiterVon(eintrag) === reiterVon(von);
  if (tiefe === 1 && passt && eintrag !== GARTEN) return eintrag;
  const s = stufen(von);
  return s[Math.max(0, Math.min(tiefe, s.length - 2))];
}

let zeige = () => {};
let jetzt = ''; // die gezeigte Adresse
let unterwegs = null; // was geschieht, wenn der Browser im Verlauf angekommen ist, solange die App selbst darin geht

const tiefe = () => history.state?.tiefe ?? null;
const aufBlatt = () => !!history.state?.blatt;

function gehe(schritte, dann = () => {}) {
  unterwegs = dann;
  history.go(schritte); // weiter in popstate
}

// Beim Öffnen der App steht nur eine Seite im Verlauf. Die Stufen darunter kommen beim ersten Tippen dazu: Einträge, die eine
// Seite ohne Zutun des Nutzers anlegt, überspringt Chrome beim Zurückgehen.
function legeStufen() {
  if (tiefe() != null) return;
  stufen(jetzt).forEach((adresse, i) => history[i ? 'pushState' : 'replaceState']({ tiefe: i }, '', adresse));
  jetzt = location.hash;
}

// Offene Blätter (Hilfe, Fragen, Fenster im Garten; js/ui.js): Die Zurückgeste schließt das oberste und lässt die Seite stehen
// (Claudes Wahl, 25.12.2026; vorher verließ sie gleich die Seite, im Garten die App). Solange eines offen ist, liegt dafür ein
// eigener Eintrag über der Seite: { tiefe, blatt: true }.
const offen = [];
function legeBlatt() {
  if (tiefe() != null && !aufBlatt() && !unterwegs) history.pushState({ tiefe: tiefe(), blatt: true }, '', location.hash);
}
export function blattOffen(schliessen) {
  offen.push(schliessen);
  legeBlatt();
}
export function blattZu(schliessen) {
  const i = offen.indexOf(schliessen);
  if (i >= 0) offen.splice(i, 1);
  // Erst danach aufräumen: Oft führt derselbe Tipp gleich auf eine andere Seite, sie nimmt dann den Platz des Eintrags ein
  setTimeout(() => !offen.length && aufBlatt() && !unterwegs && gehe(-1));
}
// Die Seite wird neu gezeichnet, alle Blätter sind weg
export function blaetterWeg() {
  offen.length = 0;
  blattZu(null);
}

// Eine Seite, die man nicht aus Versehen verlassen soll (die Runde, js/lernplan/runde.js). pruefe() liefert null, wenn man
// gehen darf, sonst eine Frage, deren Antwort true oder false ist. Gilt nur für die Zurückgeste und bis zur nächsten Seite.
let wache = null;
export const bewache = (pruefe) => (wache = pruefe);

// Alle Wechsel in der App laufen hierüber, auch Links (starteVerlauf)
export function geheZu(adresse) {
  if (unterwegs) {
    unterwegs = () => geheZu(adresse);
    return;
  }
  const da = tiefe();
  const blatt = aufBlatt() ? 1 : 0;
  const s = stufen(adresse);
  const hin = s.length - 1;
  const fertig = () => {
    jetzt = adresse;
    zeige();
  };
  if (da != null && hin < da + blatt) {
    gehe(hin - da - blatt, () => {
      history.replaceState({ tiefe: hin }, '', adresse);
      fertig();
    });
    return;
  }
  if (da == null || hin === da) history.replaceState(da == null ? null : { tiefe: da }, '', adresse);
  else for (let i = da + 1; i <= hin; i++) history[blatt && i === da + 1 ? 'replaceState' : 'pushState']({ tiefe: i }, '', s[i]);
  fertig();
}

function zurueckOderVor() {
  const da = tiefe();
  if (da == null) return; // von Hand geänderte Adresse: hashchange
  const hier = stufen(jetzt).length - 1;
  if (offen.length && da <= hier) {
    const schliesse = () => {
      offen.at(-1)?.();
      if (offen.length) legeBlatt(); // darunter liegt noch eines
    };
    if (da < hier) gehe(hier - da, schliesse);
    else schliesse();
    return;
  }
  // Vorwärts auf ein Blatt, das längst zu ist
  if (aufBlatt()) {
    gehe(-1, () => location.hash !== jetzt && zurueckOderVor());
    return;
  }
  const adresse = da < hier ? rueckZiel(jetzt, da, location.hash) : location.hash;
  const frage = da < hier && wache?.();
  if (frage) {
    gehe(hier - da, async () => (await frage()) && geheZu(adresse));
    return;
  }
  if (adresse !== location.hash) history.replaceState({ tiefe: da }, '', adresse);
  jetzt = adresse;
  zeige();
}

export function starteVerlauf(zeigeSeite) {
  zeige = () => {
    wache = null;
    zeigeSeite();
  };
  jetzt = location.hash;
  if (aufBlatt()) gehe(-1); // neu geladen, während ein Blatt offen war
  document.addEventListener('click', legeStufen, true);
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href^="#/"]');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const adresse = link.getAttribute('href');
    if (adresse !== jetzt) geheZu(adresse);
  });
  window.addEventListener('popstate', () => {
    const dann = unterwegs;
    unterwegs = null;
    if (dann) dann();
    else zurueckOderVor();
  });
  window.addEventListener('hashchange', () => {
    if (unterwegs || location.hash === jetzt) return;
    jetzt = location.hash;
    zeige();
  });
}
