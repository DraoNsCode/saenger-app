// Klangfassungen für die Prüfung der Repertoire-Lieder in den Übungen. Die echten Noten und Titel stehen nicht im
// Repository, deshalb sind es hier erfundene: dieselben Takte, Auftakte und Tonarten wie in js/lernplan/repertoire.js.
// Mit den echten prüfen: REPERTOIRE_DATEI=<Datei außerhalb des Repositorys> npm test
import { readFileSync } from 'node:fs';
import { REPERTOIRE, kennungVon } from '../js/lernplan/repertoire.js';
import { taktLaenge } from '../js/lernplan/zeile.js';

const DUR = [0, 2, 4, 5, 7, 9, 11];
const WEG = [4, 5, 4, 2, 3, 1, 2, 4, 5, 7, 6, 4, 3, 2, 1, 0]; // Stufen über dem Grundton
const JE_TAKT = { '3/4': [[1, 1, 1], [2, 1]], '4/4': [[1, 1, 1, 1], [1, 1, 1, 1], [2, 1, 1]], '2/2': [[1, 1, 1, 1], [2, 2]], '6/4': [[1, 1, 1, 1, 1, 1]], '6/8': [[1, 0.5, 1, 0.5], [1.5, 1.5]] };

function erfunden(eintraege) {
  const [e] = eintraege;
  const voll = taktLaenge(e.takt);
  const [z, n] = e.takt.split('/').map(Number);
  const zahl = Math.max(...eintraege.map((x) => x.von + x.takte + 1));
  const takte = Array.from({ length: zahl }, (_, i) => ({ n: i + 1, z, t: n, l: e.auftakt && i === e.von ? e.auftakt : voll }));
  const ton = (stufe) => 60 + (e.dur > 6 ? e.dur - 12 : e.dur) + DUR[((stufe % 7) + 7) % 7] + 12 * Math.floor(stufe / 7);
  const linie = (rolle, versatz) => {
    let i = 0;
    const noten = takte.flatMap((t, ti) => {
      let werte = JE_TAKT[e.takt][ti % JE_TAKT[e.takt].length];
      if (e.auftakt && ti === e.von) werte = e.auftakt % 1 ? Array(e.auftakt * 2).fill(0.5) : Array(e.auftakt).fill(1);
      let pos = 0;
      return werte.map((d) => {
        const note = [ti, pos, d, ton(WEG[i++ % WEG.length] + versatz), 0];
        pos += d;
        return note;
      });
    });
    return { rolle, noten };
  };
  return { takte, linien: [linie('S', 0), linie('A', -2), linie('T', -4), linie('B', -9)] };
}

export function probeKlang() {
  if (process.env.REPERTOIRE_DATEI) return new Map(Object.entries(JSON.parse(readFileSync(process.env.REPERTOIRE_DATEI, 'utf8'))));
  const gruppen = Map.groupBy ? Map.groupBy(REPERTOIRE, kennungVon) : REPERTOIRE.reduce((m, e) => m.set(kennungVon(e), [...(m.get(kennungVon(e)) || []), e]), new Map());
  return new Map([...gruppen].map(([kennung, liste]) => [kennung, erfunden(liste)]));
}

export const probeTitel = () => new Map(REPERTOIRE.map((e) => [kennungVon(e), `Probelied Nummer ${kennungVon(e)}`]));
// Was der Server auf die Abfragen nach der Anmeldung antwortet
export const probeAntworten = () => ({
  klang: [...probeKlang()].map(([kennung, { takte, linien }]) => ({ kennung, takte, linien })),
  liste: { gueltigBis: Date.now() + 3600000, lieder: [...probeTitel()].map(([kennung, titel], i) => ({ id: String(i), kennung, titel, nummer: Number(kennung.split(' ')[1]), sprache: kennung[0] === 'R' ? 'R' : 'D' })) },
});
