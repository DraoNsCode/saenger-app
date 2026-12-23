// Alle Prüfungen des Lernwegs noch einmal, diesmal mit geladenem Repertoire (erfundene Probelieder)
const speicher = {};
globalThis.localStorage = { getItem: (k) => speicher[k] ?? null, setItem: (k, v) => (speicher[k] = String(v)), removeItem: (k) => delete speicher[k] };
const { schneide, setzeRepertoire } = await import('../js/lernplan/repertoire.js');
const { probeKlang, probeTitel } = await import('./probelieder.mjs');
setzeRepertoire(schneide(probeKlang(), probeTitel()));
await import('./lernplan.test.mjs');
