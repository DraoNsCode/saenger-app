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

**Empfehlung, von Daniel am 17.12.2026 angenommen („Du kannst mischen wie empfohlen.“):** mischen. Boden, Weg und Mauern sind gleich, deshalb passen die Formen in einen Garten. A als Grundform, C für Felder und Terrassen, B für wenige besondere Anlagen.

## 5. Was wann wächst

Vorschlag vom 17.12.2026, auf Daniels Wunsch: „Wir müssen das festlegen, bevor wir zeichnen.“ Daten in `garten/bau/liste.json`, geprüft gegen den Lernweg mit `node garten/bau/liste.mjs`.

**Grundregeln**

1. **Am Anfang** ist alles angelegt, aber leer oder kahl. Bereiche, die noch nicht frei sind, sehen genauso aus. Man sieht also von Anfang an den ganzen Garten in seinen Bodenfarben.
2. **Pflicht:** Ist die Pflichtstation geschafft, blüht das Beet kräftig in seiner Farbe. Das muss man beim Scrollen sofort sehen, auch ohne Freiwilliges.
3. **Freiwillig:** Jede freiwillige Übung verändert etwas, in gleich großen Schritten. Es zählt, wie viele geschafft sind, nicht welche. Nach der letzten ist das Beet ganz voll. Dafür braucht es kein zusätzliches Bild: Der Code setzt die Schritte aus „blüht“ und „voll“ zusammen (geprüft am roten und gelben Rosenbeet).
4. **Alles gemischt** schmückt den Durchgang zum nächsten Bereich. In den Anlagen der Form B kann es stattdessen die Mitte sein.
5. **Nichts verwelkt.** Steht etwas zum Wiederholen an, erscheint eine Gießkanne, das Beet bleibt, wie es ist.
6. **Später erscheinende Übungen** (fünf der 92): Ihr Teil des Beets bleibt bis dahin so, wie er nach der Pflicht aussieht.

Gegenüber dem ersten Entwurf geändert: einige Bodenfarben, weil sich der Weg oder die Blüten kaum abhoben (vor allem Gemüsegarten, Kräutergarten, Kornfeld, Kreuzgang und Weinberg), und einige Pflanzen, für mehr Farbe und weniger Grün.

<!-- Liste: Anfang (aus garten/bau/liste.json) -->
### 1. Obstwiese im Frühling (Thema „Hoch und tief“)

Vier große Obstbäume, jeder in einem runden Beet. Boden: maigrüne Wiese (`#b5cc74`). Form A.

**Am Anfang:** Die Bäume sind kahl, unter ihnen liegt nackte Erde.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Höher, tiefer oder gleich? | Kirschbaum | Der Baum blüht weiß und zartrosa. | zwei Übungen: Unter dem Baum blühen gelbe Narzissen, je Übung das halbe Beet. |
| Schritt, Sprung oder gleich? | Apfelbaum | Der Baum blüht kräftig rosa. | zwei Übungen: Unter dem Baum blühen rote Tulpen, je Übung das halbe Beet. |
| Welches Notenbild passt? | Birnbaum | Der Baum blüht schneeweiß. | drei Übungen, eine davon erst ab Thema 6: Unter dem Baum blühen blaue Hyazinthen, je Übung ein Drittel des Beets. |
| Wo sind wir? | Pfirsichbaum | Der Baum blüht leuchtend pink. | eine Übung: Unter dem Baum blühen violette Krokusse im ganzen Beet. |
| Alles gemischt | Holzgatter | vorher: Das Gatter ist geschlossen und kahl. Danach: Das Gatter steht offen, darüber hängt ein Kranz aus Blüten. | – |

### 2. Klosterhof (Thema „Der Schlag“)

Ein warmer Hof mit großen, hellen Steinkübeln. Boden: ziegelrotes Pflaster (`#cd7f62`). Form A.

**Am Anfang:** An jeder Station steht ein einzelner Kübel mit nackter Erde.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Im Schlag bleiben | Geranien | Der Kübel quillt über von roten Geranien. | zwei Übungen: Je Übung ein Kübel mehr: Geranien in Rosa und in Weiß. |
| Wie lang ist die Note? | Zitronenbaum | Im Kübel steht ein Zitronenbaum voller gelber Früchte. | zwei Übungen: Je Übung ein kleiner Orangenbaum mit Früchten daneben. |
| Welcher Rhythmus erklingt? | Oleander | Der Oleander blüht pink. | zwei Übungen: Je Übung ein Kübel mehr: Oleander in Weiß und in Gelb. |
| Rhythmus klopfen | Hortensien | Die Hortensie trägt große blaue Blütenbälle. | zwei Übungen: Je Übung ein Kübel mehr: Hortensien in Violett und in Weiß. |
| Alles gemischt | Steinbogen | vorher: Der Bogen ist nackter Stein. Danach: Violette Klematis wächst über den ganzen Bogen. | – |

### 3. Gemüsegarten (Thema „Der Takt“)

Vier Beete mit Holzrahmen, jedes in einer kräftigen Farbe. Boden: braune Erde (`#b88a56`). Form A.

**Am Anfang:** In den Holzrahmen liegt nur dunkle Erde.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Dreier oder Vierer? | Rotkohl | Große violette Kohlköpfe wachsen im Beet. | eine Übung: Das ganze Beet steht dicht voll Kohlköpfe. |
| Auf welchem Schlag? | Tomaten | An Stäben hängen rote Tomaten. | zwei Übungen: Je Übung hängt das halbe Beet übervoll mit Tomaten. |
| Der Auftakt | Zucchini | Zucchini mit großen gelben Blüten. | zwei Übungen, eine davon erst ab Thema 6: Je Übung ist das halbe Beet dicht mit gelben Blüten bedeckt. |
| Einsatz nach der Pause | Kürbisse | Zwischen Ranken liegen zwei orange Kürbisse. | zwei Übungen: Je Übung kommt ein Riesenkürbis dazu. |
| Alles gemischt | Bohnenbogen | vorher: Ein Bogen aus kahlen Holzstangen. Danach: Feuerbohnen mit roten Blüten überwachsen den Bogen. | – |

### 4. Kräutergarten (Thema „Das Chorblatt“)

Ein großes Kräuterrad aus drei Beeten mit einem Baum in der Mitte. Boden: heller, kühler Kies (`#bccabd`). Form B.

**Am Anfang:** Das Rad ist angelegt, in den Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Mitlesen mit allen Stimmen | Kamille | Kamille blüht weiß und gelb. | zwei Übungen: Je Übung ist das halbe Beet ein dichter Blütenteppich. |
| Der Weg durchs Lied | Salbei | Salbei blüht violett. | zwei Übungen: Je Übung ist das halbe Beet ein dichter Blütenteppich. |
| Was bedeutet das Zeichen? | Thymian | Thymian blüht rosa. | zwei Übungen: Je Übung ist das halbe Beet ein dichter Blütenteppich. |
| Alles gemischt | Holunderbaum in der Mitte | vorher: Der Baum ist kahl. Danach: Der Holunder ist voller großer weißer Blüten. | – |

### 5. Kornfeld (Thema „Notennamen“)

Drei breite Felder übereinander, eine Treppe führt hindurch. Boden: helles Strohgelb (`#e9cf72`). Form C.

**Am Anfang:** Alle Felder sind frisch gepflügt und leer.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Der nächste Name | Kornblumen | Büschel von blauen Kornblumen wachsen im Feld. | eine Übung: Das ganze Feld ist dicht und blau. |
| Wie heißt die Note? | Mohn | Roter Mohn wächst in Büscheln. | vier Übungen, eine davon erst ab Thema 9: Je Übung ist ein weiteres Viertel des Feldes dicht und rot. |
| „Ab dem a, bitte“ | Weizen | Goldene Halme stehen in Reihen. | zwei Übungen: Je Übung steht eine Seite der Treppe voll mit hohem, dichtem Weizen. |
| Alles gemischt | Feldtor | vorher: Ein schlichtes Tor aus Holz. Danach: Am Tor hängt ein Erntekranz, daneben stehen große Garben. | – |

### 6. Lavendelgarten (Thema „Achtel“)

Drei große, runde Blütenkissen. Boden: zartvioletter Kies (`#c3b3d9`). Form A.

**Am Anfang:** In den runden Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Eins und zwei und | Lavendel | Lavendel blüht tiefviolett. | zwei Übungen, eine davon erst ab Thema 8: Je Übung ist das halbe Beet ein dichtes Kissen. |
| Welcher Rhythmus mit Achteln? | Schafgarbe | Schafgarbe blüht leuchtend gelb. | zwei Übungen: Je Übung ist das halbe Beet ein dichtes Kissen. |
| Achtel klopfen | Margeriten | Margeriten blühen weiß. | zwei Übungen: Je Übung ist das halbe Beet ein dichtes Kissen. |
| Alles gemischt | Bienenkörbe am Durchgang | vorher: Zwei leere Holzbänke. Danach: Auf den Bänken stehen große goldgelbe Bienenkörbe. | – |

### 7. Sonnenblumen-Terrassen (Thema „Grundton und Ziffern“)

Drei Stufen am Hang. Von Stufe zu Stufe werden die Blumen höher. Boden: dunkles Ocker (`#c58040`). Form C.

**Am Anfang:** Die Stufen sind gemauert, aber leer.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Welche Ziffer? | Kapuzinerkresse | Orange Blüten wachsen niedrig auf der ersten Stufe. | eine Übung: Die Stufe ist ganz voll, die Blüten hängen über die Mauer. |
| Ziffern hören | Dahlien | Halbhohe dunkelrote Dahlien blühen auf der zweiten Stufe. | zwei Übungen: Je Übung ist eine Seite der Treppe ganz dicht. |
| Stimmt die Melodie? | Sonnenblumen | Eine Reihe hoher Sonnenblumen steht auf der dritten Stufe. | drei Übungen, eine davon erst ab Thema 10: Je Übung ist ein weiteres Drittel der Stufe dicht voll Sonnenblumen. |
| Alles gemischt | Pergola | vorher: Kahle Holzbalken über dem Weg. Danach: Leuchtend blaue Prunkwinden bedecken die Pergola. | – |

### 8. Rosengarten (Thema „Punkt und Bogen“)

Drei Rosenbeete um einen Brunnen, wie in der gemalten Variante B. Boden: altrosa Kies (`#dfaa9c`). Form B.

**Am Anfang:** Die Beete sind leer, der Brunnen ist trocken.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Gerade oder punktiert? | Rote Rosen | Rosenbüsche blühen rot. | eine Übung: Das ganze Beet ist dicht voll roter Rosen. |
| Punktiert klopfen | Gelbe Rosen | Rosenbüsche blühen gelb. | eine Übung: Das ganze Beet ist dicht voll gelber Rosen. |
| Halten oder binden? | Rosa Rosen | Rosenbüsche blühen rosa. | eine Übung: Das ganze Beet ist dicht voll rosa Rosen. |
| Alles gemischt | Brunnen in der Mitte | vorher: Der Brunnen ist trocken. Danach: Das Becken ist voll, das Wasser sprudelt. | – |

### 9. Heckengarten (Thema „Halbton, Kreuz und Be“)

Drei große geschnittene Hecken, jede in einer anderen Form. Boden: sattgrüner Rasen (`#86ab5c`). Form A.

**Am Anfang:** Man sieht nur kahle Äste, schon in der Form der Hecke.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Ganzton oder Halbton? | Die Kugel | Eine dichte grüne Kugel mit vielen pinken Blüten. | zwei Übungen: Je Übung ist die halbe Kugel ganz mit Blüten bedeckt. |
| Wie heißt die Note jetzt? | Der Kegel | Ein hoher grüner Kegel mit vielen weißen Blüten. | zwei Übungen: Je Übung ist der halbe Kegel ganz mit Blüten bedeckt. |
| Welche Noten ändern sich? | Die Spirale | Eine grüne Spirale mit vielen violetten Blüten. | zwei Übungen: Je Übung ist die halbe Spirale ganz mit Blüten bedeckt. |
| Alles gemischt | Heckentor | vorher: Kahle Zweige über dem Weg. Danach: Ein dichtes Tor mit weißen Blüten, davor glänzt eine goldene Sonnenuhr. | – |

### 10. Seerosenteich (Thema „Sprünge“)

Der Weg führt auf großen Trittsteinen über das Wasser. Boden: blaues Wasser (`#5fa8c0`). Form A.

**Am Anfang:** Auf dem Wasser schwimmen nur ein paar kleine grüne Blätter.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Wie groß ist der Sprung? | Weiße Seerosen | Eine große Gruppe Blätter mit weißen Blüten. | zwei Übungen: Je Übung schwimmt eine weitere große Gruppe daneben. |
| Von welcher Ziffer zu welcher? | Rosa Seerosen | Eine große Gruppe Blätter mit rosa Blüten. | zwei Übungen: Je Übung schwimmt eine weitere große Gruppe daneben. |
| Welcher Sprung war das? | Gelbe Seerosen | Eine große Gruppe Blätter mit gelben Blüten. | drei Übungen: Je Übung schwimmt eine weitere große Gruppe daneben. |
| Alles gemischt | Holzbrücke | vorher: Eine schlichte Brücke aus Holz. Danach: Am Geländer hängen Kästen voller roter Blumen. | – |

### 11. Steingarten am Bach (Thema „Schnelle Noten und 6/8-Takt“)

Vier große Felsgruppen mit Bergblumen. Boden: heller Kalkstein (`#b7bcbb`). Form A.

**Am Anfang:** Zwischen den Felsen liegt nackte Erde.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Zwei, drei oder vier? | Enzian | Zwischen den Felsen blüht blauer Enzian. | eine Übung: Alle Lücken sind dicht voll Blüten. |
| Lang, kurz | Steinnelken | Zwischen den Felsen blühen rosa Steinnelken. | zwei Übungen: Je Übung ist die halbe Felsgruppe von Blüten überzogen. |
| Wo fällt der Schlag hin? | Trollblumen | Zwischen den Felsen blühen gelbe Trollblumen. | zwei Übungen: Je Übung ist die halbe Felsgruppe von Blüten überzogen. |
| Die zwei Schläge tippen | Alpenrosen | Zwischen den Felsen blühen rote Alpenrosen. | eine Übung: Alle Lücken sind dicht voll Blüten. |
| Alles gemischt | Wasserfall am Durchgang | vorher: Trockene Felsstufen. Danach: Ein Wasserfall fließt in ein blaues Becken. | – |

### 12. Kreuzgang (Thema „Dreiklang, Dur und Moll“)

Ein stiller Innenhof: ein rundes Beet in der Mitte, links und rechts ein Beet im Bogen. Statt der Mauer ein Säulengang. Boden: dunkle, blauviolette Steinplatten (`#8b8aa8`). Form B.

**Am Anfang:** In den drei Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Dur oder Moll? | Iris, links | Iris blüht blau. | zwei Übungen: Je Übung ist das halbe Beet ganz dicht. |
| Ziffern in Moll | Pfingstrosen, rechts | Pfingstrosen blühen weinrot. | zwei Übungen: Je Übung ist das halbe Beet ganz dicht. |
| Finde deinen Einsatzton | Lilien, in der Mitte | Lilien blühen weiß. | drei Übungen: Je Übung ist ein Drittel des Beets ganz dicht. |
| Alles gemischt | Säulenbogen | vorher: Der Bogen ist nackter Stein. Danach: Blauregen hängt in langen Trauben vom Bogen. | – |

### 13. Weinberg im Herbst (Thema „Deine Stimme im Chor“)

Vier lange Rebzeilen am Hang, eine je Station, wie die vier Stimmen im Chor. Boden: rostrote Erde (`#a9573a`). Form C.

**Am Anfang:** Nur Pfähle, Drähte und kahle Rebstöcke.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Den Ton behalten | Erste Zeile | Das Laub leuchtet gelb, dazwischen hängen einige blaue Trauben. | zwei Übungen: Je Übung hängt eine Seite der Treppe voll großer blauer Trauben. |
| Woher kommt mein Ton? | Zweite Zeile | Das Laub leuchtet orange, dazwischen hängen einige helle Trauben. | zwei Übungen: Je Übung hängt eine Seite der Treppe voll großer heller Trauben. |
| Hörst du deine Stimme? | Dritte Zeile | Das Laub leuchtet gelb, dazwischen hängen einige rote Trauben. | zwei Übungen: Je Übung hängt eine Seite der Treppe voll großer roter Trauben. |
| Spannung oder Ruhe? | Vierte Zeile | Das Laub leuchtet orange, dazwischen hängen einige blaue Trauben. | drei Übungen: Je Übung hängt ein Drittel der Zeile voll großer blauer Trauben. |
| Alles gemischt | Weinlaube | vorher: Ein kahles Holzgerüst über dem Weg. Danach: Rotes Laub und Trauben bedecken die Laube. | – |

### 14. Abendgarten (Thema „Ein neues Lied“)

Es dämmert. Alles ist dunkelblau, nur die Blüten leuchten. Boden: dunkles Abendblau (`#4f6089`). Form A.

**Am Anfang:** Die Beete sind leer, die Laternen sind aus.

| Station | Was | Nach der Pflicht | Durch Freiwilliges |
|---|---|---|---|
| Erst schauen | Nachtkerzen | Nachtkerzen leuchten gelb. | eine Übung: Das ganze Beet ist dicht voll gelber Blüten. |
| Erst der Rhythmus | Mondwinden | Am Rankgerüst öffnen sich große weiße Blüten. | zwei Übungen: Je Übung ist das halbe Gerüst ganz von Blüten bedeckt. |
| Still lesen | Farne und Glühwürmchen | Große hellgrüne Farne füllen das Beet. | drei Übungen: Je Übung leuchtet ein Schwarm goldener Glühwürmchen über den Farnen. |
| Alles gemischt | Laternen am Weg | vorher: Alle Laternen sind dunkel. Danach: Die Laternen gehen an und beleuchten den Weg zur Kapelle. | – |

### Ziel: Kapelle

Sie steht am Ende vor dem Abendhimmel. **Am Anfang:** Die Fenster sind dunkel, die Tür ist zu. **Pflicht:** Sind alle 14 Bereiche geschafft, leuchten die Fenster, die Tür steht offen, und die Glocke läutet. **Freiwillig:** Sind auch alle 92 freiwilligen Übungen geschafft, blühen Kletterrosen rund um die Tür.
<!-- Liste: Ende -->

## 6. Wie es nach Daniels Wahl weitergeht

1. Daniel legt die Liste oben fest.
2. Drei Zeichenstile desselben Bereichs in endgültiger Qualität (das meinte Daniel mit „drei Varianten“), Daniel wählt.
3. Bausteine der übrigen Bereiche malen: 47 Beete und 14 Abschlüsse, dazu die Kapelle. Daniel sieht sie auf einer Seite, bevor sie in den Garten kommen.
4. Den Garten in die App einbauen: erster Reiter, nur die sichtbaren Bereiche laden, „Weiter“, Gießkanne für die Pflege, Gartenplan. Die Liste bleibt erreichbar.
5. Prüfen: echtes Handy, Dateigröße je Bereich höchstens etwa 450 KB, Zustand auch ohne Farbe erkennbar.
6. Die alten Gartenbilder aus dem Repository nehmen und in ARCHIV.md vermerken.

**Nicht geprüft:** iPhone, schwache Handys, wie der ganze Garten beim Scrollen wirkt. Gemalt ist bisher nur der Rosengarten.
