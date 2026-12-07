# Choristen-App

Eine Lern-App für die Sängerinnen und Sänger des Gemeindechors: Noten lesen, Rhythmus und Gehör spielerisch üben. Ein Leitfaden führt durch die Themen, jedes Thema lässt sich auch gezielt üben, und es gibt Abzeichen.

- [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md): was Daniel festgelegt hat, mit Datum. Diese Datei gilt.
- [FAHRPLAN.md](FAHRPLAN.md): Vorschlag für den Plan bis zum Schluss und die Bausteine
- [LERNWEG.md](LERNWEG.md): Vorschlag für Lernweg, Stationen und Abzeichen
- [GEZIELT-UEBEN.md](GEZIELT-UEBEN.md): Vorschlag für das gezielte Üben und die Verbindung zum Garten (Baustein J)
- [UEBEN.md](UEBEN.md): Vorschlag für den Inhalt des Übe-Teils: Stimmbildung, Chorlieder üben (Baustein D)
- [OPTIK.md](OPTIK.md): Vorschlag für die Optik in Worten (Phase 3): Neubewertung der Methode, der Garten als Ganzes
- [inhalt/stimmbildung.md](inhalt/stimmbildung.md): Vorschlag für die Texte der Stimmbildung: 18 Übungen, 7 Erklärungen, 2 Abläufe (Baustein D)
- [CLAUDE.md](CLAUDE.md): Hinweise für Arbeitssitzungen
- [Skill `garten-grafik`](.claude/skills/garten-grafik/SKILL.md): Stand, Werkzeuge und Erfahrungen zur Gartengrafik (Baustein B)
- [ARCHIV.md](ARCHIV.md): was am 26.11.2026 beim Aufräumen ins Archiv kam und wie man es zurückholt

## Stand

Der Stand steht nur hier. CLAUDE.md verweist darauf.

**Nächster Schritt:** Daniel prüft die vier Lieder „in Arbeit“, die am 29.11.2026 dazukamen (D 14, D 71, D 77, R 45): klingen sie wie im Chor? Passt ein Lied, `geprueft` setzen. Danach weitere Lieder nach Bedarf. Anhören und Zettel-Lieder hat Daniel am 29.11.2026 getestet: „passt“. Außerdem testet Daniel weiter (27.11.2026): Anmeldung, Fortschritt im Konto, „Besser singen“ mit Klang je Stimme, „Selbst singen“ im Lernweg. Daneben Phase 1 des Plans in FAHRPLAN.md: Etappe 3 testet Daniel, Etappen 4 bis 11 sind als Vorschläge spielbar und warten auf seine Entscheidungen, dazu die Reihenfolge der Etappen, die Merklieder (Etappe 7) und die eigene Stimme im Satz (Etappe 9). Danach Phase 2 (Funktionen).

Umgesetzt:

- Startseite mit Stimmwahl, Leitfaden, Themen, Abzeichen, Übe-Teil und Einstellungen
- Konten (27.11.2026): Die App beginnt mit Anmelden oder Konto anlegen (mit Chor-Code), ohne Anmeldung keine App (Daniel, 27.11.2026). Eigenes Supabase-Projekt, FAHRPLAN.md „Konten: Umsetzung“. Code: `js/konto.js`, `js/views/anmeldung.js`.
- Supabase wach halten (07.12.2026): Die GitHub Action `.github/workflows/supabase-wach-halten.yml` fragt das Sänger-Projekt alle drei Tage an, damit es im kostenlosen Tarif nicht pausiert (Daniel, 07.12.2026).
- Fortschritt im Konto (27.11.2026): Der Browser bleibt der erste Speicher. Nach dem Anmelden, beim Start und kurz nach jeder Änderung gleicht die App mit dem Konto ab, zusammengeführt ohne Verlust (`js/abgleich.js`, Tabelle `fortschritt`). Abmelden in den Einstellungen löscht den Stand auf dem Gerät, im Konto bleibt er.
- Übe-Teil „Chorlieder üben“, Stufe 1 (27.11.2026): Liste aller Lieder mit Suche und Link auf das PDF (`js/views/lieder.js`), ohne eigene Anmeldung. Die Liste kommt von der Funktion `saenger-lieder` im Projekt der Dirigenten-App (bereitgestellt am 27.11.2026). Lieder der Woche vorerst nicht (Daniel, 27.11.2026).
- Zettel-Lieder (Auftrag 28.11.2026, umgesetzt 29.11.2026): Lieder, die in der Dirigenten-App als Zettel dazukommen (`im_buch = false`, Kürzel ZD), haben in der Liste wie in der Dirigenten-App eine eigene Herkunft „Zettel“ und eine Marke. Sie stehen nach den Liedern aus dem Chorliederbuch. Die Funktion `saenger-lieder` gibt dafür `zettel` mit (Version 2). Vorher standen sie ohne Kennzeichen am Ende der deutschen Lieder.
- Übe-Teil „Chorlieder üben“, Stufe 2 (Auftrag 28.11.2026, umgesetzt 29.11.2026): Lieder anhören, das ganze Lied und die eigene Stimme. In der Liste haben Lieder mit Klangfassung einen Knopf „Anhören“ und einen Filter „Zum Anhören“. Die Lied-Seite (`#/ueben/lied/<id>`) bietet die Stimme (vorgewählt die eigene), vier Arten („Alle Stimmen“, „Meine Stimme laut“, „Nur meine Stimme“, „Ohne meine Stimme“), Tempo von 50 bis 150 Prozent, „Einsatzton“, eine Stelle von–bis, auch in Schleife, Einzählen, Taktanzeige. Umschalten geht während des Spielens. Code: `js/lieder/musicxml.js` (MusicXML lesen, Stimmen zuordnen, Wiederholungen, Klammern, D.C., D.S. auflösen), `js/lieder/plan.js` (Zeitplan), `js/lieder/abspielen.js` (Klang), `js/views/lieder.js`. Klangfassungen liegen privat in der Tabelle `lieder_klang` im Sänger-Projekt, nur für Angemeldete lesbar. Eintragen mit `werkzeug/klangfassung.mjs` (Optionen für Tempo, Ablauf mit D.S./Coda und Buch-Taktnummern). Da sind (29.11.2026, von Daniel getestet und geprüft): R 28 „Блажен человек“ aus Daniels Noten-Tool (Abschrift vom 21.10.2026, damals „alles gut“) und ZD 2 „Wir stehen an der Krippe“ aus der alten MuseScore-Datei von 2023. Am 29.11.2026 dazu, **noch nicht geprüft**: die übrigen Lieder „in Arbeit“ D 14, D 71, D 77 und R 45, gelesen aus den Vektordaten des Chorliederbuch-PDFs (Weg und Werkzeuge im Noten-Tool, `LIESMICH.md`). Tempo bei D 14 und D 71 aus den Tempoworten geschätzt, sonst 90 Viertel. R 45 ohne Vorspiel-Pausen, mit D.S. al Coda und der Wiederholung samt Klammern. Die einzelne Linie im Violinschlüssel (Takt 6–10, 24–30) singen alle Frauen (Daniel, 01.12.2026).
- „Selbst singen“ im Lernweg (27.11.2026): freiwillige Stationen „Ziffern singen“, „Intervalle singen“ und „Einsatzton singen“ als Stufe „mittel“ der Hör-Übungen, mit Selbsteinschätzung (LERNWEG.md, `js/uebungen/singen.js`).
- Übe-Teil „Besser singen“ (27.11.2026): 18 Übungen mit Varianten, 7 Erklärungen, die Abläufe „Einsingen zu Hause“ und „Nach dem Singen“, Begleitung je Stimme, Einstellung „Ich habe einen Strohhalm“. Daten in `js/ueben/stimmbildung.js` (daraus wird `inhalt/stimmbildung.md` erzeugt), Begleitung in `js/ueben/spieler.js`, Ansichten in `js/views/ueben.js`. Die Texte sind Vorschlag, Daniel prüft sie und den Klang.
- Etappen 1 (Das Notenbild) und 2 (Schlag und Takt) mit elf Übungsarten
- Etappe 11 (Feinheiten im Rhythmus, 26.11.2026) als **Vorschlag, nicht entschieden**, mit „Synkopen“ und „Triolen und Sechzehntel“ (`js/uebungen/rhythmus-fein.js`).
- Etappe 10 (Vorzeichen und Tonarten, 26.11.2026) als **Vorschlag, nicht entschieden**, mit „Kreuz und Be“ und „Die 1 finden“ (`js/uebungen/vorzeichen.js`).
- Etappe 9 (Zusammenklang, 26.11.2026) als **Vorschlag, nicht entschieden**, mit „Der Dreiklang“, „Dur oder Moll?“ und „Der Einsatzton“ (`js/uebungen/zusammenklang.js`). Die eigene Stimme im Satz hören fehlt noch.
- Etappe 8 (Punktierung und Haltebogen, 26.11.2026) als **Vorschlag, nicht entschieden**, mit „Punkt und Haltebogen“, „Wie viele Schläge?“ (2/2 und 6/8 in zwei) und „Punktiert hören“. Takte mit Punkt und Bogen baut `punktTakt` in `js/uebungen/hilfen.js`.
- Etappe 7 (Intervalle, 26.11.2026) als **Vorschlag, nicht entschieden**, mit „Intervalle lesen“ und „Intervalle hören“ (`js/uebungen/intervalle.js`). Merklieder und Singen fehlen noch (LERNWEG.md).
- Etappe 6 (Zeichen im Notenbild, 26.11.2026) als **Vorschlag, nicht entschieden**, mit drei Übungsarten: „Was bedeutet das Zeichen?“, „Welche Reihenfolge?“ (Wiederholungen, Klammern, D.C., D.S.) und „Welche Strophe?“.
- Etappe 5 (Tonleiter und Ziffern, 26.11.2026) als **Vorschlag, nicht entschieden**, mit vier Übungsarten: „Ganzton oder Halbton“ (mit Klaviatur als Bild, `klaviaturBild` in `js/uebungen/klavier.js`), „Die Dur-Tonleiter“, „Welche Ziffer?“ und „Ziffern hören“. Hilfen in `js/uebungen/ziffern.js`. Stufen singen fehlt noch (LERNWEG.md).
- Etappe 4 (Achtel und Auftakt, 26.11.2026) als **Vorschlag, nicht entschieden**, mit vier Übungsarten: „Mitzählen mit „und““, „Der Auftakt“, „Achtel hören“ und „Achtel klopfen“. Takte mit Achteln baut `achtelTakt` in `js/uebungen/hilfen.js`. Daniel testet und entscheidet (LERNWEG.md, „Stationen der Etappe 4“).
- Etappe 3 (Notennamen, 26.11.2026) mit vier Übungsarten: „Wie heißt die Note?“ (mit Notenwörtern), „Finde die Note“ (auch im anderen Schlüssel), „Weiterzählen“ und „Taste am Klavier“ mit einer Klaviatur aus weißen Tasten. Tonraum je Stimme in `js/musik.js` (`STIMMEN.bereich`), gemeinsame Hilfen in `js/uebungen/namen.js`. Die Stationen sind vorläufig angenommen (LERNWEG.md), Daniel testet sie.
- Nötige und freiwillige Stationen (Baustein A): je Übung eine nötige Station, dazu freiwillige; ein Abschluss je Etappe, der die nötigen Stationen mischt. Der Mechanismus für Spätblüher ist eingebaut, bei den vorhandenen Übungen gibt es keinen.
- Stufen nach Inhalt: Leicht, Mittel und Schwer sind nur grobe Orientierungswerte, nicht jede Übung hat alle drei. „Die Stimmen im Chorsatz“ hat nur eine Stufe.
- Fortschritt im Browser des Geräts und im Konto
- Prüfung: Tests und Klick-Test in `pruefung/` (siehe unten)

- Der Weg als Klostergarten (07.12.2026, Phase 4, Schritt „Einbau“): `#/weg` zeigt den Garten (`js/views/garten.js`, Zeichnen in `garten/garten.js` und `garten/buehne.js`, Reihenfolge in `garten/garten.json`). Unten Etappe 1, oben die Kapelle. Nur die nötigen Stationen liegen als Steine auf dem Weg, Antippen öffnet ihr Blatt wie bisher. Beete wachsen von frisch über jung zu voll. Das Namensschild eines Bereichs öffnet die Liste der Etappe mit den freiwilligen Stationen, „Plan“ den ganzen Garten, „Zu mir“ und „Weiter“ nach Daniels Regeln (ENTSCHEIDUNGEN.md, Ebene 1). Bereiche lädt die Ansicht erst, wenn man in ihre Nähe scrollt. Gemalt sind alle Bereiche (07.12.2026): Etappe 1 bis 11 mit wachsenden Beeten, oben die Kapelle, die erst am Ziel die Tür öffnet und blüht (Claudes Wahl). Bei Laubengang und Kreuzgang (8, 9) kommt „frisch“ aus dem frischen Probebild des Steckbriefs. Die Übergänge sind ausgearbeitet (07.12.2026, Claudes Wahl): An Dach, Waldrand und Weinbergmauer liegt der untere Bereich vorn (`uebergang.vorne` in `garten/garten.json`, Durchsicht im Bild, `garten/werkstatt/vorne.py`), an drei Nähten führt ein nachgemalter Weg hinüber (`garten/werkstatt/flicken.py`), die übrigen blenden von oben über.

- Farbwelt B (07.12.2026): die ganze App in Papier, Moosgrün und Tinte aus dem Bilderbuch, Überschriften in EB Garamond, über den Seiten ein gemalter Streifen aus dem Garten (`garten/streifen/`, je Ansicht gesetzt in `js/app.js`). Nach einer geschafften Station zeigt das Ergebnis das Beet der Station als runden Ausschnitt und einen Satz, wie weit es gewachsen ist (`beetAusschnitt` in `garten/garten.js`).

- Abzeichen als Gartenscheune (07.12.2026, Baustein F, Claudes Wahl in ENTSCHEIDUNGEN.md): Der Reiter „Abzeichen“ zeigt zwei gemalte Regale (`js/views/abzeichen.js`, Bilder in `garten/fundstuecke/`). „Aus dem Garten“: je Etappe ein Fundstück, bis zu dreimal (Etappe geschafft, alle freiwilligen Stationen, 30 Runden im Thema), am Ziel die Glocke. „Besonderes“: zwölf Errungenschaften wie Runden ohne Fehler, Übungstage, Üben am Abend oder ein angehörtes Chorlied. Logik und Bedingungen in `js/abzeichen.js`, gespeichert als `fund-<fundstück>-<stufe>` in `abzeichen`. Nach einer Runde erscheint „Neues Fundstück“. Die Themenseiten zeigen das Fundstück ihrer Etappe statt der Medaillen. Bronze, Silber und Gold und `js/medaille.js` sind entfernt.

- Gezielt üben (07.12.2026, Baustein J, Claudes Wahl in ENTSCHEIDUNGEN.md, „Gezielt üben: Umsetzung“): Der Reiter „Themen“ zeigt alle Themen, frei ist eines, sobald seine Etappe geschafft ist. Oben „Heute üben“ mit einem Vorschlag der App, je Thema Fortschritt und je Übung die Stationen nach ihrem Inhalt statt Leicht, Mittel und Schwer. Runden dort zählen wie auf dem Weg (`#/frei/<station>`, aus „Heute üben“ `#/heute/<station>` mit „Nächster Vorschlag“). Pflege: Eine Übung, an der 21 Tage nicht geübt wurde oder deren letzte Runde an einer geschafften Station danebenging, bekommt eine Gießkanne in der Liste, am Namensschild und am Stein im Garten. Logik in `js/gezielt.js`, je Station gespeichert `zuletzt` und `wackelt` (im Abgleich mit dem Konto zusammengeführt), Tests in `pruefung/gezielt.test.mjs`.

Abgelöst, nicht weiterentwickeln:

- Der Leitfaden als Notenzeile in `js/views/weg.js`. Seit 07.12.2026 nur noch unter `#/notenzeile` erreichbar (zum Vergleich). Sein Blatt je Station (`stationBlatt`) nutzt auch der Garten.

In Frage gestellt (nicht weiterentwickeln, bis das neue System steht):

- Der Reiter „Themen“ in `js/views/themen.js` mit der Auswahl nach Leicht, Mittel und Schwer. Daniel hat für das gezielte Üben Richtung 3 aus GEZIELT-UEBEN.md gewählt (Ausbau und Pflege nebeneinander). Die Einzelheiten sind noch Vorschlag.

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

- Technik: Weg „MusicXML, Klang aus der App“ aus UEBEN.md, ohne neue Bibliothek. Ein eigener kleiner MusicXML-Leser macht beim Eintragen eine kompakte Klangfassung (etwa 5 KB je Lied). Die App spielt sie mit Web Audio wie die Begleitung in „Besser singen“. Noch ohne mitlaufendes Notenbild, dafür bleibt das PDF.
- Stimmen erkennt der Leser am Namen des Systems („S. A.“, „Tenor“, „Klavier“, „Solo“), sonst am Schlüssel: Violinschlüssel Sopran und Alt, Bassschlüssel Tenor und Bass. Stehen zwei Stimmen als Akkord in einer Stimme, ist der obere Ton die erste. Gibt es in einem Takt nur eine Stimme im System, singen beide sie (einstimmig).
- Wiederholungen mit Klammern, D.C. und D.S. mit Fine und Coda werden aufgelöst. Nach D.C. oder D.S. wird nicht mehr wiederholt, von Klammern gilt die letzte. Strophen werden nicht mehrmals gespielt.
- Klang: alle Stimmen als Orgelton. Bei „Meine Stimme laut“ und „Nur meine Stimme“ klingt die eigene Stimme als Klavier, damit sie sich abhebt. „Laut“: die anderen auf etwa ein Viertel.
- Ohne Tempoangabe in den Noten: 90 Viertel in der Minute. Tempo von 50 bis 150 Prozent in Zehnerschritten, auch während des Spielens.
- Neue Klangfassungen sind „nicht geprüft“, die Seite sagt das. Stimmt ein Lied, wird `geprueft` gesetzt (R 28 und ZD 2 am 29.11.2026).
- „Jesus meiner Seele Licht“ aus dem Noten-Tool ist nur bis Seite 48 übertragen, deshalb nicht eingetragen. ZD 2 kommt aus der alten MuseScore-Datei, weil das Lied „in Arbeit“ ist (Reihenfolge vom 27.11.2026). Ob sie genau dem Zettel entspricht, prüft Daniel.

Vorläufig:

- Die Gestaltung in `css/app.css`. Die Optik wird in Phase 3 in Worten festgelegt.
- Die Aufteilung der Stationen (LERNWEG.md, „Stationen der Etappen 1 und 2“), bis Daniel sie getestet hat. Bestätigt sind schon „Im Schlag tippen“, „Schritt oder Sprung“, „Höher oder tiefer“ und der Abschluss (ENTSCHEIDUNGEN.md).
- Wann sich freiwillige Stationen öffnen (sobald die nötige Station derselben Übung geschafft ist): Vorschlag von Claude, so umgesetzt.

Entschieden, aber noch nicht umgesetzt:

- Der Leitfaden wird zum Klostergarten mit der Kapelle als Ziel.
- Ein Thema lässt sich erst gezielt üben, wenn seine nötigen Stationen geschafft sind (Claudes Wahl, ENTSCHEIDUNGEN.md). Der Reiter „Themen“ zeigt alle Themen, gesperrte sichtbar. Heute sind dort alle fertigen Themen sofort frei.
- Üben außerhalb des Weges zählt für den Garten. Heute zählen Runden im Reiter „Themen“ nicht für die Stationen.
- Gezielt üben nach Richtung 3: Ausbau (der Fortschritt eines Themas steigt nur) und Pflege (die App stößt Wiederholungen an, mit kleinen Zeichen im Garten). Heute gibt es weder Fortschritt je Thema noch Pflege.
- Übe-Teil (Baustein D): die übrigen Chorlieder zum Anhören übertragen, zuerst was „in Arbeit“ ist und bald dran ist (27.11.2026). Lieder der Woche vorerst nicht (27.11.2026).

Vorarbeit für die Optik (Baustein B, nicht in der App):

- Stil gewählt: gemaltes Bilderbuch (26.11.2026, Bild `geruest/stil2/b-geruest.webp`).
- Technik „ein KI-Bild je Bereich, die Beete wachsen Station für Station“: Claudes Wahl, Daniel: „Richtung passt vorerst.“ Zeichner `garten/buehne.js`, Bilder in `garten/buehne/`.
- Bereich 1 und 2 als Bildlauf wie in der App: `geruest/garten-lauf.html`. Daniel: „Optik passt grundsätzlich“, die beiden Bereiche sind ihm aber zu ähnlich. Die Bilder sind nicht endgültig. Ob sie bleiben, ergibt sich aus Phase 3.
- Werkzeuge, bewährte Eingaben und Fallen stehen im Skill `garten-grafik`.
- Phase 3 begonnen (29.11.2026, auf Daniels Auftrag, die Optik weiterzuentwickeln): Methode neu bewertet, jetzt „Worte mit Bildprobe“. Schritt 1 „Der Garten als Ganzes“ mit zwölf Probebildern liegt als Vorschlag in [OPTIK.md](OPTIK.md) und `geruest/garten-gesamtbild.html` (Bilder in `garten/entwurf/`). Daniel: „Leitidee passt“ (ENTSCHEIDUNGEN.md). Schritt 2, die Steckbriefe: Die Form hat Daniel an den Bereichen 1 bis 3 bestätigt, jetzt liegen alle elf Bereiche als Vorschlag vor, mit Probebildern frisch und voll (`geruest/garten-steckbriefe.html`). Daniel: „Passt, weiter“ (01.12.2026). Die Kapelle ist als Steckbrief da, Daniel hat Fassung B gewählt (vor dem Abendhimmel, 01.12.2026). Für die ganze App ist die Bestandsaufnahme da (OPTIK.md, Schritt 3). Für die übrige App hat Daniel Richtung B gewählt, „Garten als Farbwelt“ (01.12.2026). B ist in Worten beschrieben (OPTIK.md, „Richtung B in Worten“) und an zehn echten Ansichten gezeigt (`geruest/app-farbwelt.html`). Daniel zu den Regeln von B: „Passt, weiter.“ Abzeichen: Daniel hat die Gartenscheune mit Fundstücken gewählt (01.12.2026), nachdem er Abzeichen auch für interessante Errungenschaften wollte. Beschrieben in OPTIK.md, „Abzeichen in Worten“, Werkzeug zum Freistellen in `garten/werkstatt/freistellen.py`. Welche Errungenschaften es gibt, gehört zu Baustein F (Vorschlag in OPTIK.md). Daniel zu „Abzeichen in Worten“: „Passt, weiter.“ Damit ist Phase 3 beschrieben. Phase 4 hat begonnen (01.12.2026): Stichprobe mit Bereich 1 (`garten/buehne/obstwiese/`). Die erste Fassung fand Daniel „viel schlechter als die Idealbeispiel“. In der zweiten bleibt das Probebild des Steckbriefs unverändert der volle Garten, die Beete in frisch und jung sind eingepasst (`garten/werkstatt/einpassen.py`). Dazu Honigglas und Bergkristall neu freigestellt und „Station geschafft“ in B mit dem echten Beet und „Neues Fundstück“ (`geruest/garten-stichprobe.html`, beschrieben in OPTIK.md, „Stichprobe“). Daniel zur zweiten Fassung: „Ja, weiter“ (01.12.2026). Bereich 2, der Gemüsegarten, ist nach demselben Muster fertig (`garten/buehne/gemuesegarten/`), dazu ein Vorschlag für den Übergang zwischen zwei Bereichen. Beide stehen als ein Weg in `geruest/garten-bereiche.html` (OPTIK.md, „Bereich für Bereich“). Daniel dazu: „Prüfe selbst“ (04.12.2026). Claude hat geprüft und Bohnen, Kohl jung und den Übergang nachgebessert, eingetragen als Annahme. Bereich 3, der Kräutergarten, ist fertig (`garten/buehne/kraeutergarten/`, 04.12.2026). Daniel auf die Frage danach wieder: „Prüfe selbst“, eingetragen als Annahme: Claude macht Bereich für Bereich weiter und prüft jeden selbst. Die Übergänge hat Claude auf Daniels Auftrag geprüft und neu gefasst (04.12.2026): Überlappung nur im freien Boden, unregelmäßige Kante (OPTIK.md, „Übergänge geprüft“). Bereich 4, der Kirsch- und Beerengarten, ist fertig und selbst geprüft (`garten/buehne/kirschgarten/`, Daniel: „Ja, weiter“). Daniel (04.12.2026): „Übergänge zwischen den Etappen ordentlich machen. Erst alle Etappen zusammenfügen, dann die Übergänge, nicht nach jedem Schritt nachfragen.“ Zwischenstand: Bereich 5 (Terrassen), 6 (Labyrinth) und 7 (Teich) sind gebaut (`garten/buehne/terrassen/`, `labyrinth/`, `teich/`), aber noch nicht in der Probeseite und noch nicht in OPTIK.md und `entwurf.json` beschrieben. Offen: Bereich 8 bis 11, Kapelle, dann die Übergänge zwischen allen Bereichen gemalt neu.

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
```

- **`npm test`** erzeugt für jede Übung, Stufe und Stimme viele Zufallsaufgaben und prüft, ob die richtige Lösung unter den Antworten steht, ob keine Antwort doppelt ist und ob jede Stimme ihren Schlüssel bekommt. Außerdem prüft er die Stationen im Lernweg (nötig, freiwillig, Abschluss, Spätblüher, Freischalten) und die Grenze von 6 aus 8.
- **`npm run klicktest`** öffnet die App in Chrome, Chromium oder Edge ohne Fenster, in Handy-Größe mit Sopran und in PC-Größe mit Tenor. Er besucht alle Ansichten, spielt Runden durch und legt Screenshots und `bericht.txt` in `pruefung/ausgabe/` ab. Probleme sind Fehler in der Konsole, fehlende Dateien, hängende Abläufe und Seiten, die breiter sind als der Bildschirm. Dauer etwa elf Minuten (Stand 27.11.2026, mit dem Übe-Teil). `npm run klicktest:schnell` prüft nur die Handy-Größe und zeigt je Übung und Stufe nur die erste Aufgabe. Ein anderer Browser lässt sich mit der Umgebungsvariable `CHROME_PATH` angeben.
- Nicht geprüft werden Klang, musikalischer Inhalt und wie sich das Üben anfühlt.

## Veröffentlichen

Auf GitHub unter **Settings → Pages** als Quelle „Deploy from a branch“ wählen, Branch `main`, Ordner `/ (root)`. Die App ist danach unter `https://<benutzer>.github.io/<repository>/` erreichbar.
