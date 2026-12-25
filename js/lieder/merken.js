// Was sich die App zu den Chorliedern merkt, im Übe-Zustand und damit im Konto (js/speicher.js, js/abgleich.js).
// Ohne Oberfläche, damit die Prüfung ohne Browser läuft.
import { zustand, aendere, merkeBereich } from '../speicher.js';

const ueben = (z) => (z.ueben = z.ueben || { ablauf: {} });

// ---------- Zuletzt geöffnet: Kennungen, neueste zuerst ----------
const ZULETZT_GEMERKT = 12;
export const zuletztGeoeffnet = () => zustand().ueben?.lieder || [];
export function merkeGeoeffnet(kennung) {
  aendere((z) => {
    const u = ueben(z);
    u.lieder = [kennung, ...(u.lieder || []).filter((k) => k !== kennung)].slice(0, ZULETZT_GEMERKT);
    merkeBereich(z, 'lieder');
  });
}

// ---------- „Meine Lieder“: Lieder mit Stern, die neuesten zuerst (Claudes Wahl, 23.12.2026) ----------
// Auch das Entfernen steht mit Zeit da, damit es beim Abgleich zweier Geräte gilt.
export const istGemerkt = (kennung) => !!zustand().ueben?.gemerkt?.[kennung]?.an;
export function gemerkteLieder() {
  return Object.entries(zustand().ueben?.gemerkt || {})
    .filter(([, g]) => g.an)
    .sort((a, b) => b[1].am - a[1].am)
    .map(([kennung]) => kennung);
}
export function setzeGemerkt(kennung, an) {
  aendere((z) => {
    const u = ueben(z);
    u.gemerkt = { ...u.gemerkt, [kennung]: { an, am: Date.now() } };
  });
}

// ---------- Einstellungen je Lied (Claudes Wahl, 23.12.2026) ----------
// { art, tempo, rolle, linie }: Ein neues Lied hört man erst mit allen Stimmen, übt dann langsam die eigene und
// singt ein bekanntes ohne sie. Deshalb gilt jede Wahl nur für ihr Lied und steht beim nächsten Öffnen wieder da.
export const liedWahl = (kennung) => zustand().ueben?.wahl?.[kennung] || {};
export function merkeWahl(kennung, wahl) {
  aendere((z) => {
    const u = ueben(z);
    u.wahl = { ...u.wahl, [kennung]: { ...u.wahl?.[kennung], ...wahl, am: Date.now() } };
  });
}
