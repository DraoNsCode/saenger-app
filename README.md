# Sänger-App

Eine Lern-App für die Sängerinnen und Sänger des Gemeindechors: Noten lesen, Rhythmus und Gehör spielerisch üben. Ein Leitfaden führt durch die Themen, jedes Thema lässt sich auch gezielt üben, und es gibt Abzeichen.

- [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md): was Daniel festgelegt hat, mit Datum. Diese Datei gilt.
- [FAHRPLAN.md](FAHRPLAN.md): Vorschlag für den Plan bis zum Schluss und die Bausteine
- [THEMEN-NEU.md](THEMEN-NEU.md): der Lernplan der App mit 14 Themen, Pflichtstationen und freiwilligen, von Daniel bestätigt (16.12.2026)
- [LERNWEG.md](LERNWEG.md): der frühere Lernweg mit elf Etappen, seit 17.12.2026 abgelöst
- [UEBUNGEN-PRUEFUNG.md](UEBUNGEN-PRUEFUNG.md): Vorschlag nach einer Prüfung aller Übungen im Lernweg: behalten, verbessern, ersetzen, was fehlt (15.12.2026)
- [GEZIELT-UEBEN.md](GEZIELT-UEBEN.md): Vorschlag für das gezielte Üben und die Verbindung zum Garten (Baustein J)
- [UEBEN.md](UEBEN.md): Vorschlag für den Inhalt des Übe-Teils: Stimmbildung, Chorlieder üben (Baustein D)
- [OPTIK.md](OPTIK.md): Vorschlag für die Optik in Worten (Phase 3): Neubewertung der Methode, der Garten als Ganzes
- [GARTEN-PLAN.md](GARTEN-PLAN.md): Vorschlag für den neuen Garten mit 14 Bereichen: Bewertung der früheren Wege, Vorgehen, drei Varianten eines Bereichs (17.12.2026)
- [GARTEN-NEUSTART.md](GARTEN-NEUSTART.md): Vorschlag für den Prozess, mit dem der Garten neu entsteht (10.12.2026), mit Protokoll
- [ABZEICHEN.md](ABZEICHEN.md): die Sammlung der Abzeichen in der Scheune (23.12.2026)
- [GARTEN-IDEOGRAM.md](GARTEN-IDEOGRAM.md): Anleitung für Daniels Versuche mit Ideogram (11.12.2026)
- [inhalt/stimmbildung.md](inhalt/stimmbildung.md): Vorschlag für die Texte der Stimmbildung: 18 Übungen, 7 Erklärungen, 2 Abläufe (Baustein D)
- [CLAUDE.md](CLAUDE.md): Hinweise für Arbeitssitzungen
- [Skill `garten-grafik`](.claude/skills/garten-grafik/SKILL.md): Stand, Werkzeuge und Erfahrungen zur Gartengrafik (Baustein B)
- [ARCHIV.md](ARCHIV.md): was am 26.11.2026 beim Aufräumen ins Archiv kam und wie man es zurückholt

## Stand

Der Stand steht nur hier. CLAUDE.md verweist darauf.

**Lernweg (17.12.2026):** Die 14 Themen aus [THEMEN-NEU.md](THEMEN-NEU.md) sind der Weg der App (Daniel: „Baue den neuen Lernweg ein.“): 48 Pflichtstationen, 14 gemischte Abschlüsse, 93 freiwillige Stationen. Alle auf einen Blick: `geruest/uebungsliste.html`. Am 17.12.2026 neu (Daniel): zwei Übungen zu italienischen Wörtern im Thema „Das Chorblatt“, und „Im Schlag bleiben“ hat in jeder Aufgabe ein anderes Tempo. Am 23.12.2026 neu (Daniel): Lieder aus dem Repertoire in „Dreier oder Vierer?“ und in vielen anderen Beispielen (`js/lernplan/repertoire.js`, die Noten kommen nach der Anmeldung aus `lieder_klang`), dazu einige allgemein bekannte Kirchenlieder (`js/lernplan/lieder.js`); ob sie richtig klingen, hat noch niemand gehört. Themen, „Heute üben“, Pflege und Abzeichen hängen daran. Der frühere Weg mit elf Etappen und seine Übungen sind aus dem Code entfernt (letzter Stand: Commit `2dcca61`). Den Klang, das Tempo und wie sich die Übungen anfühlen, hat noch niemand geprüft; das macht Daniel in der App. Dafür gibt es unter „Ich“, Einstellungen, den Schalter „Alle Stationen öffnen“.

**Am Ziel (26.12.2026):** Nach der letzten Pflichtstation läuft die Feier von selbst an (Daniel, ENTSCHEIDUNGEN.md, „Am Ziel“): Der Weg zur Kapelle leuchtet auf, es geht durch die Tür hinein, dazu festliche Musik, drinnen am Ende ein Fenster mit dem Hinweis auf weitere Übungen. Ansicht: `js/views/kapelle.js` (`#/kapelle`), Aussehen in `css/form.css`, „Am Ziel“, Musik: `klang/feier.mp3` (Bach, gebaut mit `klang/bau/feier.py`). Ablauf und Musik hat Daniel am 26.12.2026 bestätigt. Zum Ausprobieren reicht „Alle Stationen öffnen“, dann im Garten ganz oben das Zeichen vor der Kapelle antippen.

**Garten (Stand 23.12.2026):** Der gemalte Garten ist die erste Ansicht im Reiter „Üben“ (Daniel: „Ja, einbauen“, ENTSCHEIDUNGEN.md, „Garten in die App einbauen“). 14 Bereiche und die Kapelle stehen übereinander, je Bereich ein gemaltes Bild und darüber als Ebenen nur, was durch Üben dazukommt: Pflicht lässt Beete blühen, jede freiwillige Übung bringt ein kleines Bild, ein ganz geschafftes Thema ein großes Stück. Zeichenstil ist das Bilderbuch (Daniel, 17.12.2026). Die Stationen sind kleine, schlichte Zeichen (halb durchsichtige helle Kreise, nur die aktuelle Übung hat einen dünnen Rahmen in der Farbe des Bereichs), über noch nicht offenen Bereichen liegt Nebel (Daniel, 23.12.2026). Ansicht: `js/views/garten.js`, Regeln für Wachsen und Nebel: `js/garten.js`, Lagen und Bilder: `js/garten-daten.js` (erzeugt, nach jeder Änderung an den Bildern `node garten/bau/app.mjs`). Bilder in `garten/bau/teile/`, Werkzeuge und Eingaben in `garten/bau/`, Vorgehen in [GARTEN-PLAN.md](GARTEN-PLAN.md). Der Weg als Liste steht unter `#/liste` (`js/views/weg.js`). Der ganze Garten zum Durchsehen ohne Anmeldung: `geruest/garten-bisher.html`, mit `#voll` gleich fertig. Die Bilder der früheren Gärten sind seit dem 23.12.2026 nicht mehr im Repository (Daniel: „Ja, aufräumen“, [ARCHIV.md](ARCHIV.md)).

**Abzeichen (23.12.2026):** Statt der zwei Regale gibt es eine gemalte Scheune, dritter Teil von „Üben“ (`#/scheune`, `js/views/scheune.js`). 31 Abzeichen, nur für das Üben (Daniel, ENTSCHEIDUNGEN.md, „Abzeichen neu entwickeln“), Sammlung in [ABZEICHEN.md](ABZEICHEN.md), Bedingungen in `js/abzeichen.js`. Jedes Ding ist eine Ebene über der leeren Scheune, Lagen und Bilder in `js/scheune-daten.js` (erzeugt, nach jeder Änderung an den Bildern `node garten/scheune/app.mjs`). Malen und Lösen: `garten/scheune/setzen2.py`, `ebenen2.py`, `raum2.py`. Daniels Urteil zur neuen Fassung steht aus.

**Name und Symbol (23.12.2026):** Die App heißt „Sänger-App“ (Daniel), vorher „Choristen-App“. Das Symbol ist ein singendes Rotkehlchen mit goldenen Noten auf Grün (Daniel), gemalt mit Z-Image-Turbo. Vorlage `werkzeug/symbol.webp`, nach jeder Änderung `python werkzeug/symbol.py`. Die Schlüssel im Browser-Speicher heißen weiter `choristen-app/…`, sonst ginge der Fortschritt verloren.

**Optik der ganzen App (25.12.2026):** Geprüft am Maßstab des Login-Bildschirms, Entwürfe in [OPTIK-APP.md](OPTIK-APP.md). Daniel gefällt Richtung A, die zweite Runde davon hat eigene Formen und ist ruhiger. Noch nichts davon ist eingebaut. Das Ergebnis einer Übung zeigt in der App zurzeit nicht, was im Garten gewachsen ist.

**Nächster Schritt:** Daniel sieht sich die neue Optik in der App an, danach der Rest von Bereich 12 (BEREICHE.md). Außerdem probiert er den Garten und die Übungen in der App auf seinem Handy aus. Auf einem echten Handy und in Safari ist der Garten noch nicht geprüft. Offen ist sein Urteil zu Schildkröte, größeren Hütten und Holzbrücke.

Umgesetzt:

- Startseite mit Stimmwahl, dann vier Reiter: Üben (Garten, Themen und Scheune), Lieder (Chorlieder üben), Singen (Besser singen) und Ich (Einstellungen). Auf breiten Bildschirmen stehen die Reiter als Seitenleiste links.
- Optik der ganzen App (25.12.2026, Daniel: „baue das so ein“, ENTSCHEIDUNGEN.md „Bereich 12“): dunkelgrüne Bühne mit Rotkehlchen, helles Blatt mit gewölbter Kante, am PC nebeneinander (`css/form.css`, gilt nur mit der Klasse `app` am `<html>`; Anmeldung, Stimmwahl und Vorstellung bleiben davon unberührt). Seiten bestehen aus `seitenKopf` und `bogen` (`js/ui.js`). Das Ergebnis zeigt das Gewachsene mittig und lässt es wachsen (`js/garten-bild.js`). Wo das Ding in seinem Bild liegt, steht in `garten/bau/mitten.json` (`garten/bau/mitte.py`), Kontrolle: `geruest/garten-mitten.html`. Menüleiste mit dünnen Strichzeichen (`js/ui.js`), Hören und Einsingen mit runden orangefarbenen Knöpfen, Stationen im Garten als Scheiben in Grün (geschafft), Orange (als Nächstes) und Hell (später), flach auf dem Weg in der Schräge des Gartens, Aussehen in `css/app.css` (`.garten-zeichen`). Ältere Beschreibungen von Farben, Reiterzeichen und Stationskreisen unten sind damit abgelöst.
- Menüleiste, Anmeldung, PC (23.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Menüleiste, Anmeldung, PC“): neue Zeichen, gefüllt beim gewählten Reiter (`js/ui.js`, Namen mit „Voll“); Anmelden, Stimmwahl und Seitenleiste mit dem Tor des neuen Gartens (`garten/streifen/eingang*.webp`, aus `garten/bau/eingang.py`); am PC ab 1180 Punkten das Thema mit seinen Stationen neben dem Garten, „Singen“ in zwei Spalten.
- Oberfläche und Struktur (23.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Oberfläche und Struktur“): vier statt fünf Reiter; die App öffnet sich immer bei den Liedern, nur direkt nach dem Anmelden einmal im Garten (Daniel, 26.12.2026, `START` in `js/speicher.js`; vorher dort, wo man zuletzt geübt hat); „Meine Lieder“ mit Stern (`js/views/lieder.js`); Listen behalten ihre Stelle (`rolle` in `js/app.js`).
- Zurückgeste (23.12.2026, Daniel, ENTSCHEIDUNGEN.md „Zurückgeste“): Sie führt nur zur Hauptansicht des Reiters, von dort zum Garten, nicht durch alle geöffneten Seiten (`js/verlauf.js`). Seitenwechsel im Code immer mit `geheZu`, nicht mit `location.hash`. Ist ein Fenster offen, schließt sie nur das Fenster, mitten in der Runde fragt sie erst (25.12.2026, Claudes Wahl): Blätter melden sich dafür in `js/ui.js` an, die Runde mit `bewache`.
- Ohne Internet (23.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Ohne Internet“): Nach dem ersten Besuch liegt die App auf dem Gerät (`sw.js`, `js/vorrat.js`), mit allen Bildern von Garten und Scheune (rund 8 MB). Lieder mit Stern und die zuletzt geöffneten gehen ohne Netz mit Noten und Ton (`js/lieder/geraet.js`), bis man sich abmeldet. Nach einem Push zeigt der nächste Start gleich den neuen Stand. Geprüft in Chrome am PC, noch nicht auf einem echten Handy.
- „Deine Wahl“ (23.12.2026, BEWERTUNG.md N4): Nach einer falschen Antwort stehen bei Hörübungen „Das Richtige“ und „Deine Wahl“ zum Vergleichen da (`hoeren` an den Antworten, `js/lernplan/arten.js`).
- Player des Geräts (29.12.2026, Daniel, Einzelheiten Claudes Wahl, ENTSCHEIDUNGEN.md „Player des Geräts“): Sperrbildschirm, Kontrollzentrum und Benachrichtigung zeigen Lied oder Übung mit Bild statt der Adresse der Seite, mit Anhalten, Weiter, Zeitstrahl und 10 Sekunden vor oder zurück (`js/player.js`). Neue Seiten bekommen ihren Namen dort über `seite()` in `js/app.js`. Anzeige und Name am Handy bestätigt (Daniel, 29.12.2026); dass die Zeit nach dem Springen stimmt, prüft Daniel noch.
- Lieder-Bereich (23.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Lieder-Bereich“; löst die Beschreibungen von Liste und Lied-Seite in den Punkten unten teilweise ab): schmaler Kopf, alle Übe-Knöpfe offen in der Abspielleiste, Zeitstrahl, „Weiter ab Takt …“, eine Stelle durch zweimal Antippen wiederholen, Einstellungen je Lied gemerkt, Bildschirm bleibt beim Abspielen an, Stern in jeder Zeile der Liste. „PDF öffnen“ über den Noten statt „−“ und „+“ (Daniel), der klingende Takt bleibt im Bild; weder zwei Finger noch Doppeltippen vergrößern die App (`touch-action` in `css/app.css`). Code: `js/views/lieder.js` (Liste), `js/views/lied.js` (ein Lied), `js/lieder/merken.js`, `js/lieder/wach.js`. Auf einem echten Handy und mit echten Liedern noch nicht geprüft.
- Start und Konto (25.12.2026, Daniel, ENTSCHEIDUNGEN.md „Bereich 1: Start und Konto“): Passwort lässt sich anzeigen, auf einem neuen Gerät beginnt es mit „Konto anlegen“, Eingaben bleiben beim Wechsel, kein Einleitungstext mehr. Unter „Ich“, „Deine Daten“: Fortschritt zurücksetzen, Konto löschen (Funktion `konto-loeschen`, Quelle in `supabase/saenger/`) und Datenschutz (`js/views/datenschutz.js`, Entwurf, mit der Gemeinde nicht abgestimmt). Login-Bildschirm und Stimmwahl mit dem Rotkehlchen (Daniel: „Nimm E“, Bilder in `bilder/`, Entwürfe in `geruest/login/`), am Handy ohne Scrollen, am PC das Formular in der Mitte. Passwort ändern unter „Ich“; die Chorleitung vergibt dort ein neues (Funktion `passwort-setzen`, Tabelle `leitung`). Hinweis zum Startbildschirm (`js/startbildschirm.js`): iPhone vor dem Anmelden, Android nach der Stimmwahl. Vorstellung der App in drei Fenstern (Üben, Lieder, Singen) nach der Stimmwahl (`#/willkommen`, `js/views/willkommen.js`, Bilder `bilder/anfang-*.webp`, Eingaben `bilder/eingaben.json`). Auf echten Handys noch nicht ausprobiert. Anlegen und Löschen hat Daniel am 25.12.2026 mit einem echten zweiten Konto ausprobiert, es blieb nichts zurück. Passwort ändern und vergeben ist mit echten Konten noch nicht ausprobiert.
- Konten (27.11.2026): Die App beginnt mit Anmelden oder Konto anlegen (mit Chor-Code), ohne Anmeldung keine App (Daniel, 27.11.2026). Eigenes Supabase-Projekt, FAHRPLAN.md „Konten: Umsetzung“. Code: `js/konto.js`, `js/views/anmeldung.js`.
- Supabase wach halten (07.12.2026): Die GitHub Action `.github/workflows/supabase-wach-halten.yml` fragt das Sänger-Projekt alle drei Tage an, damit es im kostenlosen Tarif nicht pausiert (Daniel, 07.12.2026).
- Fortschritt im Konto (27.11.2026): Der Browser bleibt der erste Speicher. Nach dem Anmelden, beim Start, kurz nach jeder Änderung und nach einer Pause von mehr als fünf Minuten gleicht die App mit dem Konto ab: erst holen, dann zusammenführen, dann schreiben, ohne Verlust (`js/abgleich.js`, Tabelle `fortschritt`). Abmelden in den Einstellungen löscht den Stand auf dem Gerät, im Konto bleibt er.
- Übe-Teil „Chorlieder üben“, Stufe 1 (27.11.2026): Liste aller Lieder mit Suche und Link auf das PDF (`js/views/lieder.js`), ohne eigene Anmeldung. Seit 08.12.2026 stehen die Noten in der Lied-Seite statt hinter dem Link (siehe unten). Die Liste kommt von der Funktion `saenger-lieder` im Projekt der Dirigenten-App (bereitgestellt am 27.11.2026). Lieder der Woche vorerst nicht (Daniel, 27.11.2026).
- Zettel-Lieder (Auftrag 28.11.2026, umgesetzt 29.11.2026): Lieder, die in der Dirigenten-App als Zettel dazukommen (`im_buch = false`, Kürzel ZD), haben in der Liste wie in der Dirigenten-App eine eigene Herkunft „Zettel“ und eine Marke. Sie stehen nach den Liedern aus dem Chorliederbuch. Die Funktion `saenger-lieder` gibt dafür `zettel` mit (Version 2). Vorher standen sie ohne Kennzeichen am Ende der deutschen Lieder.
- Übe-Teil „Chorlieder üben“, Stufe 2 (Auftrag 28.11.2026, umgesetzt 29.11.2026): Lieder anhören, das ganze Lied und die eigene Stimme. In der Liste haben Lieder mit Klangfassung einen Knopf „Anhören“ und einen Filter „Zum Anhören“. Die Lied-Seite (`#/ueben/lied/<id>`) bietet die Stimme (vorgewählt die eigene), vier Arten („Alle Stimmen“, „Meine Stimme laut“, „Nur meine Stimme“, „Ohne meine Stimme“), Tempo von 50 bis 150 Prozent, „Einsatzton“, eine Stelle von–bis, auch in Schleife, Taktanzeige. Das Einzählen ist seit 08.12.2026 weg (Daniel). Umschalten geht während des Spielens. Code: `js/lieder/musicxml.js` (MusicXML lesen, Stimmen zuordnen, Wiederholungen, Klammern, D.C., D.S. auflösen), `js/lieder/plan.js` (Zeitplan), `js/lieder/abspielen.js` (Klang), `js/views/lieder.js`. Klangfassungen liegen privat in der Tabelle `lieder_klang` im Sänger-Projekt, nur für Angemeldete lesbar. Eintragen mit `werkzeug/klangfassung.mjs` (Optionen für Tempo, Ablauf mit D.S./Coda und Buch-Taktnummern). Da sind (29.11.2026, von Daniel getestet und geprüft): R 28 „Блажен человек“ aus Daniels Noten-Tool (Abschrift vom 21.10.2026, damals „alles gut“) und ZD 2 „Wir stehen an der Krippe“ aus der alten MuseScore-Datei von 2023. Am 29.11.2026 dazu, **noch nicht geprüft**: die übrigen Lieder „in Arbeit“ D 14, D 71, D 77 und R 45, gelesen aus den Vektordaten des Chorliederbuch-PDFs (Weg und Werkzeuge im Noten-Tool, `LIESMICH.md`). Tempo bei D 14 und D 71 aus den Tempoworten geschätzt, sonst 90 Viertel. R 45 ohne Vorspiel-Pausen, mit D.S. al Coda und der Wiederholung samt Klammern. Die einzelne Linie im Violinschlüssel (Takt 6–10, 24–30) singen alle Frauen (Daniel, 01.12.2026).
- Chorlieder üben fertiggestellt (08.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Chorlieder üben fertigstellen“): damals 152 von 160 Liedern zum Anhören, **seit 23.12.2026 alle 160**. 146 neue hat der Buchleser automatisch aus dem Chorliederbuch-PDF gelesen (Noten-Tool, `Werkzeug/buchleser/`), eingetragen mit `werkzeug/buchfassung.mjs`. Sie sind ungeprüft und haben kein eigenes Tempo. Liste: ganze Zeile führt zur Lied-Seite, „Zuletzt geöffnet“ oben, kein Filter „Zum Anhören“ mehr. Lied-Seite: ruhiger Hinweis statt Warnkasten, Übe-Tipp zum Aufklappen.
- Fünf Klangfassungen nach dem Buch berichtigt (23.12.2026, Daniel): D 33, D 37, D 92, R 1 und R 24, alle Takte und Stimmen verglichen. Was geändert wurde, steht je Lied in `lieder_klang.quelle`. `geprueft` setzt erst Daniel nach dem Anhören. Die übrigen Fassungen sind am selben Tag neu gelesen, siehe nächster Punkt.
- Audios der Lieder überarbeitet (23.12.2026, Auftrag Daniel, Einzelheiten Claudes Wahl, ENTSCHEIDUNGEN.md „Audios der Lieder“): Der Buchleser ist verbessert, alle Lieder sind neu gelesen und 133 Klangfassungen ersetzt. In allen gelesenen Takten geht die Länge jeder Stimme auf. Dazu klingt die App sauberer: Stimmen auf demselben Ton löschen sich nicht mehr aus, und der Klang reißt nicht mehr nach jedem Ton ab. Der Vergleich mit den Noten ist im nächsten Punkt fortgesetzt.
- Alle Lieder geprüft, acht neue mit Ton (23.12.2026, Auftrag Daniel, ENTSCHEIDUNGEN.md „Alle Lieder prüfen“): Neu zum Anhören sind D 60, D 98, R 25, R 27, R 31, ZD 1, ZD 3 und ZR 1. Berichtigt sind 18 vorhandene Fassungen (Töne, Haltebögen, Pausen oder Ablauf): D 1, D 20, D 50, D 58, D 100, R 2, R 11, R 28, R 34, R 36, R 39, R 40, R 41, R 45, R 46, R 47, R 53, ZD 2 (dort nur Taktzählung und Lage). Alle 160 Fassungen haben die Lage der Takte, also Markierung und Antippen. `geprueft` ist bei allen false. **Offen:** Daniel hört an.
- Noten in der Lied-Seite (08.12.2026, Daniel; Aufbau Claudes Wahl, ENTSCHEIDUNGEN.md „Noten in der Lied-Seite“): Die Lied-Seite zeigt das Noten-PDF selbst, gezeichnet mit PDF.js (`js/lieder/noten.js`, Bibliothek in `vendor/pdfjs/`, nur auf der Lied-Seite geladen), ohne weißen Rand („−“ und „+“ zum Vergrößern sind seit 23.12.2026 weg, siehe oben). Seit dem Abend des 08.12.2026 (Daniel) ist immer nur eine Seite zu sehen, man wischt seitlich oder tippt auf „‹ ›“; auf Tablet und PC passt eine Seite ganz auf den Bildschirm. Die Abspielleiste steht auf Handy und Tablet fest unten (die Reiter sind dort ausgeblendet), ab 960 Punkten Breite rechts neben den Noten. Der Klick-Test nutzt ausgedachte Noten (`pruefung/testnoten.mjs`).
- Mitlaufender Takt (08.12.2026, Daniel; Einzelheiten Claudes Wahl, ENTSCHEIDUNGEN.md „Mitlaufender Takt im Notenbild“): Beim Abspielen ist der klingende Takt in den Noten hellgrün hinterlegt (Ebene über dem Bild der Seite, `js/lieder/noten.js`). Wechselt das Abspielen die Seite, zeigt die Ansicht diese Seite; dazwischen blättert man frei. Antippen eines Takts spielt ab dort und setzt „Von“. Die Lage steht je Takt in der Klangfassung (`takte[].r`: Seite im Noten-PDF und Rechteck in PDF-Punkten), gelesen vom Buchleser (Rahmen je Takt) und mit `werkzeug/buchfassung.mjs --lage` nachgetragen. Seit 23.12.2026 haben sie **alle 160 Lieder** mit Ton (vorher fehlte sie bei R 16, R 28, R 45 und ZD 2).
- „Selbst singen“ im Lernweg: freiwillige Stationen mit Selbsteinschätzung, jede verglichene Aufgabe zählt, auch „Daneben“ (`js/lernplan/arten.js`).
- Singen-Bereich (23.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Singen-Bereich“; löst die Beschreibung im nächsten Punkt teilweise ab): Einsingen kurz oder ausführlich, „Wo hakt es?“ mit neun Anliegen, 21 Übungen in vier Gruppen mit Dauer, Noten oben, Leiste mit „Noch mal“ und Tempo beim Laufen. Adressen: `#/ueben/singen`, `/uebungen`, `/nachlesen`, `#/ueben/rat/<id>`, `#/ueben/uebung/<id>~<variante>`, `#/ueben/ablauf/einsingen-kurz`. Klang, Lage und Texte prüft Daniel, auf einem echten Handy noch nicht geprüft.
- Übe-Teil „Besser singen“ (27.11.2026): 18 Übungen mit Varianten, 7 Erklärungen, die Abläufe „Einsingen zu Hause“ und „Nach dem Singen“, Begleitung je Stimme. Die Einstellung „Ich habe einen Strohhalm“ ist seit 10.12.2026 weg (Daniel), der Strohhalm steht seitdem für alle in beiden Abläufen (ENTSCHEIDUNGEN.md, „Kein Gartenplan, kein Trinkhalm …“). Daten in `js/ueben/stimmbildung.js` (daraus wird `inhalt/stimmbildung.md` erzeugt), Begleitung in `js/ueben/spieler.js`, Ansichten in `js/views/ueben.js`. Die Texte sind Vorschlag, Daniel prüft sie und den Klang.
- Übungen des Lernwegs (16.12.2026): Wählen, Noten antippen, im Takt tippen, Beschriften, Tasten, Selbersingen, jede mit kurzer Erklärung davor und Rückblick auf die falschen Aufgaben am Ende. Nach zwei misslungenen Runden an einer Pflichtstation bietet die App dieselbe Station mit Hilfe an (weniger Antworten, ein Tipp; Daniel, 16.12.2026).
- Pflicht und freiwillig (Baustein A): Auf dem Weg liegen die Pflichtstationen und je Thema „Alles gemischt“. Freiwillige öffnen sich mit ihrer Pflichtstation, die fünf Spätblüher erst mit ihrem Thema.
- Fortschritt im Browser des Geräts und im Konto
- Prüfung: Tests und Klick-Test in `pruefung/` (siehe unten)

- Optik praktischer und schöner (10.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Optik praktischer und schöner“): neue Reiter (seit 23.12.2026 vier, siehe oben; `#/ueben` führt zu „Singen“), großer gemalter Kopf nur auf den Hauptseiten, Unterseiten mit schmalem Streifen und stehendem Rückweg, Listen als Karten mit Trennlinien, „Heute üben“ als grüne Karte, Einstellungen in Karten, in der Runde der Inhalt der Station statt „Leicht“. Ab 1000 Punkten Breite eine Seitenleiste. Auf dem Handy außerdem: Lied-Seite ohne Streifen mit einer Zeile über den Noten und flacherer Abspielleiste, Übungen in „Besser singen“ mit fester Steuerleiste unten (statt der Reiter), Anmeldung als Karte mit Umschalter, im Ergebnis einer Runde bleiben die Knöpfe unten stehen. Gestaltung am Ende von `css/app.css` („Umbau der Optik“ und die Abschnitte danach), Umschalter für „Ich“ in `js/ui.js` (`ichUmschalter`).
- Fünf Störungen behoben (10.12.2026, Daniel „Ja, alle fünf“, ENTSCHEIDUNGEN.md „Fünf Störungen“): keine gemalten Streifen mehr über den Seiten, einheitlicher Seitenkopf mit „?“ (`seitenKopf` in `js/ui.js`), Antworten unten unter dem Daumen.

- Drei Störungen vom 10.12.2026 (Daniel, ENTSCHEIDUNGEN.md „Kein Gartenplan, kein Trinkhalm in den Einstellungen, Ton“): Der Knopf „Plan“ im Garten ist weg, ebenso die Trinkhalm-Frage in den Einstellungen (die Übung bleibt für alle in den Abläufen). Der Klang (`js/klang.js`) geht außer auf dem iPhone erst beim ersten Ton auf (nicht schon bei einer Berührung), festhängender Klang wird bei der nächsten Berührung neu aufgesetzt, und nach 10 Sekunden Ruhe oder im Hintergrund wird er geschlossen (iPhone: angehalten), damit Android keine dauernde Wiedergabe-Benachrichtigung zeigt. Der Klick-Test prüft, dass der Klang ohne Ton zu bleibt (Schritt `klang-zu`). **Nicht auf einem Handy geprüft:** Ob Benachrichtigung und stummer erster Ton damit behoben sind, prüft Daniel.

- Drei Korrekturen vom 15.12.2026 (Daniel, ENTSCHEIDUNGEN.md „Drei Korrekturen“): Bei Runden mit 4 Aufgaben reichen 3 richtige (`js/lernplan/plan.js`). Beim Stoppen wird der Klang kurz ausgeblendet statt abgeschnitten, damit nichts knackt (`stopAlles` in `js/klang.js`). Alle Blätter und Hilfefenster haben oben rechts ein Kreuz und lassen sich herunterziehen (`blatt` in `js/ui.js`).

- Bedienung am Handy (15.12.2026, Daniel, ENTSCHEIDUNGEN.md „Fenster ziehen, Text markieren, Übungsseite ohne Rollen“): Fenster lassen sich überall herunterziehen, die Seite dahinter steht still (`ziehbar` in `js/ui.js`). Text ist am Handy nicht mehr markierbar, außer in Eingabefeldern und Lesetexten. Übungsseiten passen ohne Rollen auf den Bildschirm (`passeEin` in `js/lernplan/runde.js`).

- Farbwelt B (07.12.2026): die ganze App in Papier, Moosgrün und Tinte aus dem Bilderbuch, Überschriften in EB Garamond. Ein gemalter Streifen aus dem Garten steht nur noch auf Anmelden und Start (`setzeStreifen` in `js/app.js`).

- Abzeichen in der Scheune (23.12.2026): je Thema eine Ernte in zwei Stufen, dazu Urkunden, Instrumente, Tiere und Festschmuck, am Ende die Glocke. Die Fundstücke in zwei Regalen vom 07.12.2026 sind abgelöst, ihre Bilder in `garten/fundstuecke/` lädt die App nicht mehr.

- Gezielt üben (07.12.2026, Baustein J, Claudes Wahl in ENTSCHEIDUNGEN.md, „Gezielt üben: Umsetzung“): Unter „Üben“, „Themen“ ist ein Thema frei, sobald es auf dem Weg geschafft ist. Oben „Heute üben“ mit einem Vorschlag der App (`js/gezielt.js`). Runden dort zählen wie auf dem Weg (`#/frei/<station>`, `#/heute/<station>`). Pflege (neu seit 25.12.2026, `js/auffrischen.js`): Ein geschafftes Thema wird nach 4, 8 und 16 Wochen mit „Alles gemischt“ aufgefrischt, einzelne Übungen nur, wenn sie zuletzt misslangen. Beides trägt die gemalte Gießkanne (`bilder/kanne.webp`).

Abgelöst: der Lernweg mit elf Etappen samt Übungen und Notenzeile, der alte Garten und der Garten aus dem Lageplan in der App (seit 17.12.2026 nicht mehr im Code).

Annahmen bei der Umsetzung des Übe-Teils (Daniel, 27.11.2026: „Setze jetzt alles so um, wie du es für am sinnvollsten hältst“). Claudes Wahl, keine Entscheidungen, Daniel korrigiert, falls nötig:

- Tonräume der Begleitung: Frauen singen wie notiert, Männer eine Oktave tiefer. Sopran und Tenor gehen zwei Halbtöne weiter nach oben, Alt und Bass liegen zwei Halbtöne tiefer (`js/ueben/spieler.js`).
- Bei Übungen auf einem Ton klingt der Ton leise als Orgelton weiter, die Klicks laufen mit. Bei „Gegen einen langen Ton“ liegt der lange Ton für Frauen eine Oktave unter ihrer 1, für Männer auf ihrer 1.
- Das Tempo lässt sich vor dem Start in Zehnerschritten zwischen 60 und 150 Prozent ändern.
- In den Abläufen erscheint „Weiter“ nach zwei mitgesungenen Durchgängen, bei Übungen ohne Begleitung gleich.
- Keine Anzeige „zuletzt gemacht“ und kein Fortschritt im Übe-Teil.
- Konten: E-Mail und Passwort ohne Bestätigungsmail, ein Konto nur mit Chor-Code. Passwort vergessen: Daniel vergibt unter „Ich“ ein neues.
- Fortschritt: zuerst im Browser, dann mit dem Konto abgleichen. Beim Zusammenführen gilt das Bessere aus beiden Ständen (geschafft bleibt geschafft), die Einstellungen kommen vom Gerät, auf einem neuen Gerät aus dem Konto.
- Lieder: Statt einer Kopie liest eine Funktion im Projekt der Dirigenten-App die Liste nur für angemeldete Sänger (UEBEN.md, „Privat“). Zuerst sind alle PDFs zum Ansehen da, Anhören kommt Lied für Lied.

Annahmen beim Anhören der Chorlieder (Auftrag 28.11.2026: „Setze das um“). Claudes Wahl, Daniel korrigiert, falls nötig:

- Technik: Weg „MusicXML, Klang aus der App“ aus UEBEN.md, ohne neue Bibliothek. Ein eigener kleiner MusicXML-Leser macht beim Eintragen eine kompakte Klangfassung (etwa 5 KB je Lied). Die App spielt sie mit Web Audio wie die Begleitung in „Besser singen“. Das PDF steht seit 08.12.2026 in der Lied-Seite, mit mitlaufendem Takt (siehe oben).
- Stimmen erkennt der Leser am Namen des Systems („S. A.“, „Tenor“, „Klavier“, „Solo“), sonst am Schlüssel: Violinschlüssel Sopran und Alt, Bassschlüssel Tenor und Bass. Stehen zwei Stimmen als Akkord in einer Stimme, ist der obere Ton die erste. Gibt es in einem Takt nur eine Stimme im System, singen beide sie (einstimmig).
- Wiederholungen mit Klammern, D.C. und D.S. mit Fine und Coda werden aufgelöst. Nach D.C. oder D.S. wird nicht mehr wiederholt, von Klammern gilt die letzte. Strophen werden nicht mehrmals gespielt.
- Klang (seit 26.12.2026, von Daniel bestätigt, löst Orgel und Klavierton ab): alle Stimmen mit einem weichen, berechneten Ton (`js/klang.js`), wenig Tiefes unter 230 Hz, damit das Handy nicht knarzt. Bei „laut“ und „Nur“ ist die eigene Stimme etwas heller und setzt deutlicher ein. Wie laut jede Linie und das Klavier sind, steht in `js/lieder/mischung.js`. Zuerst geöffnet ist „Alle Stimmen“ (Daniel).
- Tempo: nach der Zahl oder dem Tempowort im Buch (seit 26.12.2026 weitere 61 Lieder, UEBEN.md), sonst 90 Viertel in der Minute. Tempo von 50 bis 150 Prozent in Zehnerschritten, auch während des Spielens.
- Neue Klangfassungen sind „nicht geprüft“, die Seite sagt das. Stimmt ein Lied, wird `geprueft` gesetzt. Zurzeit gilt keines als geprüft (Daniel, 23.12.2026; vorher R 28 und ZD 2).
- „Jesus meiner Seele Licht“ aus dem Noten-Tool ist nur bis Seite 48 übertragen, deshalb nicht eingetragen. ZD 2 kam zuerst aus der alten MuseScore-Datei, seit 23.12.2026 ist es vom Zettel gelesen. Die Töne sind gleich.

Vorläufig:

- Wortlaut und Beispiele der Übungen, bis Daniel sie in der App ausprobiert hat.
- Alles, was in ENTSCHEIDUNGEN.md als „Claudes Wahl“ steht (seit 07.12.2026).

Offen:

- Übe-Teil (Baustein D): die übrigen Chorlieder zum Anhören übertragen, zuerst was „in Arbeit“ ist und bald dran ist (27.11.2026). Lieder der Woche vorerst nicht (27.11.2026).
- Mikrofon (Baustein G): nur als Zusatz, wenn Daniel es dann noch will.

Optik (Baustein B): Was für den Garten gilt, steht in ENTSCHEIDUNGEN.md (17.12.2026) und im Skill `garten-grafik`.

## Technik

- Reine statische Web-App: HTML, CSS und JavaScript-Module, ohne Build-Schritt. Konten, Fortschritt und Zugang zu den Liedern über ein eigenes Supabase-Projekt (siehe FAHRPLAN.md, „Konten: Umsetzung“).
- Die Musik zur Feier (`klang/feier.mp3`) ist die einzige Klangdatei, alle anderen Töne berechnet die App. Herkunft und Lizenz: `klang/LIZENZ.md`.
- Notenbild mit [abcjs](https://github.com/paulrosen/abcjs) (MIT-Lizenz, liegt in `vendor/`).
- Klang wird im Browser erzeugt (Web Audio), ohne Klangdateien. Auch die Chorlieder: Ihre Klangfassung (Tonhöhen und Dauern je Stimme) kommt aus der Tabelle `lieder_klang` im Sänger-Projekt.
- Schriften liegen im Repository: Atkinson Hyperlegible, EB Garamond und die Ziffern aus Figtree (alle SIL Open Font License, siehe `fonts/`). Daten gehen nur an Supabase: Anmeldung, Fortschritt und die Chorlieder.

### Ein Lied zum Anhören eintragen

1. Das Lied als MusicXML haben: aus Daniels Noten-Tool (Skill „noten-uebertragen“) oder aus MuseScore exportieren (`MuseScore4.exe -o lied.musicxml lied.mscz`). Nicht ins Repository legen, die Noten sind privat.
2. Übersicht ansehen: `node werkzeug/klangfassung.mjs lied.musicxml`. Stimmen, Ablauf, Tempo und Tonumfang prüfen.
3. SQL erzeugen: `node werkzeug/klangfassung.mjs lied.musicxml --sql "R 28" --quelle "…"` und im SQL-Editor des Sänger-Projekts ausführen (oder über Claudes Supabase-Zugang). Die Kennung muss genau wie in der Dirigenten-App sein.
4. Nach Daniels Prüfung: `update lieder_klang set geprueft = true where kennung = 'R 28';`

Lieder aus dem Chorliederbuch ohne Handarbeit: Rohfassung mit dem Buchleser im Noten-Tool (`Werkzeug/buchleser/`, siehe dort `LIESMICH.md`), dann `node werkzeug/buchfassung.mjs ROH.json` (Übersicht) und `--sql AUSGABE.sql "D 14=roh/D14.json" …` (vorhandene Lieder bleiben unberührt). Ein automatisch gelesenes Lied ersetzen: erst `delete from lieder_klang where kennung = '…'`. Alle auf einmal neu lesen: `lauf.py` im Buchleser. Neue Rohfassungen enthalten die Lage der Takte, die Klangfassung bekommt sie damit von selbst. Nur die Lage in vorhandene Fassungen nachtragen: `--lage AUSGABE.json "D 14=roh/D14.json" …` macht eine Liste `[{kennung, struktur, r}]`; eintragen nur, wenn `struktur` zu den gespeicherten Takten passt (am 08.12.2026 über die vorübergehende Edge Function `lieder-einspielen`, danach wieder stillgelegt; am 23.12.2026 ebenso für die neu gelesenen Fassungen).
- Adressen mit `#/…`, damit GitHub Pages ohne Server-Regeln reicht.
- `package.json` und `pruefung/` dienen nur der Prüfung während der Entwicklung. Die App selbst braucht weder npm noch einen Build-Schritt.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `index.html` | Gerüst der Seite |
| `css/app.css`, `css/form.css` | Gestaltung: Grundlage (in `@layer grund`) und darüber Farben und Formen seit 25.12.2026 |
| `js/garten-bild.js` | Ausschnitt aus dem Garten auf der Ergebnisseite, mit Wachsen |
| `js/app.js` | Einstieg und Navigation |
| `sw.js`, `js/vorrat.js` | Service Worker: die App ohne Internet, und was er nach dem Start noch holt |
| `js/verlauf.js` | Seitenwechsel und Zurückgeste |
| `js/lernplan/` | der Lernweg: `plan.js` (Themen und Stationen, wie viele richtig sein müssen), `themen/` (eine Datei je Thema), `zeile.js` (Notenzeile als Daten, daraus Bild und Klang), `bauen.js` (Melodien, Begleitung, eigene Sätze), `repertoire.js` (welche Lieder und Takte aus dem Repertoire, lädt deren Noten), `lieder.js` (allgemein bekannte Lieder, Auswahl und Klang aller Lieder), `spielen.js` (Klang), `arten.js` und `klopfen.js` (Bedienung), `runde.js` (Ablauf, Rückmeldung, Ergebnis), `namen.js` (Notennamen), `tippen.js` (Tippzeiten vergleichen) |
| `js/gezielt.js` | „Heute üben“ und Pflege |
| `js/auffrischen.js` | Wann ein geschafftes Thema wieder dran ist |
| `js/abzeichen.js` | Abzeichen und ihre Bedingungen |
| `js/speicher.js` | Fortschritt im Browser |
| `js/klang.js`, `js/noten.js`, `js/musik.js` | Klang, Notenbild, Tonhöhen |
| `js/views/` | die Ansichten (Garten, Weg als Liste, Themen, Scheune, Üben, Einstellungen) |
| `js/garten.js`, `js/garten-daten.js` | Garten: wann ein Bild wächst und wo Nebel liegt; Lagen und Bilder (erzeugt von `garten/bau/app.mjs`) |
| `pruefung/` | Tests und Klick-Test |
| `js/ueben/` | Übe-Teil: Inhalte der Stimmbildung (`stimmbildung.js`) und Begleitung (`spieler.js`) |
| `js/konto.js` | Anmeldung, Konto anlegen, Liedliste, Klangfassungen laden |
| `js/player.js` | Player des Geräts: Name, Bild und Tasten auf Sperrbildschirm und in Benachrichtigungen |
| `js/lieder/` | Chorlieder anhören: MusicXML lesen (`musicxml.js`), Zeitplan (`plan.js`), Abspielen (`abspielen.js`), Noten zeichnen (`noten.js`), Meine Lieder und Einstellungen je Lied (`merken.js`), Lieder auf dem Gerät (`geraet.js`), Bildschirm anlassen (`wach.js`) |
| `werkzeug/symbol.py`, `werkzeug/symbol.webp` | Vorlage des App-Symbols und daraus alle Fassungen (`icon-*.png`) |
| `werkzeug/klangfassung.mjs` | macht aus MusicXML die Klangfassung und das SQL zum Eintragen |
| `js/abgleich.js` | Fortschritt mit dem Konto abgleichen und zusammenführen |
| `inhalt/stimmbildung.md` | Texte der Stimmbildung zum Lesen, erzeugt aus `js/ueben/stimmbildung.js` |
| `supabase/` | Quelltexte der Supabase-Funktionen (`saenger/` im Projekt der Sänger-App, `dirigenten/` im Projekt der Dirigenten-App) |
| `geruest/uebungsliste.html` | alle Übungen, Pflicht und freiwillig, mit Beschreibung; liest `js/lernplan/plan.js`, nicht Teil der App |
| `geruest/garten-gesamtbild.html`, `garten/entwurf/` | Phase 3, Schritt 1: alle Bereiche und die Kapelle als Probebilder, nebeneinander und als Bildlauf, nicht Teil der App |
| `geruest/abzeichen-ideen.html`, `geruest/abzeichen-scheune.html`, `garten/entwurf/abzeichen/` | Phase 3, Abzeichen: drei Ideen, die Gartenscheune genauer, Siegel-Probe; nachgebaute Ansichten in der Farbwelt B, nicht Teil der App |
| `geruest/app-richtungen.html`, `geruest/app-farbwelt.html`, `geruest/richtungen/` | Phase 3, Schritt 3: echte Ansichten der App in den Richtungen A, B und C (Stylesheets zum Darüberlegen, Hilfsseite für Aufnahmen, Bilder), nicht Teil der App |
| `geruest/garten-steckbriefe.html`, `garten/entwurf/steckbrief/` | Phase 3, Schritt 2: Steckbriefe der Bereiche 1 bis 11 mit Probebildern frisch und voll, nicht Teil der App |
| `garten/` | der gemalte Garten mit Werkzeugen und Eingaben (`bau/`, die App lädt `bau/teile/`), die Scheune mit den Abzeichen (`scheune/`, die App lädt `scheune/teile/`), das Bild für Anmelden und Seitenleiste (`streifen/eingang*.webp`; die übrigen Streifen dort sind aus dem alten Garten und nicht mehr in der App), die früheren Fundstücke (`fundstuecke/`, nicht mehr in der App). Aus der Vorarbeit: Werkzeuge und Prüfnotizen zum Garten aus dem Lageplan (`neu/`, ohne Bilder, siehe ARCHIV.md), Probebilder der Phase 3 (`entwurf/`), kleiner Server zum Ablegen von Bildern (`werkstatt/server.py`), Freistellen von Fundstücken (`werkstatt/freistellen.py`, braucht Pillow, helle Gegenstände mit `--maske`), Einpassen von Beet-Ebenen in ein Probebild, auch aus Ausschnitten (`werkstatt/einpassen.py`) |
| `.claude/skills/garten-grafik/` | Stand, Werkzeuge und Erfahrungen zur Gartengrafik, später die gewählten Stilregeln |

### Eine Übung im Lernweg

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
npm run klicktest           # voller Klick-Test der App, Handy und PC, einige Minuten
npm run klicktest:uebungen  # löst jede Station des Lernwegs im Browser, etwa sieben Minuten
npm run klicktest:offline   # Start, Lieder und neue Fassung ohne Netz, unter einer Minute
```

- **`npm test`** erzeugt für jede Station und Stimme viele Zufallsaufgaben und prüft, ob die richtige Lösung genau einmal dasteht, ob Notenbild und Klang zusammenpassen und ob jede Stimme ihren Schlüssel bekommt. Außerdem prüft er den Lernweg (Umfang, Freischalten, Hilfe, 6 von 8 und 3 von 4), „Heute üben“, Pflege, Abzeichen und den Abgleich mit dem Konto.
- **`npm run klicktest`** öffnet die App in Chrome, Chromium oder Edge ohne Fenster, in Handy-Größe mit Sopran und in PC-Größe mit Tenor. Er besucht alle Ansichten, spielt einige Runden und legt Screenshots und `bericht.txt` in `pruefung/ausgabe/` ab. Probleme sind Fehler in der Konsole, fehlende Dateien, hängende Abläufe und Seiten, die breiter sind als der Bildschirm oder in einer Übung rollen. `npm run klicktest:schnell` prüft nur die Handy-Größe und von jeder Runde nur die erste Aufgabe.
- **`npm run klicktest:uebungen`** spielt jede Station des Lernwegs auf Handy-Größe und löst jede Aufgabe richtig, auch das Tippen im Takt. Er meldet, wenn eine richtige Antwort nicht gilt, eine Seite rollt oder eine Runde hängt, und legt je Station Bilder in `pruefung/ausgabe-uebungen/` ab. Einzelne Themen: `npm run klicktest:uebungen -- takt achtel`, nur je eine Aufgabe: `-- --kurz`.
- **`npm run klicktest:offline`** stellt nach: erster Besuch, Start ohne Netz, ein Lied ohne Netz, eine neue Veröffentlichung, sehr langsames Netz, Abmelden. Auf `localhost` ist der Service Worker sonst aus.
- **Safari:** `node pruefung/klicktest.mjs --schnell --safari` läuft in WebKit, der Technik hinter Safari (einmal vorher `npx playwright-core install webkit`), ohne Klang. Ein echtes iPhone ersetzt das nicht.
- Ändert sich etwas in `vendor/` oder `fonts/`, nennt `npm test` den neuen Fingerabdruck für `sw.js`.
- Nicht geprüft werden Klang, musikalischer Inhalt und wie sich das Üben anfühlt.

## Veröffentlichen

Auf GitHub unter **Settings → Pages** als Quelle „Deploy from a branch“ wählen, Branch `main`, Ordner `/ (root)`. Die App ist danach unter `https://<benutzer>.github.io/<repository>/` erreichbar.
