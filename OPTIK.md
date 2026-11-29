# Optik in Worten (Vorschlag)

**Vorschlag von Claude, begonnen am 29.11.2026.** Nichts auf dieser Seite ist entschieden. Was Daniel bestätigt, kommt mit Datum in [ENTSCHEIDUNGEN.md](ENTSCHEIDUNGEN.md). Das ist das Ergebnis von Phase 3 im [FAHRPLAN.md](FAHRPLAN.md).

Zum Ansehen: [geruest/garten-gesamtbild.html](geruest/garten-gesamtbild.html), alle Bereiche nebeneinander und als Bildlauf in Handybreite. Eingaben und Seeds der Bilder stehen in [garten/entwurf/entwurf.json](garten/entwurf/entwurf.json).

## Neubewertung der Methode (29.11.2026)

Daniels Auftrag: „Bewerte die Methode zur Entwicklung der optischen Darstellung der Sänger App neu. Falls es eine bessere Methode gibt, nutze diese, falls nicht, die bisherige.“

**Bisher (FAHRPLAN.md, von Daniel bestätigt):** Phase 3 beschreibt Garten, Abzeichen und App in Worten, Daniel bestätigt Punkt für Punkt. Phase 4 malt danach, zuerst eine Stichprobe. Technik: ein KI-Bild je Bereich, die Beete wachsen über Bildbearbeitung (Skill `garten-grafik`).

**Was gegen reine Worte spricht:**
- Bei Fragen zum Aussehen ohne Bild konnte Daniel oft nicht entscheiden: In Ebene 2 war das bei drei von vier Runden so. Sicher war sein Urteil immer vor Bildern: „Das KI-Bild sieht natürlich viel besser“, „Bereich 1 & 2 sind zu ähnlich“.
- Ob die KI eine Beschreibung verlässlich malt, zeigt erst ein Versuch. Phase 3, Punkt 5 verlangt diese Prüfung ohnehin.
- Seit Hugging Face PRO kostet ein Probebild etwa zehn Sekunden. Das Kontingent ist kein Grund mehr, mit Bildern zu warten.

**Was bleibt, weil nichts Besseres gefunden:**
- Daniels Reihenfolge: erst festlegen, dann entwickeln. Festgelegt wird weiter in Worten.
- Der Stil (gemaltes Bilderbuch) und die Technik „ein KI-Bild je Bereich“. Geprüft und schlechter: Baukasten aus Einzelteilen (sichtbar schwächer, schon verworfen), ganze Bilder je Zustand (Ort und Beete wandern), selbst zeichnen (erreicht die Qualität nicht), lokale KI (Grafikkarte zu klein).

**Die bessere Methode: Worte mit Bildprobe**
1. **Zuerst das Gesamtbild.** Alle Bereiche und die Kapelle in wenigen Sätzen, dazu je ein schnelles Probebild, nebeneinander und als Bildlauf. So sieht man vor allen Einzelheiten, ob sich die Bereiche deutlich unterscheiden. Das ist Daniels Rückmeldung vom 26.11.2026: „überlege zuerst, wie jede Etappe aussehen soll“.
2. **Dann je Bereich ein Steckbrief**, wieder mit Probebild. Daniel bestätigt die Worte, das Bild ist der Beleg, dass sie malbar sind.
3. **Ebenso für App und Abzeichen:** Die Beschreibung wird an echten Ansichten in Handygröße gezeigt, nicht nur in Worten.
4. **Phase 4 beginnt mit einem fertigen Bereich** nach dem bestätigten Steckbrief: frisch, jung, voll.

Grenze: Probebilder sind Skizzen. Blickwinkel, Maßstab und die Übergänge zwischen den Bereichen schwanken noch. Das wird in Phase 4 je Bereich festgezogen.

Schritt 1 ist gemacht, siehe unten.

## Der Garten als Ganzes (Schritt 1)

**Leitidee:** Der Weg steigt vom Bach im Tal bis zur Kapelle auf der Kuppe. Jeder Bereich ist eine andere Gartenart des Klosters, mit eigener Farbwelt, eigenem Wegbelag und eigener Grenze zum nächsten Bereich. Nachbarn unterscheiden sich immer in der Hauptfarbe. Nebenbei geht man grob durch das Gartenjahr: unten blühen die Obstbäume, oben ist Weinlese, an der Kapelle Abendlicht.

Wo eine Gartenart zum Thema der Etappe passt, steht es in der letzten Spalte. Wo nichts passt, ist nichts erzwungen (ENTSCHEIDUNGEN.md, Satz 4).

| Nr. | Etappe | Bereich | Farbwelt | Weg | Grenze nach oben | Bezug zum Thema |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Das Notenbild | Obstwiese am Bach | frisches Hellgrün, Weiß, Rosa | Sand, Holzsteg über den Bach | blühende Weißdornhecke | Eingang, kein Bezug |
| 2 | Schlag und Takt | Gemüsegarten | sattes Grün, Rotkohl-Lila, Kürbis-Orange, dunkle Erde | gestampfte Erde, rechtwinklig | Flechtzaun | Reihen und Bohnenstangen im gleichmäßigen Takt |
| 3 | Notennamen | Kräutergarten | Silbergrün, Salbei, Blasslila, heller Kies | heller Kies | niedrige Buchshecke | jedes Kraut hat ein Namensschild |
| 4 | Achtel und Auftakt | Kirsch- und Beerengarten | Kirschrot, dunkles Grün, weißer Zaun | rotbraune Erde | weißer Lattenzaun mit Tor | Kirschen hängen paarweise wie Achtel |
| 5 | Tonleiter und Ziffern | Terrassen mit Steintreppe | Ocker, Terrakotta, Orange bis Zitronengelb | Sandsteintreppe | oberste Terrasse | die Tonleiter als Treppe aus Stufen, von unten nach oben heller |
| 6 | Zeichen im Notenbild | Heckenlabyrinth | sehr dunkles Grün, weißer Kies | weißer Kies | hohe Eibenhecke mit Bogen | Wege, die zurückführen und springen wie Wiederholung, D.C. und Coda |
| 7 | Intervalle | Teich mit Trittsteinen | klares Blau, Weiß, Gelb | Trittsteine über das Wasser | Schilf | Abstände zwischen Steinen wie Abstände zwischen Tönen |
| 8 | Punktierung und Haltebogen | Laubengang mit Rosen | Lila, Rosa, Ziegelrot | Ziegel | Laube | Bögen über dem Weg wie Haltebögen |
| 9 | Zusammenklang | Kreuzgang | heller Kalkstein, Weiß, Terrakotta | Steinplatten | Bogen im Kreuzgang | vier Felder um einen Brunnen, die zusammen klingen |
| 10 | Vorzeichen und Tonarten | Schattengarten unter Buchen | kühles Blaugrün, Blau, Flecken von Gold | Trittsteine im Moos | zwei Buchenstämme | Schatten und Sonne wie Moll und Dur |
| 11 | Feinheiten im Rhythmus | Weinberg | Gold, Weinrot, Dunkellila | Erde und Treppe | oberste Mauer | schwach: versetzte Rebzeilen |
| 12 | Ziel | Kapelle mit Linde auf der Kuppe | Abendgold, weiße Wände, rotes Dach | Sand bis zum Vorplatz | – | das Ziel |

**Was wächst:** Je nötige Station gibt es ein Beet, das von frisch über jung zu voll wächst (ENTSCHEIDUNGEN.md, „Ein Bild je Bereich“). Je Bereich heißt das Beet anders:

| Nr. | nötige Stationen | was je Station wächst |
| --- | --- | --- |
| 1 | 6 | Blumeninseln und Obstbäume in der Wiese |
| 2 | 7 | Gemüseparzellen |
| 3 | 5 | Hochbeete mit je einem Kraut |
| 4 | 5 | Beerenbeete und Kirschbäume |
| 5 | 5 | je eine Terrasse an einem Treppenabsatz |
| 6 | 4 | die Höfe im Labyrinth |
| 7 | 3 | Uferbeete und Seerosen |
| 8 | 4 | Rosenbögen und Beete am Weg |
| 9 | 4 | die vier Felder des Kreuzgangs |
| 10 | 3 | Pflanzinseln mit Farn, Hortensien und Fingerhut |
| 11 | 3 | Rebzeilen |

Die Zahlen sind die nötigen Stationen von heute (`js/lernweg.js`). Die Etappen 4 bis 11 sind noch Vorschläge, die Zahlen können sich ändern.

**Was die Probebilder zeigen und was nicht:**
- Sie zeigen Ambiente, Farben und Wegbelag. Beete und Stationen sind noch nicht eingeteilt.
- Der Blickwinkel schwankt: Schattengarten und Weinberg sind flacher, Labyrinth und Kreuzgang steiler. Gemüsegarten und Terrassen sind näher dran als die anderen.
- Die Übergänge fehlen. In der Seite sind die Bilder nur weich übereinandergeblendet.
- Beim Laubengang tritt der Weg oben rechts aus, nicht in der Mitte.
- Die Kapelle gibt es zweimal: **A** von oben wie der übrige Garten, **B** von der Seite vor dem Abendhimmel. B bricht die Regel „schräg von oben“, wäre aber ein deutlicher Abschluss oben im Bildlauf.

**Folgen für den Bau (Phase 4):**
- Bereich 1 und 2 von heute (`garten/buehne/`) würden nach dieser Leitidee neu gemalt.
- Der Zeichner `garten/buehne.js` findet den Weg heute an der Sandfarbe. Bei Kies, Ziegel, Trittsteinen und Treppe bekommt jeder Bereich seine Stationsorte in `bereich.json`. Das ist eine kleine Änderung.
- Jede Grenze ist anders. Den Übergang malt deshalb das obere Bild: unten ein Streifen seines eigenen Bodens, in den der Weg des unteren Bereichs mündet.

## Fragen an Daniel zu Schritt 1

1. ~~Passt die Leitidee: je Bereich eine andere Gartenart, unten Frühling, oben Weinlese, die Kapelle im Abendlicht?~~ Daniel, 29.11.2026: „Leitidee passt.“ (ENTSCHEIDUNGEN.md)
2. Je Bereich: passt, passt nicht oder anders? Am einfachsten mit Nummern, etwa „passt: 1, 3, 7; anders: 5, weil …“. Noch offen, die Steckbriefe gehen bis dahin vom Vorschlag aus.
3. Kapelle: A (von oben) oder B (vor dem Abendhimmel)? Noch offen.
4. ~~Einverstanden mit „Worte mit Bildprobe“?~~ Die Wahl der Methode hat Daniel Claude überlassen (Auftrag vom 29.11.2026).

## Steckbriefe (Schritt 2)

Begonnen am 29.11.2026 mit den Bereichen 1 bis 3, weil nur deren Etappen spielbar und vorläufig angenommen sind. Die Stationen der Etappen 4 bis 11 sind noch Vorschläge und können sich ändern. Zum Ansehen: [geruest/garten-steckbriefe.html](geruest/garten-steckbriefe.html), je Bereich das Probebild „voll“ und „frisch“ zum Umschalten. Die Bilder liegen in `garten/entwurf/steckbrief/`.

**Für alle Bereiche gleich (aus ENTSCHEIDUNGEN.md):** Je nötige Station ein Beet am Weg, in der Reihenfolge der Stationen von unten nach oben. Ein Beet ist **frisch**, solange seine Station offen ist, **jung**, wenn die nötige Station geschafft ist, und **voll**, wenn auch alle freiwilligen geschafft sind. Ein Beet ohne freiwillige Stationen springt von frisch auf voll. Was kein Beet ist (Bäume am Rand, Hecken, Bienenstöcke), steht immer gleich da.

**Prüfpunkte für jeden Bereich** (in echter Größe, 390 Pixel breit): Der Weg ist von unten bis oben ohne Lücke zu sehen. Jedes Beet ist als eigene Fläche zu erkennen und gehört erkennbar zu einer Stelle am Weg. Frisch und voll unterscheidet man auf einen Blick, auch ohne Farbe. Der Bereich ist an Farbe und Ambiente von seinen Nachbarn zu unterscheiden.

### Bereich 1: Obstwiese am Bach (Etappe 1, Das Notenbild)

- **Ambiente:** Frühlingsmorgen am Fuß des Klosterhügels. Lange Wiese, blühende Obstbäume, zwei Bienenstöcke. Der Eingang des ganzen Gartens.
- **Farben:** frisches Hellgrün, Weiß, Blassrosa, Gelb, das Blau des Bachs.
- **Weg und Grenzen:** Unten fließt der Bach, der Weg kommt über einen Holzsteg herein. Sand in weichen Kurven. Oben tritt er durch eine Lücke in der blühenden Weißdornhecke aus.
- **Beete**, abwechselnd rechts und links:

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Linie oder Zwischenraum (2 freiwillige) | unten rechts: fünf Reihen Tulpen, wie fünf Notenlinien | Erde mit Keimlingen | fünf Reihen Blätter | fünf Reihen Tulpen in Rot, Gelb und Weiß |
| Höher oder tiefer (1) | unten links: Osterglocken | Erde mit Keimlingen | Blätter ohne Blüten | gelbe Osterglocken |
| Schritt oder Sprung (1) | Mitte rechts: Margeriten | Erde mit Keimlingen | Blätter ohne Blüten | weiße Margeriten |
| Hören und sehen (2) | Mitte links: Glockenblumen | Erde mit Keimlingen | Blätter ohne Blüten | lila Glockenblumen |
| Die Stimmen im Chorsatz (keine) | oben rechts: rundes Beet in vier Farben, eine je Stimme | Erde mit Keimlingen | – | Weiß, Gelb, Blau und Rosa |
| Abschluss | oben links: der alte Apfelbaum | kahler Baum | – | in voller Blüte |

- **Anders als der Nachbar:** einziger Bereich mit Wasser und mit Beeten ohne Rand in der Wiese, die hellsten Farben im Garten. Darüber folgt der Gemüsegarten mit brauner Erde und geraden Linien.
- **Eigene Prüfpunkte:** Die fünf Tulpenreihen sind als fünf zu zählen. Der kahle Apfelbaum unterscheidet sich deutlich vom blühenden.
- **Bildprobe:** Frisch und voll unterscheiden sich deutlich. Beim Umwandeln in frisch ließ die KI das Margeritenbeet voll. In Phase 4 wird jedes Beet einzeln bearbeitet, dann fällt das auf und wird wiederholt. Oben am Hang ist ein Stück Wiese ohne Garten zu sehen, beim Anschluss an den Gemüsegarten verschwindet das.

### Bereich 2: Gemüsegarten (Etappe 2, Schlag und Takt)

- **Ambiente:** Der Nutzgarten des Klosters im Frühsommer: ordentliche Parzellen, alles in Reihen.
- **Farben:** dunkle Erde, sattes Grün, Rotkohl-Lila, Möhren- und Kürbis-Orange, Weidenbraun.
- **Weg und Grenzen:** gestampfte helle Erde, gerade nach oben. Rechts und links ein Flechtzaun aus Weiden, oben eine Lücke darin.
- **Beete:** Parzellen mit Weidenrand, je zwei auf gleicher Höhe:

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Im Schlag tippen (1 freiwillige) | unten links: Bohnenstangen in gleichen Abständen, wie Schläge | kahle Stangen | Ranken bis zur Hälfte | Bohnen bis oben |
| Notenwerte (1) | unten rechts: Erbsen | Erde mit Keimlingen | niedrige Ranken | volle Erbsen |
| Auf welchem Schlag? (1) | zweite Reihe links: Kohl und Salat | Erde mit Keimlingen | kleine Köpfe | große Köpfe |
| Takt ergänzen (1) | zweite Reihe rechts: Möhren | Erde mit Keimlingen | Kraut ohne Rüben | Möhren mit Kraut |
| Rhythmus erkennen (2) | dritte Reihe rechts: Rotkohl und Weißkohl im Wechsel, ein Muster | Erde mit Keimlingen | kleine Köpfe | volle Köpfe im Wechsel |
| Rhythmus klopfen (2) | dritte Reihe links: Lauch und Zwiebeln | Erde mit Keimlingen | dünne Halme | Lauch und rote Zwiebeln |
| Abschluss | oben rechts: Kürbisse mit Schubkarre | Erde | – | große orange Kürbisse |

Das achte Beet oben links ist ein Anzuchtbeet und gehört zur Kulisse.

- **Anders als die Nachbarn:** einziger Bereich ohne Wiese im Inneren, mit geraden Linien und rechten Winkeln. Braun und Orange statt Weiß und Hellgrün.
- **Eigene Prüfpunkte:** Die Kürbisse und der Rot-Weiß-Wechsel sind auf dem Handy die auffälligsten Stellen, sie liegen deshalb oben bei den späten Stationen.
- **Bildprobe:** Frisch ist hier am deutlichsten: nur braune Erde, Keimlinge und kahle Stangen. Der Weg läuft im Bild gerade, die rechtwinkligen Knicke aus dem Gesamtbild fehlen. Für die Stationen ist das einfacher.

### Bereich 3: Kräutergarten (Etappe 3, Notennamen)

- **Ambiente:** Der Kräutergarten der Mönche: viele kleine Hochbeete aus grauem Holz auf hellem Kies, gepflegt und ruhig.
- **Farben:** Silbergrün, Salbeigrün, Blasslila, Weiß, heller Kies, graues Holz.
- **Weg und Grenzen:** heller Kies, gerade nach oben. Oben eine Lücke in der niedrigen Buchshecke.
- **Beete:** Die fünf Beete der Stationen liegen rechts am Weg und haben je ein Namensschild. Links steht ein Raster kleiner Kräuterbeete als Kulisse.

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Wie heißt die Note? (2 freiwillige) | unten: Salbei | Erde mit Keimlingen | kleine Büsche | silbriger Salbei |
| Finde die Note (2) | zweites Beet: Zitronenmelisse | Erde mit Keimlingen | kleine Büsche | dichte Melisse |
| Weiterzählen (1) | drittes Beet: Kamille | Erde mit Keimlingen | Kraut ohne Blüten | weiße Kamillenblüten |
| Taste am Klavier (1) | viertes Beet: Lavendel | Erde mit Keimlingen | Kraut ohne Blüten | lila Lavendel |
| Abschluss | oben: die Kräuterspirale aus Stein | leere Steinringe | – | bepflanzt |

- **Namensschilder:** Im Bild bleiben sie leer. Die App könnte den Namen als Text darüberlegen, etwa den Notennamen, den man an dieser Station lernt. Das ist ein Gedanke, nicht entschieden.
- **Anders als die Nachbarn:** einziger Bereich mit hellem Kies als Boden und silbrigen Farben, ruhiger als der bunte Gemüsegarten darunter und der rote Kirschgarten darüber.
- **Eigene Prüfpunkte:** Die Schilder sind auf dem Handy als Schilder zu erkennen. Die Kräuter unterscheiden sich in Farbe und Wuchs, nicht nur im Namen.
- **Bildprobe:** Die Beete der Stationen liegen alle rechts vom Weg. Das ist ruhig, aber anders als in den übrigen Bereichen. Abwechselnd wäre auch möglich, die linke Seite ist dann keine reine Kulisse mehr.

## Wie es weitergeht (Vorschlag)

Nach Daniels Rückmeldung zu den Steckbriefen 1 bis 3: dieselbe Form für die Bereiche 4 bis 11 und die Kapelle, dann die Ansichten der App und die Abzeichen (Schritt 3). Danach beginnt Phase 4 mit einem fertigen Bereich.
