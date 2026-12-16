// Löst Übungen des Lernwegs im Browser richtig, auch das Tippen im Takt. Für beide Klick-Tests.

// Im Browser: die gezeigte Tipp-Aufgabe im Takt spielen. Der Beginn wird am Einzählen auf der Fläche abgelesen.
function tippen() {
  const a = window.aufgabe;
  const k = a.klang;
  const sps = 60 / (k.tempo || 80);
  const schlag = (k.schlag || 1) * sps;
  const flaeche = document.querySelector('.lp-flaeche');
  const zeiten = { // [drücken, loslassen] in Sekunden ab dem ersten Ton
    schlag: () => Array.from({ length: a.anzahl }, (_, i) => [i * schlag, i * schlag + 0.1]),
    klopfen: () => a.ziele.map((z) => [z * sps, z * sps + 0.08]),
    einsatz: () => [[a.ziel * sps, a.ziel * sps + 0.1]],
    halten: () => a.toene.map((t) => [t.t * sps, (t.t + t.d) * sps - 0.08]),
  }[a.art]();
  const druck = (art) => flaeche.dispatchEvent(new PointerEvent(art, { bubbles: true, cancelable: true, pointerId: 1 }));
  new MutationObserver((_, o) => {
    if (flaeche.querySelector('strong').textContent !== '1') return;
    o.disconnect();
    const los = performance.now() + (k.ein || 4) * schlag * 1000;
    const um = (sek, fn) => setTimeout(fn, los + sek * 1000 - performance.now());
    zeiten.forEach(([ab, auf]) => {
      um(ab, () => druck('pointerdown'));
      um(auf, () => druck('pointerup'));
    });
  }).observe(flaeche, { childList: true, subtree: true, characterData: true });
}

// Im Browser: Stellen der gesuchten Noten auf dem Bildschirm
function notenStellen() {
  const a = window.aufgabe;
  const karte = document.querySelector('.antippbar');
  return a.ziel.map((z) => {
    const [v, i] = Array.isArray(z) ? z : [a.v || 0, z];
    const el = [...karte.querySelectorAll(`.abcjs-note.abcjs-v${v}, .abcjs-rest.abcjs-v${v}`)][i];
    const kopf = [...el.querySelectorAll('[data-name]')].find((p) => /^[\^_=]*[A-Ga-g][,']*$/.test(p.getAttribute('data-name')));
    const r = kopf.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  });
}

// Löst die gezeigte Aufgabe richtig. Die App meldet sie als Ereignis „lernplan:aufgabe“, die Seite merkt sie sich (merkeAufgabe).
export const merkeAufgabe = () => document.addEventListener('lernplan:aufgabe', (e) => (window.aufgabe = e.detail));

export async function loese(seite) {
  const a = await seite.evaluate(() => ({ art: window.aufgabe.art || 'wahl', i: window.aufgabe.optionen?.findIndex((o) => o.wert === window.aufgabe.loesung), ziel: window.aufgabe.ziel, stellen: window.aufgabe.stellen, gruppen: window.aufgabe.gruppen, stopp: window.aufgabe.stopp }));
  const body = seite.locator('.runde-body');
  if (a.art === 'wahl') await body.locator('.option').nth(a.i).click();
  else if (a.art === 'noten') {
    if (a.stopp) await seite.waitForFunction(() => !/Lies/.test(document.querySelector('.lp-status').textContent), null, { timeout: 30000 });
    const schon = new Set();
    const stellen = await seite.evaluate(notenStellen);
    for (const [n, [x, y]] of stellen.entries()) {
      const gruppe = a.gruppen ? a.gruppen.findIndex((g) => g.includes(a.ziel[n])) : n;
      if (schon.has(gruppe)) continue;
      schon.add(gruppe);
      await seite.mouse.click(x, y);
    }
    await body.locator('.lp-fertig').click();
  } else if (a.art === 'beschriften') for (const s of a.stellen) await body.locator(`[data-wert="${s.wert}"]`).click();
  else if (a.art === 'taste') await body.locator(`[data-midi="${a.ziel[0]}"]`).click({ position: { x: 10, y: 100 } }).catch(() => body.locator(`[data-midi="${a.ziel[0]}"]`).click());
  else if (a.art === 'singen') {
    await body.locator('.loesung-hoeren').click();
    if (await seite.evaluate(() => document.documentElement.scrollHeight > window.innerHeight)) throw new Error('Seite rollt nach „Vergleichen“');
    await body.locator('.option').first().click();
  } else {
    await seite.evaluate(tippen);
    await body.locator('.lp-flaeche').click();
  }
  return a.art;
}
