// Wie laut jede Linie eines Chorlieds klingt. Rein gerechnet, ohne Klang, damit die Prüfung ohne Browser läuft.
// Abgemischt an echten Liedern (Claudes Wahl, 26.12.2026; Daniel: „Mische ihn nach deinem Ermessen gut ab“):
// - Bei „laut“ ist die eigene Stimme für das Ohr meist 3 bis 6 dB lauter als alles andere zusammen (mit Klavier ab 2): gut herauszuhören, ohne
//   die anderen zu verdecken. Je mehr andere Linien ein Lied hat (Solo, geteilte Stimmen), desto leiser wird jede.
// - Das Klavier begleitet nur. Vorher war es bei „laut“ lauter als die eigene Stimme und übersteuerte in vollen Liedern.
const ALLE = 0.62; // vier Stimmen, gleich laut
const LEISE = 0.26; // drei andere neben der eigenen
const KLAVIER = 0.45; // im Verhältnis zu den Chorstimmen

// linien: [{ rolle }], eigene: Indizes der eigenen Stimme (leer, wenn das Lied sie nicht hat), art: 'alle' | 'laut' | 'nur' | 'ohne'
export function mischungFuer(linien, { art, eigene = [], mitKlavier = true }) {
  const chor = linien.filter((l) => l.rolle !== 'klavier').length;
  const wahl = eigene.length ? art : 'alle';
  const viele = (soll, sind) => Math.min(1, Math.sqrt(soll / Math.max(1, sind)));
  const alle = ALLE * viele(4, chor);
  const andere = wahl === 'laut' ? LEISE * viele(3, chor - eigene.length) : wahl === 'nur' ? 0 : alle;
  const meine = wahl === 'ohne' ? 0 : wahl === 'alle' ? alle : viele(1, eigene.length);
  return linien.map((l, i) => {
    if (l.rolle === 'klavier') return { laut: mitKlavier ? andere * KLAVIER : 0, art: 'klavier' };
    if (!eigene.includes(i)) return { laut: andere, art: 'chor' };
    return { laut: meine, art: wahl === 'laut' || wahl === 'nur' ? 'stimme' : 'chor' };
  });
}
