# Garten neu: Plan und Vorgehen (Vorschlag)

Vorschlag von Claude, 17.12.2026, zu Daniels Auftrag vom selben Tag (ENTSCHEIDUNGEN.md, „Neuer Lernweg eingebaut, Garten neu planen und zeichnen“). Nichts hier ist entschieden, solange es nicht in ENTSCHEIDUNGEN.md steht.

**Zum Ansehen:** `geruest/garten-varianten.html` zeigt einen Bereich, den Rosengarten, in drei fertig gemalten Varianten, in jedem Zustand und in echter Größe. `geruest/garten-stile.html` zeigt Rosengarten und Seerosenteich in drei Zeichenstilen. **`geruest/garten-teich.html` zeigt den Seerosenteich nach dem neuen Vorgehen** (Abschnitt 3), neben dem Bild, das Daniel als Maßstab genannt hat. **`geruest/garten-rosen.html` zeigt den Rosengarten auf demselben Weg** (22.12.2026). **`geruest/garten-drei.html` zeigt Rosengarten, Heckengarten und Seerosenteich als einen durchgehenden Garten** (22.12.2026).

## 1. Was der neue Garten anders machen soll

Aus Daniels Auftrag:

- Stil und Perspektive des bisherigen Gartens bleiben: gemaltes Bilderbuch, schräg von oben.
- Die erarbeiteten Beete sollen im Mittelpunkt stehen. Bisher gingen sie zwischen vielen kleinen Details unter.
- Weniger Grün. Beim Scrollen soll jeder Bereich hervorstechen.
- Verschiedene Bereiche mit eigenem Charakter und eigener Farbe. Die Kapelle bleibt am Ende.

Daraus folgt (Claudes Wahl):

- **Die Bodenfarbe trägt den Bereich.** Nachbarn unterscheiden sich stark. Grün ist nur noch in zwei von 14 Bereichen die Grundfarbe.
- **Belebter Boden, ruhig gemalt.** Ufer, Steine, Schilf und Schatten gehören dazu, aber ohne eigene Blüten, damit die Beete auffallen. Die frühere Regel „keine Kulisse“ ist verworfen: Daniel fand den Untergrund „sehr leer und leblos“ (17.12.2026).
- **Es blüht schon nach der Pflicht.** Im alten Garten war ein geschafftes Beet nur grün, erst Freiwilliges brachte Blüten. Das war ein Grund für das viele Grün. Jetzt hat ein Beet nur zwei Zustände: leer und voll in Blüte.
- **Freiwilliges bringt eigene kleine Bilder** (Daniel, 17.12.2026), kein volleres Beet: je Übung ein kleines Tier oder einen Gegenstand, dazu etwas Großes, wenn im Bereich alles geschafft ist.
- **Der gemischte Abschluss ist ein eigenes Bauwerk**, meist das Tor in den nächsten Bereich. Es hat zwei Zustände.

## 2. Bewertung der bisherigen Wege

Neu bewertet am 17.12.2026, nachdem Daniel die zusammengesetzten Bilder abgelehnt hatte. Die erste Bewertung sah nur auf Aufwand und Nähte, nicht darauf, welche Bilder gut aussahen. Deshalb führte sie zum falschen Vorgehen.

| Weg | Sieht es gut aus? | Stimmen Lage und Größe? | Lehre |
|---|---|---|---|
| Ein Bild je Bereich, Beete per Bildbearbeitung (26.11. bis 07.12.2026) | ja, das Probebild wirkt rund und lebendig | nein, jede Bearbeitung malt alles neu, Bereiche passen nicht zusammen | das Bild am Stück malen, aber nie die Bearbeitung der Bearbeitung nehmen |
| Gartenräume auf Papier, Ideogram (10. und 11.12.2026) | nein, statisch | nein | keine getrennten Stücke |
| Lageplan, den die KI ausmalt (11. bis 15.12.2026) | mäßig, leerer Boden | ja | eine gerechnete Vorgabe hält Lage und Größe, aber wo sie nichts vorgibt, bleibt es leer |
| Grund und einzelne Bausteine (15. bis 17.12.2026) | nein, Bausteine wirken aufgesetzt | ja | Licht, Schatten und Spiegelung entstehen nur, wenn alles zusammen gemalt wird |
| Gerechnetes Höhenbild, streng ausgemalt (17.12.2026) | nein, fleckig | ja | je strenger die Vorgabe beim Malen, desto fleckiger |
| **Vorgabe nur für die Anlage, danach frei gemalt (17.12.2026)** | nahe am Maßstab | ja | das neue Vorgehen |

**Ist es sinnvoll, alles aus Bausteinen zu bauen? (Daniels Frage)** Nein. Boden, Wasser, Weg, Brücke, Mauer und Steine ändern sich nie und gehören fest ins gemalte Bild. Als eigene Ebene bleibt nur, was durch Üben dazukommt. Auch das wird im Bild gemalt und danach herausgelöst, nicht einzeln gemalt und aufgesetzt. Bei der Brücke sind nur die Blumen am Geländer eine Ebene.

## 3. Neues Vorgehen

Erprobt am Seerosenteich (17.12.2026, Daniel am 22.12.2026 auf „Trifft die Malerei jetzt?“: „Ja, Rosengarten malen“) und am Rosengarten (22.12.2026). Werkzeuge in `garten/bau/`, je Bereich ein Paar: `teich_grund.py` und `teich_zustand.py`, `rosen_grund.py`, `rosen_grund2.py` und `rosen_zustand.py`.

1. **Anlage.** `vorgabe.py` rechnet ein Höhenbild: wo Weg, Brücke, Mauer und Beete liegen und wie groß sie sind. Die KI malt es streng aus. Lage und Größe stimmen, die Malerei ist noch fleckig.
2. **Grundlage.** `teich_grund.py` glättet die Flecken, ordnet die Pflanzen und gleicht die Farben an das beste Bild an. Das Ergebnis ist nur eine grobe Unterlage.
3. **Frei malen.** Die KI malt über die Unterlage, ohne strenge Vorgabe (Stärke 0,6 bis 0,7). So entsteht die ruhige Malerei, und die Anlage bleibt.
4. **Was wächst.** `teich_zustand.py vorlagen` setzt ins fertige Bild grob hinein, was dazukommt (Enten, Boot, Blumen), und nimmt in einer zweiten Fassung die Seerosen heraus. Die KI übermalt beides leicht (0,5). Ringe, Schatten und Licht entstehen dabei von selbst.
5. **Nur das Geänderte übernehmen.** `teich_zustand.py ebenen` schneidet die geänderten Stellen mit weichem Rand heraus. Das gute Bild bleibt überall sonst unberührt. Die App blendet die Stellen ein.

Seerosenteich: Grundbild und 12 Ebenen, zusammen rund 360 KB. Rosengarten: Grundbild und 8 Ebenen, zusammen rund 400 KB. Text und Einstellungen stehen im Skill `garten-grafik`.

**Beim Rosengarten dazugelernt:** Leere Beete wischt die KI im ganzen Bild glatt. Kleine Rosenstöcke, Tiere und Brunnenwasser gelingen nur in vergrößerten Ausschnitten. Größere Dinge wie Bogen und Kugel dagegen im ganzen Bild übermalen lassen: Im Ausschnitt gemalt wirkten sie aufgesetzt (Daniel, 22.12.2026). Die Anlage brauchte zwei Runden Unterlage, weil zuerst zu viel Rasen im Bild war.

**Noch nicht erprobt:** der Übergang zwischen zwei Bereichen, ein iPhone.

Die Werkzeuge des verworfenen Baukastens (`schneiden.py`, `kleines.py`, `boden.py`, `baender.py`, `rondell.py`, `stile.py`) gehören zu den Seiten `garten-varianten.html` und `garten-stile.html`. Einzelne Dinge daraus, etwa Ente, Frosch und Boot, dienen als grobe Vorlage in Schritt 4.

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
3. **Freiwillig** (Daniels Idee): Jede freiwillige Übung bringt ein kleines Bild an einen festen Platz bei ihrem Beet. Es ist nur ein Zeichen, das Beet bleibt die Hauptsache.
4. **Alles im Bereich geschafft** (Daniels Idee, die 14 großen Stücke von ihm am 17.12.2026 für gut befunden): Etwas Großes kommt dazu, etwa ein Rosenbogen oder ein Schuppen.
5. **Alles gemischt** schmückt den Durchgang zum nächsten Bereich. In den Anlagen der Form B kann es stattdessen die Mitte sein.
6. **Nichts verwelkt.** Steht etwas zum Wiederholen an, erscheint eine Gießkanne, das Beet bleibt, wie es ist.
7. **Später erscheinende Übungen** (fünf der 93): Ihr Bild kommt erst mit ihnen. Für das Große zählen sie nicht mit, sonst ließe sich der erste Bereich erst ab Thema 6 abschließen.

**Kleine Bilder:** Je Bereich gibt es nur zwei, ein Tier und einen Gegenstand, im Wechsel (Vorschlag nach Daniels Rückmeldung vom 17.12.2026: „Du kannst auch pro Level 1-3 Tiere nehmen und diese mehrmals verwenden. Außerdem überlege, ob du statt Tieren auch noch andere Details einbauen kannst.“). Das wirkt ruhiger als lauter verschiedene Tiere, und jeder Bereich bekommt sein eigenes Paar. Alle 28 sind als Probe gemalt und ausgeschnitten (`garten/bau/teile/klein-*.webp`, zusammen etwa 240 KB) und heben sich von ihrem Boden ab. Verworfen: Strohballen (geht im gelben Kornfeld unter) und Katze im Klosterhof (orange auf ziegelrot, sie sitzt jetzt im Kreuzgang). Probe im Rosengarten in Handygröße, auch mit neun Stück, der Höchstzahl im Weinberg: `garten/bau/blatt/probe-kleines-im-garten.webp`. Im gewählten Zeichenstil werden sie noch einmal gemalt.

Gegenüber dem ersten Entwurf geändert: einige Bodenfarben, weil sich der Weg oder die Blüten kaum abhoben (vor allem Gemüsegarten, Kräutergarten, Kornfeld, Kreuzgang und Weinberg), und einige Pflanzen, für mehr Farbe und weniger Grün.

<!-- Liste: Anfang (aus garten/bau/liste.json) -->
### 1. Obstwiese im Frühling (Thema „Hoch und tief“)

Vier große Obstbäume, jeder in einem runden Beet. Boden: maigrüne Wiese (`#b5cc74`). Form A.

**Am Anfang:** Die Bäume sind kahl, unter ihnen liegt nackte Erde.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Höher, tiefer oder gleich? | Kirschbaum | Der Baum ist über und über voll weißer und zartrosa Blüten. | Nur ein Schritt Unterschied: Amsel<br>Drei Töne: Vogelhaus |
| Schritt, Sprung oder gleich? | Apfelbaum | Der Baum ist voll kräftig rosa Blüten. | Mit Hilfslinien: Amsel<br>Der größte Sprung: Vogelhaus |
| Welches Notenbild passt? | Birnbaum | Der Baum ist voll schneeweißer Blüten. | Vier und fünf Töne: Amsel<br>Nachsummen: Vogelhaus<br>Mit Rhythmus: Amsel (ab Thema 6) |
| Wo sind wir? | Pfirsichbaum | Der Baum ist voll leuchtend pinker Blüten. | Viele gleiche Töne: Vogelhaus |
| Alles gemischt | Holzgatter | vorher: Das Gatter ist geschlossen und kahl. Danach: Das Gatter steht offen, darüber hängt ein Kranz aus Blüten. | – |

**Kleine Bilder:** Amsel und Vogelhaus, im Wechsel.

**Alles im Bereich geschafft:** Eine Schubkarre voller Blumen.

### 2. Klosterhof (Thema „Der Schlag“)

Ein warmer Hof mit großen, hellen Steinkübeln. Boden: ziegelrotes Pflaster (`#cd7f62`). Form A.

**Am Anfang:** An jeder Station steht ein einzelner Kübel mit nackter Erde.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Im Schlag bleiben | Geranien | Der Kübel quillt über von roten Geranien. | Acht Schläge Stille: Weiße Taube<br>Langsam: Blauer Krug |
| Wie lang ist die Note? | Zitronenbaum | Im Kübel steht ein Zitronenbaum voller gelber Früchte. | Die Namen dazu: Weiße Taube<br>Den Ton aushalten: Blauer Krug |
| Welcher Rhythmus erklingt? | Oleander | Der Oleander ist voll pinker Blüten. | Mit Pausen: Weiße Taube<br>Längere Rhythmen: Blauer Krug |
| Rhythmus klopfen | Hortensien | Die Hortensie trägt große blaue Blütenbälle. | Mit Pausen: Weiße Taube<br>Ohne hörbaren Schlag: Blauer Krug |
| Alles gemischt | Steinbogen | vorher: Der Bogen ist nackter Stein. Danach: Violette Klematis wächst über den ganzen Bogen. | – |

**Kleine Bilder:** Weiße Taube und Blauer Krug, im Wechsel.

**Alles im Bereich geschafft:** Ein runder Tisch mit zwei Stühlen.

### 3. Gemüsegarten (Thema „Der Takt“)

Vier Beete mit Holzrahmen, jedes in einer kräftigen Farbe. Boden: braune Erde (`#b88a56`). Form A.

**Am Anfang:** In den Holzrahmen liegt nur dunkle Erde.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Dreier oder Vierer? | Rotkohl | Das Beet steht dicht voll violetter Kohlköpfe. | Nur die Melodie: Huhn |
| Auf welchem Schlag? | Tomaten | An Stäben hängen viele rote Tomaten. | Mit Pausen: Korb mit Möhren<br>Zwei Takte: Huhn |
| Der Auftakt | Zucchini | Das Beet ist voll Zucchini mit großen gelben Blüten. | Auftakt mit zwei Noten: Korb mit Möhren<br>Auftakt mit Achteln: Huhn (ab Thema 6) |
| Einsatz nach der Pause | Kürbisse | Zwischen den Ranken liegen große orange Kürbisse. | Einsatz mitten im Takt: Korb mit Möhren<br>Vier Takte Pause: Huhn |
| Alles gemischt | Bohnenbogen | vorher: Ein Bogen aus kahlen Holzstangen. Danach: Feuerbohnen mit roten Blüten überwachsen den Bogen. | – |

**Kleine Bilder:** Huhn und Korb mit Möhren, im Wechsel.

**Alles im Bereich geschafft:** Ein Geräteschuppen.

### 4. Kräutergarten (Thema „Das Chorblatt“)

Ein großes Kräuterrad aus vier Beeten mit einem Baum in der Mitte. Boden: heller, kühler Kies (`#bccabd`). Form B.

**Am Anfang:** Das Rad ist angelegt, in den Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Mitlesen mit allen Stimmen | Kamille | Ein dichter Teppich aus Kamille blüht weiß und gelb. | Alle gleich laut: Blaumeise<br>Mitten im Lied dazukommen: Topf mit Kräutern |
| Der Weg durchs Lied | Salbei | Ein dichter Teppich aus Salbei blüht violett. | Zurück zum Anfang oder zum Zeichen: Blaumeise<br>Mit Coda: Topf mit Kräutern |
| Was bedeutet das Zeichen? | Thymian | Ein dichter Teppich aus Thymian blüht rosa. | Welches Zeichen hörst du?: Blaumeise<br>Seltenere Zeichen: Topf mit Kräutern |
| Andante oder Allegro? | Ringelblumen | Ein dichter Teppich aus Ringelblumen blüht orange. | Dolce oder maestoso?: Blaumeise |
| Alles gemischt | Holunderbaum in der Mitte | vorher: Der Baum ist kahl. Danach: Der Holunder ist voller großer weißer Blüten. | – |

**Kleine Bilder:** Blaumeise und Topf mit Kräutern, im Wechsel.

**Alles im Bereich geschafft:** Ein kleines Gewächshaus aus Glas.

### 5. Kornfeld (Thema „Notennamen“)

Drei breite Felder übereinander, eine Treppe führt hindurch. Boden: helles Strohgelb (`#e9cf72`). Form C.

**Am Anfang:** Alle Felder sind frisch gepflügt und leer.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Der nächste Name | Kornblumen | Das ganze Feld ist blau von Kornblumen. | Auch Sprünge: Hase |
| Wie heißt die Note? | Mohn | Das ganze Feld ist rot von Mohn. | Das ganze Notensystem: Picknickkorb<br>Notenwörter: Hase<br>Note und Taste: Picknickkorb<br>Schwarze Tasten: Hase (ab Thema 9) |
| „Ab dem a, bitte“ | Weizen | Goldener Weizen steht hoch und dicht. | Mit allen vier Stimmen: Picknickkorb<br>Im anderen Schlüssel: Hase |
| Alles gemischt | Feldtor | vorher: Ein schlichtes Tor aus Holz. Danach: Am Tor hängt ein Erntekranz, daneben stehen große Garben. | – |

**Kleine Bilder:** Hase und Picknickkorb, im Wechsel.

**Alles im Bereich geschafft:** Ein Heuwagen.

### 6. Lavendelgarten (Thema „Achtel“)

Drei große, runde Blütenkissen. Boden: zartvioletter Kies (`#c3b3d9`). Form A.

**Am Anfang:** In den runden Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Eins und zwei und | Lavendel | Ein dichtes Kissen aus Lavendel blüht tiefviolett. | Mit Achtelpausen: Schmetterling<br>Wann kommt der nächste Ton?: Strohhut (ab Thema 8) |
| Welcher Rhythmus mit Achteln? | Schafgarbe | Ein dichtes Kissen aus Schafgarbe blüht leuchtend gelb. | Mit Achtelpausen: Schmetterling<br>Welcher Schlag klang anders?: Strohhut |
| Achtel klopfen | Margeriten | Ein dichtes Kissen aus Margeriten blüht weiß. | Mit Pausen: Schmetterling<br>Ohne hörbaren Schlag: Strohhut |
| Alles gemischt | Bienenkörbe am Durchgang | vorher: Zwei leere Holzbänke. Danach: Auf den Bänken stehen große goldgelbe Bienenkörbe. | – |

**Kleine Bilder:** Schmetterling und Strohhut, im Wechsel.

**Alles im Bereich geschafft:** Eine weiße Gartenbank.

### 7. Sonnenblumen-Terrassen (Thema „Grundton und Ziffern“)

Drei Stufen am Hang. Von Stufe zu Stufe werden die Blumen höher. Boden: dunkles Ocker (`#c58040`). Form C.

**Am Anfang:** Die Stufen sind gemauert, aber leer.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Welche Ziffer? | Kapuzinerkresse | Orange Blüten bedecken die erste Stufe und hängen über die Mauer. | Eine ganze Zeile: Rabe |
| Ziffern hören | Dahlien | Halbhohe dunkelrote Dahlien füllen die zweite Stufe. | Von 1 bis 5: Windrad<br>Alle Ziffern: Rabe |
| Stimmt die Melodie? | Sonnenblumen | Hohe Sonnenblumen füllen die dritte Stufe. | Knapp daneben: Windrad<br>Längere Zeile: Rabe<br>Mit Sprüngen: Windrad (ab Thema 10) |
| Alles gemischt | Pergola | vorher: Kahle Holzbalken über dem Weg. Danach: Leuchtend blaue Prunkwinden bedecken die Pergola. | – |

**Kleine Bilder:** Rabe und Windrad, im Wechsel.

**Alles im Bereich geschafft:** Eine große Vogelscheuche.

### 8. Rosengarten (Thema „Punkt und Bogen“)

Drei Rosenbeete um einen Brunnen. Boden: altrosa Kies (`#dfaa9c`). Form B.

**Am Anfang:** Die Beete sind leer, der Brunnen ist trocken.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Gerade oder punktiert? | Rote Rosen | Das Beet ist dicht voll roter Rosen. | Mit Haltebogen: Rotkehlchen |
| Punktiert klopfen | Gelbe Rosen | Das Beet ist dicht voll gelber Rosen. | Ohne hörbaren Schlag: Glaskugel |
| Halten oder binden? | Rosa Rosen | Das Beet ist dicht voll rosa Rosen. | Wie viele Töne auf dieser Silbe?: Rotkehlchen |
| Alles gemischt | Brunnen in der Mitte | vorher: Der Brunnen ist trocken. Danach: Das Becken ist voll, das Wasser sprudelt. | – |

**Kleine Bilder:** Rotkehlchen und Glaskugel, im Wechsel.

**Alles im Bereich geschafft:** Ein Rosenbogen.

**Gemalt (22.12.2026, `geruest/garten-rosen.html`), abweichend vom Vorschlag oben:** altes rosa Pflaster statt Kies, weil es zum Kloster passt und weniger leer wirkt. Daniel zum Bild: „Sieht insgesamt sehr gut aus.“ Glaskugel und Rosenbogen sind nach seiner Rückmeldung neu gemalt (ENTSCHEIDUNGEN.md, 22.12.2026).

### 9. Heckengarten (Thema „Halbton, Kreuz und Be“)

Drei große geschnittene Hecken, jede in einer anderen Form. Boden: sattgrüner Rasen (`#86ab5c`). Form A.

**Am Anfang:** Man sieht nur kahle Äste, schon in der Form der Hecke.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Ganzton oder Halbton? | Die Kugel | Eine dichte grüne Kugel, übersät mit pinken Blüten. | Nur ein Schritt: Eichhörnchen<br>Wo war der kleine Schritt?: Steinkugel |
| Wie heißt die Note jetzt? | Der Kegel | Ein hoher grüner Kegel, übersät mit weißen Blüten. | Mit Auflösungszeichen: Eichhörnchen<br>Mit oder ohne Vorzeichen?: Steinkugel |
| Welche Noten ändern sich? | Die Spirale | Eine grüne Spirale, übersät mit violetten Blüten. | Mehrere Vorzeichen: Eichhörnchen<br>Gilt es hier noch?: Steinkugel |
| Alles gemischt | Heckentor | vorher: Kahle Zweige über dem Weg. Danach: Ein dichtes Tor mit weißen Blüten, davor glänzt eine goldene Sonnenuhr. | – |

**Kleine Bilder:** Eichhörnchen und Steinkugel, im Wechsel.

**Alles im Bereich geschafft:** Ein runder Pavillon.

**Gemalt (22.12.2026, `geruest/garten-drei.html`, mittlerer Bereich).** Daniel: „Ja, male jetzt den Heckengarten“. Dazugekommen sind niedrige Buchshecken, Farne, Feldsteine und Gänseblümchen, damit der Rasen nicht leer wirkt (Claudes Wahl). Sie ändern sich durch Üben nicht.

### 10. Seerosenteich (Thema „Sprünge“)

Der Weg führt auf großen Trittsteinen über das Wasser. Boden: blaues Wasser (`#5fa8c0`). Form A.

**Am Anfang:** Auf dem Wasser schwimmen nur ein paar kleine grüne Blätter.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Wie groß ist der Sprung? | Weiße Seerosen | Viele große Blätter mit weißen Blüten schwimmen auf dem Wasser. | Bis zur Oktave: Ente<br>Große und kleine Terz: Frosch auf einem Blatt |
| Von welcher Ziffer zu welcher? | Rosa Seerosen | Viele große Blätter mit rosa Blüten schwimmen auf dem Wasser. | Abwärts: Ente<br>Finde den Sprung: Frosch auf einem Blatt |
| Welcher Sprung war das? | Gelbe Seerosen | Viele große Blätter mit gelben Blüten schwimmen auf dem Wasser. | Nicht nur von der 1: Ente<br>Bis zur Oktave: Frosch auf einem Blatt<br>Sprünge singen: Ente |
| Alles gemischt | Holzbrücke | vorher: Eine schlichte Brücke aus Holz. Danach: Am Geländer hängen Kästen voller roter Blumen. | – |

**Kleine Bilder:** Ente und Frosch auf einem Blatt, im Wechsel.

**Alles im Bereich geschafft:** Ein Ruderboot.

### 11. Steingarten am Bach (Thema „Schnelle Noten und 6/8-Takt“)

Vier große Felsgruppen mit Bergblumen. Boden: heller Kalkstein (`#b7bcbb`). Form A.

**Am Anfang:** Zwischen den Felsen liegt nackte Erde.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Zwei, drei oder vier? | Enzian | Alle Lücken zwischen den Felsen sind voll blauem Enzian. | Wechsel im Takt: Murmeltier |
| Lang, kurz | Steinnelken | Rosa Steinnelken überziehen die Felsen. | Schnelle Noten klopfen: Steintürmchen<br>Gegen den Schlag: Murmeltier |
| Wo fällt der Schlag hin? | Trollblumen | Gelbe Trollblumen überziehen die Felsen. | Mit langen Noten: Steintürmchen<br>Andere Taktarten: Murmeltier |
| Die zwei Schläge tippen | Alpenrosen | Rote Alpenrosen überziehen die Felsen. | Den Rhythmus klopfen: Steintürmchen |
| Alles gemischt | Wasserfall am Durchgang | vorher: Trockene Felsstufen. Danach: Ein Wasserfall fließt in ein blaues Becken. | – |

**Kleine Bilder:** Murmeltier und Steintürmchen, im Wechsel.

**Alles im Bereich geschafft:** Eine kleine Mühle mit Wasserrad.

### 12. Kreuzgang (Thema „Dreiklang, Dur und Moll“)

Ein stiller Innenhof: ein rundes Beet in der Mitte, links und rechts ein Beet im Bogen. Statt der Mauer ein Säulengang. Boden: dunkle, blauviolette Steinplatten (`#8b8aa8`). Form B.

**Am Anfang:** In den drei Beeten liegt nackte Erde.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Dur oder Moll? | Iris, links | Das Beet ist dicht voll blauer Iris. | Nur der Klang: Katze<br>Klingt die Zeile nach Dur oder Moll?: Vogeltränke |
| Ziffern in Moll | Pfingstrosen, rechts | Das Beet ist dicht voll weinroter Pfingstrosen. | Von 1 bis 5 in Moll: Katze<br>In Moll singen: Vogeltränke |
| Finde deinen Einsatzton | Lilien, in der Mitte | Das Beet ist dicht voll weißer Lilien. | Nur der Akkord: Katze<br>Nur die 1: Vogeltränke<br>Den Einsatzton summen: Katze |
| Alles gemischt | Säulenbogen | vorher: Der Bogen ist nackter Stein. Danach: Blauregen hängt in langen Trauben vom Bogen. | – |

**Kleine Bilder:** Katze und Vogeltränke, im Wechsel.

**Alles im Bereich geschafft:** Eine große Glocke in einem Holzgestell.

### 13. Weinberg im Herbst (Thema „Deine Stimme im Chor“)

Vier lange Rebzeilen am Hang, eine je Station, wie die vier Stimmen im Chor. Boden: rostrote Erde (`#a9573a`). Form C.

**Am Anfang:** Nur Pfähle, Drähte und kahle Rebstöcke.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Den Ton behalten | Erste Zeile | Gelbes Laub, dazwischen viele große blaue Trauben. | Längere Ablenkung: Igel<br>Den Ton summen: Korb mit Trauben |
| Woher kommt mein Ton? | Zweite Zeile | Oranges Laub, dazwischen viele große helle Trauben. | Ohne Namen: Igel<br>Der Nachbarton: Korb mit Trauben |
| Hörst du deine Stimme? | Dritte Zeile | Gelbes Laub, dazwischen viele große rote Trauben. | Alle gleich laut: Igel<br>Welche Stimme war es?: Korb mit Trauben |
| Spannung oder Ruhe? | Vierte Zeile | Oranges Laub, dazwischen viele große blaue Trauben. | Mit vier Stimmen: Igel<br>Genau gleich?: Korb mit Trauben<br>Ruhig oder flatternd?: Igel |
| Alles gemischt | Weinlaube | vorher: Ein kahles Holzgerüst über dem Weg. Danach: Rotes Laub und Trauben bedecken die Laube. | – |

**Kleine Bilder:** Igel und Korb mit Trauben, im Wechsel.

**Alles im Bereich geschafft:** Ein Wagen voller Körbe mit Trauben.

### 14. Abendgarten (Thema „Ein neues Lied“)

Es dämmert. Alles ist dunkelblau, nur die Blüten leuchten. Boden: dunkles Abendblau (`#4f6089`). Form A.

**Am Anfang:** Die Beete sind leer, die Laternen sind aus.

| Station | Was | Nach der Pflicht | Freiwillige Übungen |
|---|---|---|---|
| Erst schauen | Nachtkerzen | Das Beet ist dicht voll leuchtend gelber Nachtkerzen. | Mit allen vier Stimmen: Eule |
| Erst der Rhythmus | Mondwinden | Das Rankgerüst ist voll großer weißer Blüten. | Mit schnellen Noten: Windlicht<br>Ohne hörbaren Schlag: Eule |
| Still lesen | Farne | Große hellgrüne Farne füllen das Beet. | Die zweite Hälfte fehlt: Windlicht<br>Nur der erste Ton: Eule<br>Den letzten Ton summen: Windlicht |
| Alles gemischt | Laternen am Weg | vorher: Alle Laternen sind dunkel. Danach: Die Laternen gehen an und beleuchten den Weg zur Kapelle. | – |

**Kleine Bilder:** Eule und Windlicht, im Wechsel.

**Alles im Bereich geschafft:** Eine Gartenlaube mit warmem Licht.

### Ziel: Kapelle

Sie steht am Ende vor dem Abendhimmel. **Am Anfang:** Die Fenster sind dunkel, die Tür ist zu. **Pflicht:** Sind alle 14 Bereiche geschafft, leuchten die Fenster, die Tür steht offen, und die Glocke läutet. **Freiwillig:** Sind auch alle 93 freiwilligen Übungen geschafft, blühen Kletterrosen rund um die Tür, und weiße Tauben sitzen auf dem Dach.
<!-- Liste: Ende -->

## 6. Wie es nach Daniels Wahl weitergeht

1. Daniel legt die Liste oben fest.
2. Drei Zeichenstile desselben Bereichs in endgültiger Qualität (das meinte Daniel mit „drei Varianten“). **Liegt vor (17.12.2026)** für Rosengarten und Seerosenteich: `geruest/garten-stile.html`. **Daniel am 17.12.2026: „Halte Bilderbuch als Zeichenstil fest.“** Die zusammengesetzten Bilder selbst hat er abgelehnt, siehe Abschnitt 2.

   | | Bilderbuch | Aquarell mit Tusche | Kräuterbuch |
   |---|---|---|---|
   | Dafür | am ruhigsten und klarsten auf dem Handy, passt zu Gartenscheune, Fundstücken und Bildstreifen | hell und freundlich, Blüten leuchten am stärksten, wirkt handgezeichnet | am eigenständigsten, passt zum Kloster |
   | Dagegen | am wenigsten besonders, große Flächen etwas glatt | Steine unruhig, blasse Böden trennen die Bereiche weniger, vorhandene Bilder müssten neu gemalt werden, mehr Fehlversuche | dunkel und dicht, rote Rosen und Laub verschwimmen auf dem Handy, vorhandene Bilder müssten neu gemalt werden |
   | Größe je Bereich | etwa 350 KB | 490 bis 590 KB | 670 bis 690 KB |

3. **Seerosenteich nach dem neuen Vorgehen liegt vor (17.12.2026):** `geruest/garten-teich.html`. Die Malerei trifft (Daniel, 22.12.2026: „Ja, Rosengarten malen“). **Der Rosengarten liegt auf demselben Weg vor (22.12.2026):** `geruest/garten-rosen.html`. Daniel: „Sieht insgesamt sehr gut aus.“ Kugel und Bogen sind danach neu gemalt. **Der Heckengarten dazwischen ist gemalt, und die drei Bereiche sind verbunden (22.12.2026):** `geruest/garten-drei.html`. Der untere Bereich liegt vorn, seine Mauer oder Hecke verdeckt den Anfang des nächsten, nur auf dem Weg laufen beide weich ineinander (`garten/bau/verbinden.py`). Ein eigenes Bild für Übergänge braucht es nicht. Danach folgen die übrigen elf Bereiche und die Kapelle, jeder als ein Bild.
4. Den Garten in die App einbauen: erster Reiter, nur die sichtbaren Bereiche laden, „Weiter“, Gießkanne für die Pflege, Gartenplan. Die Liste bleibt erreichbar.
5. Prüfen: echtes Handy, Dateigröße je Bereich höchstens etwa 450 KB, Zustand auch ohne Farbe erkennbar.
6. Die alten Gartenbilder aus dem Repository nehmen und in ARCHIV.md vermerken.

**Nicht geprüft:** iPhone, schwache Handys, wie der ganze Garten mit 14 Bereichen beim Scrollen wirkt. Nach dem neuen Vorgehen gemalt sind bisher Rosengarten, Heckengarten und Seerosenteich. Ohne Farbe heben sich die roten Rosen kaum vom Laub ab, das volle Beet erkennt man dann an der Form.
