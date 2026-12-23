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
let ziel = null; // wohin es geht, während der Browser im Verlauf zurückgeht

const tiefe = () => history.state?.tiefe ?? null;

// Beim Öffnen der App steht nur eine Seite im Verlauf. Die Stufen darunter kommen beim ersten Tippen dazu: Einträge, die eine
// Seite ohne Zutun des Nutzers anlegt, überspringt Chrome beim Zurückgehen.
function legeStufen() {
  if (tiefe() != null) return;
  stufen(jetzt).forEach((adresse, i) => history[i ? 'pushState' : 'replaceState']({ tiefe: i }, '', adresse));
  jetzt = location.hash;
}

// Alle Wechsel in der App laufen hierüber, auch Links (starteVerlauf)
export function geheZu(adresse) {
  if (ziel != null) {
    ziel = adresse;
    return;
  }
  const da = tiefe();
  const s = stufen(adresse);
  const hin = s.length - 1;
  if (da != null && hin < da) {
    ziel = adresse;
    history.go(hin - da); // weiter in popstate
    return;
  }
  if (da == null || hin === da) history.replaceState(da == null ? null : { tiefe: da }, '', adresse);
  else for (let i = da + 1; i <= hin; i++) history.pushState({ tiefe: i }, '', s[i]);
  jetzt = adresse;
  zeige();
}

export function starteVerlauf(zeigeSeite) {
  zeige = zeigeSeite;
  jetzt = location.hash;
  document.addEventListener('click', legeStufen, true);
  document.addEventListener('click', (e) => {
    const link = e.target.closest?.('a[href^="#/"]');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const adresse = link.getAttribute('href');
    if (adresse !== jetzt) geheZu(adresse);
  });
  window.addEventListener('popstate', () => {
    const da = tiefe();
    if (da == null) return; // von Hand geänderte Adresse: hashchange
    const zurueck = da < stufen(jetzt).length - 1;
    const adresse = ziel ?? (zurueck ? rueckZiel(jetzt, da, location.hash) : location.hash);
    ziel = null;
    if (adresse !== location.hash) history.replaceState({ tiefe: da }, '', adresse);
    jetzt = adresse;
    zeige();
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === jetzt) return;
    jetzt = location.hash;
    zeige();
  });
}
