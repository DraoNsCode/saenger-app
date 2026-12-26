// Service Worker: Die App startet auch ohne Internet und bei schlechtem Netz schnell (Claudes Wahl, 23.12.2026).
// Er kommt ohne Build-Schritt aus und ohne eine Liste von Dateien, die jemand pflegen müsste:
//
//   Code (index.html, js, css)  Auch die Bilder in bilder/ und die Musik zur Feier. Gehört zu einer Veröffentlichung. GitHub Pages gibt allen Dateien einer Veröffentlichung fast
//                               dieselbe Zeit (Last-Modified). Bei jedem Start fragt die App kurz nach index.html: gleiche
//                               Zeit, dann kommt alles vom Gerät; neue Zeit, dann alles aus dem Netz. Nach einem Push sieht
//                               man also sofort den neuen Stand. Antwortet das Netz nicht, startet der letzte vollständige.
//   Bilder mit ?v=…             Der Inhalt steckt in der Adresse, sie ändern sich nie: immer vom Gerät, wenn sie da sind.
//   vendor/ und fonts/          Ändern sich fast nie. FEST ist ihr Fingerabdruck, die Prüfung (pruefung/vorrat.test.mjs)
//                               sagt Bescheid, wenn er nicht mehr stimmt.
//
// Was nach dem Start noch fehlt, holt js/vorrat.js. Die Noten der Lieder liegen woanders (js/lieder/geraet.js), hier nie.
// Supabase geht an diesem Skript vorbei.

// Der Speicher gehört allen Seiten unter derselben Adresse (github.io), deshalb trägt jeder Name die App vorn.
const FEST = 'saenger-app/fest-b75c539bc2bb';
const BILDER = 'saenger-app/bilder';
const CODE = 'saenger-app/code-';
// Innerhalb einer Veröffentlichung liegen die Zeiten bis zu 4 s auseinander, zwei folgen frühestens nach 47 s (gemessen am 23.12.2026)
const SPANNE = 15000;
const FRIST = 3000; // so lange wartet der Start auf das Netz, wenn ein Stand auf dem Gerät liegt (ms)

const START = new URL('./', self.registration.scope).href;
const MARKE = new URL('./vollstaendig', START).href; // liegt in einem Code-Speicher, wenn er vollständig ist

let stand = null; // Name des Code-Speichers, aus dem die offene Seite kommt

const zeitVon = (antwort) => Date.parse(antwort?.headers.get('Last-Modified')) || 0;
const gleicheFassung = (a, b) => a > 0 && b > 0 && Math.abs(a - b) <= SPANNE;
const zeitImNamen = (name) => Number(name.slice(CODE.length));

// Code-Speicher, der neueste zuerst
async function staende() {
  return (await caches.keys()).filter((n) => n.startsWith(CODE)).sort((a, b) => zeitImNamen(b) - zeitImNamen(a));
}
// Der Speicher, zu dem diese Startseite gehört, sonst der Name für einen neuen
async function speicherZu(startseite) {
  const zeit = zeitVon(startseite) || Date.now();
  return (await staende()).find((n) => gleicheFassung(zeitImNamen(n), zeit)) || CODE + zeit;
}
async function vollstaendiger() {
  for (const n of await staende()) if (await (await caches.open(n)).match(MARKE)) return n;
  return null;
}
async function jetzigerStand() {
  if (!stand) stand = (await vollstaendiger()) || (await staende())[0] || null;
  return stand;
}

// Dieselbe Datei nur einmal zugleich holen
const unterwegs = new Map();
function hole(url, speicher) {
  const schluessel = `${speicher} ${url}`;
  if (!unterwegs.has(schluessel)) {
    const lauf = (async () => {
      const r = await fetch(url, { cache: 'no-cache' });
      if (r.ok) await (await caches.open(speicher)).put(url, r.clone()).catch(() => {}); // Speicher voll: trotzdem zeigen
      return r;
    })().finally(() => unterwegs.delete(schluessel));
    unterwegs.set(schluessel, lauf);
  }
  return unterwegs.get(schluessel).then((r) => r.clone());
}

// ---------- Start der App ----------

async function seite(e) {
  const alt = await vollstaendiger();
  const vomGeraet = async () => {
    stand = alt;
    return (await caches.open(alt)).match(START);
  };
  const netz = fetch(START, { cache: 'no-cache' }).then(async (r) => {
    if (!r.ok) throw new Error(`Start ${r.status}`);
    const name = await speicherZu(r);
    const c = await caches.open(name);
    if (!(await c.match(START))) {
      await c.put(START, r.clone());
      // Neue Veröffentlichung: alles, was die alte brauchte, gleich zusammen holen statt nacheinander
      if (alt && alt !== name) e.waitUntil(vorholen(alt, name));
    }
    return { r, name };
  });
  if (!alt) {
    const { r, name } = await netz;
    stand = name;
    return r;
  }
  e.waitUntil(netz.catch(() => {}));
  const erstes = await Promise.race([netz.catch(() => null), new Promise((ok) => setTimeout(ok, FRIST, null))]);
  if (!erstes) return vomGeraet();
  stand = erstes.name;
  return erstes.r;
}

async function vorholen(alt, neu) {
  const liste = (await (await caches.open(alt)).keys()).map((q) => q.url).filter((u) => u !== START && u !== MARKE);
  await Promise.allSettled(liste.map((u) => hole(u, neu)));
}

// ---------- Dateien ----------

async function code(url) {
  const name = await jetzigerStand();
  if (!name) return fetch(url);
  const c = await caches.open(name);
  const da = await c.match(url);
  // Passt die Zeit nicht zur Startseite (mitten in einer Veröffentlichung geladen), lieber noch einmal nachsehen
  if (da && gleicheFassung(zeitVon(da), zeitImNamen(name))) return da;
  try {
    const r = await hole(url, name);
    return r.ok || !da ? r : da;
  } catch (fehler) {
    if (da) return da;
    throw fehler;
  }
}

async function fest(url, speicher) {
  return (await (await caches.open(speicher)).match(url)) || hole(url, speicher);
}

function speicherFuer(url) {
  const pfad = url.href.slice(START.length);
  if (/^(vendor|fonts)\//.test(pfad)) return FEST;
  if (/^garten\/.+\.webp$/.test(url.pathname.slice(new URL(START).pathname.length)) && url.searchParams.has('v')) return BILDER;
  if (/^(js|css)\/|^(index\.html|manifest\.webmanifest|icon-[\w-]+\.png)$|^bilder\/.+\.webp$|^klang\/feier\.mp3$|^garten\/streifen\//.test(pfad)) return CODE;
  return null; // alles Übrige im Repository (Entwürfe, Texte) geht wie immer ins Netz
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(START)) return;
  const url = new URL(request.url);
  url.hash = '';
  if (request.mode === 'navigate') {
    if (['', 'index.html'].includes(url.pathname.slice(new URL(START).pathname.length))) e.respondWith(seite(e));
    return;
  }
  const speicher = speicherFuer(url);
  if (speicher) e.respondWith(speicher === CODE ? code(url.href) : fest(url.href, speicher));
});

// ---------- Vorrat ----------

// Einige Dateien zugleich holen, damit die App daneben flüssig bleibt. Ergebnis: ob alle da sind
async function holeFehlende(urls, speicher, zugleich) {
  const c = await caches.open(speicher);
  const da = new Set((await c.keys()).map((q) => q.url));
  const offen = urls.filter((u) => !da.has(u));
  let alle = true;
  const arbeite = async () => {
    for (let u = offen.shift(); u; u = offen.shift()) {
      const ok = await hole(u, speicher).then((r) => r.ok, () => false);
      if (!ok) alle = false;
      if (!ok && !self.navigator.onLine) offen.length = 0;
    }
  };
  await Promise.all(Array.from({ length: zugleich }, arbeite));
  return alle;
}

async function vorrat({ code: codeDateien, fest: feste, bilder }) {
  let name = await jetzigerStand();
  if (!name) {
    // Der allererste Besuch: Die Seite kam noch ohne dieses Skript
    const r = await fetch(START, { cache: 'no-cache' });
    if (!r.ok) return;
    name = await speicherZu(r);
    await (await caches.open(name)).put(START, r);
    stand ??= name;
  }
  const passend = codeDateien.filter((u) => speicherFuer(new URL(u)) === CODE);
  if (!(await holeFehlende(passend, name, 4))) return;
  // Ohne die Schriften und die Bibliothek für die Notenbilder läuft die App nicht
  if (!(await holeFehlende(feste.filter((u) => !/pdfjs/.test(u)), FEST, 2))) return;
  await (await caches.open(name)).put(MARKE, new Response('ja'));
  for (const n of await staende()) if (zeitImNamen(n) < zeitImNamen(name)) await caches.delete(n);
  for (const n of await caches.keys()) if (n.startsWith('saenger-app/fest-') && n !== FEST) await caches.delete(n);

  await holeFehlende(feste, FEST, 1);
  if (!bilder) return;
  // Bilder, die es im Garten nicht mehr gibt, machen Platz
  const c = await caches.open(BILDER);
  const gebraucht = new Set(bilder);
  for (const q of await c.keys()) if (!gebraucht.has(q.url)) await c.delete(q);
  await holeFehlende(bilder, BILDER, 3);
}

self.addEventListener('message', (e) => {
  if (e.data?.art === 'vorrat') e.waitUntil(vorrat(e.data).catch(() => {}));
});
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
