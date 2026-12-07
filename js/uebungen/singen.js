// „Selbst singen, dann vergleichen“: freiwillige Stationen im Lernweg (Daniel, 27.11.2026: „Lernweg, nicht verpflichtend“).
// Die App kann ohne Mikrofon nicht prüfen, ob der Ton getroffen ist. Deshalb schätzt man sich nach dem Vergleich selbst ein.
// Claudes Wahl (08.12.2026, BEWERTUNG.md, W5): Die Knöpfe sind erst nach „Lösung hören“ frei, die App sagt nicht „Richtig“,
// und auch „Daneben“ zählt. Die Runde ist geschafft, wenn alle Aufgaben mit der Lösung verglichen sind. Mit dem Mikrofon (Baustein G) könnte die App später selbst prüfen.
import { h } from '../ui.js';

// vorspiel(): spielt, was man vor dem Singen hört. loesung(): spielt den richtigen Ton zum Vergleich.
export function singAufgabe({ frage, hinweis, vorspiel, loesung, nachherText, trefferFrage = 'Hast du den Ton getroffen?' }) {
  return {
    eigene(el, fertig) {
      let beantwortet = false;
      const zeitgeber = setTimeout(vorspiel, 300);
      el.append(
        h('h2', { class: 'frage' }, frage),
        h('p', { class: 'frage-hinweis' }, hinweis),
        h(
          'div',
          { class: 'singen-knoepfe' },
          h('button', { class: 'knopf zweit', type: 'button', onclick: () => vorspiel() }, 'Noch einmal hören'),
          h('button', { class: 'knopf zweit loesung-hoeren', type: 'button', onclick: () => { loesung(); freigeben(); } }, 'Lösung hören')
        ),
        h('p', { class: 'frage-hinweis' }, `${trefferFrage} Hör dir erst die Lösung an und schätz dich dann ehrlich ein.`)
      );
      // Klasse „optionen“ wie bei den anderen Aufgaben, damit der Klick-Test die Antworten findet
      const antworten = h('div', { class: 'optionen spalten-2', role: 'group', 'aria-label': 'Selbsteinschätzung' });
      const antwort = (getroffen) => {
        if (beantwortet) return;
        beantwortet = true;
        antworten.querySelectorAll('button').forEach((b) => (b.disabled = true));
        fertig({ richtig: true, titel: getroffen ? 'Schön.' : 'Gut verglichen.', text: getroffen ? nachherText : `${nachherText} Hör dir die Lösung noch einmal an und sing leise mit.` });
      };
      antworten.append(
        h('button', { class: 'option', type: 'button', onclick: () => antwort(true) }, h('span', { class: 'option-text' }, 'Getroffen')),
        h('button', { class: 'option', type: 'button', onclick: () => antwort(false) }, h('span', { class: 'option-text' }, 'Daneben'))
      );
      el.append(antworten);
      antworten.querySelectorAll('button').forEach((b) => (b.disabled = true));
      function freigeben() {
        if (!beantwortet) antworten.querySelectorAll('button').forEach((b) => (b.disabled = false));
      }
      return () => clearTimeout(zeitgeber);
    },
    selbstSingen: true, // für die Prüfung
    antwort: frage,
    kennung: frage,
  };
}
