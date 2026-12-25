// Aufgaben einer Runde ausgewogen wählen (BEWERTUNG.md, W4; Claudes Wahl vom 08.12.2026):
// nicht dieselbe Aufgabe zweimal hintereinander, keine Antwort deutlich öfter als die anderen,
// möglichst jede Antwort einmal, und im Abschluss jede Station mindestens einmal.

const VERSUCHE = 120; // hört beim ersten passenden Vorschlag auf

function mischen(liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Plan einer gemischten Runde: erst jede Station einmal, dann auffüllen. Eine Tipp-Übung kommt nie zweimal.
export function mischPlan(paare, anzahl = 8) {
  const plan = mischen(paare).slice(0, anzahl);
  const nachfuellen = paare.filter((p) => !p.tippen);
  let topf = [];
  while (plan.length < anzahl && nachfuellen.length) {
    if (!topf.length) topf = mischen(nachfuellen);
    plan.push(topf.pop());
  }
  // Gleiche Stationen möglichst nicht nebeneinander
  const fertig = mischen(plan);
  for (let i = 1; i < fertig.length; i++) {
    if (fertig[i].uebung !== fertig[i - 1].uebung) continue;
    const j = fertig.findIndex((p, k) => k > i && p.uebung !== fertig[i].uebung);
    if (j > 0) [fertig[i], fertig[j]] = [fertig[j], fertig[i]];
  }
  return fertig;
}

const bild = (a) => [a.bild?.abc, ...(a.optionen || []).map((o) => o.abc || o.wert).sort()].join('~');
// Woran man erkennt, dass zwei Aufgaben dieselbe sind
const kennung = (a) => a.kennung ?? [a.frage, a.hinweis, a.loesung, a.warum, a.ziel, bild(a)].join('|');
// Die Antwort, die gleichmäßig vorkommen soll. Steht die Lösung nur für „die richtige“, zählt die Frage.
const antwort = (a, feste) => String(a.antwort ?? a.ziel ?? (feste ? a.frage : a.loesung) ?? '');

// Liefert für jede Aufgabe der Runde einen Vorschlag, der zu den bisherigen passt.
// vorab(i) würfelt zum Ansehen eine Aufgabe von irgendeinem Platz der Runde. Nur der erste Platz täuscht: Liegt dort
// zu jeder Taktart ein Lied fest, sah „Der Auftakt“ aus wie zwei feste Aufgaben, und nichts wurde mehr ausgeglichen (26.12.2026)
export function waehler(anzahlJeArt) {
  const arten = new Map();
  return function naechste(art, erzeuge, vorab = erzeuge) {
    let m = arten.get(art);
    if (!m) {
      // Einmal vorab ansehen, welche Antworten es überhaupt gibt
      // 150 Vorschläge: Bei 7 gleich häufigen Antworten fehlt eine mit 60 etwa in jeder 1500. Runde (zufällig roter Test)
      const probe = Array.from({ length: 150 }, (_, i) => vorab(i));
      const feste = new Set(probe.map((a) => a.loesung)).size === 1;
      const antworten = new Set(probe.map((a) => antwort(a, feste)));
      const verschiedene = new Set(probe.map(kennung));
      m = { feste, antworten, unterscheidbar: verschiedene.size > antworten.size, zahl: new Map(), letzte: null, offen: anzahlJeArt.get(art) || 1, gesamt: anzahlJeArt.get(art) || 1 };
      arten.set(art, m);
    }
    const k = m.antworten.size;
    const proAntwort = m.gesamt / Math.max(1, k);
    const grenze = k < 2 ? Infinity : Math.ceil(proAntwort) + (proAntwort >= 4 ? 1 : 0);
    const fehlend = [...m.antworten].filter((x) => !m.zahl.has(x)).length;
    const mussNeu = fehlend > 0 && m.offen <= fehlend;
    let beste = null;
    let bestePunkte = Infinity;
    for (let i = 0; i < VERSUCHE; i++) {
      const a = erzeuge();
      const x = antwort(a, m.feste);
      m.antworten.add(x); // eine seltene Antwort, die vorab nicht vorkam
      const n = m.zahl.get(x) || 0;
      const gleich = (m.unterscheidbar || k >= 3) && kennung(a) === m.letzte;
      const punkte = (gleich ? 1000 : 0) + (n >= grenze ? 100 + n : 0) + (mussNeu && n > 0 ? 10 + n : 0);
      if (punkte < bestePunkte) {
        beste = a;
        bestePunkte = punkte;
      }
      if (punkte === 0) break;
    }
    const x = antwort(beste, m.feste);
    m.zahl.set(x, (m.zahl.get(x) || 0) + 1);
    m.letzte = kennung(beste);
    m.offen--;
    return beste;
  };
}
