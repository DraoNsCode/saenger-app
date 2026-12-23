// Bildschirm anlassen, solange ein Lied spielt (Claudes Wahl, 23.12.2026): Beim Mitsingen tippt man minutenlang nicht,
// und das Handy würde mitten im Lied dunkel. Kann der Browser das nicht, bleibt alles wie vorher.
let soll = false;
let sperre = null;

async function hole() {
  if (!soll || sperre || !navigator.wakeLock || document.visibilityState !== 'visible') return;
  try {
    const s = await navigator.wakeLock.request('screen');
    if (!soll || sperre) return void s.release();
    sperre = s;
    s.addEventListener('release', () => (sperre = sperre === s ? null : sperre));
  } catch (e) {
    /* etwa im Stromsparmodus */
  }
}
export function wachHalten(an) {
  // Wechselt man die App, gibt der Browser die Sperre frei: beim Zurückkommen neu holen
  document.removeEventListener('visibilitychange', hole);
  if (an) document.addEventListener('visibilitychange', hole);
  soll = an;
  if (an) hole();
  else if (sperre) {
    sperre.release().catch(() => {});
    sperre = null;
  }
}
