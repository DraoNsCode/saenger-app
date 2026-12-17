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
- **Es blüht schon nach der Pflicht.** Im alten Garten war ein geschafftes Beet nur grün, erst Freiwilliges brachte Blüten. Das war ein Grund für das viele Grün. Jetzt hat ein Beet nur zwei Zustände: leer und voll in Blüte.
- **Freiwilliges bringt eigene kleine Bilder** (Daniel, 17.12.2026), kein volleres Beet: je Übung ein Tier, dazu etwas Großes, wenn im Bereich alles geschafft ist.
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

1. **Ein Baustein, ein Bild, alle Zustände.** Die KI malt denselben Baustein untereinander, leer und in voller Blüte (in den Proben dreimal, mit einem Zustand dazwischen, der seit Daniels Idee mit den Tieren wegfällt). Weil alles in einem Bild entsteht, stimmen Einfassung, Größe, Licht und Blickwinkel überein. Dauer etwa zehn Sekunden.
2. **Kräftige Grundfarbe statt Weiß.** Gemalt wird auf Blau (bei Wasser auf Orange). So lässt sich alles per Rechnung sauber ausschneiden, auch heller Stein, und der Schatten wird durchsichtig. Auf hellbraunem Grund gingen die Steine verloren.
3. **Boden und Weg rechnet der Code** aus einem einzigen KI-Bild. Der gemalte Weg darin wird abgerollt und in überall gleicher Breite auf die eigene Kurve gelegt, der Grund bekommt die Farbe des Bereichs. Es gibt keine Nähte, weil jede Grenze eine Mauer mit Durchgang ist.
4. **Die App setzt zusammen.** Boden, Beet im passenden Zustand, Steine und Namen liegen als einzelne Teile übereinander. Eine neue Station ist ein neues Teil.
5. **Für besondere Anlagen das Netz** (Daniels erste Idee): Der Code zeichnet die Umrisse, die KI malt dasselbe Netz dreimal aus. Die Zustände passen dann Punkt für Punkt.

Werkzeuge in `garten/bau/`: `schneiden.py` (Bausteine), `tiere.py` (Tiere und andere einzelne Dinge), `boden.py` (Boden und Weg), `baender.py` (Bänder, Treppe, Mauer), `rondell.py` (Anlage aus dem Netz), `blaetter.json` und `bereiche.json` (Maße), `eingaben.json` (Texte für die KI), `blatt/` (KI-Bilder), `teile/` (fertige Teile).

**Was schon schiefging und wie es geht:** „Cherry trees“ am Anfang des Textes ergab drei voll blühende Bäume. Zuerst das Wachstum, dann die Pflanze beschreiben („a growth chart …, top: a leafless winter tree …“), dann klappt es. Reine Farbflächen sperrt der Filter des Bilddienstes.

## 4. Drei Varianten für den Rosengarten

| | A: Einzelne Beete am Weg | B: Ein großes Schmuckbild | C: Breite Blütenbänder |
|---|---|---|---|
| Idee | jede Station ein eigenes Beet, geschwungener Weg | der Bereich ist eine Anlage um einen Brunnen | jede Station ein Streifen über die ganze Breite, Weg als Treppe |
| Dafür | passt für jeden Bereich, Fortschritt sofort sichtbar, einzeln austauschbar | stärkstes Gesamtbild, Zustände passen genau | am meisten Farbe, eindeutige Reihenfolge |
| Dagegen | viel freier Boden, am Anfang leer, weniger eine Anlage | eigenes Netz je Bereich, steiler von oben, Reihenfolge weniger klar, Gelb wechselt den Ton | am Anfang braune Streifen, kein geschwungener Weg, auf Dauer eintönig |
| Bilder | 4 | 3 und ein Netz | 4, dazu einmal die Treppe |
| Größe | 360 KB | 440 KB | 440 KB |

**Auffällig:** Nach der Pflicht sind die Beete in A und C noch ziemlich kahl, B blüht da schon kräftig. Das hat sich erledigt: Nach der Pflicht ist das Beet jetzt gleich voll.

**Empfehlung, von Daniel am 17.12.2026 angenommen („Du kannst mischen wie empfohlen.“):** mischen. Boden, Weg und Mauern sind gleich, deshalb passen die Formen in einen Garten. A als Grundform, C für Felder und Terrassen, B für wenige besondere Anlagen.

## 5. Was wann wächst

Vorschlag vom 17.12.2026, auf Daniels Wunsch: „Wir müssen das festlegen, bevor wir zeichnen.“ Daten in `garten/bau/liste.json`, geprüft gegen den Lernweg mit `node garten/bau/liste.mjs`.

**Grundregeln**

1. **Am Anfang** ist alles angelegt, aber leer oder kahl. Bereiche, die noch nicht frei sind, sehen genauso aus. Man sieht also von Anfang an den ganzen Garten in seinen Bodenfarben.
2. **Pflicht:** Ist die Pflichtstation geschafft, blüht das Beet sofort ganz voll in seiner Farbe. Es gibt nur diese zwei Zustände.
3. **Freiwillig** (Daniels Idee): Jede freiwillige Übung bringt ein kleines Tier an einen festen Platz bei seinem Beet. Es ist nur ein Zeichen und soll dem Beet nicht die Schau stehlen.
4. **Alles im Bereich geschafft** (Daniels Idee): Etwas Großes kommt dazu, etwa ein Rosenbogen oder ein Schuppen.
5. **Alles gemischt** schmückt den Durchgang zum nächsten Bereich. In den Anlagen der Form B kann es stattdessen die Mitte sein.
6. **Nichts verwelkt.** Steht etwas zum Wiederholen an, erscheint eine Gießkanne, das Beet bleibt, wie es ist.
7. **Später erscheinende Übungen** (fünf der 93): Ihr Tier kommt erst mit ihnen. Für das Große zählen sie nicht mit, sonst ließe sich der erste Bereich erst ab Thema 6 abschließen.

**Machbar?** Daniel: „Ich würde erst schauen, ob eine Änderung für jede Übung machbar ist.“ Ja. Für alle 93 freiwilligen Übungen reichen 28 verschiedene Tiere, dieselben kommen in mehreren Bereichen vor. Acht Tiere entstehen in einem einzigen KI-Bild und ließen sich beim ersten Versuch sauber ausschneiden (`garten/bau/blatt/probe-tiere.webp`). Im Rosengarten ausprobiert, auf Handygröße: leer, Pflicht, drei Tiere, dazu eine Bank, und zur Probe mit acht Tieren (`garten/bau/blatt/probe-tiere-im-garten.webp`). Auch mit acht bleiben die Beete die Hauptsache. Die Höchstzahl ist neun (Weinberg). Für die Beete spart es einen Zustand.

Gegenüber dem ersten Entwurf geändert: einige Bodenfarben, weil sich der Weg oder die Blüten kaum abhoben (vor allem Gemüsegarten, Kräutergarten, Kornfeld, Kreuzgang und Weinberg), und einige Pflanzen, für mehr Farbe und weniger Grün.

<!-- Liste: Anfang (aus garten/bau/liste.json) -->
### 1. Obstwiese im Frühling (Thema „Hoch und tief“)

Vier große Obstbäume, jeder in einem runden Beet. Boden: maigrüne Wiese (`#b5cc74`). Form A.

**Am Anfang:** Die Bäume sind kahl, unter ihnen liegt nackte Erde.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Höher, tiefer oder gleich? | Kirschbaum | Der Baum ist über und über voll weißer und zartrosa Blüten. | Nur ein Schritt Unterschied: Amsel<br>Drei Töne: Rotkehlchen |
| Schritt, Sprung oder gleich? | Apfelbaum | Der Baum ist voll kräftig rosa Blüten. | Mit Hilfslinien: Hase<br>Der größte Sprung: Igel |
| Welches Notenbild passt? | Birnbaum | Der Baum ist voll schneeweißer Blüten. | Vier und fünf Töne: Blaumeise<br>Nachsummen: Schmetterling<br>Mit Rhythmus: Biene (ab Thema 6) |
| Wo sind wir? | Pfirsichbaum | Der Baum ist voll leuchtend pinker Blüten. | Viele gleiche Töne: Eichhörnchen |
| Alles gemischt | Holzgatter | vorher: Das Gatter ist geschlossen und kahl. Danach: Das Gatter steht offen, darüber hängt ein Kranz aus Blüten. | – |

**Alles im Bereich geschafft:** Eine Schubkarre voller Blumen.

### 2. Klosterhof (Thema „Der Schlag“)

Ein warmer Hof mit großen, hellen Steinkübeln. Boden: ziegelrotes Pflaster (`#cd7f62`). Form A.

**Am Anfang:** An jeder Station steht ein einzelner Kübel mit nackter Erde.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Im Schlag bleiben | Geranien | Der Kübel quillt über von roten Geranien. | Acht Schläge Stille: Taube<br>Langsam: Spatz |
| Wie lang ist die Note? | Zitronenbaum | Im Kübel steht ein Zitronenbaum voller gelber Früchte. | Die Namen dazu: Schmetterling<br>Den Ton aushalten: Taube |
| Welcher Rhythmus erklingt? | Oleander | Der Oleander ist voll pinker Blüten. | Mit Pausen: Schwalbe<br>Längere Rhythmen: Katze |
| Rhythmus klopfen | Hortensien | Die Hortensie trägt große blaue Blütenbälle. | Mit Pausen: Spatz<br>Ohne hörbaren Schlag: Eidechse |
| Alles gemischt | Steinbogen | vorher: Der Bogen ist nackter Stein. Danach: Violette Klematis wächst über den ganzen Bogen. | – |

**Alles im Bereich geschafft:** Ein runder Tisch mit zwei Stühlen.

### 3. Gemüsegarten (Thema „Der Takt“)

Vier Beete mit Holzrahmen, jedes in einer kräftigen Farbe. Boden: braune Erde (`#b88a56`). Form A.

**Am Anfang:** In den Holzrahmen liegt nur dunkle Erde.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Dreier oder Vierer? | Rotkohl | Das Beet steht dicht voll violetter Kohlköpfe. | Nur die Melodie: Schnecke |
| Auf welchem Schlag? | Tomaten | An Stäben hängen viele rote Tomaten. | Mit Pausen: Marienkäfer<br>Zwei Takte: Amsel |
| Der Auftakt | Zucchini | Das Beet ist voll Zucchini mit großen gelben Blüten. | Auftakt mit zwei Noten: Biene<br>Auftakt mit Achteln: Igel (ab Thema 6) |
| Einsatz nach der Pause | Kürbisse | Zwischen den Ranken liegen große orange Kürbisse. | Einsatz mitten im Takt: Maus<br>Vier Takte Pause: Hase |
| Alles gemischt | Bohnenbogen | vorher: Ein Bogen aus kahlen Holzstangen. Danach: Feuerbohnen mit roten Blüten überwachsen den Bogen. | – |

**Alles im Bereich geschafft:** Ein Geräteschuppen.

### 4. Kräutergarten (Thema „Das Chorblatt“)

Ein großes Kräuterrad aus vier Beeten mit einem Baum in der Mitte. Boden: heller, kühler Kies (`#bccabd`). Form B.

**Am Anfang:** Das Rad ist angelegt, in den Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Mitlesen mit allen Stimmen | Kamille | Ein dichter Teppich aus Kamille blüht weiß und gelb. | Alle gleich laut: Schmetterling<br>Mitten im Lied dazukommen: Biene |
| Der Weg durchs Lied | Salbei | Ein dichter Teppich aus Salbei blüht violett. | Zurück zum Anfang oder zum Zeichen: Biene<br>Mit Coda: Rotkehlchen |
| Was bedeutet das Zeichen? | Thymian | Ein dichter Teppich aus Thymian blüht rosa. | Welches Zeichen hörst du?: Schnecke<br>Seltenere Zeichen: Marienkäfer |
| Andante oder Allegro? | Ringelblumen | Ein dichter Teppich aus Ringelblumen blüht orange. | Dolce oder maestoso?: Blaumeise |
| Alles gemischt | Holunderbaum in der Mitte | vorher: Der Baum ist kahl. Danach: Der Holunder ist voller großer weißer Blüten. | – |

**Alles im Bereich geschafft:** Ein kleines Gewächshaus aus Glas.

### 5. Kornfeld (Thema „Notennamen“)

Drei breite Felder übereinander, eine Treppe führt hindurch. Boden: helles Strohgelb (`#e9cf72`). Form C.

**Am Anfang:** Alle Felder sind frisch gepflügt und leer.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Der nächste Name | Kornblumen | Das ganze Feld ist blau von Kornblumen. | Auch Sprünge: Spatz |
| Wie heißt die Note? | Mohn | Das ganze Feld ist rot von Mohn. | Das ganze Notensystem: Schmetterling<br>Notenwörter: Marienkäfer<br>Note und Taste: Maus<br>Schwarze Tasten: Hase (ab Thema 9) |
| „Ab dem a, bitte“ | Weizen | Goldener Weizen steht hoch und dicht. | Mit allen vier Stimmen: Maus<br>Im anderen Schlüssel: Spatz |
| Alles gemischt | Feldtor | vorher: Ein schlichtes Tor aus Holz. Danach: Am Tor hängt ein Erntekranz, daneben stehen große Garben. | – |

**Alles im Bereich geschafft:** Ein Heuwagen.

### 6. Lavendelgarten (Thema „Achtel“)

Drei große, runde Blütenkissen. Boden: zartvioletter Kies (`#c3b3d9`). Form A.

**Am Anfang:** In den runden Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Eins und zwei und | Lavendel | Ein dichtes Kissen aus Lavendel blüht tiefviolett. | Mit Achtelpausen: Biene<br>Wann kommt der nächste Ton?: Schmetterling (ab Thema 8) |
| Welcher Rhythmus mit Achteln? | Schafgarbe | Ein dichtes Kissen aus Schafgarbe blüht leuchtend gelb. | Mit Achtelpausen: Biene<br>Welcher Schlag klang anders?: Igel |
| Achtel klopfen | Margeriten | Ein dichtes Kissen aus Margeriten blüht weiß. | Mit Pausen: Schmetterling<br>Ohne hörbaren Schlag: Marienkäfer |
| Alles gemischt | Bienenkörbe am Durchgang | vorher: Zwei leere Holzbänke. Danach: Auf den Bänken stehen große goldgelbe Bienenkörbe. | – |

**Alles im Bereich geschafft:** Eine weiße Gartenbank.

### 7. Sonnenblumen-Terrassen (Thema „Grundton und Ziffern“)

Drei Stufen am Hang. Von Stufe zu Stufe werden die Blumen höher. Boden: dunkles Ocker (`#c58040`). Form C.

**Am Anfang:** Die Stufen sind gemauert, aber leer.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Welche Ziffer? | Kapuzinerkresse | Orange Blüten bedecken die erste Stufe und hängen über die Mauer. | Eine ganze Zeile: Schnecke |
| Ziffern hören | Dahlien | Halbhohe dunkelrote Dahlien füllen die zweite Stufe. | Von 1 bis 5: Schmetterling<br>Alle Ziffern: Eidechse |
| Stimmt die Melodie? | Sonnenblumen | Hohe Sonnenblumen füllen die dritte Stufe. | Knapp daneben: Blaumeise<br>Längere Zeile: Spatz<br>Mit Sprüngen: Eichhörnchen (ab Thema 10) |
| Alles gemischt | Pergola | vorher: Kahle Holzbalken über dem Weg. Danach: Leuchtend blaue Prunkwinden bedecken die Pergola. | – |

**Alles im Bereich geschafft:** Eine große Vogelscheuche.

### 8. Rosengarten (Thema „Punkt und Bogen“)

Drei Rosenbeete um einen Brunnen. Boden: altrosa Kies (`#dfaa9c`). Form B.

**Am Anfang:** Die Beete sind leer, der Brunnen ist trocken.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Gerade oder punktiert? | Rote Rosen | Das Beet ist dicht voll roter Rosen. | Mit Haltebogen: Rotkehlchen |
| Punktiert klopfen | Gelbe Rosen | Das Beet ist dicht voll gelber Rosen. | Ohne hörbaren Schlag: Igel |
| Halten oder binden? | Rosa Rosen | Das Beet ist dicht voll rosa Rosen. | Wie viele Töne auf dieser Silbe?: Schmetterling |
| Alles gemischt | Brunnen in der Mitte | vorher: Der Brunnen ist trocken. Danach: Das Becken ist voll, das Wasser sprudelt. | – |

**Alles im Bereich geschafft:** Ein Rosenbogen.

### 9. Heckengarten (Thema „Halbton, Kreuz und Be“)

Drei große geschnittene Hecken, jede in einer anderen Form. Boden: sattgrüner Rasen (`#86ab5c`). Form A.

**Am Anfang:** Man sieht nur kahle Äste, schon in der Form der Hecke.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Ganzton oder Halbton? | Die Kugel | Eine dichte grüne Kugel, übersät mit pinken Blüten. | Nur ein Schritt: Amsel<br>Wo war der kleine Schritt?: Eichhörnchen |
| Wie heißt die Note jetzt? | Der Kegel | Ein hoher grüner Kegel, übersät mit weißen Blüten. | Mit Auflösungszeichen: Blaumeise<br>Mit oder ohne Vorzeichen?: Igel |
| Welche Noten ändern sich? | Die Spirale | Eine grüne Spirale, übersät mit violetten Blüten. | Mehrere Vorzeichen: Hase<br>Gilt es hier noch?: Rotkehlchen |
| Alles gemischt | Heckentor | vorher: Kahle Zweige über dem Weg. Danach: Ein dichtes Tor mit weißen Blüten, davor glänzt eine goldene Sonnenuhr. | – |

**Alles im Bereich geschafft:** Ein runder Pavillon.

### 10. Seerosenteich (Thema „Sprünge“)

Der Weg führt auf großen Trittsteinen über das Wasser. Boden: blaues Wasser (`#5fa8c0`). Form A.

**Am Anfang:** Auf dem Wasser schwimmen nur ein paar kleine grüne Blätter.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Wie groß ist der Sprung? | Weiße Seerosen | Viele große Blätter mit weißen Blüten schwimmen auf dem Wasser. | Bis zur Oktave: Frosch<br>Große und kleine Terz: Libelle |
| Von welcher Ziffer zu welcher? | Rosa Seerosen | Viele große Blätter mit rosa Blüten schwimmen auf dem Wasser. | Abwärts: Ente<br>Finde den Sprung: Entenküken |
| Welcher Sprung war das? | Gelbe Seerosen | Viele große Blätter mit gelben Blüten schwimmen auf dem Wasser. | Nicht nur von der 1: Goldfisch<br>Bis zur Oktave: Libelle<br>Sprünge singen: Frosch |
| Alles gemischt | Holzbrücke | vorher: Eine schlichte Brücke aus Holz. Danach: Am Geländer hängen Kästen voller roter Blumen. | – |

**Alles im Bereich geschafft:** Ein Ruderboot.

### 11. Steingarten am Bach (Thema „Schnelle Noten und 6/8-Takt“)

Vier große Felsgruppen mit Bergblumen. Boden: heller Kalkstein (`#b7bcbb`). Form A.

**Am Anfang:** Zwischen den Felsen liegt nackte Erde.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Zwei, drei oder vier? | Enzian | Alle Lücken zwischen den Felsen sind voll blauem Enzian. | Wechsel im Takt: Eidechse |
| Lang, kurz | Steinnelken | Rosa Steinnelken überziehen die Felsen. | Schnelle Noten klopfen: Schmetterling<br>Gegen den Schlag: Bachstelze |
| Wo fällt der Schlag hin? | Trollblumen | Gelbe Trollblumen überziehen die Felsen. | Mit langen Noten: Biene<br>Andere Taktarten: Eidechse |
| Die zwei Schläge tippen | Alpenrosen | Rote Alpenrosen überziehen die Felsen. | Den Rhythmus klopfen: Murmeltier |
| Alles gemischt | Wasserfall am Durchgang | vorher: Trockene Felsstufen. Danach: Ein Wasserfall fließt in ein blaues Becken. | – |

**Alles im Bereich geschafft:** Eine kleine Mühle mit Wasserrad.

### 12. Kreuzgang (Thema „Dreiklang, Dur und Moll“)

Ein stiller Innenhof: ein rundes Beet in der Mitte, links und rechts ein Beet im Bogen. Statt der Mauer ein Säulengang. Boden: dunkle, blauviolette Steinplatten (`#8b8aa8`). Form B.

**Am Anfang:** In den drei Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Dur oder Moll? | Iris, links | Das Beet ist dicht voll blauer Iris. | Nur der Klang: Taube<br>Klingt die Zeile nach Dur oder Moll?: Spatz |
| Ziffern in Moll | Pfingstrosen, rechts | Das Beet ist dicht voll weinroter Pfingstrosen. | Von 1 bis 5 in Moll: Katze<br>In Moll singen: Taube |
| Finde deinen Einsatzton | Lilien, in der Mitte | Das Beet ist dicht voll weißer Lilien. | Nur der Akkord: Amsel<br>Nur die 1: Schwalbe<br>Den Einsatzton summen: Schmetterling |
| Alles gemischt | Säulenbogen | vorher: Der Bogen ist nackter Stein. Danach: Blauregen hängt in langen Trauben vom Bogen. | – |

**Alles im Bereich geschafft:** Eine große Glocke in einem Holzgestell.

### 13. Weinberg im Herbst (Thema „Deine Stimme im Chor“)

Vier lange Rebzeilen am Hang, eine je Station, wie die vier Stimmen im Chor. Boden: rostrote Erde (`#a9573a`). Form C.

**Am Anfang:** Nur Pfähle, Drähte und kahle Rebstöcke.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Den Ton behalten | Erste Zeile | Gelbes Laub, dazwischen viele große blaue Trauben. | Längere Ablenkung: Amsel<br>Den Ton summen: Igel |
| Woher kommt mein Ton? | Zweite Zeile | Oranges Laub, dazwischen viele große helle Trauben. | Ohne Namen: Spatz<br>Der Nachbarton: Fuchs |
| Hörst du deine Stimme? | Dritte Zeile | Gelbes Laub, dazwischen viele große rote Trauben. | Alle gleich laut: Rotkehlchen<br>Welche Stimme war es?: Eichhörnchen |
| Spannung oder Ruhe? | Vierte Zeile | Oranges Laub, dazwischen viele große blaue Trauben. | Mit vier Stimmen: Hase<br>Genau gleich?: Amsel<br>Ruhig oder flatternd?: Maus |
| Alles gemischt | Weinlaube | vorher: Ein kahles Holzgerüst über dem Weg. Danach: Rotes Laub und Trauben bedecken die Laube. | – |

**Alles im Bereich geschafft:** Ein Wagen voller Körbe mit Trauben.

### 14. Abendgarten (Thema „Ein neues Lied“)

Es dämmert. Alles ist dunkelblau, nur die Blüten leuchten. Boden: dunkles Abendblau (`#4f6089`). Form A.

**Am Anfang:** Die Beete sind leer, die Laternen sind aus.

| Station | Was | Nach der Pflicht | Je freiwilliger Übung ein Tier |
|---|---|---|---|
| Erst schauen | Nachtkerzen | Das Beet ist dicht voll leuchtend gelber Nachtkerzen. | Mit allen vier Stimmen: Nachtfalter |
| Erst der Rhythmus | Mondwinden | Das Rankgerüst ist voll großer weißer Blüten. | Mit schnellen Noten: Eule<br>Ohne hörbaren Schlag: Nachtfalter |
| Still lesen | Farne | Große hellgrüne Farne füllen das Beet. | Die zweite Hälfte fehlt: Glühwürmchen<br>Nur der erste Ton: Igel<br>Den letzten Ton summen: Fledermaus |
| Alles gemischt | Laternen am Weg | vorher: Alle Laternen sind dunkel. Danach: Die Laternen gehen an und beleuchten den Weg zur Kapelle. | – |

**Alles im Bereich geschafft:** Eine Gartenlaube mit warmem Licht.

### Ziel: Kapelle

Sie steht am Ende vor dem Abendhimmel. **Am Anfang:** Die Fenster sind dunkel, die Tür ist zu. **Pflicht:** Sind alle 14 Bereiche geschafft, leuchten die Fenster, die Tür steht offen, und die Glocke läutet. **Freiwillig:** Sind auch alle 93 freiwilligen Übungen geschafft, blühen Kletterrosen rund um die Tür, und weiße Tauben sitzen auf dem Dach.
<!-- Liste: Ende -->

## 6. Wie es nach Daniels Wahl weitergeht

1. Daniel legt die Liste oben fest.
2. Drei Zeichenstile desselben Bereichs in endgültiger Qualität (das meinte Daniel mit „drei Varianten“), Daniel wählt.
3. Bausteine der übrigen Bereiche malen: 48 Beete und 14 Abschlüsse in je zwei Zuständen, 14 große Stücke und 28 Tiere in je einem, dazu die Kapelle. Daniel sieht sie auf einer Seite, bevor sie in den Garten kommen.
4. Den Garten in die App einbauen: erster Reiter, nur die sichtbaren Bereiche laden, „Weiter“, Gießkanne für die Pflege, Gartenplan. Die Liste bleibt erreichbar.
5. Prüfen: echtes Handy, Dateigröße je Bereich höchstens etwa 450 KB, Zustand auch ohne Farbe erkennbar.
6. Die alten Gartenbilder aus dem Repository nehmen und in ARCHIV.md vermerken.

**Nicht geprüft:** iPhone, schwache Handys, wie der ganze Garten beim Scrollen wirkt. Gemalt ist bisher nur der Rosengarten.
