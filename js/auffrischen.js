// Wann ein geschafftes Thema wieder dran ist (Daniel, 25.12.2026, ENTSCHEIDUNGEN.md, „Wiederholen: ganze Themen, wachsende
// Abstände“): Aufgefrischt wird mit „Alles gemischt“, nach 4, dann 8, dann 16 Wochen. Klappt es nicht, nach einer Woche wieder.
// Am Eintrag von „Alles gemischt“ steht dafür stufe: wie viele Auffrischungen schon geklappt haben (höchstens 2).
// Claudes Wahl: Eine misslungene Auffrischung geht eine Stufe zurück. Zu früh geübt zählt als geübt (der Abstand beginnt
// neu), aber nicht als Stufe.
export const PAUSEN = [28, 56, 112];
export const NACH_FEHLER = 7;

export const tageZwischen = (von, bis) => Math.round((Date.parse(bis) - Date.parse(von)) / 86400000);

export const pause = (st) => (st.wackelt ? NACH_FEHLER : PAUSEN[st.stufe || 0]);

export const istFaellig = (st, tag) => !!(st.geschafft && st.zuletzt) && tageZwischen(st.zuletzt, tag) >= pause(st);

// Die Stufe nach einer Runde „Alles gemischt“. st: der Eintrag vor der Runde
export function stufeNach(st, geschafft, tag) {
  const stufe = st.stufe || 0;
  if (!st.geschafft) return 0;
  if (!geschafft) return st.wackelt ? stufe : Math.max(0, stufe - 1);
  return !st.wackelt && istFaellig(st, tag) ? Math.min(PAUSEN.length - 1, stufe + 1) : stufe;
}
