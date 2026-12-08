# PDF.js

Zeigt die Noten-PDFs auf der Lied-Seite von „Chorlieder üben“ (Daniel, 08.12.2026, ENTSCHEIDUNGEN.md).

- Herkunft: npm-Paket `pdfjs-dist` 6.5.438 (Mozilla, Apache-2.0, siehe `LICENSE`), Ausgabe `legacy/build` für ältere Browser.
- `pdf.min.js` und `pdf.worker.min.js` heißen im Paket `pdf.min.mjs` und `pdf.worker.min.mjs`. Umbenannt, damit jeder Server sie als JavaScript ausliefert.
- `wasm/`: Bild-Decoder für gescannte Noten (JBIG2, JPEG 2000), mit ihren Lizenzen. Nur geladen, wenn ein PDF sie braucht.
- Eingebunden in `js/lieder/noten.js`, geladen erst auf der Lied-Seite.
