# Choristen-App

Eine Lern-App für die Sängerinnen und Sänger des Gemeindechors: Noten lesen, Rhythmus und Gehör spielerisch üben. Ein Leitfaden führt durch die Themen, jedes Thema lässt sich auch gezielt üben, und es gibt Abzeichen.

- [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md): was Daniel festgelegt hat, mit Datum. Diese Datei gilt.
- [FAHRPLAN.md](FAHRPLAN.md): Vorschlag für den Plan bis zum Schluss und die Bausteine
- [LERNWEG.md](LERNWEG.md): Vorschlag für Lernweg, Stationen und Abzeichen
- [THEMEN-NEU.md](THEMEN-NEU.md): der neue Lernplan mit 14 Themen, Pflichtstationen und freiwilligen. von Daniel bestätigt und als Vorschau in der App unter `#/neu` (16.12.2026)
- [UEBUNGEN-PRUEFUNG.md](UEBUNGEN-PRUEFUNG.md): Vorschlag nach einer Prüfung aller Übungen im Lernweg: behalten, verbessern, ersetzen, was fehlt (15.12.2026)
- [GEZIELT-UEBEN.md](GEZIELT-UEBEN.md): Vorschlag für das gezielte Üben und die Verbindung zum Garten (Baustein J)
- [UEBEN.md](UEBEN.md): Vorschlag für den Inhalt des Übe-Teils: Stimmbildung, Chorlieder üben (Baustein D)
- [OPTIK.md](OPTIK.md): Vorschlag für die Optik in Worten (Phase 3): Neubewertung der Methode, der Garten als Ganzes
- [GARTEN-NEUSTART.md](GARTEN-NEUSTART.md): Vorschlag für den Prozess, mit dem der Garten neu entsteht (10.12.2026), mit Protokoll
- [GARTEN-IDEOGRAM.md](GARTEN-IDEOGRAM.md): Anleitung für Daniels Versuche mit Ideogram (11.12.2026)
- [inhalt/stimmbildung.md](inhalt/stimmbildung.md): Vorschlag für die Texte der Stimmbildung: 18 Übungen, 7 Erklärungen, 2 Abläufe (Baustein D)
- [CLAUDE.md](CLAUDE.md): Hinweise für Arbeitssitzungen
- [Skill `garten-grafik`](.claude/skills/garten-grafik/SKILL.md): Stand, Werkzeuge und Erfahrungen zur Gartengrafik (Baustein B)
- [ARCHIV.md](ARCHIV.md): was am 26.11.2026 beim Aufräumen ins Archiv kam und wie man es zurückholt

## Stand

Der Stand steht nur hier. CLAUDE.md verweist darauf.

**Garten (15.12.2026):** Daniel lässt den Garten neu aufrollen, nach dem Prozess in [GARTEN-NEUSTART.md](GARTEN-NEUSTART.md) (Protokoll in Abschnitt 8). Die Probe „Gartenräume auf Papier“ (`garten/neu/`) fand Daniel unpassend (Fluchtpunkt je Raum) und entzerrt zu statisch. Danach (Daniel, 11.12.2026: „Entwickle den Gartenbereich eigenständig neu“, das Gerüst per Rechnung): ein Lageplan per Code, von der KI ausgemalt, alle elf Bereiche und die Kapelle in einem durchgehenden Bild, je Beet frisch, jung und voll (`garten/neu/plan/`). Zuerst Probe unter `#/garten-neu`. Die frische Prüfung: Prüfmaßstab nicht erfüllt (harte Nähte zwischen den Bereichen, Weg wechselt Breite, Maßstab und Bildfehler), als Bedienung besser als der alte Garten ([Bericht](garten/neu/pruefung/2026-12-11-lageplan.md)). Daniel ließ freie Hand (12.12.2026), Claude wählte A: „garten2“ mit einer Wiese und einem Sandweg durch alle Bereiche, alle 19 Fenster neu gemalt, alle 85 Ebenen frisch und jung neu, acht junge Ebenen per Rechnung (`entbluehen.py`), 3,6 MB (GARTEN-NEUSTART.md, „garten2“). Drei frische Prüfungen mit Nachbesserungen danach, fast alles per Rechnung (`garten/neu/plan/`: `nachbessern.py`, `irrgarten.py`, `weinberg.py`, `zierde.py`, `kulisse.py`, `einzelstellen.py`); Berichte in `garten/neu/pruefung/`. Die dritte (12.12.2026): 7 Punkte erfüllt, 8 teilweise, keiner verfehlt, für Sänger klar besser als der alte Garten. Danach (15.12.2026): Wachstum in Gemüse, Kräutern, Erdbeeren, Labyrinth und Weinberg sichtbar, Zierpflanzen als Buchs statt Blüte, Kreuzgang-Seitenmauern mit Ziegeln, Weg am Teich breiter, Knopf am PC so breit wie das Bild. Die vierte frische Prüfung (15.12.2026): 6 Punkte erfüllt, 9 teilweise; schwer bleibt, dass Zierpflanzen am Anfang wie fertige Lernbeete aussehen. Danach (15.12.2026) behoben, alles per Rechnung (GARTEN-NEUSTART.md, „Nachgebessert nach der vierten Prüfung“): Zierpflanzen als Buchs, Wachstum bei Gemüse, Kräutern, Erdbeeren, Heidelbeeren, Iris und Weinberg, Abschluss-Bäume frisch als gestützte Bäumchen, Kreuzgang-Steine bei ihren Beeten, Teichbogen so breit wie der Weg; alle Schritte mit `kette.py`. Die fünfte frische Prüfung (15.12.2026): 8 Punkte erfüllt, 6 teilweise, 1 nicht erfüllt (Bildfehler), keine schweren Befunde, für Sänger deutlich besser als der alte Garten ([Bericht](garten/neu/pruefung/2026-12-15-garten2-fuenfte.md)). **Umgeschaltet (Daniel, 15.12.2026, „Ja, umschalten“):** `#/weg` zeigt den neuen Garten (`js/views/garten-neu.js`), der alte bleibt unter `#/garten-alt` zum Vergleich, `#/garten-neu` führt zu `#/weg`. Der Test `pruefung/garten.test.mjs` hält das fest und prüft, dass jede nötige Station einen Stein und ihre Ebenen hat. **Danach (15.12.2026):** mittlere Befunde der fünften Prüfung zum großen Teil behoben, mit Daniels Idee, den Grund getrennt von den Modulen zu malen (GARTEN-NEUSTART.md, „Grund und Module“): Bäume frisch ohne Schleier, Kreuzgang mit versetzten Beeten, Rahmen gleich in allen Zuständen, Zierbäume und Hecke ohne Blüten, 18 Kräutertöpfe weg. Offen: gelbe Bänder im Weinberg, Baumgrößen, pk-punkt, leichte Befunde; noch keine sechste frische Prüfung. **Nächster Schritt:** sechste frische Prüfung, wenn Daniel sie möchte. Der folgende Absatz zum Garten beschreibt den alten Garten, jetzt unter `#/garten-alt`.

**Übungen im Lernweg (15.12.2026):** Claude hat auf Daniels Auftrag alle Themen und Übungen geprüft und Verbesserungen vorgeschlagen ([UEBUNGEN-PRUEFUNG.md](UEBUNGEN-PRUEFUNG.md)). Daniel will es grundsätzlicher: ein neuer Lernplan, der auch musikalisch ungebildeten Sängern die Grundlagen beibringt, unabhängig vom heutigen Garten. Claudes ersten Plan dazu (17 Themen, 70 Übungen) hat Daniel am 16.12.2026 bewertet (siehe [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md)). Danach hat Claude ihn überarbeitet: [THEMEN-NEU.md](THEMEN-NEU.md), 14 Themen mit 47 Pflichtstationen und 92 freiwilligen, so aufgeteilt, dass jedes Beet im Garten weiterwachsen kann. Themen, Aufteilung, alle Übungen und eine Hilfe nach zwei misslungenen Runden hat Daniel am 16.12.2026 bestätigt. **Gebaut (16.12.2026, Daniel: „Ja, baue jetzt alle Themen“):** Alle 14 Themen stehen als Vorschau unter `#/neu`, nirgends verlinkt. Auf dem Reiter „Garten“ steht weiter der bisherige Lernweg (`#/weg`, `js/lernweg.js`). Der Fortschritt der Vorschau ist getrennt gespeichert (`plan` in `js/speicher.js`). Die App nutzt bisher nur Daniel, noch kein Sänger (Daniel, 16.12.2026). Er bewertet die Umsetzung „in der fertigen App“. Nächster Schritt (Vorschlag, wartet auf Daniels Antwort): der neue Lernweg ersetzt den bisherigen, siehe FAHRPLAN.md, „Was bis zur fertigen App fehlt“. Danach der Garten (er hat 11 Bereiche, der neue Plan 14 Themen). An den alten Übungen (`js/uebungen/`) bis dahin nichts umbauen.

**Nächster Schritt (08.12.2026):** Daniel sieht sich [NACHTARBEIT.md](NACHTARBEIT.md) an: was in der Nacht vom 07. auf den 08.12.2026 dazukam (alles auf `main`, also live) und was die unabhängige Bewertung ergab. Danach prüft Daniel, was als „Claudes Wahl“ in ENTSCHEIDUNGEN.md steht, den ganzen Garten auf dem Handy und einem iPhone, den Klang der neuen Übungen (siehe NACHTARBEIT.md) und die vier Lieder „in Arbeit“ (D 14, D 71, D 77, R 45): klingen sie wie im Chor? Passt ein Lied, `geprueft` setzen. Dazu den mitlaufenden Takt auf dem Handy ausprobieren (siehe unten, 08.12.2026).

Umgesetzt:

- Startseite mit Stimmwahl, dann fünf Reiter: Garten (der Weg), Themen, Lieder (Chorlieder üben), Singen (Besser singen) und Ich (Fundstücke und Einstellungen). Auf breiten Bildschirmen stehen die Reiter als Seitenleiste links (seit 10.12.2026, siehe unten).
- Konten (27.11.2026): Die App beginnt mit Anmelden oder Konto anlegen (mit Chor-Code), ohne Anmeldung keine App (Daniel, 27.11.2026). Eigenes Supabase-Projekt, FAHRPLAN.md „Konten: Umsetzung“. Code: `js/konto.js`, `js/views/anmeldung.js`.
- Supabase wach halten (07.12.2026): Die GitHub Action `.github/workflows/supabase-wach-halten.yml` fragt das Sänger-Projekt alle drei Tage an, damit es im kostenlosen Tarif nicht pausiert (Daniel, 07.12.2026).
- Fortschritt im Konto (27.11.2026): Der Browser bleibt der erste Speicher. Nach dem Anmelden, beim Start und kurz nach jeder Änderung gleicht die App mit dem Konto ab, zusammengeführt ohne Verlust (`js/abgleich.js`, Tabelle `fortschritt`). Abmelden in den Einstellungen löscht den Stand auf dem Gerät, im Konto bleibt er.
- Übe-Teil „Chorlieder üben“, Stufe 1 (27.11.2026): Liste aller Lieder mit Suche und Link auf das PDF (`js/views/lieder.js`), ohne eigene Anmeldung. Seit 08.12.2026 stehen die Noten in der Lied-Seite statt hinter dem Link (siehe unten). Die Liste kommt von der Funktion `saenger-lieder` im Projekt der Dirigenten-App (bereitgestellt am 27.11.2026). Lieder der Woche vorerst nicht (Daniel, 27.11.2026).
- Zettel-Lieder (Auftrag 28.11.2026, umgesetzt 29.11.2026): Lieder, die in der Dirigenten-App als Zettel dazukommen (`im_buch = false`, Kürzel ZD), haben in der Liste wie in der Dirigenten-App eine eigene Herkunft „Zettel“ und eine Marke. Sie stehen nach den Liedern aus dem Chorliederbuch. Die Funktion `saenger-lieder` gibt dafür `zettel` mit (Version 2). Vorher standen sie ohne Kennzeichen am Ende der deutschen Lieder.
- Übe-Teil „Chorlieder üben“, Stufe 2 (Auftrag 28.11.2026, umgesetzt 29.11.2026): Lieder anhören, das ganze Lied und die eigene Stimme. In der Liste haben Lieder mit Klangfassung einen Knopf „Anhören“ und einen Filter „Zum Anhören“. Die Lied-Seite (`#/ueben/lied/<id>`) bietet die Stimme (vorgewählt die eigene), vier Arten („Alle Stimmen“, „Meine Stimme laut“, „Nur meine Stimme“, „Ohne meine Stimme“), Tempo von 50 bis 150 Prozent, „Einsatzton“, eine Stelle von–bis, auch in Schleife, Taktanzeige. Das Einzählen ist seit 08.12.2026 weg (Daniel). Umschalten geht während des Spielens. Code: `js/lieder/musicxml.js` (MusicXML lesen, Stimmen zuordnen, Wiederholungen, Klammern, D.C., D.S. auflösen), `js/lieder/plan.js` (Zeitplan), `js/lieder/abspielen.js` (Klang), `js/views/lieder.js`. Klangfassungen liegen privat in der Tabelle `lieder_klang` im Sänger-Projekt, nur für Angemeldete lesbar. Eintragen mit `werkzeug/klangfassung.mjs` (Optionen für Tempo, Ablauf mit D.S./Coda und Buch-Taktnummern). Da sind (29.11.2026, von Daniel getestet und geprüft): R 28 „Блажен человек“ aus Daniels Noten-Tool (Abschrift vom 21.10.2026, damals „alles gut“) und ZD 2 „Wir stehen an der Krippe“ aus der alten MuseScore-Datei von 2023. Am 29.11.2026 dazu, **noch nicht geprüft**: die übrigen Lieder „in Arbeit“ D 14, D 71, D 77 und R 45, gelesen aus den Vektordaten des Chorliederbuch-PDFs (Weg und Werkzeuge im Noten-Tool, `LIESMICH.md`). Tempo bei D 14 und D 71 aus den Tempoworten geschätzt, sonst 90 Viertel. R 45 ohne Vorspiel-Pausen, mit D.S. al Coda und der Wiederholung samt Klammern. Die einzelne Linie im Violinschlüssel (Takt 6–10, 24–30) singen alle Frauen (Daniel, 01.12.2026).
- Chorlieder üben fertiggestellt (08.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Chorlieder üben fertigstellen“): **152 von 160 Liedern zum Anhören**. 146 neue hat der Buchleser automatisch aus dem Chorliederbuch-PDF gelesen (Noten-Tool, `Werkzeug/buchleser/`), eingetragen mit `werkzeug/buchfassung.mjs`. Sie sind ungeprüft und haben kein eigenes Tempo. Es fehlen R 25, R 27, R 31, D 60, D 98 und die Zettel-Lieder ZD 1, ZD 3, ZR 1. Liste: ganze Zeile führt zur Lied-Seite, „Zuletzt geöffnet“ oben, kein Filter „Zum Anhören“ mehr. Lied-Seite: ruhiger Hinweis statt Warnkasten, Übe-Tipp zum Aufklappen.
- Noten in der Lied-Seite (08.12.2026, Daniel; Aufbau Claudes Wahl, ENTSCHEIDUNGEN.md „Noten in der Lied-Seite“): Die Lied-Seite zeigt das Noten-PDF selbst, gezeichnet mit PDF.js (`js/lieder/noten.js`, Bibliothek in `vendor/pdfjs/`, nur auf der Lied-Seite geladen), ohne weißen Rand, mit „−“ und „+“. Seit dem Abend des 08.12.2026 (Daniel) ist immer nur eine Seite zu sehen, man wischt seitlich oder tippt auf „‹ ›“; auf Tablet und PC passt eine Seite ganz auf den Bildschirm. Die Abspielleiste steht auf Handy und Tablet fest unten (die Reiter sind dort ausgeblendet), ab 960 Punkten Breite rechts neben den Noten. Der Klick-Test nutzt ausgedachte Noten (`pruefung/testnoten.mjs`).
- Mitlaufender Takt (08.12.2026, Daniel; Einzelheiten Claudes Wahl, ENTSCHEIDUNGEN.md „Mitlaufender Takt im Notenbild“): Beim Abspielen ist der klingende Takt in den Noten hellgrün hinterlegt (Ebene über dem Bild der Seite, `js/lieder/noten.js`). Wechselt das Abspielen die Seite, zeigt die Ansicht diese Seite; dazwischen blättert man frei. Antippen eines Takts spielt ab dort und setzt „Von“. Die Lage steht je Takt in der Klangfassung (`takte[].r`: Seite im Noten-PDF und Rechteck in PDF-Punkten), gelesen vom Buchleser (Rahmen je Takt) und mit `werkzeug/buchfassung.mjs --lage` nachgetragen. **148 von 152 Liedern** haben sie; ohne: R 16 (liest der Buchleser inzwischen anders), R 28, R 45, ZD 2 (von Hand eingetragen). Die sind ohne Markierung und ohne Antippen.
- „Selbst singen“ im Lernweg (27.11.2026): freiwillige Stationen „Ziffern singen“, „Intervalle singen“ und „Einsatzton singen“ als Stufe „mittel“ der Hör-Übungen, mit Selbsteinschätzung (LERNWEG.md, `js/uebungen/singen.js`). Seit 08.12.2026 zählt jede verglichene Aufgabe, auch „Daneben“.
- Übe-Teil „Besser singen“ (27.11.2026): 18 Übungen mit Varianten, 7 Erklärungen, die Abläufe „Einsingen zu Hause“ und „Nach dem Singen“, Begleitung je Stimme. Die Einstellung „Ich habe einen Strohhalm“ ist seit 10.12.2026 weg (Daniel), der Strohhalm steht seitdem für alle in beiden Abläufen (ENTSCHEIDUNGEN.md, „Kein Gartenplan, kein Trinkhalm …“). Daten in `js/ueben/stimmbildung.js` (daraus wird `inhalt/stimmbildung.md` erzeugt), Begleitung in `js/ueben/spieler.js`, Ansichten in `js/views/ueben.js`. Die Texte sind Vorschlag, Daniel prüft sie und den Klang.
- Etappen 1 (Das Notenbild) und 2 (Schlag und Takt) mit elf Übungsarten
- Etappe 3 (Notennamen, 26.11.2026) mit vier Übungsarten: „Wie heißt die Note?“ (mit Notenwörtern), „Finde die Note“ (auch im anderen Schlüssel), „Weiterzählen“ und „Taste am Klavier“. Tonraum je Stimme in `js/musik.js` (`STIMMEN.bereich`), gemeinsame Hilfen in `js/uebungen/namen.js`. Die Stationen sind vorläufig angenommen (LERNWEG.md), Daniel testet sie. Seit 08.12.2026 der Spätblüher „Die schwarzen Tasten“ (ab Etappe 10, Claudes Wahl).
- Etappen 4 bis 11 als **Vorschlag, nicht entschieden** (26.11.2026), jede spielbar: 4 Achtel und Auftakt (`achtelTakt` in `js/uebungen/hilfen.js`), 5 Tonleiter und Ziffern (`js/uebungen/ziffern.js`, Klaviatur als Bild `klaviaturBild`), 6 Zeichen im Notenbild, 7 Intervalle (`js/uebungen/intervalle.js`), 8 Punktierung und Haltebogen (`punktTakt`), 9 Zusammenklang (`js/uebungen/zusammenklang.js`), 10 Vorzeichen und Tonarten (`js/uebungen/vorzeichen.js`), 11 Feinheiten im Rhythmus (`js/uebungen/rhythmus-fein.js`). Einzelheiten je Etappe in LERNWEG.md.
- Neu am 08.12.2026 (Claudes Wahl, ENTSCHEIDUNGEN.md, „Selbstständig weiter“): Spätblüher „Ziffern in anderen Tonarten“ (Etappe 5, ab Etappe 10), „Mit Coda“ bei „Welche Reihenfolge?“ (Etappe 6) und die Übung „Deine Stimme im Satz“ (Etappe 9, `js/uebungen/stimme-im-satz.js`): Ein vierstimmiger Satz erklingt zweimal, beim zweiten Mal singt die eigene Stimme bei einem Akkord einen anderen Ton. Sie hängt als freiwillige Station an „Der Einsatzton“ (Feld `an` in `js/lernweg.js`).
- Nötige und freiwillige Stationen (Baustein A): je Übung eine nötige Station, dazu freiwillige; ein Abschluss je Etappe, der die nötigen Stationen mischt. Spätblüher erscheinen erst, wenn ihre Etappe erreicht ist (seit 08.12.2026 zwei).
- Stufen nach Inhalt: Leicht, Mittel und Schwer sind nur interne Schlüssel. Angezeigt werden die Stationen nach ihrem Inhalt.
- Überarbeitung nach der unabhängigen Bewertung (08.12.2026): Klopfen strenger und mit Hinweis bei gleichmäßiger Verschiebung, ausgewogene Aufgaben, Einführungen je Stufe und Schlüssel, Name am aktuellen Stein, viele Texte. Dazu ein Rückblick mit Lösungen auf der Ergebnisseite (W3) und klarere Notenbilder zu Notenwerten und Rhythmen, Rhythmen ohne Notenschlüssel (W7). Was offen ist, steht in [NACHTARBEIT.md](NACHTARBEIT.md).
- Fortschritt im Browser des Geräts und im Konto
- Prüfung: Tests und Klick-Test in `pruefung/` (siehe unten)
- ABGELÖST am 15.12.2026 (jetzt unter `#/garten-alt`): Der Weg als Klostergarten (07.12.2026, Phase 4, Schritt „Einbau“): `#/weg` zeigte den Garten (`js/views/garten.js`, Zeichnen in `garten/garten.js` und `garten/buehne.js`, Reihenfolge in `garten/garten.json`). Unten Etappe 1, oben die Kapelle. Nur die nötigen Stationen liegen als Steine auf dem Weg, Antippen öffnet ihr Blatt wie bisher. Beete wachsen von frisch über jung zu voll. Das Namensschild eines Bereichs öffnet die Liste der Etappe mit den freiwilligen Stationen, „Zu mir“ und „Weiter“ nach Daniels Regeln (ENTSCHEIDUNGEN.md, Ebene 1). Den Knopf „Plan“ gibt es seit 10.12.2026 nicht mehr (Daniel). Bereiche lädt die Ansicht erst, wenn man in ihre Nähe scrollt. Gemalt sind alle Bereiche (07.12.2026): Etappe 1 bis 11 mit wachsenden Beeten, oben die Kapelle, die erst am Ziel die Tür öffnet und blüht (Claudes Wahl). Bei Laubengang und Kreuzgang (8, 9) kommt „frisch“ aus dem frischen Probebild des Steckbriefs. Die Übergänge sind ausgearbeitet (07.12.2026, Claudes Wahl): An Dach, Waldrand und Weinbergmauer liegt der untere Bereich vorn (`uebergang.vorne` in `garten/garten.json`, Durchsicht im Bild, `garten/werkstatt/vorne.py`), an drei Nähten führt ein nachgemalter Weg hinüber (`garten/werkstatt/flicken.py`), die übrigen blenden von oben über.

- Optik praktischer und schöner (10.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Optik praktischer und schöner“): neue Reiter (Garten, Themen, Lieder, Singen, Ich; die Übersicht „Üben“ ist weg, `#/ueben` führt zu „Singen“), großer gemalter Kopf nur auf den Hauptseiten, Unterseiten mit schmalem Streifen und stehendem Rückweg, Listen als Karten mit Trennlinien, „Heute üben“ als grüne Karte, Einstellungen in Karten, in der Runde der Inhalt der Station statt „Leicht“. Ab 1000 Punkten Breite eine Seitenleiste. Auf dem Handy außerdem: Lied-Seite ohne Streifen mit einer Zeile über den Noten und flacherer Abspielleiste, Übungen in „Besser singen“ mit fester Steuerleiste unten (statt der Reiter), Anmeldung als Karte mit Umschalter, im Ergebnis einer Runde bleiben die Knöpfe unten stehen. Gestaltung am Ende von `css/app.css` („Umbau der Optik“ und die Abschnitte danach), Umschalter für „Ich“ in `js/ui.js` (`ichUmschalter`).
- Fünf Störungen behoben (10.12.2026, Daniel „Ja, alle fünf“, ENTSCHEIDUNGEN.md „Fünf Störungen“): keine gemalten Streifen mehr über den Seiten (nur Anmelden und Start), stattdessen das runde Bild des Gartenbereichs je Thema (`js/bereiche.js`); einheitlicher Seitenkopf mit „?“, die Erklärungen im Blatt dahinter (`seitenKopf` in `js/ui.js`); Themen neu aufgebaut (`js/views/themen.js`); in der Runde auf Handy und Tablet die Antworten unten; Abschnitte klein in Großbuchstaben. Gestaltung im letzten Block von `css/app.css` („Fünf Störungen“). Ältere Blöcke davor enthalten noch Regeln für die Streifen, die jetzt nicht mehr greifen.

- Drei Störungen vom 10.12.2026 (Daniel, ENTSCHEIDUNGEN.md „Kein Gartenplan, kein Trinkhalm in den Einstellungen, Ton“): Der Knopf „Plan“ im Garten ist weg, ebenso die Trinkhalm-Frage in den Einstellungen (die Übung bleibt für alle in den Abläufen). Der Klang (`js/klang.js`) geht außer auf dem iPhone erst beim ersten Ton auf (nicht schon bei einer Berührung), festhängender Klang wird bei der nächsten Berührung neu aufgesetzt, und nach 10 Sekunden Ruhe oder im Hintergrund wird er geschlossen (iPhone: angehalten), damit Android keine dauernde Wiedergabe-Benachrichtigung zeigt. Der Klick-Test prüft, dass der Klang ohne Ton zu bleibt (Schritt `klang-zu`). **Nicht auf einem Handy geprüft:** Ob Benachrichtigung und stummer erster Ton damit behoben sind, prüft Daniel.

- Drei Korrekturen vom 15.12.2026 (Daniel, ENTSCHEIDUNGEN.md „Drei Korrekturen“): Bei Runden mit 4 Aufgaben reichen 3 richtige (`js/lernweg.js`). Beim Stoppen wird der Klang kurz ausgeblendet statt abgeschnitten, damit nichts knackt (`stopAlles` in `js/klang.js`). Alle Blätter und Hilfefenster haben oben rechts ein Kreuz und lassen sich herunterziehen (`blatt` in `js/ui.js`).

- Bedienung am Handy (15.12.2026, Daniel, ENTSCHEIDUNGEN.md „Fenster ziehen, Text markieren, Übungsseite ohne Rollen“): Fenster lassen sich überall herunterziehen, die Seite dahinter steht still (`ziehbar` in `js/ui.js`). Text ist am Handy nicht mehr markierbar, außer in Eingabefeldern und Lesetexten. Übungsseiten passen ohne Rollen auf den Bildschirm (`passeEin` in `js/runde.js`).

- Farbwelt B (07.12.2026): die ganze App in Papier, Moosgrün und Tinte aus dem Bilderbuch, Überschriften in EB Garamond, über den Seiten ein gemalter Streifen aus dem Garten (`garten/streifen/`, je Ansicht gesetzt in `js/app.js`). Nach einer geschafften Station zeigt das Ergebnis das Beet der Station als runden Ausschnitt und einen Satz, wie weit es gewachsen ist (`beetAusschnitt` in `garten/garten.js`).

- Abzeichen als Gartenscheune (07.12.2026, Baustein F, Claudes Wahl in ENTSCHEIDUNGEN.md): Der Reiter „Abzeichen“ zeigt zwei gemalte Regale (`js/views/abzeichen.js`, Bilder in `garten/fundstuecke/`). „Aus dem Garten“: je Etappe ein Fundstück, bis zu dreimal (Etappe geschafft, alle freiwilligen Stationen, 30 Runden im Thema), am Ziel die Glocke. „Besonderes“: zwölf Errungenschaften wie Runden ohne Fehler, Übungstage, Üben am Abend oder ein angehörtes Chorlied. Logik und Bedingungen in `js/abzeichen.js`, gespeichert als `fund-<fundstück>-<stufe>` in `abzeichen`. Nach einer Runde erscheint „Neues Fundstück“. Die Themenseiten zeigen das Fundstück ihrer Etappe statt der Medaillen. Bronze, Silber und Gold und `js/medaille.js` sind entfernt.

- Gezielt üben (07.12.2026, Baustein J, Claudes Wahl in ENTSCHEIDUNGEN.md, „Gezielt üben: Umsetzung“): Der Reiter „Themen“ zeigt alle Themen, frei ist eines, sobald seine Etappe geschafft ist. Oben „Heute üben“ mit einem Vorschlag der App, je Thema Fortschritt und je Übung die Stationen nach ihrem Inhalt statt Leicht, Mittel und Schwer. Runden dort zählen wie auf dem Weg (`#/frei/<station>`, aus „Heute üben“ `#/heute/<station>` mit „Nächster Vorschlag“). Pflege: Eine Übung, an der 21 Tage nicht geübt wurde oder deren letzte Runde an einer geschafften Station danebenging, bekommt eine Gießkanne in der Liste, am Namensschild und am Stein im Garten. Logik in `js/gezielt.js`, je Station gespeichert `zuletzt` und `wackelt` (im Abgleich mit dem Konto zusammengeführt), Tests in `pruefung/gezielt.test.mjs`.

Abgelöst, nicht weiterentwickeln:

- Der Leitfaden als Notenzeile in `js/views/weg.js`. Seit 07.12.2026 nur noch unter `#/notenzeile` erreichbar (zum Vergleich). Sein Blatt je Station (`stationBlatt`) nutzt auch der Garten.
- Die Auswahl nach Leicht, Mittel und Schwer im Reiter „Themen“ (seit 07.12.2026 nach Inhalt, Baustein J) und Bronze, Silber und Gold (seit 07.12.2026 die Gartenscheune, Baustein F).

Annahmen bei der Umsetzung des Übe-Teils (Daniel, 27.11.2026: „Setze jetzt alles so um, wie du es für am sinnvollsten hältst“). Claudes Wahl, keine Entscheidungen, Daniel korrigiert, falls nötig:

- Tonräume der Begleitung: Frauen singen wie notiert, Männer eine Oktave tiefer. Sopran und Tenor gehen zwei Halbtöne weiter nach oben, Alt und Bass liegen zwei Halbtöne tiefer (`js/ueben/spieler.js`).
- Bei Übungen auf einem Ton klingt der Ton leise als Orgelton weiter, die Klicks laufen mit. Bei „Gegen einen langen Ton“ liegt der lange Ton für Frauen eine Oktave unter ihrer 1, für Männer auf ihrer 1.
- Das Tempo lässt sich vor dem Start in Zehnerschritten zwischen 60 und 150 Prozent ändern.
- In den Abläufen erscheint „Weiter“ nach zwei mitgesungenen Durchgängen, bei Übungen ohne Begleitung gleich.
- Keine Anzeige „zuletzt gemacht“ und kein Fortschritt im Übe-Teil.
- Konten: E-Mail und Passwort ohne Bestätigungsmail, ein Konto nur mit Chor-Code. Passwort vergessen: Daniel setzt es im Dashboard zurück.
- Fortschritt: zuerst im Browser, dann mit dem Konto abgleichen. Beim Zusammenführen gilt das Bessere aus beiden Ständen (geschafft bleibt geschafft), die Einstellungen kommen vom Gerät, auf einem neuen Gerät aus dem Konto.
- Lieder: Statt einer Kopie liest eine Funktion im Projekt der Dirigenten-App die Liste nur für angemeldete Sänger (UEBEN.md, „Privat“). Zuerst sind alle PDFs zum Ansehen da, Anhören kommt Lied für Lied.
- Selbst singen: freiwillige Stufe „mittel“ der Hör-Übungen, Selbsteinschätzung, 6 von 8 (LERNWEG.md).

Annahmen beim Anhören der Chorlieder (Auftrag 28.11.2026: „Setze das um“). Claudes Wahl, Daniel korrigiert, falls nötig:

- Technik: Weg „MusicXML, Klang aus der App“ aus UEBEN.md, ohne neue Bibliothek. Ein eigener kleiner MusicXML-Leser macht beim Eintragen eine kompakte Klangfassung (etwa 5 KB je Lied). Die App spielt sie mit Web Audio wie die Begleitung in „Besser singen“. Das PDF steht seit 08.12.2026 in der Lied-Seite, mit mitlaufendem Takt (siehe oben).
- Stimmen erkennt der Leser am Namen des Systems („S. A.“, „Tenor“, „Klavier“, „Solo“), sonst am Schlüssel: Violinschlüssel Sopran und Alt, Bassschlüssel Tenor und Bass. Stehen zwei Stimmen als Akkord in einer Stimme, ist der obere Ton die erste. Gibt es in einem Takt nur eine Stimme im System, singen beide sie (einstimmig).
- Wiederholungen mit Klammern, D.C. und D.S. mit Fine und Coda werden aufgelöst. Nach D.C. oder D.S. wird nicht mehr wiederholt, von Klammern gilt die letzte. Strophen werden nicht mehrmals gespielt.
- Klang: alle Stimmen als Orgelton. Bei „Meine Stimme laut“ und „Nur meine Stimme“ klingt die eigene Stimme als Klavier, damit sie sich abhebt. „Laut“: die anderen auf etwa ein Viertel.
- Ohne Tempoangabe in den Noten: 90 Viertel in der Minute. Tempo von 50 bis 150 Prozent in Zehnerschritten, auch während des Spielens.
- Neue Klangfassungen sind „nicht geprüft“, die Seite sagt das. Stimmt ein Lied, wird `geprueft` gesetzt (R 28 und ZD 2 am 29.11.2026).
- „Jesus meiner Seele Licht“ aus dem Noten-Tool ist nur bis Seite 48 übertragen, deshalb nicht eingetragen. ZD 2 kommt aus der alten MuseScore-Datei, weil das Lied „in Arbeit“ ist (Reihenfolge vom 27.11.2026). Ob sie genau dem Zettel entspricht, prüft Daniel.

Vorläufig:

- Die Aufteilung der Stationen (LERNWEG.md), bis Daniel sie getestet hat. Bestätigt sind schon „Im Schlag tippen“, „Schritt oder Sprung“, „Höher oder tiefer“ und der Abschluss (ENTSCHEIDUNGEN.md).
- Wann sich freiwillige Stationen öffnen (sobald die nötige Station derselben Übung geschafft ist): Vorschlag von Claude, so umgesetzt.
- Alles, was in ENTSCHEIDUNGEN.md als „Claudes Wahl“ steht (seit 07.12.2026).

Offen:

- Merklieder für Intervalle aus dem Chorliederbuch (Baustein H, Etappe 7): Welche Liedanfänge die Sänger wirklich kennen, weiß nur Daniel. Vorbereitet ist nichts; Ort wäre „Intervalle hören“ (Hinweis nach der Antwort) und eine freiwillige Station.
- Übe-Teil (Baustein D): die übrigen Chorlieder zum Anhören übertragen, zuerst was „in Arbeit“ ist und bald dran ist (27.11.2026). Lieder der Woche vorerst nicht (27.11.2026).
- Mikrofon (Baustein G): nur als Zusatz, wenn Daniel es dann noch will.
- Die Reihenfolge der Etappen prüfen (ENTSCHEIDUNGEN.md, 19.11.2026), wenn alle Inhalte stehen.

Optik (Baustein B): Stil, Methode und Ablauf stehen in OPTIK.md und im Skill `garten-grafik`; die Entscheidungen dazu in ENTSCHEIDUNGEN.md („Optik in Worten“, „Selbstständig weiter“). Seit 07.12.2026 ist der ganze Garten in der App (siehe oben).

## Technik

- Reine statische Web-App: HTML, CSS und JavaScript-Module, ohne Build-Schritt. Konten, Fortschritt und Zugang zu den Liedern über ein eigenes Supabase-Projekt (siehe FAHRPLAN.md, „Konten: Umsetzung“).
- Notenbild mit [abcjs](https://github.com/paulrosen/abcjs) (MIT-Lizenz, liegt in `vendor/`).
- Klang wird im Browser erzeugt (Web Audio), ohne Klangdateien. Auch die Chorlieder: Ihre Klangfassung (Tonhöhen und Dauern je Stimme) kommt aus der Tabelle `lieder_klang` im Sänger-Projekt.
- Schriften liegen im Repository: Atkinson Hyperlegible, EB Garamond und die Ziffern aus Figtree (alle SIL Open Font License, siehe `fonts/`). Daten gehen nur an Supabase: Anmeldung, Fortschritt und die Chorlieder.

### Ein Lied zum Anhören eintragen

1. Das Lied als MusicXML haben: aus Daniels Noten-Tool (Skill „noten-uebertragen“) oder aus MuseScore exportieren (`MuseScore4.exe -o lied.musicxml lied.mscz`). Nicht ins Repository legen, die Noten sind privat.
2. Übersicht ansehen: `node werkzeug/klangfassung.mjs lied.musicxml`. Stimmen, Ablauf, Tempo und Tonumfang prüfen.
3. SQL erzeugen: `node werkzeug/klangfassung.mjs lied.musicxml --sql "R 28" --quelle "…"` und im SQL-Editor des Sänger-Projekts ausführen (oder über Claudes Supabase-Zugang). Die Kennung muss genau wie in der Dirigenten-App sein.
4. Nach Daniels Prüfung: `update lieder_klang set geprueft = true where kennung = 'R 28';`

Lieder aus dem Chorliederbuch ohne Handarbeit: Rohfassung mit dem Buchleser im Noten-Tool (`Werkzeug/buchleser/`, siehe dort `LIESMICH.md`), dann `node werkzeug/buchfassung.mjs ROH.json` (Übersicht) und `--sql AUSGABE.sql "D 14=roh/D14.json" …` (vorhandene Lieder bleiben unberührt). Ein automatisch gelesenes Lied ersetzen: erst `delete from lieder_klang where kennung = '…'`. Neue Rohfassungen enthalten die Lage der Takte, die Klangfassung bekommt sie damit von selbst. Nur die Lage in vorhandene Fassungen nachtragen: `--lage AUSGABE.json "D 14=roh/D14.json" …` macht eine Liste `[{kennung, struktur, r}]`; eintragen nur, wenn `struktur` zu den gespeicherten Takten passt (am 08.12.2026 über die vorübergehende Edge Function `lieder-einspielen`, danach wieder stillgelegt).
- Adressen mit `#/…`, damit GitHub Pages ohne Server-Regeln reicht.
- `package.json` und `pruefung/` dienen nur der Prüfung während der Entwicklung. Die App selbst braucht weder npm noch einen Build-Schritt.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `index.html` | Gerüst der Seite |
| `css/app.css` | Gestaltung |
| `js/app.js` | Einstieg und Navigation |
| `js/lernweg.js` | Themen, Etappen und Stationen |
| `js/uebungen/` | eine Datei je Übungsart, `index.js` meldet sie an |
| `js/lernplan/` | neuer Lernweg (Vorschau unter `#/neu`): `plan.js` (Themen und Stationen), `themen/` (eine Datei je Thema), `zeile.js` (Notenzeile als Daten, daraus Bild und Klang), `bauen.js` (Melodien, Begleitung, eigene Sätze), `spielen.js` (Klang), `arten.js` und `klopfen.js` (Bedienung), `runde.js` (Ablauf) |
| `js/runde.js` | Ablauf einer Runde, Rückmeldung, Ergebnis |
| `js/abzeichen.js` | Abzeichen und ihre Bedingungen |
| `js/speicher.js` | Fortschritt im Browser |
| `js/klang.js`, `js/noten.js`, `js/musik.js` | Klang, Notenbild, Tonhöhen |
| `js/views/` | die Ansichten (Weg, Themen, Abzeichen, Üben, Einstellungen) |
| `pruefung/` | Tests und Klick-Test |
| `js/ueben/` | Übe-Teil: Inhalte der Stimmbildung (`stimmbildung.js`) und Begleitung (`spieler.js`) |
| `js/konto.js` | Anmeldung, Konto anlegen, Liedliste, Klangfassungen laden |
| `js/lieder/` | Chorlieder anhören: MusicXML lesen (`musicxml.js`), Zeitplan (`plan.js`), Abspielen (`abspielen.js`) |
| `werkzeug/klangfassung.mjs` | macht aus MusicXML die Klangfassung und das SQL zum Eintragen |
| `js/abgleich.js` | Fortschritt mit dem Konto abgleichen und zusammenführen |
| `inhalt/stimmbildung.md` | Texte der Stimmbildung zum Lesen, erzeugt aus `js/ueben/stimmbildung.js` |
| `supabase/` | Quelltexte der Supabase-Funktionen (`saenger/` im Projekt der Sänger-App, `dirigenten/` im Projekt der Dirigenten-App) |
| `geruest/garten-lauf.html` | Vorarbeit zu Baustein B: Bereich 1 und 2 als Bildlauf wie in der App, nicht Teil der App |
| `geruest/garten-gesamtbild.html`, `garten/entwurf/` | Phase 3, Schritt 1: alle Bereiche und die Kapelle als Probebilder, nebeneinander und als Bildlauf, nicht Teil der App |
| `geruest/abzeichen-ideen.html`, `geruest/abzeichen-scheune.html`, `garten/entwurf/abzeichen/` | Phase 3, Abzeichen: drei Ideen, die Gartenscheune genauer, Siegel-Probe; nachgebaute Ansichten in der Farbwelt B, nicht Teil der App |
| `geruest/app-richtungen.html`, `geruest/app-farbwelt.html`, `geruest/richtungen/` | Phase 3, Schritt 3: echte Ansichten der App in den Richtungen A, B und C (Stylesheets zum Darüberlegen, Hilfsseite für Aufnahmen, Bilder), nicht Teil der App |
| `geruest/garten-bereiche.html`, `garten/buehne/gemuesegarten/`, `garten/buehne/kraeutergarten/`, `garten/buehne/kirschgarten/`, `garten/entwurf/ausschnitt/` | Phase 4, Bereich für Bereich: die fertigen Bereiche übereinander als Weg mit Fortschrittsregler und Übergang; Ausschnitte für Beete, die die KI im ganzen Bild verwechselt. Nicht Teil der App |
| `geruest/garten-stichprobe.html`, `garten/buehne/obstwiese/` | Phase 4, Stichprobe: Bereich 1 nach Steckbrief mit Fortschrittsregler, ein Fundstück, „Station geschafft“ in B. Soll nach Daniels Rückmeldung `garten/buehne/notenbild/` ersetzen, nicht Teil der App |
| `geruest/garten-steckbriefe.html`, `garten/entwurf/steckbrief/` | Phase 3, Schritt 2: Steckbriefe der Bereiche 1 bis 11 mit Probebildern frisch und voll, nicht Teil der App |
| `garten/` | Vorarbeit zu Baustein B: Zeichner `buehne.js`, Bereiche mit Grundbild und Beet-Ebenen (`buehne/`), Wiese (`flaechen/`), Trittsteine (`teile/`), Probebilder der Phase 3 (`entwurf/`), kleiner Server zum Ablegen von Bildern (`werkstatt/server.py`), Freistellen von Fundstücken (`werkstatt/freistellen.py`, braucht Pillow, helle Gegenstände mit `--maske`), Einpassen von Beet-Ebenen in ein Probebild, auch aus Ausschnitten (`werkstatt/einpassen.py`). Noch nicht Teil der App |
| `.claude/skills/garten-grafik/` | Stand, Werkzeuge und Erfahrungen zur Gartengrafik, später die gewählten Stilregeln |

### Eine neue Übungsart

Eine Datei in `js/uebungen/` anlegen und in `js/uebungen/index.js` eintragen. Eine Übung hat `id`, `titel`, `themaId`, `aufgaben`, `stufen` (eine oder mehrere von `leicht`, `mittel`, `schwer`, je nach Inhalt), `erklaerung` und eine Funktion `neu(stufe, { stimme })`, die eine Aufgabe zurückgibt: entweder eine Auswahl (`frage`, `bild`, `optionen`, `loesung`, `warum`) oder eine eigene Ansicht über `eigene(el, fertig)`. Danach die Stationen in `js/lernweg.js` eintragen: eine nötige und für jede weitere Stufe eine freiwillige (`freiwillig: true`, bei Spätblühern zusätzlich `abThema`). Die Tests prüfen jede eingetragene Übungsart automatisch mit.

### Eine Übung im neuen Lernweg

Eine Station steht in der Datei ihres Themas (`js/lernplan/themen/`): `id`, `titel`, `was`, `wissen` (Erklärkarten), `neu(k, um)` und bei Pflichtstationen `frei` (freiwillige Stationen). `neu` liefert eine Aufgabe als reine Daten, die Felder stehen oben in `js/lernplan/arten.js` und `klopfen.js`. Notenbild und Klang entstehen aus derselben Notenzeile, deshalb klingt nie etwas anderes, als dasteht. Jede Pflichtstation braucht einen Tipp für die Hilfe-Runde. Die Tests prüfen jede Station automatisch mit.

## Lokal ansehen

```sh
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen. Wegen der JavaScript-Module funktioniert das Öffnen der Datei direkt im Browser nicht.

## Prüfen

Braucht Node.js (ab Version 20).

```sh
npm test                    # Übungen, Lernweg und Speichern prüfen, ohne Browser, ohne Installation
npm install                 # einmal, für den Klick-Test
npm run klicktest:schnell   # kurzer Klick-Test, unter einer Minute
npm run klicktest           # voller Klick-Test, etwa elf Minuten
npm run klicktest:neu       # neuer Lernweg: löst jede Station im Browser, etwa sieben Minuten
```

- **`npm test`** erzeugt für jede Übung, Stufe und Stimme viele Zufallsaufgaben und prüft, ob die richtige Lösung unter den Antworten steht, ob keine Antwort doppelt ist und ob jede Stimme ihren Schlüssel bekommt. Außerdem prüft er die Stationen im Lernweg (nötig, freiwillig, Abschluss, Spätblüher, Freischalten) und die Grenze von 6 aus 8.
- **`npm run klicktest`** öffnet die App in Chrome, Chromium oder Edge ohne Fenster, in Handy-Größe mit Sopran und in PC-Größe mit Tenor. Er besucht alle Ansichten, spielt Runden durch und legt Screenshots und `bericht.txt` in `pruefung/ausgabe/` ab. Probleme sind Fehler in der Konsole, fehlende Dateien, hängende Abläufe und Seiten, die breiter sind als der Bildschirm. Dauer etwa elf Minuten (Stand 27.11.2026, mit dem Übe-Teil). `npm run klicktest:schnell` prüft nur die Handy-Größe und zeigt je Übung und Stufe nur die erste Aufgabe. Ein anderer Browser lässt sich mit der Umgebungsvariable `CHROME_PATH` angeben.
- **`npm run klicktest:neu`** spielt jede Station des neuen Lernwegs auf Handy-Größe und löst jede Aufgabe richtig, auch das Tippen im Takt. Er meldet, wenn eine richtige Antwort nicht gilt, eine Seite rollt oder eine Runde hängt, und legt je Station Bilder in `pruefung/ausgabe-neu/` ab. Einzelne Themen: `npm run klicktest:neu -- takt achtel`, nur je eine Aufgabe: `-- --kurz`.
- Nicht geprüft werden Klang, musikalischer Inhalt und wie sich das Üben anfühlt.

## Veröffentlichen

Auf GitHub unter **Settings → Pages** als Quelle „Deploy from a branch“ wählen, Branch `main`, Ordner `/ (root)`. Die App ist danach unter `https://<benutzer>.github.io/<repository>/` erreichbar.
