# Vierte frische Prüfung von garten2 (15.12.2026)

Frische Sitzung (Subagent) ohne Claudes Einschätzung, Auftrag wie bei der dritten Prüfung, dazu eine Liste früherer Befunde zum Nachsehen. Screenshots: Handy 375 x 812 (start, mitte, alles), Tablet, PC, dazu der alte Garten `#/weg` zum Vergleich. Bericht ungekürzt.

---

## Prüfbericht: neuer Klostergarten (`#/garten-neu`)

Grundlage: alle Bögen und Einzelbilder in `pruef5`, der Code der Ansicht in `garten-neu.js` und `app.css`, die Daten in `garten.json`. In den Belegen steht zuerst die Datei, dann der Bereich in Pixeln des Screenshots (Handy 750 × 1624). „Jung“ ist in den Screenshots nur für Etappe 1 bis 8 zu sehen. Darum habe ich zusätzlich die Ebenen „frisch“ und „jung“ aus `garten/neu/web` über das volle Bild gelegt und verglichen. Diese Hilfsbilder liegen nur im Scratchpad unter `C:\Users\Daniel\AppData\Local\Temp\claude\s\568048735631\scratchpad\pruef5-zoom\`. Am Projekt habe ich nichts geändert.

### 1. Tabelle

| Nr | Urteil | Beleg |
|---|---|---|
| 1 Blickwinkel | teilweise | Der Kreuzgang ist aus drei Blickwinkeln gemalt. Der Nordflügel ist von oben gesehen, als Dach mit einem Band aus runden Löchern (start-03, x 0–750, y 930–1005). Der Südflügel zeigt seine Bogenreihe von vorn (start-04, x 0–750, y 520–700). Die Seitenflügel sind nur dünne Dachstreifen (start-04, x 60–80 und 675–695). Im Weinberg stehen die Rebstöcke von der Seite gesehen auf Reihen, die von oben gemalt sind (start-02, y 330–420, 580–670, 830–930). Die Hecke zwischen Laubengang und Teich ist von der Seite gemalt (start-05, x 0–750, y 440–520). Die Hochbeete im Kräutergarten zeigen Beine und Seitenwände (start-09, x 415–635, y 520–1150), die Beete im Gemüsegarten und auf der Obstwiese wirken fast senkrecht von oben. Die Kapelle von der Seite ist erlaubt. |
| 2 Maßstab | teilweise | Bänke sind gleich groß: Laubengang 78 px (start-04, x 350–428, y 850–900), Labyrinth 75 px (start-06, x 430–505, y 680–725). Die Tore in Mauern, Hecken und Zäunen sind 90–115 px breit. Bäume schwanken stark: im Kirschgarten 70–100 px Krone (start-08, x 125–200, y 210–310 und x 590–690, y 820–950), auf der Obstwiese 155–175 px (start-12, x 15–190, y 380–540), die Weide 355 px (mitte-05, x 395–750, y 560–900). |
| 3 Weg | teilweise | Der Weg ist durchgehend und geht an allen 11 Übergängen durch eine Lücke. Die Mitte verschiebt sich höchstens um etwa 20 von 1024 Bildpixeln, also unter 3 %. Er führt nie unter einem Zaun oder gegen eine Mauer. Am Teichausgang ist er aber etwa 30 % schmaler: rund 60 statt rund 86 Bildpixel hinter dem Heckenbogen (start-06, x 325–395, y 120–200 gegen x 355–480, y 290–340). Durch das Wasser führt er über Trittsteine, so ist es gewollt (start-05, x 270–460, y 940–1360). |
| 4 Farben | teilweise | Meist sind die Übergänge weich. An zwei geraden Heckenlinien springt die Farbe aber: vom gelblich-olivgrünen Weinberg zum grünen Schattengarten (start-02, x 0–750, y 975–1095; Grundton im Mittel 64° gegen 77°) und vom hellgrünen Teich zur dunklen Heckenwand des Labyrinths (start-06, x 0–750, y 170–275; 97° gegen 79°). |
| 5 Nichts abgeschnitten | erfüllt | An allen 11 Übergängen enden Bäume, Mauern und Dächer vorher an Mauer, Hecke oder Zaun (Belege: Bögen start/alles). Im zusammengesetzten Bild gibt es keine sichtbaren Nähte zwischen den Kacheln. |
| 6 Gesamteindruck | teilweise | Es wirkt überwiegend wie ein Garten: ein Weg, ein Grün, keine harten Nähte. Man sieht aber elf Querbänder, jedes mit einer Hecke, Mauer oder einem Zaun über die ganze Breite abgeschlossen. Die Kapelle ist in einem anderen, flachen Plakatstil gemalt (start-01, y 228–1230). Die Obstwiese hat einen eigenen Pinselstil mit gestrichelten Wegrändern und rundlich gehäuften „Brokkoli“-Kronen (start-12). |
| 7 Stationen, Tippfläche | erfüllt | Die Steine sind gleichartig, hell und liegen auf dem Weg. Im Code: `.gb-station` ist 48 × 48 Punkte groß, sichtbar sind durch `padding: 8px` 32 Punkte, beim Abschluss 38 Punkte. Die Schilder haben `min-height: 44px`. |
| 8 Geschafft/offen | erfüllt | Geschafft zeigt ein weißes Abzeichen mit Haken, das erkennt man auch ohne Farbe (mitte-10, x 320–490, y 290–1250). Der aktuelle Stein hat einen dunklen Ring (mitte-0, x 330–440, y 800–915). |
| 9 Wo bin ich, was kommt | erfüllt | Die Ansicht öffnet am aktuellen Stein mit Ring, Namen und „Weiter: …“ (mitte-0, start-0). Ist alles geschafft, öffnet sie oben an der Kapelle (alles-0 = alles-01). |
| 10 Nichts verdeckt | teilweise | Die Schilder verdecken keine Beete und Steine. Am Anfang überlappen sich der Name „Linie oder Zwischenraum“ und das Schild „1 Das Notenbild“ (start-0, x 449–457, y 1062–1092). „Dur oder Moll?“ liegt knapp auf der Beetecke (mitte-0, x 270–325, y 925–935). Der Verlauf hinter der Knopfleiste schleiert die unteren rund 110 Punkte ein (alle start/mitte, y 1290–1500). |
| 11 Geräte | erfüllt | Tablet und PC zeigen den Garten 512 Punkte breit. Der Knopf ist jetzt schmaler als das Bild (pc-mitte, Knopf x 994–1894 innerhalb des Bildes x 960–1928, angezeigte Koordinaten). |
| 12 Datenmenge | erfüllt | 3,47 MB laut Export, der Ordner hat 3,6 MB. Kacheln fern vom eigenen Stein laden erst beim Hinscrollen. |
| 13 frisch/jung/voll | teilweise | Gut unterscheidbar sind Obstwiese, Kreuzgang, Terrassen, Labyrinth und Teich-Iris. Mängel stehen in der Fehlerliste (Punkte 1, 2 und 4 bis 6). |
| 14 Lageplan | teilweise | Lebendig sind Laubengang, Teich, Labyrinth, Kirsch- und Gemüsegarten. Schnurgerade Mittelachsen mit spiegelgleichen Reihen haben Weinberg (start-02, x 340–410, y 0–1000), Kreuzgang (start-04, x 345–410, y 0–530) und Terrassen (start-07, x 335–415, y 250–1230). Die Steine wechseln regelmäßig im Zickzack die Seite (start-10, start-12). |
| 15 Bildfehler | teilweise | Keine Schrift, keine Gesichter, nichts auf dem Weg. Mehrere kleine Fehler, siehe die Liste unten. |

### 2. Fehler nach Schwere

**Schwer**
1. **Zierpflanzen sehen bei „nichts geschafft“ wie fertige Lernbeete aus. Der frühere Befund gilt noch.**
   - Gemüsegarten: ein Kasten voller Lauch und ein Erdbeerkasten mit roten Früchten (start-10, x 15–245 und 430–695, y 145–285).
   - Kräutergarten: rund 20 bepflanzte Töpfe und Kästen links vom Weg (start-09, x 15–300, y 225–1210).
   - Kirschgarten: ein Kasten mit violetten Blüten (start-08, x 610–750, y 1070–1165), Kräuterkästen (x 0–205, y 1045–1300) und ein Bäumchen mit roten Früchten (x 590–690, y 820–950).
   - Kapelle: grüne Reben (start-01, x 0–240, y 990–1170) direkt über den kahlen Lernreben.
   - Obstwiese: blühende Obstbäume (start-11, x 0–255, y 730–940 und andere). Bei „voll“ ist der Lernbaum dort nicht von diesen Zierbäumen zu unterscheiden (alles-11, x 210–380, y 660–820).
   - Folge: Am Anfang kann ein Sänger seinen Fortschritt nicht am Garten ablesen.

**Mittel**
2. **Jung und voll zu ähnlich, oder voll wirkt leerer als jung.**
   - Gemüsegarten: Volle Beete sind meist kahle Erde (mitte-10, x 90–350, y 760–890 und x 75–320, y 425–555). Das junge Beet daneben wirkt voller (mitte-10, x 395–645, y 975–1115). Bei `st-ergaenzen` sieht jung fast aus wie frisch (nur in der Ebene `st-ergaenzen-jung.webp`). Der frühere Befund gilt also noch.
   - Kräutergarten: „voll“ zeigt nur Blätter, keine Blüten (alles-09, x 405–600, y 685–805 und x 415–615, y 1020–1150). Nach der eigenen Regel der App sieht das wie „jung“ aus. Der frühere Befund gilt teilweise noch.
   - Kirschgarten: Bei `ac-hoeren` unterscheiden sich jung und voll nur durch wenige rote Punkte (mitte-08 gegen alles-08, x 400–625, y 700–785). Bei `ac-zaehlen` ist der junge Baum so voll wie der volle und trägt gelbe, fruchtähnliche Punkte (mitte-08, x 400–550, y 1035–1160).
   - Weinberg: Jung und voll haben dieselbe Form. `rf-gruppen` trägt schon bei „jung“ Trauben. Der Unterschied ist nur grün gegen gelb-orange, und das volle Laub wirkt herbstlich-welk (nur in den Ebenen, Weinberg ist im Stand mitte nicht geschafft). Der frühere Befund gilt teilweise noch.
   - Laubengang: `pk-punkt` ist bei „jung“ derselbe Holzbalken wie bei „frisch“, mit ein paar Blättern (start-05 gegen mitte-05, x 240–350, y 210–250). Das Beet ist nur etwa 63 × 34 Punkte groß.
3. **Kreuzgang: Die Steine liegen nicht bei ihren Beeten.** Der aktuelle Stein liegt zwischen dem schon jungen Beet der vorigen Station und seinem eigenen kahlen Beet. Der geschaffte Stein liegt ohne Beet im Rasen (mitte-0, Stein x 330–440, y 805–915; junges Beet x 110–325, y 790–935; geschaffter Stein x 330–420, y 1010–1075).
4. **Weg am Teichausgang etwa 30 % schmaler** als hinter dem Heckenbogen (start-06, x 325–480, y 120–340). Der frühere Befund gilt noch.
5. **Kreuzgang aus gemischten Blickwinkeln:** Nordflügel mit runden Löchern (start-03, y 930–1005), Südflügel mit Bogenreihe von vorn (start-04, y 520–700), Seitenflügel nur als Dachstreifen. Die früheren „umgeklappten Halbkreise“ sind behoben.
6. **Farbsprung an geraden Heckenlinien:** Weinberg zu Schattengarten (start-02, y 975–1095) und Teich zu Labyrinth (start-06, y 170–275).
7. **Bäume uneinheitlich groß**, bis zum Zwei- bis Fünffachen (siehe Punkt 2 der Tabelle).
8. **Fehler in Ebenen, die in den Screenshots nicht vorkommen:** `ac-klopfen-jung.webp` zeigt verschwommene Kugeln wie hinter einem Schleier. `iv-hoeren-jung.webp` zeigt eine blasse Geister-Iris und fleckige Pixel. Die Iris ist schwach auch in mitte-05 zu sehen (x 225–245, y 875–895).

**Leicht**
9. **Rahmen wechselt mit dem Zustand.** Der Erdbeerkasten ist bei frisch dick und hellorange, bei jung rosa-beige, bei voll grau und dünn (start-08/mitte-08/alles-08, x 145–380, y 860–975). Der frühere Befund gilt noch. Ebenso:
   - Teich-Iris: der Rand verschwindet (start-05 gegen mitte-05, x 225–350, y 865–975).
   - `st-abschluss`: ohne Rand, dann mit Flechtrand (start-10 gegen mitte-10, x 370–620, y 265–430).
   - `tn-vorzeichen`: der Rand verschwindet bei voll (start-03 gegen alles-03, x 215–405, y 640–770).
   - Kräuterspirale: aus dem sauberen Steinring wird ein Steinhaufen (start-09 gegen alles-09, x 415–610, y 290–445).
10. **Geister-Krone der Weide** hinter dem kahlen Baum (start-05, x 640–750, y 540–650).
11. **„Frisch“ als tote Bäume und verdorrte Erde**, nicht als „noch nicht gepflanzt“ (start-05, x 490–750, y 575–870; start-08, x 365–515, y 215–370; start-11, x 205–390, y 640–810; start-03, x 110–350, y 160–370).
12. **Dinge ohne Sinn:**
    - ein Wirbel im Rasen (start-10, x 600–750, y 760–940);
    - zwei lose Salatköpfe auf der Wiese (start-10, x 535–635, y 1305–1375);
    - flache dunkle Ovale (start-08, x 540–605, y 480–530 und x 615–705, y 580–640);
    - eine gelbe Scheibe (start-07, x 540–565, y 1125–1150);
    - ein Ast im Beet (start-07, x 600–700, y 330–370);
    - ein Pfahl mit Knauf, der wie eine kleine Figur wirkt (start-02, x 625–640, y 945–980);
    - eine Mauer mit Bruchkanten und Kringeln (start-02, x 0–750, y 1040–1110).
13. **Der Garten endet unten mit einer harten Kante.** Die Brücke führt ins Leere (start-12, x 340–420, y 1165–1302; alles-12, leere Fläche bei y 1302–1495).
14. **Graue Trittsteine im Teich** könnten für Stationen gehalten werden (start-05, x 270–380, y 990–1360).
15. Name und Etappenschild überlappen am Anfang (siehe Tabelle, Punkt 10).

Behoben gegenüber der früheren Prüfung:
- Die jungen Bäumchen im Labyrinth sind jetzt kleiner als bei „voll“.
- Die Seitenwände des Kreuzgangs sind keine umgeklappten Halbkreise mehr.
- Am PC ist der Knopf nicht mehr breiter als das Bild.

### 3. Was gut gelungen ist
- Ein einziger, durchgehender Weg ohne Nähte. An jedem Übergang führt er durch ein Tor oder eine Lücke, die Mitte bleibt auf unter 3 %.
- Die Stationen sind einheitlich, gut sichtbar und groß genug zum Tippen (48 Punkte). Geschafft ist auch ohne Farbe am Haken zu erkennen.
- Die Ansicht öffnet direkt am aktuellen Stein mit Namen und „Weiter“-Knopf.
- Klar und schön sind frisch, jung und voll auf der Obstwiese, im Kreuzgang, auf den Terrassen, im Labyrinth, bei der Teich-Iris und bei `tn-tonart`.
- Datenmenge 3,47 MB. Tablet und PC sind sauber begrenzt.

### 4. Urteil
Der Prüfmaßstab ist nicht erfüllt. Sechs Punkte sind erfüllt (5, 7, 8, 9, 11, 12), neun nur teilweise. Am schwersten wiegt, dass Zierbeete schon am Anfang fertig aussehen und dass jung und voll bei mehreren Beeten zu ähnlich sind.

Für Sänger ist der neue Garten trotzdem deutlich besser als der bisherige:
- Der alte Garten ist ein Stapel von Einzelbildern mit harten geraden Nähten (alt-weg-2, y ≈ 600; alt-weg-5, y ≈ 960; alt-weg-7, y ≈ 840).
- Im alten Garten wechseln Blickwinkel und Wegbelag (Ziegelweg in alt-weg-4, Treppe in alt-weg-6), und die Stationen sind winzige graue Kiesel mit abgesetztem Haken (alt-weg-4, x 425–450, y 350–365).
- Der neue Garten zeigt dagegen einen Weg mit großen, klaren Steinen.

Die Pflanzen sind im alten Garten allerdings größer und lebendiger gemalt, etwa der Kirschbaum mit Leiter in alt-weg-6.
