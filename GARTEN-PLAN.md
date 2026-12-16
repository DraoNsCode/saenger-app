# Garten neu: Plan und Vorgehen (Vorschlag)

Vorschlag von Claude, 17.12.2026, zu Daniels Auftrag vom selben Tag (ENTSCHEIDUNGEN.md, „Neuer Lernweg eingebaut, Garten neu planen und zeichnen“). Nichts hier ist entschieden, solange es nicht in ENTSCHEIDUNGEN.md steht.

**Zum Ansehen:** `geruest/garten-varianten.html` zeigt einen Bereich, den Rosengarten, in drei fertig gemalten Varianten, in jedem Zustand und in echter Größe.

## 1. Was der neue Garten anders machen soll

Aus Daniels Auftrag:

- Stil und Perspektive des bisherigen Gartens bleiben: gemaltes Bilderbuch, schräg von oben.
- Die erarbeiteten Beete sollen im Mittelpunkt stehen. Bisher gingen sie zwischen vielen kleinen Details unter.
- Weniger Grün. Beim Scrollen soll jeder Bereich hervorstechen.
- Verschiedene Bereiche mit eigenem Charakter und eigener Farbe. Die Kapelle bleibt am Ende.

Daraus folgt (Claudes Wahl):

- **Die Bodenfarbe trägt den Bereich.** Nachbarn unterscheiden sich stark. Grün ist nur noch in zwei von 14 Bereichen die Grundfarbe.
- **Keine Kulisse.** Auf dem Boden steht nur, was zu einer Station gehört, dazu Weg und Grenzmauer. Ein Beet ist auf dem Handy (390 Punkte breit) rund 240 Punkte breit, im Garten aus dem Lageplan waren es im Mittel etwa 131.
- **Es blüht schon nach der Pflicht.** Im alten Garten war ein geschafftes Beet nur grün, erst Freiwilliges brachte Blüten. Das war ein Grund für das viele Grün. Jetzt: leer (noch nicht geschafft), blüht (Pflichtstation geschafft), voll (alle freiwilligen dazu).
- **Der gemischte Abschluss ist ein eigenes Bauwerk**, meist das Tor in den nächsten Bereich. Es hat zwei Zustände.

## 2. Bewertung der bisherigen Wege

| Weg | Ergebnis | Warum |
|---|---|---|
| Ein Bild je Bereich, Beete per Bildbearbeitung (26.11. bis 07.12.2026) | gescheitert | Jede Bearbeitung malt das ganze Bild neu. Bereiche passten in Maßstab und Winkel nicht zusammen, je Beet mehrere Versuche. |
| Gartenräume auf Papier, Ideogram, Weitermalen (10. und 11.12.2026) | gescheitert | Kästen wirkten statisch. Getrennt gemalte Stücke haben verschiedene Wegbreiten. |
| Lageplan, den die KI in 19 Fenstern ausmalt (11. bis 15.12.2026) | benutzbar, aber teuer | Das gerechnete Netz hielt Lage und Maßstab, das war der große Fortschritt. Teuer waren die Nähte zwischen den Fenstern, 85 nachträglich gemalte Zustände und fünf Runden Ausbessern. Viel Kulisse, viel Grün. |
| Grund und Module getrennt (Daniels Idee, 15.12.2026) | richtig, aber zu spät | Die Module mussten aus einem fertigen Bild herausgelöst werden. |

Das Teure war also nie das Malen selbst, sondern das nachträgliche Ändern: Zustände, Nähte, Ausbesserungen.

## 3. Neues Vorgehen

1. **Ein Baustein, ein Bild, alle Zustände.** Die KI malt denselben Baustein dreimal untereinander: leer, blüht, voll. Weil alles in einem Bild entsteht, stimmen Einfassung, Größe, Licht und Blickwinkel überein. Dauer etwa zehn Sekunden.
2. **Kräftige Grundfarbe statt Weiß.** Gemalt wird auf Blau (bei Wasser auf Orange). So lässt sich alles per Rechnung sauber ausschneiden, auch heller Stein, und der Schatten wird durchsichtig. Auf hellbraunem Grund gingen die Steine verloren.
3. **Boden und Weg rechnet der Code** aus einem einzigen KI-Bild. Der gemalte Weg darin wird abgerollt und in überall gleicher Breite auf die eigene Kurve gelegt, der Grund bekommt die Farbe des Bereichs. Es gibt keine Nähte, weil jede Grenze eine Mauer mit Durchgang ist.
4. **Die App setzt zusammen.** Boden, Beet im passenden Zustand, Steine und Namen liegen als einzelne Teile übereinander. Eine neue Station ist ein neues Teil.
5. **Für besondere Anlagen das Netz** (Daniels erste Idee): Der Code zeichnet die Umrisse, die KI malt dasselbe Netz dreimal aus. Die Zustände passen dann Punkt für Punkt.

Werkzeuge in `garten/bau/`: `schneiden.py` (Bausteine), `boden.py` (Boden und Weg), `baender.py` (Bänder, Treppe, Mauer), `rondell.py` (Anlage aus dem Netz), `blaetter.json` und `bereiche.json` (Maße), `eingaben.json` (Texte für die KI), `blatt/` (KI-Bilder), `teile/` (fertige Teile).

**Was schon schiefging und wie es geht:** „Cherry trees“ am Anfang des Textes ergab drei voll blühende Bäume. Zuerst das Wachstum, dann die Pflanze beschreiben („a growth chart …, top: a leafless winter tree …“), dann klappt es. Reine Farbflächen sperrt der Filter des Bilddienstes.

## 4. Drei Varianten für den Rosengarten

| | A: Einzelne Beete am Weg | B: Ein großes Schmuckbild | C: Breite Blütenbänder |
|---|---|---|---|
| Idee | jede Station ein eigenes Beet, geschwungener Weg | der Bereich ist eine Anlage um einen Brunnen | jede Station ein Streifen über die ganze Breite, Weg als Treppe |
| Dafür | passt für jeden Bereich, Fortschritt sofort sichtbar, einzeln austauschbar | stärkstes Gesamtbild, Zustände passen genau | am meisten Farbe, eindeutige Reihenfolge |
| Dagegen | viel freier Boden, am Anfang leer, weniger eine Anlage | eigenes Netz je Bereich, steiler von oben, Reihenfolge weniger klar, Gelb wechselt den Ton | am Anfang braune Streifen, kein geschwungener Weg, auf Dauer eintönig |
| Bilder | 4 | 3 und ein Netz | 4, dazu einmal die Treppe |
| Größe | 360 KB | 440 KB | 440 KB |

**Auffällig:** Nach der Pflicht sind die Beete in A und C noch ziemlich kahl, B blüht da schon kräftig. Für die endgültigen Bilder den mittleren Zustand dichter malen lassen.

**Empfehlung:** mischen. Boden, Weg und Mauern sind gleich, deshalb passen die Formen in einen Garten. A als Grundform, C für Felder und Terrassen, B für wenige besondere Anlagen.

## 5. Die 14 Bereiche

Von unten nach oben, grob durch das Gartenjahr. Zahl der Beete = Pflichtstationen. Fundstücke sind die aus `js/abzeichen.js`.

| Nr. | Thema | Bereich | Boden | Beete | Abschluss | Form |
|---|---|---|---|---|---|---|
| 1 | Hoch und tief | Obstwiese im Frühling | maigrün `#b5cc74` | Kirsche, Apfel, Birne, Pflaume | Holzgatter mit Blütenkranz | A |
| 2 | Der Schlag | Klosterhof mit Töpfen | Terrakotta `#d08f6c` | Geranien, Zitronenbaum, Oleander, Hortensien | Steinbogen mit wildem Wein | A |
| 3 | Der Takt | Gemüsegarten | Stroh `#d9b77e` | Holzbeete: Salat, Möhren, Kohl, Kürbis | Bogen aus Stangenbohnen | A |
| 4 | Das Chorblatt | Kräutergarten | heller Kies `#ddd8c8` | Kräuterrad: Kamille, Salbei, Thymian | Brunnen in der Mitte | B |
| 5 | Notennamen | Kornfeld | gold `#e3bd52` | Weizen, Mohn, Kornblumen | Garben am Feldtor | C |
| 6 | Achtel | Lavendelgarten | hellviolett `#b9a6cf` | Kissen: Lavendel, Flieder, Veilchen | Bienenkörbe | A |
| 7 | Grundton und Ziffern | Sonnenblumen-Terrassen | ocker `#e0a04f` | Sonnenblumen, Kapuzinerkresse, Ringelblumen, Stufe für Stufe wie die Tonleiter | Pergola | C |
| 8 | Punkt und Bogen | Rosengarten | altrosa `#dfaa9c` | rote, gelbe, rosa Rosen | Rosenbogen oder Brunnen | offen |
| 9 | Halbton, Kreuz und Be | Heckengarten | sattgrün `#86ab5c` | geschnittene Hecken, die weiß aufblühen | Heckentor mit Sonnenuhr | A |
| 10 | Sprünge | Seerosenteich | blau `#6fb3c6` | Seerosen weiß, rosa, gelb; der Weg springt auf Trittsteinen | Holzbrücke | A |
| 11 | Schnelle Noten und 6/8-Takt | Steingarten am Bach | steingrau `#b4b8b4` | Enzian, Steinnelken, Edelweiß, Alpenrosen | kleiner Wasserfall | A |
| 12 | Dreiklang, Dur und Moll | Kreuzgang | Sandstein `#eadfc8` | weiße Lilien, blaue Iris, Akelei | Säulenbogen | B |
| 13 | Deine Stimme im Chor | Weinberg im Herbst | rostrot `#c4734a` | vier Rebzeilen, wie die vier Stimmen | Weinlaube | C |
| 14 | Ein neues Lied | Abendgarten | blaue Stunde `#56688f` | Nachtkerzen, Mondwinden, Farne | die Laternen gehen an | A |
| Ziel | | Kapelle vor dem Abendhimmel | | | die Glocke läutet | |

## 6. Wie es nach Daniels Wahl weitergeht

1. Den gewählten Rosengarten nach Daniels Anmerkungen anpassen.
2. Bausteine der übrigen Bereiche malen: 47 Beete und 14 Abschlüsse, dazu die Kapelle. Daniel sieht sie auf einer Seite, bevor sie in den Garten kommen.
3. Den Garten in die App einbauen: erster Reiter, nur die sichtbaren Bereiche laden, „Weiter“, Gießkanne für die Pflege, Gartenplan. Die Liste bleibt erreichbar.
4. Prüfen: echtes Handy, Dateigröße je Bereich höchstens etwa 450 KB, Zustand auch ohne Farbe erkennbar.
5. Die alten Gartenbilder aus dem Repository nehmen und in ARCHIV.md vermerken.

**Nicht geprüft:** iPhone, schwache Handys, wie der ganze Garten beim Scrollen wirkt. Gemalt ist bisher nur der Rosengarten.
