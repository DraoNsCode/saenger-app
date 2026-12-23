---
name: garten-grafik
description: Stand, Werkzeuge und Erfahrungen für die Grafik des Klostergartens (Baustein B). Vor jeder Arbeit an Gartenbildern oder an der Beschreibung des Gartens in Worten lesen. Stil gemaltes Bilderbuch, ein KI-Bild je Bereich mit wachsenden Beeten.
---

# Garten-Grafik

**In der App (23.12.2026):** Der gemalte Garten ist der erste Reiter (Daniel: „Ja, einbauen“). Ansicht `js/views/garten.js`, Regeln `js/garten.js`, Daten `js/garten-daten.js` (erzeugt). **Nach jeder Änderung an Bildern in `garten/bau/teile/`:** erst `python garten/bau/verbinden.py <bereich>` und `python garten/bau/lauf.py`, dann `node garten/bau/app.mjs`, sonst zeigt die App das alte Bild (Prüfsumme in der Adresse, `pruefung/garten.test.mjs` meldet es). **Stationen sind schlichte Zeichen aus CSS, nicht gemalt** (Daniel, 23.12.2026: gemalte Trittsteine sehen „nicht gut aus“; schwarzer Ring offen, grüner Kreis geschafft). Sie liegen **überall in der Mitte des Weges**, der grüne Kreis ist leicht gewölbt und ohne Haken (Daniel, 23.12.2026). Wegmitte am unbepflanzten Bild messen, Schatten und Pflanzen verdecken sonst den Rand. Ihre Lage je Bereich steht in `garten/bau/stationen.py` (`PLATZ`), `python garten/bau/stationen.py ziel.jpg` zeichnet ein Kontrollbild. **Nebel** über verschlossenen Bereichen (Daniel, 23.12.2026): `python garten/bau/nebel.py` rechnet drei weiche Bilder aus nahtlosem Rauschen (`teile/nebel/`), Licht von links oben wie im Garten. Gerechnet reicht hier, Nebel hat keine Form, die falsch aussehen kann. Decke und Rand müssen genau aneinanderstoßen, schon ein Bildpunkt Überlappung gibt eine helle Linie.

**Alte Bilder sind weg (23.12.2026):** Die Bilder in `garten/buehne/`, `garten/neu/`, `garten/flaechen/` und `garten/teile/` sind nicht mehr im Repository, letzter Stand Commit `8b845f0` (ARCHIV.md). Wo unten darauf verwiesen wird, ist das Erfahrung aus den früheren Anläufen. Neue Bilder über den Connector gehen weiter über raw.githubusercontent.com mit der vollen Commit-Kennung.

**Neu geplant (17.12.2026):** Daniel lässt den Garten für die 14 Themen neu planen und zeichnen (ENTSCHEIDUNGEN.md, „Neuer Lernweg eingebaut, Garten neu planen und zeichnen“). Plan und Vorgehen: GARTEN-PLAN.md. Stil und Perspektive des Gartens aus dem Lageplan passen; es störten viele kleine Details, in denen die erarbeiteten Beete untergehen, und zu viel Grün. Alles Weitere auf dieser Seite ist Erfahrung aus den früheren Anläufen.

**Aktueller Weg (17.12.2026, zuerst lesen, Vorschlag von Claude):** Ein gemaltes Bild je Bereich, als Ebene nur das, was durch Üben dazukommt. Zeichenstil ist das Bilderbuch, Maßstab für die Malerei ist `garten/bau/blatt/massstab-teich.webp` (beides Daniel, ENTSCHEIDUNGEN.md). Ablauf und Bewertung der früheren Wege: GARTEN-PLAN.md, Abschnitte 2 und 3.

- **Space und Modell:** `RioShiina/ImageGen`, Werkzeug `ImageGen_run`, Modell „Tongyi-MAI/Z Image Turbo“, 1024 x 1856. Ergebnis mit `ImageGen_get_task_status` abholen. Nach einem Absturz des Space erst einen Auftrag schicken, dann den Rest.
- **Reihenfolge für neue Bereiche (22.12.2026, Vorschlag):** GARTEN-PLAN.md, Abschnitt 2 (Auswertung aller Anläufe mit Ursachen) und Abschnitt 3 (Ablauf, Reihenfolge, Abbruchregeln, was nicht noch einmal versucht wird). Technisch gilt der Eintrag „Heckengarten“ unten, die übrigen Punkte sind Erfahrung aus Teich und Rosengarten.
  - Nach jedem Malen messen: `python garten/bau/messen.py bild.webp unterlage.webp` (fleckig über 3,3, leer über 60 %, Farbkraft gegen die Unterlage).
  - Unterlagen aller Bereiche einer Gruppe zusammen hochladen, dann alle Malaufträge gleichzeitig (acht gleichzeitig gingen ohne Fehler). Ergebnisse sofort laden.
  - Das ganze Bild höchstens zweimal übermalen: 0,64 bis 0,66, dann 0,5 bis 0,56. Beim zweiten Mal immer einen anderen Seed als beim ersten, sonst wird es fleckig. Ab 0,7 ändern sich Aufbau und Blickwinkel.
  - **Werkzeuge seit Gruppe 1 (22.12.2026):** `werkzeug.py` (Weg, Mauer, Stufen, Steine, Bäume), `zustand.py` (Ausschnitte ablegen, einsetzen, Ebenen schreiben), `umrisse.py` (Umriss im großen Ausschnitt suchen, Lichtschein), `verbinden.py` (Bereiche übereinandersetzen), `gesamt.py` (`ORDNER`: fertige Bereiche), `lauf.py` (baut `geruest/garten-bisher.html`). Muster für einen neuen Bereich: `kreuzgang_grund.py`, `kreuzgang_grund2.py`, `kreuzgang_zustand.py` mit den Befehlen `vorlagen` und `ebenen`.
  - Echte gemalte Stücke aus dem Bild kopieren (Mauer, Dach, Platten) statt sie neu zu rechnen. Übergänge auf gleichartigen Flächen (Sand auf Sand) sieht man nicht, Übergänge quer durch Steine schon.
  - Laternen und Fenster: aus und an per Rechnung (`abend_zustand.py lichter_aus`, `kapelle_zustand.py licht_an`), nicht malen lassen.
  - Wörter nimmt die KI wörtlich: „cushions of thyme“ wurden Sofakissen. In den Ausschnitten bleiben oft einzelne helle Punkte stehen, vor dem Schneiden wegnehmen.
  - **Kleine Dinge und große Stücke (22.12.2026, nach Daniels Hinweisen):** Nie zwei Stempel je Bereich kopieren, nie vom Code zeichnen. Motivbogen malen lassen (`txt2img`, „High-angle view from above at about 45 degrees, looking down. A sheet with four separate small … in four different poses“, einfarbiger Grund in einer Farbe, die im Motiv fehlt; Texte in `eingaben.json`, „details“), mit `motive.py` samt gemaltem Schatten schneiden, mit `details.py vorlagen` einsetzen, vier Ausschnitte je Bogen mit 0,42 übermalen (große einzeln mit 0,45), mit `details.py ebenen` zurückholen. Räder ausdrücklich nennen: „seen at an angle, as narrow ovals“.
  - **Alle 15 Bereiche gemalt (22.12.2026).** Muster für mehrere Bereiche auf einmal: `gruppe3_grund.py` (Unterlagen), `gruppe3_grund2.py` (`NEU`, `fertig`), `gruppe3_zustand.py` (`vorlagen`, `ebenen`), `gruppe3_gross.py` (`vorlagen`, `ebenen`). Texte in `eingaben.json`, „gruppe3“. `gruppe3_zustand.py <bereich> ebenen` setzt `plan.json` zurück, danach immer `gruppe3_gross.py ebenen <bereich>`, `details.py ebenen <bereich>`, `verbinden.py <bereich>` und `lauf.py`.
  - **Nachbesserung (23.12.2026, nach Daniels Hinweisen):** `besser.py` (`vorlagen <name>`, `ebenen <bereich>`) ist das Muster für alles, was in ein fertiges Bild soll. Skizze mit Schatten an ihre Stelle zeichnen, den Ausschnitt mit img2img neu malen, eine Zone aus Ding, Schatten und schmalem Rand zurückholen, Farbe ringsum angleichen, Rand des Ausschnitts ausblenden. Stärken: kleine Dinge mit vorhandenem Motiv 0,42 bis 0,5, Bauten und Felsen 0,55 bis 0,68, Felder aus vielen kleinen Pflanzen 0,4 (mehr macht Blüten und Ähren zu groß). Der Klosterhof hat eine eigene Unterlage: `hof_grund.py`, `hof_zustand.py` (nicht mehr `gruppe3_zustand.py`). Reihenfolge für Obst, Gemüse, Kräuter, Korn, Hof, Stein und Kapelle: Zustand → `gruppe3_gross.py ebenen <bereich>` → `besser.py ebenen <bereich>` → `details.py ebenen <bereich>` → `verbinden.py <bereich>` → `lauf.py`. Texte in `eingaben.json`, „besser“. Mehrere Aufträge gleich nach dem Start des Dienstes scheitern mit `FileNotFoundError`: erst einen schicken, dann den Rest.
  - Großes Stück im Bild: Skizze an die Stelle zeichnen, Ausschnitt mit 0,62 malen lassen, dann eine weiche Zone samt Schatten übernehmen. Das sieht besser aus als ein scharfer Umriss.
  - Blumenschmuck über einer Mauer oder Hecke: Dahinter liegt schon der nächste Bereich. Nur Blüten, Blätter und Holz mitnehmen (`OBEN`, `eng`). Stößt der Schmuck an den Bildrand, ganze Blüten aus demselben Bild ansetzen (`oben_fertig`), sonst endet er in einer geraden Linie.
  - Nähte immer leer **und** voll ansehen: Im leeren Zustand waren alle sauber, im vollen brachten drei Bögen ihren alten Hintergrund mit.
  - `lab()` in `grundlage.py` rechnet Helligkeit von 0 bis 100, nicht bis 255.
  - Reihenfolge beim Neurechnen eines Bereichs: `<bereich>_zustand.py ebenen`, `saubern.py anwenden` (einmal, auf frischen Teilen), `details.py ebenen <bereich>`, `verbinden.py`, `lauf.py`. Ein Ding erst nach dem Übermalen verschieben: `nach=(dx, dy)`, sonst fehlt sein gemalter Ausschnitt.
  - Verschwommen wirkt, was gerechnet ist (Farbverläufe in Durchgängen, kahle Erde). Echten Sand oder echte Steine hineinkopieren und den Ausschnitt mit 0,5 bis 0,56 übermalen (`saubern.py`).
  - Nach jedem Übermalen jedes Ding einzeln vergrößert ansehen: Von 38 hatten drei etwas verloren oder dazubekommen (dritter Kopf, Blatt davor, Stiel weg). Dort die unübermalte Fassung nehmen (`ROH`).
  - Die Ansichtsseite leer **und** voll durchscrollen: Fehler in der Reihenfolge der Ebenen sieht man nur dort.
  - Der Boden direkt neben dem Weg ist 13 bis 15 Lab-Stufen dunkler als der Weg (an allen drei Bildern gemessen: 55 zu 68, 57 zu 71, 61 zu 76).
  - Lücke für den Weg oben um x 400 bis 600, unten kommt er dort an. Darüber eine geschlossene Mauer, Hecke oder Felswand, kein durchsichtiger Zaun.
- **Anlage (Teich und Rosengarten, seit dem Heckengarten nicht mehr nötig):** `txt2img` mit Tiefenbild aus `garten/bau/vorgabe.py` (ControlNet Depth 0,8 bis 0,95, wahlweise HED 0,2). Nur mit Worten, ohne Vorgabe, wird vorn alles riesig und hinten klein.
- **Flecken kommen von der strengen Vorgabe**, nicht vom Modell oder vom Text. Das Ergebnis der Anlage nie als fertiges Bild nehmen.
- **Frei malen:** `img2img` ohne ControlNet über die geglättete Grundlage, Stärke 0,6 bis 0,7, Seed 42, ein Bild je Auftrag (das zweite eines Stapels wurde immer flach). Ab 0,8 geht die Anlage verloren.
- **Ein gutes Bild nicht noch einmal ganz übermalen:** Beim zweiten Mal werden die Steine wieder fleckig. Nur die geänderten Stellen übernehmen (`teich_zustand.py ebenen`).
- **Kleines grob hineinsetzen, dann leicht übermalen** (0,5): Ringe, Schatten und Licht malt die KI dazu. Tiere unter etwa 150 Pixeln Breite verformt sie (Frösche bekamen Schnäbel, einer verschwand). Dann den Ausschnitt auf 1024 vergrößern und mit 0,38 übermalen.
- **Textanfang, der trägt:** „Opaque gouache storybook illustration, thick matte paint, visible broad brush strokes, rich warm colors, simplified rounded shapes, no outlines, soft morning light from the upper left. Seen from high above at a steep angle like a bird, looking down onto one old monastery …; … fill the whole picture edge to edge, no sky, no horizon.“ Am Ende „Natural, irregular, asymmetric, no people, no animals, no text.“
- **Immer neben dem Maßstabsbild prüfen**, in 390 Punkten Breite und einmal ohne Farbe.
- **Rosengarten (22.12.2026), dazugelernt:** Muster für Bereiche mit Beeten ist `rosen_zustand.py` (`vorlagen` → KI → `stoecke` → KI → `ebenen`).
  - Reihenfolge: Anlage → `rosen_grund.py` → frei (0,66) → `rosen_grund2.py` (Rasen zu Pflaster, Weg gleich breit) → frei (0,6, Seed 42). Seed 7 blieb bei derselben Unterlage fleckig. Immer beide Seeds malen lassen.
  - Leere Beete: erst nur die nackte Erde malen (0,5 bis 0,6), dann dünne Rosenstöcke per Code hineinzeichnen und je Beet als Ausschnitt (320 bis 512 Pixel auf 1024) mit 0,4 übermalen. Im ganzen Bild wischt die KI die Stöcke weg, auch bei 0,42.
  - Kleine Dinge grob zeichnen reicht: Weiße Ellipsen im Wasser malt sie dagegen wörtlich als Reifen, deshalb Ringe weglassen.
  - **Große Dinge (Bogen, Kugel) nie als fertiges Bild einsetzen und im Ausschnitt übermalen.** Das wirkte aufgesetzt, die Sicht stimmte nicht (Daniel, 22.12.2026). Besser: in der Sicht des Bildes grob zeichnen (Tiefe 0,62 und Höhe 0,78 der Breite), Blüten aus dem Bild selbst nehmen, im ganzen Bild mit 0,55 übermalen, dann herauslösen (`gross`, `rosenlaub`).
  - Kleine Dinge müssen auf leerem und vollem Grund frei stehen: kein Froschblatt auf einem Seerosenblatt (Daniel, 22.12.2026).
  - Nach `ebenen` die Probeseite nachführen: `python garten/bau/seite.py rosen`.
  - Dinge knapp ausschneiden und mit eigenem Schatten ablegen (`knapp`), dann passen sie auf leere und volle Beete.
  - Schatten von Pflanzen, die am Anfang fehlen, auch vom Weg nehmen.
- **Heckengarten (22.12.2026), dazugelernt:** Schnellster Weg bisher, 16 KI-Bilder. Muster für neue Bereiche: `hecken_grund.py`, `hecken_grund2.py`, `hecken_zustand.py`.
  - **Anlage ohne ControlNet:** Weg, Plätze, Pflanzen mit Licht und Schatten grob per Code malen (glatter Rasen, weiche Verläufe) und gleich frei übermalen (0,66). Kein Fleckenschritt mehr nötig.
  - Zweite Grundlage auf das beste Bild: Boden beleben (niedrige Hecken, Farne, Halme, Steine, Baumschatten), Fehler der KI ersetzen, dann 0,55. Seed 42 wurde weich gemalt, Seed 7 härter mit Lichtkanten.
  - Kahle Pflanzen: Astgerüst per Code in genau der Form der späteren Pflanze, Ausschnitt von 420 bis 520 Pixeln auf 1024, 0,45 bis 0,5. Besondere Formen (Spirale) als klares Band vorzeichnen, sonst wird ein Bäumchen daraus.
  - Pavillon, Sonnenuhr, Steinkugeln in der Sicht des Bildes per Code gezeichnet, im ganzen Bild mit 0,52 übermalt, dann nach dem gemalten Umriss ausgeschnitten (`umriss`, `mit_schatten`). Tiere im 320er Ausschnitt mit 0,45, danach etwas entsättigt.
  - Kleine Dinge verschiebt oder verschluckt die KI manchmal. Nachmessen, notfalls ein gelungenes noch einmal verwenden.
- **Bereiche verbinden (22.12.2026):** `verbinden.py` macht je unterem Bereich einen Streifen `oben.webp` mit durchsichtigem Hintergrund hinter Mauer oder Hecke. Der untere Bereich liegt vorn und überdeckt 130 bis 160 Zeilen des nächsten, auf dem Weg gehen beide unregelmäßig weich ineinander über. Voraussetzungen im Bild: oben eine Mauer oder Hecke über die ganze Breite mit Lücke um x 400 bis 600, unten kommt der Weg an derselben Stelle an, und was über die Kante ragt (Bögen), ist knapp ausgeschnitten. Danach `seite.py drei`.
  - Helligkeit neben dem Maßstab messen (Lab L, Mitte etwa 50 bis 53) und für Grund und alle Ebenen gleich anheben (`licht`).

**Baustein-Weg (17.12.2026, verworfen, weil die Bilder zusammengesetzt wirkten; Daniel: „ergibt nicht ein rundes Bild“). Die Hinweise helfen noch, wenn einzelne Dinge als grobe Vorlage gebraucht werden:** Werkzeuge in `garten/bau/`, Eingaben in `garten/bau/eingaben.json`.
- Ein Baustein, ein Bild, alle Zustände untereinander („Three identical … arranged in one vertical column“: leer, blüht, voll). Einfassung, Maßstab und Licht stimmen dann von selbst. Nie einen Zustand nachträglich malen lassen.
- Auf kräftigem Blau malen lassen („plain flat solid cyan blue background“), bei Wasser auf Orange. `schneiden.py` trennt danach auch hellen Stein und macht den Schatten durchsichtig. Orange tauscht `stile.py` (`lade`) vorher gegen Blau.
- Zwei Bereiche in drei Zeichenstilen (`stile.py`, `geruest/garten-stile.html`): Stil-Vorsatz und Motivtext trennen (`eingaben.json`, „stile“). Derselbe Motivtext ergibt in jedem Stil fast denselben Aufbau, so lassen sich Stile wirklich vergleichen. Zwei Zustände je Blatt („Two identical … one above the other with a wide gap“).
- Runde Becken flach beschreiben („shallow garden pools … flat on the ground“), sonst malt die KI hohe Brunnen. Den Umriss als Ellipse messen statt suchen, wenn der Stein die Farbe des Grunds hat. Dasselbe gilt für Holz auf Orange.
- Eine Brücke mit und ohne Blumenkästen malt die KI nicht zuverlässig in einem Bild: nur die volle malen, die Blumen per Farbe und Umriss herausrechnen.
- „Garden globe“ ergibt einen Erdglobus, „one smooth shiny blue glass ball … like a big soap bubble“ eine Kugel. Meldet der Filter „maybe not safe“, hilft einzeln malen und anders formulieren.
- Tiere auf dem Wasser ausdrücklich schwimmend malen lassen („a white duck swimming, side view“), sonst stehen sie mit Füßen auf dem Teich.
- Wege als glatte Kurve rechnen (`glatt`, `ring` in `stile.py`) und an Mauern senkrecht enden lassen, sonst entsteht am Durchgang eine Stufe.
- Zuerst das Wachstum, dann die Pflanze nennen („a growth chart …, top: a leafless winter tree“). „Cherry trees“ am Anfang ergab drei blühende Bäume.
- Hohe Dinge (Bogen) als zwei getrennte Szenen beschreiben, sonst stapelt die KI sie ineinander.
- Boden und Weg rechnet `boden.py` aus einem KI-Bild, in jeder Farbe. Reine Farbflächen sperrt der Filter.
- Für eine zusammenhängende Anlage ein Netz aus dem Code dreimal ausmalen lassen (`rondell.py`): Die Zustände liegen Punkt für Punkt aufeinander.

**Grund und Module (15.12.2026):** Die KI malt Ausschnitte ohne Modul (Baum, Beet, Pflanzen), `grund.py` richtet sie aus und übernimmt nur Geändertes; darauf setzen `gehoelz.py grund=bild`, `module.py` (Kreuzgang) und `beete.py` (Rahmen aus dem vollen Bild). Bewährt: Ausschnitt mit etwa 70 Pixeln Rand (sonst zoomt die KI), „Keep … exactly the same“, Ausrichten mit ECC, bei Zoom erst SIFT. Einzelheiten: GARTEN-NEUSTART.md, „Grund und Module“.

**Neustart (10.12.2026):** Daniel lässt den Garten neu aufrollen, ohne Rücksicht auf die bisherige Umsetzung (ENTSCHEIDUNGEN.md, „Garten: Neustart“). Der Prozess steht als Vorschlag in GARTEN-NEUSTART.md. Was unten steht, beschreibt den bisherigen Weg. Es gilt als Erfahrung über die Werkzeuge, nicht als Vorgabe für den neuen Garten. Wichtigste Lehre: Einzeln gemalte Bereiche passen nicht zusammen (Blickwinkel, Maßstab, Weg, Farben); Nähte nachträglich zu flicken hilft nicht.

**Stand (26.11.2026):** Stil gewählt: gemaltes Bilderbuch (ENTSCHEIDUNGEN.md, „Stilrunde 2“, Bild `geruest/stil2/b-geruest.webp`). Technik als Vorarbeit: ein KI-Bild je Bereich, die Beete wachsen Station für Station (ENTSCHEIDUNGEN.md, „Ein Bild je Bereich“, Daniel: „Richtung passt vorerst“). Bereich 1 und 2 liegen als Bildlauf vor (`geruest/garten-lauf.html`), Daniel: „Optik passt grundsätzlich“, aber zu ähnlich. Laut Plan (FAHRPLAN.md, Vorschlag) wird das Aussehen in Phase 3 zuerst in Worten festgelegt, gemalt wird in Phase 4. Seit dem 29.11.2026 läuft Phase 3 als „Worte mit Bildprobe“ (OPTIK.md): Das Gesamtbild aller Bereiche liegt als Vorschlag mit Probebildern vor und wartet auf Daniels Antworten. Festgelegt ist nur, was in `ENTSCHEIDUNGEN.md` steht. Alles andere auf dieser Seite ist Vorschlag und Erfahrung von Claude.

## Garten aus dem Lageplan (11.12.2026, Vorschlag und Erfahrung von Claude)

Daniels Vorgabe: Das Gerüst entsteht per Rechnung, die KI malt nur aus (ENTSCHEIDUNGEN.md, „Garten: Neustart“, 11.12.2026). Werkzeuge in `garten/neu/plan/`, Probe in der App unter `#/garten-neu`.

- **Ablauf:** `lageplan.py` (Weg, Stationen, Beete, Grenzen, Kulisse; feste Seeds) → `fenster.py` (Fenster 1024 x 1536, 576 Zeilen Überlappung, Z-Image-Turbo mit ControlNet HED „alibaba-pai Controlnet Union 2.1 8steps“, Stärke 0,7, über den Space `RioShiina/ImageGen`, `dynamic_space`, Werkzeug `ImageGen_run`) → `naht.py` (Naht durch Boden und Weg, nie durch ein Ding) → `zustand.py` (je Beet frisch und jung als Inpaint nur in der Zone; voll ausbessern mit `einbacken`) → `ausgabe.py` (WebP-Kacheln, Ebenen, `garten/neu/web/garten.json`).
- **Eingaben holt der Space per URL:** Steuerbilder erst committen und pushen, dann über raw.githubusercontent.com mit der vollen Commit-Kennung angeben.
- **Space-Neustart:** Ergebnisse und Auftragsnummern verschwinden (TASK_NOT_FOUND, 403 auf Dateien). Ergebnisse sofort laden. Direkt nach einem Neustart scheitern gleichzeitige Aufträge (FileNotFoundError, „Errno 17 File exists“), während das Modell lädt: erst einen schicken, dann den Rest.
- **cfg ist 1:** Der Negativtext wirkt nicht. Was nicht im Bild sein soll, muss der positive Text oder das Steuerbild ausschließen.
- **Leserichtung:** Die KI legt die Beete in der Reihenfolge des Textes an. Den Text deshalb von oben nach unten mit Lagewörtern ordnen (`haupttext` in `zustand.py`). Malt sie ein Beet trotzdem woanders hin, den Text an das Gemalte anpassen statt neu zu würfeln (`bereiche.json`).
- **Zonen nach dem Bild:** Weicht ein gemaltes Ding von seiner Planstelle ab, in `garten1/zonen.json` die Fläche so eintragen, wie sie gemalt ist (`zone`, Polygone). Der Schlüssel heißt nicht `umriss`, den haben die Beete im Plan schon.
- **Gerüste vom Code statt Kleckse:** Kahle und junge Zustände malt die KI auf glattem Grund als flache grüne Kleckse oder als Bretter. Hilft: das Gerüst ins Steuerbild zeichnen. Rebpfähle mit Drähten und Stöcken (`rebstoecke`), kahle Sträucher und Bäume als Astgerüst (`kahle_straeucher`, `kahler_baum`), junge Beete als Schwertblätter, Buschkreise oder Ring (`junges_gerust`, in `zonen.json` `gerust_jung`). Den Wegrand dabei aussparen, sonst wachsen Büsche auf dem Weg.
- **Je Beet die beste Variante:** Zwei Varianten je Auftrag, je Beet wählen (`einsetzen … --nur st1,st2`). Gute Teile aus zwei Varianten lassen sich in der Maske mischen (Lilienbeet: Buchsrand aus der einen, Gras darüber aus der anderen).
- **Bekannte Schwäche:** Um kahle Bäume bleibt oft ein glatter heller Hof, wo die Krone war. Ein Farbabgleich der Zone an den Rasen rundherum färbte den Weg mit, nicht übernommen.
- **Eine Wiese, ein Weg (garten2, 12.12.2026):** Eigener Boden und eigener Weg je Bereich ergeben harte Nähte, egal wie gut der Text ist. In `garten2` ist der Boden überall dieselbe Wiese und der Weg überall derselbe Sandweg. Die Bereiche unterscheiden sich durch Beete, Dinge und Grenzen. Einzelheiten: GARTEN-NEUSTART.md, „garten2“.
- **Ein Beet versetzen statt neu malen:** Malt die KI ein Beet zweimal nicht an seine Planstelle (Iris: leere grüne Scheibe), das gemalte Beet ausschneiden, verkleinern, mit weicher Maske an die Planstelle setzen und die alte Stelle als Wiese neu malen. Danach `kanten.png` und `zonen.json` an die neue Lage anpassen.
- **Kreis-Gerüst wird gemalt:** `gerust_jung` „ring“ oder „buesche“ malt die KI wörtlich als grüne Ringe. Bei runden Rosenbeeten `"gerust_jung": ""` setzen.
- **Zonen nach dem Gemalten, nicht nach dem Plan:** Reichen gemalte Pflanzen über die Planzone hinaus (Heidelbeeren, Hortensien), bleiben Beeren und Blüten im frischen Zustand stehen. Zone in `zonen.json` um das Gemalte legen. Ebenen können dabei Nachbarbäume überdecken: Krone im Alpha der Ebene aussparen.
- **Jung per Rechnung (`entbluehen.py`):** Wo die KI „jung“ verfehlt (Blätter wie Funkien, Bogen weg, Ringe), das volle Bild nehmen und nur die Blüten durch Blätter von daneben ersetzen (verschobene Kopie, 22 bis 64 Pixel). Hält Pflanzen, Einfassung und Maßstab genau. Flache Farbflecken statt Blattstruktur wirken wie Pflaster.
- **Nachbessern per Rechnung (`nachbessern.py`, 12.12.2026):** Nach einer Prüfung zuerst rechnen, dann malen. Rahmen, die mit dem Zustand wechseln: Ebene nur im Inneren (`innen`). Junges Gemüse zu groß: Pflanzen verkleinern (`klein`). Heller Hof um kahle Bäume: an die Wiese angleichen (`hof`, `rasen`). Zu kleine Dinge auf Plätzen: Inhalt um die Mitte vergrößern (`groesser`), in allen Zuständen gleich. Tore, Drähte und Kleckse im Grundbild: Stück von daneben kopieren. Schwarze Strichgerüste der KI: umfärben statt neu malen. Neu malen nur, wo das Bild etwas Falsches zeigt (Laube als Rahmen von oben).
- **Nur nennen, was zu sehen sein soll:** „the pond water under it stays“ ließ die KI einen Teich malen, „pruned stumps“ Baumstümpfe, „border of flowers“ ein großes Becken. Dünne Linien im Steuerbild (Teichufer, Bögen) in der neu zu malenden Fläche vorher löschen. Eine Laube von vorn gelingt nur, wenn die Steuerkanten sie von vorn zeigen (Pfosten, Balken, Bänke von Hand in `kanten.png`).
- **Falle `iterations=0`:** `scipy.ndimage.binary_erosion` und `binary_dilation` mit `iterations=0` laufen, bis sich nichts mehr ändert. Eine Ebene war danach leer.
- **Umfärben schlägt Füllen (12.12.2026):** Blüten, Herbstlaub oder Beeren lassen sich am besten in Blattfarbe umfärben (Farbton tauschen, Helligkeit und Form bleiben: aus gelben Blüten werden runde Blätter, aus Trauben unreife grüne). Füllen aus verschobenen Kopien oder `cv2.inpaint` ergibt bei großen Flächen Wirbel und Schlieren. Gleich aussehende Dinge findet `cv2.HoughCircles` sicherer als Farbmasken (neun Heidelbeerbüsche, die sich über Schatten berühren). Größere Flächen (Heckenkeil) mit grober Farbe aus `cv2.inpaint` (stark geglättet) plus Feinstruktur aus einem Graspatch füllen, gespiegelt gekachelt, sonst sieht man Nähte.
- **Seitenansicht per Steuerkanten (12.12.2026):** Weinberg frisch: Erst als das Spalier von der Seite von Hand in `kanten.png` stand (zwei Latten, Pfosten, Stämme), malte die KI kahle Reben von der Seite; vorher Erdteppiche von oben. Jung malte sie trotzdem auf braune Erde, deshalb jung per Rechnung aus voll (`weinberg.py`). Farbmasken für Laub und Trauben greifen leicht ins Gras und ins Holz: Sättigung als Grenze nehmen (Laub über 190, Holz darunter) und Trauben an der Form erkennen (breite Büschel, Stämme dünn).
- **Zierbeete blühen nicht (12.12.2026, nach der zweiten frischen Prüfung):** Sonst wirkt der Garten schon am Anfang fertig, und man sieht nicht, was ein Lernbeet ist (`zierde.py`).
- **Kulisse hat eine eigene Form (15.12.2026, nach der dritten frischen Prüfung):** Nicht blühen reicht nicht: grüne Zier-Reben sahen aus wie Lernreihen „jung“, grüne Rosen wie ein junges Rosenbeet. Was kein Lernbeet ist, bekommt eine Form, die es als Lernbeet nicht gibt: geschnittener Buchs (Kugeln, Einfassungen, Hecken), Bäume mit Blätterkrone (`kulisse.py`). Gerechnet getupft wirkt gemalt: Höhenkarte aus dem Abstand zum Rand, Licht von links oben, einige tausend kleine Ellipsen in der Farbe des Lichts an ihrer Stelle (`cv2.ellipse`, Kantenglättung). Gespiegelt gekachelte Pinselstruktur ergab auf großen Formen sichtbare Rauten. Beim Füllen helle Blüten am Rand vorher durch Grasfarbe ersetzen, sonst zieht `cv2.inpaint` einen blassen Fleck.
- **Wachstum sichtbar machen (15.12.2026):** Jung am sichersten aus voll rechnen: dieselben Pflanzen kleiner auf der Erde von frisch (`nachbessern.py klein … voll`), Bäume kleiner am selben Fußpunkt (`irrgarten.py`), Laub umgefärbt ohne Früchte (`weinberg.py`). Pflanzen, die sich im vollen Bild berühren, trennt man über die hellsten Stellen (Mitte der Köpfe) und ordnet jeden Punkt der nächsten Mitte zu.
- **Einfassung im Text nennen:** „the same grey wood as before“, „inside a low woven wicker frame“. Sonst wechselt die KI zwischen den Zuständen Holz und Material.
- **Station sichtbar machen:** Im Bild liegt an der Station nur Weg. Der Stein kommt aus dem CSS (`.gn .gb-station`). Zwei Stationen dürfen höchstens eine Tippfläche (48 Punkte, auf dem Handy etwa 131 Bildpunkte) nah beieinander liegen, sonst in `zonen.json` `stelle` setzen.
- **Rechnen am fertigen Bild (15.12.2026, nach der vierten frischen Prüfung):** `cv2.seamlessClone` lässt den alten Inhalt halb stehen, bei schmalen Masken (Äste) fast ganz. Dünnes mit `cv2.inpaint` entfernen, große Flächen mit einem eigenen Poisson-Löser (`gehoelz.py glatt_klon`), Struktur nur aus der feinen Pinselstruktur eines Rasenstücks ohne grobe Bänder. Wachstum ohne KI: voll verkleinert um den Fußpunkt (`gehoelz.py`), Blüten nur auf Pflanzen gemalt (`nachbessern.py bluete`). Alle Schritte in fester Reihenfolge: `python kette.py garten2`.

- **Bauten nie vom Code zeichnen (22.12.2026):** Pavillon und Laube waren gerechnet und danach übermalt, Daniel sah trotzdem einen „anderen Zeichenstil“. Bauten als Motiv auf einfarbigem Grund malen lassen (`blatt/details/`), dann einsetzen. Größenverhältnisse in der Eingabe nennen („two storeys“, „door is tall“, „wheel almost as tall as the house“), sonst wird die Tür winzig und das Dach riesig („völlig unproportional“). Reicht der Platz nicht, das Gebäude groß malen und vom Bildrand anschneiden lassen (Daniels Vorschlag), den Platz darunter mitwachsen lassen (`platz.py`). Dinge mit bekannter Größe (Tür, Stiefel) nicht in denselben Ausschnitt setzen: Man vergleicht sie sofort. Tiere und Pflanzen fügen sich leichter ein als Gegenstände: Die Glaskugel gelang in drei Fassungen nicht.
- **Große Stücke im Bild malen, nicht einzeln (22.12.2026, Daniels Hinweis):** Das einzeln gemalte Wasserrad drehte sich „im Stein“. Erst fragen, was an der Stelle Sinn ergibt. Dann (`imbild.py`) eine Skizze mit Licht, Dicke und Schatten in den Ausschnitt des leeren Bilds zeichnen (600 Punkte auf 1024 vergrößert), den ganzen Ausschnitt mit img2img und Stärke 0,68 neu malen lassen und nur das Stück an seiner Farbe ausschneiden. Boden, Wasser und Schatten kommen aus dem echten Bild. Nur eine Lücke füllen zu lassen (inpaint) klappt nicht: Wasserfarbe und Ränder passen nicht, ohne Skizze stimmt die Größe nicht. WebP mit durchsichtiger Fläche nur mit `exact=True` speichern, sonst ist die Skizze darunter weg.
- **Neue Bilder kommen nicht an (22.12.2026):** Daniel sah nach dem Hochladen die alten Bilder, vermutlich aus dem Zwischenspeicher des Browsers, weil neue Bilder gleich heißen wie alte. `lauf.py` hängt deshalb eine Prüfsumme an jede Bildadresse und schreibt den Stand oben auf die Seite. Beim Zeigen den Stand nennen. Bereiche einen Bildpunkt mehr überlappen lassen (`- 1px`), sonst blitzt der Seitengrund durch.

## So arbeiten

1. In `ENTSCHEIDUNGEN.md` die Abschnitte „Der Weg als Klostergarten“, „Garten neu“ und „Plan und Aufräumen“ lesen.
2. Nichts aus dem Archiv (ARCHIV.md) oder aus der Liste „Nie gewählt“ unten übernehmen, ohne Daniel zu fragen.
3. Rendern und **ansehen**, in echter Größe (390 Pixel breit) und einmal ohne Farbe, bevor Daniel es sieht.

## Fest und frei

Fest (ENTSCHEIDUNGEN.md, „Fest und frei“, 25.11.2026): Der Garten ist lang, man beginnt unten und scrollt nach oben zur Kapelle. Schräg von oben. Man sieht nur die nötigen Stationen, und sie liegen auf dem Weg. Man sieht einen Bereich und ein Stück vom nächsten. Plan auf Knopfdruck, „Zu mir“ und „Weiter“ nach Daniels Regeln. Unbearbeitet und bearbeitet unterscheiden sich deutlich. Freiwilliges sieht man seit 17.12.2026 an einem kleinen Bild je Übung (Vogel o. Ä.), nicht mehr am Bewuchs.

Frei, je Stil passend: Verlauf und Breite des Weges, Form der Bereiche, Lage von Beeten, Bäumen und Wasser. Wie eine Station aussieht. Wie Bereiche aneinandergrenzen und wo ihr Name steht. Woran man Fortschritt erkennt.

## Gewählte Stilregeln

- **Leitidee (29.11.2026, ENTSCHEIDUNGEN.md, „Optik in Worten“):** je Bereich eine andere Gartenart des Klosters mit eigener Farbwelt, eigenem Weg und eigener Grenze, grob durch das Gartenjahr. Steckbriefe aller Bereiche in OPTIK.md, vorläufig angenommen.
- **Kapelle (01.12.2026):** Fassung B, von der Seite vor dem Abendhimmel. Für die Kapelle gilt „schräg von oben“ nicht.
- **Abzeichen (01.12.2026):** Gartenscheune mit Fundstücken, nicht Siegel. Regal und Fundstücke als einzelne Bilder, die App stellt sie auf Plätze. Einzelheiten in OPTIK.md, „Abzeichen in Worten“ (Vorschlag).
- **Übrige App (01.12.2026):** Richtung B, „Garten als Farbwelt“. Gemalte Bilder in der App nur als Streifen oben und als runder Ausschnitt eines Beets beim Ergebnis, nie hinter Noten oder Text. Regeln in OPTIK.md, „Richtung B in Worten“ (Vorschlag).

Noch keine eigenen. Gewählt ist der Stil B (ENTSCHEIDUNGEN.md, „Stilrunde 2“, 26.11.2026). Jede Regel hier mit Datum und Verweis auf den Eintrag in `ENTSCHEIDUNGEN.md`.

- **Bereiche deutlich unterscheiden (26.11.2026, ENTSCHEIDUNGEN.md, „Bildlauf Bereich 1 und 2“):** Daniel fand Bereich 1 und 2 zu ähnlich, „gar nicht im Ambiente und den Farben und zu wenig in den Details“. Bevor alle Etappen ausgearbeitet werden, zuerst überlegen, wie jede Etappe aussehen soll.

Beobachtung von Claude dazu: Beide Bereiche entstanden aus derselben Eingabe-Vorlage (unten). Sie legt nicht nur den Stil fest, sondern auch den Aufbau: Weg in der Mitte, Mauer mit Bogen oben, Obstbaum mit Bank oben rechts, Wasser oben links. Für den Anschluss zwischen zwei Bereichen nötig sind nur der Wiesenstreifen unten und der Weg, der unten in der Mitte ein- und oben durch den Bogen austritt. Alles andere kann je Bereich anders sein.

## Eingabe-Regeln für einen Bereich (Vorschlag von Claude, 26.11.2026, nicht von Daniel entschieden)

Bewährt an Bereich 1 und 2 (`garten/buehne/`, Seite `geruest/garten-lauf.html`).

**Ablauf je Bereich:** Ausgangsbild voll (Z-Image-Turbo) → Grundbild „frisch“ (eine Bearbeitung des Ausgangsbilds) → je nötige Station ein Beet in „jung“ und „voll“, jedes aus dem Grundbild (Qwen-Image-Edit-2511). Eine Station ohne freiwillige braucht nur „voll“. Zonen in `bereich.json` ausmessen (jede Ebene mit dem Grundbild vergleichen), dann im zusammengesetzten Bild prüfen.

**Werkzeuge:** Hugging-Face-Connector. Ausgangsbild: Space `mcp-tools/Z-Image-Turbo`, 1024x1536, 8 Schritte, Seed 42. Bearbeitung: `dynamic_space`, Space `JEYASEKHAR/QWEN_EDIT_IMAGE` (bis 06.12.2026 `kulkas2pintu/QWEN_EDIT_IMAGE`, pausiert), Werkzeug `QWEN_EDIT_IMAGE_api_predict`, `image` = Bild-URL, `seed` 42, `steps` 8, `guidance_scale` 1, `output_size` 1536, übrige Schalter aus. Ergebnisse aus `tool-results` nach `garten/buehne/<bereich>/roh/` kopieren (nicht im Repo), im Browser zu WebP umrechnen (Canvas, `toBlob('image/webp')`) und per POST `/buehne` an `python garten/werkstatt/server.py` (Port 8010) schicken, der sie ablegt.

**Vorlage Ausgangsbild** (Platzhalter in spitzen Klammern):

> Opaque gouache storybook illustration, thick matte paint, visible broad brush strokes, rich warm colors, simplified shapes, no outlines. High-angle three-quarter view from above at about 45 degrees, looking down onto one monastery garden terrace on a gentle green slope; the ground fills the whole picture edge to edge, no sky, no horizon. One continuous sandy footpath of even width starts exactly at the center of the bottom edge, winds in wide S-curves upward and leaves at the center of the top edge through a small archway in a low dry-stone wall that runs straight across the top of the picture. Along the bottom edge a wide strip of plain short grass, only the path crosses it in the center. The path is plain sand without any stones. Beside the path: <je Beet Lage und Inhalt, z. B. „at the bottom a bed of … on the right and a bed of … on the left, in the middle …, on the upper left …, on the upper right … and a wooden bench“>. Lush garden in full bloom, calm, uncluttered, no people, no animals, no text.

- Ohne „exactly at the center of the bottom edge“ tritt der Weg oft unten rechts ein. Mit Wiesenstreifen unten lässt sich ein Bereich ohne Ausblenden über einen anderen setzen.
- Sechs bis sieben deutlich getrennte Beete, je eins pro nötige Station, abwechselnd links und rechts vom Weg. Seeds ausprobieren ist billig, nur die Wahl festhalten.
- Nicht nutzen: „isometric“ (Diorama auf leerem Grund), „like a map“ (zu flach), „vignettes“ oder „plates“ (Augenhöhe mit Himmel). Flache Sandflächen ohne alles sperrt der Schutzfilter.

**Grundbild „frisch“:**

> Turn this garden into a freshly laid out garden that is not yet planted: all beds show bare brown soil with only a few tiny green seedlings, no flowers, no <Pflanzen aufzählen>. Replace the <Baum> with a thin young sapling tied to a wooden stake. Keep everything else exactly the same: the same path, the same wall and archway, the same <Brunnen, Bank>, the same bed shapes and positions, the same camera angle and the same gouache painting style.

**Ein Beet:**

> There are <zwei/drei> soil beds on the <left/right> side of the path. Only change the <lower/middle/upper> one of these, <Lagehinweis>: fill it with <Inhalt>. The <übrigen Beete einzeln nennen> keep their bare brown soil with tiny seedlings. Keep everything else in the picture exactly the same: the path, the grass, the wall, the bench, the sapling, the camera angle and the gouache painting style.

- Junge Stufe positiv beschreiben: „dense neat rows of bushy bright green young <Pflanze> plants, knee high, covering most of the soil, no flowers“. Mit „no flowers“ allein ändert die KI oft nichts.
- Volle Stufe: „a lush dense bed of blooming <Pflanze>“, bei Reihen „the plants so full that they almost touch“.
- Die KI verwechselt gleich aussehende Beete. Hilft: Nachbarbeete ausdrücklich unverändert nennen und das Beet über seine Nachbarn beschreiben („the long narrow soil bed at the left edge … between the square bed with the well above it and the large square bed below it“). Ein Beet mit Brunnen zählt sie nicht als „soil bed“.
- Farben je Teilstück über Pflanzenarten angeben („white daisies, golden yellow buttercups, pink carnations and blue cornflowers, one kind in each quarter“). Ortsangaben wie „lower left quarter“ landen in anderen Beeten.
- Baum neben Bank: „its trunk standing right of the bench and a little behind it. The bench stays fully visible“, sonst verdeckt der Baum die Bank.
- Nur aus dem Grundbild bearbeiten. Eine zweite Bearbeitung (voll aus jung) traf das falsche Beet und machte den Pinselstrich härter.
- Was trotzdem ins Nachbarbeet geht, schneidet die Zone ab. Hohe Pflanzen werfen Schatten auf den Weg: Zone an der Wegkante enden lassen.

**Zusammensetzen:** `garten/buehne.js`. `zeichneBuehne` blendet die Beete eines Bereichs ein, `zeichneGarten` setzt Bereiche mit Wiesenstreifen zu einem Bildlauf zusammen. Je Bereich in `bereich.json`: `mauer` (Oberkante der Mauer über dem Bogen), `tor` (Bogenöffnung), `wieseUnten`.

## Probebilder für Phase 3 (29.11.2026, Vorschlag von Claude)

Methode „Worte mit Bildprobe“ (OPTIK.md): Jede Beschreibung bekommt gleich ein schnelles Probebild, nur „voll“, ohne Beete einzuteilen. Gesamtbild in `garten/entwurf/`, Eingaben und Seeds in `entwurf.json`, Seite `geruest/garten-gesamtbild.html`. Mit PRO dauert ein Bild etwa zehn Sekunden, mehrere Aufrufe gleichzeitig gehen.

- „seen from far away, looking down onto one whole terrace of …“ hält Maßstab und Blickwinkel am besten. Ohne „seen from far away“ malt die KI Gemüse und Kräuter riesig und nah.
- Laubengang, Schattengarten, Weinberg und Kapelle rutschen leicht in Augenhöhe mit Himmel. „no buildings“ verhindert, dass im Weinberg eine Kapelle auftaucht.
- Die Kapelle von oben gelang nur mit „Aerial view from high above, looking steeply down …, like a bird flying over it“ statt der üblichen Vorlage.
- Trittsteine über Wasser: „a single line of … stepping stones leads straight across the water of the pond from the bottom bank to the top bank“. Sonst enden die Steine am Ufer.
- Ein Bereich mit nur Kies als Boden wird leer und groß (erster Kräutergarten). Ein Raster vieler kleiner Beete mit fünf größeren am Weg wirkt voller.
- „no text, no letters“ und „blank white wooden label, with nothing written on it“ halten Schilder leer.
- Steckbriefe (Schritt 2): Beete in der Eingabe in Wegrichtung aufzählen („alternating right and left of the path from bottom to top: at the bottom right …“). Die KI hält die Reihenfolge meist, zählt aber nicht genau (Gemüsegarten: acht statt sieben Parzellen). Überzählige Beete werden Kulisse.
- Ein ganzes Bild auf einmal in „frisch“ zu bearbeiten (Qwen-Image-Edit, Seed 42) klappt als Probe gut: Lage und Stil bleiben. Ein Beet bleibt dabei manchmal voll (Obstwiese: Margeriten). Für Phase 4 deshalb weiter Beet für Beet. Bei den Bereichen 4 bis 11 blieb das in drei von acht Bildern so (Heidelbeere, Formschnittkugeln, Hortensien). Bauten und Holz (Bögen, Lauben, Spaliere) wurden immer zuverlässig kahl.
- Bearbeiten erfindet manchmal Neues: aus Formschnittkugeln wurde ein Zifferblatt, im Weinberg wuchs oben ein Turm. Dann mit anderem Seed und mit „stay in the same places“ wiederholen.

## Fundstücke für die Gartenscheune (Abzeichen)

Eingabe-Vorlage (bewährt an acht Fundstücken, `garten/entwurf/entwurf.json`, „abzeichen“ → „scheune“):

> Opaque gouache storybook illustration, thick matte paint, visible broad brush strokes, rich warm colors, simplified shapes, no outlines. One single small <Gegenstand, Haltung, Blickrichtung>, centered on a plain flat pure white background, nothing else, no shadow on the background, plenty of empty white space around it, no text, no letters.

Z-Image-Turbo, 1024 x 1024, Seed 42. Die KI malt trotz „no shadow“ meist einen bläulichen Schatten.

Freistellen (Stand 01.12.2026): mit Maske, sonst werden helle Stellen im Gegenstand durchsichtig (Tuch, Kristall). Das fällt erst auf dem dunklen Holz des Regals auf, deshalb immer auf dunklem Grund prüfen. Maske von SAM 3: `dynamic_space`, Space `prithivMLmods/SAM3-Demo`, Werkzeug `SAM3_Demo_run_image_segmentation`, `{source_img: <Bild-URL>, text_query: "honey jar", conf_thresh: 0.45}`. Die Antwort nennt je Fund eine PNG-Adresse, die Maske steckt im Alphakanal. Mehrere Funde oder Stichworte (Kristall und „rock“ für den Stein) vereinigt das Werkzeug: `python garten/werkstatt/freistellen.py <bild> <name>.webp 360 --maske a.png,b.png`. Der gemalte Schatten liegt außerhalb der Maske und fällt weg. Ohne Maske arbeitet das Werkzeug wie bisher nach Helligkeit. Der Space `not-lain/background-removal` antwortete am 01.12.2026 nicht.

- Vierblättrigen Klee malt sie nicht, immer drei Blätter. Ein Ding wählen, das sie sicher kann.
- „empty shelves“ an einer Scheunenwand sperrte der Schutzfilter des Spaces zweimal (Bild „maybe not safe“). Ein freistehendes Regal („bookcase-style wall shelf … boards are bare and clean“) ging. Dasselbe passierte bei leeren Medaillen-Rändern.
- Bei Siegeln: Rand per Bildbearbeitung tauschen (Holz → Silber, Gold) hält das Motiv genau gleich.

## Ein Bereich nach Steckbrief (Stichprobe Obstwiese, 01.12.2026)

Ergebnis in `garten/buehne/obstwiese/`, Eingaben in `garten/entwurf/entwurf.json` unter „stichprobe“.

**Maßstab ist das Probebild des Steckbriefs.** Die erste Fassung entstand als Kette (frisch in drei Bearbeitungen, daraus die Beete). Daniel: „sieht viel schlechter aus als die Idealbeispiel.“ Jede Bearbeitung malt das ganze Bild neu, heller, greller, leicht verschoben, und das summiert sich. Nie eine Bearbeitung aus einer Bearbeitung machen.

1. Das Probebild „voll“ bleibt unverändert `voll.webp` und gilt für alle Beete.
2. Je Beet „frisch“ und „jung“ als einzelne Bearbeitung des Probebilds (Qwen-Image-Edit, Seed 42, Bild-URL von raw.githubusercontent.com). Eingabe: „Only change the round bed of … on the middle right, right of the path: …. Keep everything else in the picture exactly the same, including the other flower beds, the trees, the path, the brook, the footbridge, the soft muted colors and the gouache painting style.“
3. Junge Stufe nur über das Sichtbare: „the daffodils have no flowers yet, the bed shows only clumps of long narrow upright green daffodil leaves, all green, with brown soil between the clumps“. Zählbares nennen („exactly five straight rows“).
4. Einpassen mit `python garten/werkstatt/einpassen.py <auftrag.json>`: nimmt nur die Zone, richtet sie am Rasen rundherum aus, gleicht die Farben an und baut `frisch.webp`. Die Zone ist ein Rechteck um das Beet mit etwa 20 Pixeln Rand, Blüten über dem Beet eingeschlossen, ohne Weg und ohne Nachbarbäume. Was die KI außerhalb der Zone ändert, fällt weg.
5. Prüfen in echter Größe neben dem Probebild: frisch, nur die nötigen Stationen, alles. Liegen alle Stationen auf dem Weg? Wenn nicht, `weg.sand` in `bereich.json` setzen (Gemüsegarten: Erdweg, r 175 bis 230, g 130 bis 185, b 70 bis 130, r - g 28 bis 60).
6. Erde (ab Bereich 2): `"erde": true` im Auftrag gleicht die Erde jeder Zone an die Erde des Probebilds an. `farbrand` (Vorgabe 120) ist der Rand für den Farbabgleich. Ein schmaler Rand mit Schubkarre oder Zaun färbt sonst das ganze Beet.
7. Verwechselt die KI ein Beet hartnäckig (Gemüsegarten: junge Kohlköpfe dreimal im falschen Beet), nur einen Ausschnitt mit diesem Beet bearbeiten. Ausschnitt nach `garten/entwurf/ausschnitt/` legen, pushen und über raw.githubusercontent.com mit der vollen Commit-Kennung abrufen (der Pfad über `main` liefert anfangs 404). `output_size` 1024, Ergebnis auf die Größe des Ausschnitts verkleinern, an seine Stelle in eine Kopie des Probebilds setzen und mit `"farbe": false` einpassen.
8. Übergang (Stand 04.12.2026): Zwei Bereiche überlappen sich nur im freien Boden, im Weg unter den untersten Beeten des oberen und im Rasen über der Grenze des unteren. Beide Streifen am Bild messen (Lineal im Ausschnitt), die Überlappung ist höchstens der kleinere. Durchsichtig wird es in der zweiten Hälfte, mit unregelmäßiger Kante (`ueber`, `blende`, `welle` in `geruest/garten-bereiche.html`, noch nicht in `buehne.js`). Lange Blenden schneiden Beete ab und legen einen Schleier über Hecke und Zaun, gerade kurze Blenden sehen aus wie mit dem Lineal gezogen. Prüfen am Anfang und mit allem geschafft.
9. Selbst prüfen, bevor Daniel es sieht: in echter Größe in Farbe und in Grau, je Beet frisch, jung und voll nebeneinander gegen den Steckbrief (Anzahl der Stangen, „kleine Köpfe“ statt Keimlinge, jung darf nicht voller wirken als voll), Übergang auf der echten Seite. Das Browserfenster der App lässt nicht jeden Port zu; dann Chrome ohne Fenster mit einer kurzen Hilfsseite im Iframe, die den Stand setzt und scrollt (nicht einchecken).
10. Kräutergarten (04.12.2026): Ausschnitte zoomt die KI manchmal (bis 14 %). Dann bleibt beim Einsetzen ein Streifen des vollen Beets stehen. `einpassen.py` richtet Ausschnitte jetzt selbst aus (`"ausschnitt": [x0, y0, x1, y1]` bei der Ebene, Quelle ist der bearbeitete Ausschnitt). Reicht der Ausschnitt an den Bildrand, lieber aus dem ganzen Bild bearbeiten, wenn das Beet dort eindeutig ist (Farbe, Form). Eine Bearbeitung einer Bearbeitung wird verrauscht, nicht nutzen. Hinzugemalte Dinge (ein Schild) mit einem Stück von daneben übermalen.
11. Stationen bei ungleich hohen Beeten: `weg.stationenY` in `bereich.json`. Liegt Wegbelag auch zwischen den Beeten: `weg.spalte` [von, bis]. Trittsteine sind höchstens 60 Pixel breit.
12. Kirschgarten (04.12.2026): Wo kaum offene Erde ist (Bäume, Sträucher in der Wiese), den Erdabgleich je Ebene abschalten (`"erde": false`), sonst färbt er Stämme und Schatten. Gerüste (Spalier) ausdrücklich beschreiben, sonst baut die KI sie um. „jung“ mit „gleiche Größe, gleiche Plätze, Rahmen und Erde sichtbar“ sichern, sonst wird es voller als voll. Prüfen, ob der Weg durch die Grenze des unteren Bereichs führt: In der Lücke der Buchshecke wuchs Wiese, nachgetragen per eingepasster Bearbeitung nur dieses Stücks.

## Erfahrungen (Stand 26.11.2026)

**KI-Bilder:**
- Hugging-Face-Connector, Space `mcp-tools/Z-Image-Turbo`, Modell Z-Image-Turbo (Apache 2.0), Seed 42, 8 Schritte. Eingabe und Einstellungen jedes Bildes festhalten (`bereich.json`, `flaechen.json`, `teile.json`).
- Lizenzen geprüft: Qwen-Image-Edit Apache 2.0, BiRefNet (Hintergrund entfernen) MIT. FLUX.1-Kontext-dev hat eine nicht freie Lizenz, nicht nutzen.
- Bildbearbeitung über Spaces braucht meist das Bild als Base64, für große Bilder nicht praktikabel. `kulkas2pintu/QWEN_EDIT_IMAGE` nimmt Bild-Adressen. Der Space ist fremd und kann verschwinden: Ausgangsbilder und Ebenen liegen deshalb im Repository, die App braucht die KI nie.
- Stand 07.12.2026: `kulkas2pintu/QWEN_EDIT_IMAGE` ist pausiert. Gleiche Schnittstelle und Werte hat die Kopie `JEYASEKHAR/QWEN_EDIT_IMAGE` (über den Connector, Bild-URL von raw.githubusercontent.com). Weitere Kopien findet `hub_repo_details` zu `Qwen/Qwen-Image-Edit-2509` unter „Demo Spaces“.
- Notweg, wenn kein Space Bild-Adressen nimmt: Spaces mit Base64-Eingabe lokal mit `gradio_client` aufrufen (Python), dann geht das Bild nicht durchs Gespräch. Ohne Anmeldung reicht das Kontingent nur für etwa drei Bilder. `prithivMLmods/Qwen-Image-Edit-2509-LoRAs-Fast` braucht eine LoRA: „Light-Restoration“ ist Apache 2.0 und lässt den Stil in Ruhe, „Upscale-Image“ ist GPL. Höchstens 1024 Pixel, deshalb nur für Ausschnitte.
- Viele gleiche Dinge (Reben, Terrassen) malt die KI bei einer Bearbeitung des ganzen Bilds neu und anders auf. Örtlich begrenzen: „Only change … Do not change the upper half of the picture at all“.
- Zonen, die aneinanderstoßen, um etwa 30 Pixel überlappen lassen. Sonst scheint an der weichen Kante das volle Bild durch.
- Lücken füllen („fill the grey band“) kann Qwen-Image-Edit nicht verlässlich: Es malt das ganze Bild neu oder erfindet eine andere Perspektive. Für Nähte deshalb `garten/werkstatt/vorne.py` (unterer Bereich vorn, Himmel durchsichtig, Baumkronen) oder `garten/werkstatt/flicken.py` (nur ein freies Wiesenstück aus einer Bearbeitung übernehmen, die das übrige Bild verschoben hat; nur die mittlere Farbe angleichen, sonst wird ein Weg auf glattem Rasen blass).
- Nach dem Einpassen die Ränder prüfen: Ein Versatz hinterlässt schwarze Streifen am Bildrand (Weinberg, Johannisbeere, 07.12.2026).
- Kontingent: Das kostenlose Konto hat etwa 5 Minuten am Tag (etwa acht Bilder), zurückgesetzt 24 Stunden nach der ersten Nutzung. Daniel hat Hugging Face PRO seit dem 26.11.2026 (9 $ im Monat, achtfaches Kontingent). Daniel: Ist das Kontingent aufgebraucht, aber für Qualität nötig, lieber warten (ENTSCHEIDUNGEN.md, 25.11.2026).
- Auf Daniels PC (GTX 1050, 2 GB) ist lokale KI nicht praktikabel.
- Z-Image malt auf Gras-Grund mehr wie Gouache, auf glattem Grund eher als klare Illustration. Junge Stufen malt es fast so groß wie ausgewachsene und lässt Blüten trotz „no flowers“ stehen.

**Dateigröße:** Ein Bereich hat heute etwa 4 bis 5 MB. Vor dem Einbau die Ebenen auf ihre Zonen zuschneiden, damit nicht je Beet ein ganzes Bild geladen wird.

**Grundregel (11.12.2026, nach Daniels Kritik):** Nie Stücke einzeln von der KI malen lassen und dann zusammensetzen, auch nicht mit übermalter Naht oder mit dem Rand des vorigen Stücks als Vorlage. Die KI wählt bei jedem Stück Maßstab und Winkel neu (Wege doppelt so breit, Beete größer). Das scheiterte an den alten Bereichen, an den Gartenräumen und an Ideogram-Ausschnitten. Gleich groß und gleich gesehen ist nur, was in einem Bild entsteht oder was eine vom Code gezeichnete Vorlage festlegt. Einzelheiten: GARTEN-NEUSTART.md, Abschnitt 8, Schritt 4.

**Fallen:** Kleine Früchte und junge Pflanzen sieht man auf dem Handy nicht. Eine Leiste am Rand und Namensschilder verdecken Beete. Üppiges von Anfang an macht einen frischen Bereich fertig. Viele Formen in der Seite bremsen, ein zusammengesetztes Bild läuft flüssig. Das Bild ist Schmuck: Namen und Tippflächen (mindestens 44 Pixel) sind HTML darüber.

**Nicht geprüft:** echte Handys, Safari, Firefox.

**Auf Daniels PC:** Node ist nicht installiert, die Laufzeit aus VS Code geht: `ELECTRON_RUN_AS_NODE=1 "/c/Program Files/Microsoft VS Code/Code.exe" <datei>`. Vorschau: `python -m http.server 8000`.

## Nie gewählt, nur von Claude gesetzt

Aus den ersten Anläufen. Nicht übernehmen, ohne zu fragen: Figur mit Strohhut, Laterne, goldener Ring und Steinplatten als Stationen · Torhaus unten, Bach am rechten Rand · Bereiche dreimal so hoch wie breit · drei Stellen je Bereich mit je zwei freiwilligen Stationen · Nebel oder trockenes Land für noch nicht Geschafftes · Spaten, Gießkanne, Rosenbusch als Zeichen · welcher Gartenbereich zu welcher Etappe gehört (WEG.md, Archiv) · Farben und Linien. Auch die Einzelheiten im Bild von Stil B (Hügel, Mauer mit Bogen, flache Steine als Stationen) sind Vorschlag, gewählt ist nur der Stil.

## Archiv

Erster Anlauf, Neuanfang mit Ebenen, Stilrunden, Baukasten und alte Stilregeln: ARCHIV.md. Nur lesen, wenn Daniel danach fragt.
