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
3. ~~Kapelle: A (von oben) oder B (vor dem Abendhimmel)?~~ Daniel, 01.12.2026: „B vor dem Himmel“.
4. ~~Einverstanden mit „Worte mit Bildprobe“?~~ Die Wahl der Methode hat Daniel Claude überlassen (Auftrag vom 29.11.2026).

## Steckbriefe (Schritt 2)

Am 29.11.2026 für die Bereiche 1 bis 11. Daniel hat die Form an den Bereichen 1 bis 3 bestätigt („Passt, weiter mit 4–11“). Die Stationen der Etappen 4 bis 11 sind noch Vorschläge und können sich ändern, dann ändern sich auch Zahl und Namen der Beete. Zum Ansehen: [geruest/garten-steckbriefe.html](geruest/garten-steckbriefe.html), je Bereich das Probebild „voll“ und „frisch“ zum Umschalten. Die Bilder liegen in `garten/entwurf/steckbrief/`.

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

### Bereich 4: Kirsch- und Beerengarten (Etappe 4, Achtel und Auftakt)

- **Ambiente:** Frühsommer am Hang: Beerensträucher und ein alter Kirschbaum in der Wiese, Leiter und Korb zur Ernte.
- **Farben:** Kirschrot, tiefes Grün, helles Wiesengrün, das Weiß des Lattenzauns, Heidelbeerblau.
- **Weg und Grenzen:** Rotbraune Erde in weichen Kurven. Oben ein Holztor im weißen Lattenzaun.
- **Beete:**

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Mitzählen mit „und“ (1) | unten rechts: Johannisbeerstrauch, die Beeren hängen in langen Reihen wie zum Zählen | kahler Strauch | Blätter und grüne Rispen | rote Johannisbeeren |
| Der Auftakt (1) | unten links: zwei Erdbeerbeete | Erde mit Keimlingen | Blätter und weiße Blüten | rote Erdbeeren |
| Achtel hören (1) | Mitte rechts: Himbeeren am Holzspalier | kahle Ruten | grüne Ranken | rote Himbeeren |
| Achtel klopfen (1) | Mitte links: Heidelbeersträucher | kahle Zweige | grüne Büsche | dunkelblaue Beeren |
| Abschluss (keine) | oben rechts: der alte Kirschbaum mit Leiter, die Kirschen hängen paarweise wie Achtel | kahler Baum | – | voller Kirschen, ein Korb im Gras |

- **Anders als die Nachbarn:** Die rote Farbwelt. Wiese wie in Bereich 1, aber mit Sträuchern, Spalier und Zaun statt Blumenbeeten. Darunter der silbrige Kräutergarten, darüber die ockerfarbenen Terrassen.
- **Eigene Prüfpunkte:** Die Kirschpaare sind auf dem Handy zu erkennen. Die Pflanzungen unterscheiden sich in der Form (Strauch, Spalier, Busch, Beet), nicht nur in der Farbe der Beeren.
- **Bildprobe:** Frisch ist deutlich: kahler Kirschbaum, kahle Sträucher, der Korb ist weg. Ein Heidelbeerstrauch blieb voll. Die Erdbeeren sind zwei Beete, sie gehören zusammen zu einer Station.

### Bereich 5: Terrassen mit Steintreppe (Etappe 5, Tonleiter und Ziffern)

- **Ambiente:** Steiler Südhang aus warmem Sandstein. Blumenterrassen steigen wie eine große Treppe.
- **Farben:** Ocker, Sandstein, Terrakotta, von Tieforange unten bis Zitronengelb oben.
- **Weg und Grenzen:** Eine breite Sandsteintreppe gerade hinauf. Die Stationen liegen auf den Absätzen. Oben endet sie an der obersten Terrasse.
- **Beete:**

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Ganzton oder Halbton (1) | unterste Terrasse: Tagetes | Erde mit Keimlingen | grüne Pflanzen ohne Blüten | tieforange Tagetes |
| Die Dur-Tonleiter (keine) | zweite Terrasse: Kapuzinerkresse | Erde mit Keimlingen | – | orange Kapuzinerkresse |
| Welche Ziffer? (1) | dritte Terrasse: Ringelblumen | Erde mit Keimlingen | grüne Pflanzen ohne Blüten | goldorange Ringelblumen |
| Ziffern hören (2) | vierte Terrasse: Schafgarbe | Erde mit Keimlingen | grüne Pflanzen ohne Blüten | gelbe Schafgarbe |
| Abschluss (keine) | oberste Terrasse: Sonnenblumen | Erde mit Keimlingen | – | zitronengelbe Sonnenblumen |

Die Farbe wird von Terrasse zu Terrasse heller, so wie die Tonleiter Stufe für Stufe steigt.

- **Anders als die Nachbarn:** Einziger Bereich ganz aus Stein, ohne Wiese, mit den wärmsten Farben. Darunter der rote Kirschgarten, darüber das dunkelgrüne Labyrinth.
- **Eigene Prüfpunkte:** Die Treppe ist als Weg zu lesen, die Absätze als Stellen der Stationen. Der Farbverlauf von unten nach oben ist zu sehen.
- **Bildprobe:** Frisch ist sehr deutlich, nur Erde und Keimlinge zwischen den Mauern. Die Probe hat acht Blumenterrassen statt fünf. In Phase 4 bekommt das Bild genau fünf, die übrigen Absätze tragen Gras und Töpfe.

### Bereich 6: Heckenlabyrinth (Etappe 6, Zeichen im Notenbild)

- **Ambiente:** Ein formaler Garten aus hohen Eibenhecken, still und ein wenig geheimnisvoll, mit kleinen Höfen.
- **Farben:** sehr dunkles Grün, helles Heckengrün, weißer Kies, Steingrau, das Weiß der Rosen.
- **Weg und Grenzen:** Weißer Kies, der sich durch die Hecken schlängelt. Oben ein Bogen in der hohen Hecke.
- **Beete:**

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Was bedeutet das Zeichen? (1) | unten rechts: Hof mit Sonnenuhr und weißen Rosen, eine Uhr voller Zeichen | Erde um die Sonnenuhr | junge Rosenbüsche | weiße Rosen |
| Welche Reihenfolge? (1) | unten links: drei Formschnittkugeln in einer Reihe, wie eine Wiederholung | kleine Sträucher in Erde | halbe Kugeln | drei runde Kugeln |
| Welche Strophe? (1) | oben rechts: Rosenbogen über einer Bank | kahler Bogen | grüne Ranken | weiße Kletterrosen |
| Abschluss (keine) | oben links: Hof mit kleinem Brunnen und weißen Blumen | trockenes Becken, Erde | – | Wasser und weiße Blumen |

- **Anders als die Nachbarn:** Einziger Bereich, in dem der Weg zwischen hohen Wänden läuft, fast nur Grün und Weiß. Darunter die bunten Terrassen, darüber der blaue Teich.
- **Eigene Prüfpunkte:** Die Höfe sind trotz der Hecken als Flächen zu erkennen. Der Weg bleibt trotz der Kurven als ein Weg lesbar.
- **Bildprobe:** Frisch: Rosen weg, Bogen kahl, Erde um Brunnen und Sonnenuhr. Die Formschnittkugeln blieben groß, im ersten Versuch machte die KI daraus sogar ein Zifferblatt. Der Unterschied ist hier kleiner als anderswo, weil die Hecken immer gleich bleiben.

### Bereich 7: Teich mit Trittsteinen (Etappe 7, Intervalle)

- **Ambiente:** Ein ruhiger Teich über die ganze Breite einer Terrasse, man geht über Trittsteine.
- **Farben:** klares Blau, Hellgrün, das Weiß der Seerosen, Gelb und Blau der Iris.
- **Weg und Grenzen:** Runde graue Trittsteine über das Wasser. Oben durch eine Lücke im Schilf.
- **Beete:**

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Intervalle lesen (1) | links auf dem Wasser: Seerosen | nur Wasser, ein paar kleine Blätter | Blätter ohne Blüten | weiße Seerosen |
| Intervalle hören (2) | oben rechts am Ufer: Iris | Erde mit Trieben | Blätter ohne Blüten | gelbe und blaue Iris |
| Abschluss (keine) | oben links: die Trauerweide | junger Weidenstock am Pfahl | – | große Trauerweide |

- **Anders als die Nachbarn:** Einziger Bereich mit viel Wasser, Blau als Hauptfarbe. Darunter das dunkle Labyrinth, darüber der lila Laubengang.
- **Eigene Prüfpunkte:** Die Trittsteine sind als Weg zu erkennen und tragen die Stationen. Die Abstände zwischen den Steinen sind verschieden, wie Intervalle.
- **Bildprobe:** Frisch ist sehr deutlich: offenes Wasser, kahles Ufer, eine junge Weide. Die Steine liegen in der Probe fast gleich weit auseinander. Verschiedene Abstände müssen in Phase 4 eigens gemalt werden.

### Bereich 8: Laubengang mit Rosen (Etappe 8, Punktierung und Haltebogen)

- **Ambiente:** Rosengarten im Frühsommer: Bögen über dem Weg, oben eine Laube zum Sitzen.
- **Farben:** Lila, Rosa, Ziegelrot, Holzbraun, weiches Grün.
- **Weg und Grenzen:** Alte rote Ziegel in weiten Kurven, oben durch die Laube.
- **Beete:**

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Punkt und Haltebogen (1) | unten: ein Rosenbogen über dem Weg, wie ein Haltebogen | kahles Holz | grüne Ranken | rosa Kletterrosen |
| Wie viele Schläge? (1) | links: Fingerhut | Erde mit Keimlingen | Blätter ohne Blüten | lila Fingerhut |
| Punktiert hören (1) | rechts: Pfingstrosen | Erde mit Keimlingen | Blätter mit Knospen | rosa und lila Pfingstrosen |
| Abschluss (keine) | oben: die Laube mit zwei Bänken | kahles Holz | – | lila Glyzinie |

- **Anders als die Nachbarn:** Lila und Rosa als Hauptfarben, Ziegel statt Sand. Darunter der blaue Teich, darüber der helle Kreuzgang.
- **Eigene Prüfpunkte:** Bogen und Laube verdecken die Stationen auf dem Weg nicht.
- **Bildprobe:** Frisch ist ganz deutlich: nur Holz, Ziegel und Erde. Der Weg endet in der Laube. Für den Anschluss nach oben braucht die Laube einen Ausgang.

### Bereich 9: Kreuzgang (Etappe 9, Zusammenklang)

- **Ambiente:** Der stille Innenhof des Klosters: Arkaden aus hellem Kalkstein, ein Brunnen in der Mitte.
- **Farben:** heller Kalkstein, Terrakotta der Dächer, Weiß, Blau, weiches Grün.
- **Weg und Grenzen:** Steinplatten gerade hinauf, um den Brunnen herum, oben durch den Bogen der Arkade.
- **Beete:**

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Der Dreiklang (1) | unten links: Madonnenlilien | Erde mit Keimlingen | Blätter ohne Blüten | weiße Lilien |
| Dur oder Moll? (1) | unten rechts: weiße Rosen | Erde mit Keimlingen | Blätter ohne Blüten | weiße Rosen |
| Der Einsatzton (2) | oben links: Rittersporn | Erde mit Keimlingen | Blätter ohne Blüten | blauer Rittersporn |
| Abschluss (keine) | oben rechts: alle drei zusammen, ein Zusammenklang | Erde mit Keimlingen | – | Lilien, Rosen und Rittersporn gemischt |

- **Anders als die Nachbarn:** Einziger Bereich mit Gebäuden ringsum, hell und still. Darunter der Laubengang, darüber der dunkle Schattengarten.
- **Eigene Prüfpunkte:** Die vier Felder sind gleich groß und klar getrennt. Das gemischte Feld ist als Mischung der drei anderen zu erkennen.
- **Bildprobe:** Frisch ist ganz deutlich. Oben sieht man ein Stück Dach und Himmel. Beim Anschluss nach oben muss der Bogen der Arkade in den Schattengarten führen.

### Bereich 10: Schattengarten unter Buchen (Etappe 10, Vorzeichen und Tonarten)

- **Ambiente:** Kühler Waldgarten unter alten Buchen: links Schatten, rechts Sonne.
- **Farben:** kühles Blaugrün, tiefes Grün, das Blau der Hortensien, Goldgelb im Sonnenfleck.
- **Weg und Grenzen:** Runde Trittsteine im Moos, oben zwischen zwei Buchenstämmen.
- **Beete:**

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Kreuz und Be (1) | unten links im Schatten: Farne | Erde mit eingerollten jungen Farnen | halbhohe Farne | große Farne und Funkien |
| Die 1 finden (1) | Mitte rechts in der Sonne: gelbe Blumen | Erde mit Keimlingen | Blätter ohne Blüten | goldgelbe Blumen |
| Abschluss (keine) | oben links: blaue Hortensien | kahle Sträucher | – | große blaue Hortensien |

Schatten und Sonne stehen für Moll und Dur.

- **Anders als die Nachbarn:** Der dunkelste und kühlste Bereich, der einzige unter Bäumen. Darunter der helle Kreuzgang, darüber der goldene Weinberg.
- **Eigene Prüfpunkte:** Im Schatten sind Beete und Stationen auf dem Handy noch gut zu erkennen. Schatten und Sonne sind klar getrennt.
- **Bildprobe:** Der Blickwinkel ist flacher als in den anderen Bereichen, hinten steht Wald. Beim Umwandeln in frisch blieben die Hortensien voll.

### Bereich 11: Weinberg (Etappe 11, Feinheiten im Rhythmus)

- **Ambiente:** Steiler Weinberg im Frühherbst kurz vor der Lese: Trockenmauern, warmes Nachmittagslicht.
- **Farben:** Gold, Orange, Weinrot, das Dunkellila der Trauben, ockerfarbene Erde.
- **Weg und Grenzen:** Erde, dann eine Steintreppe gerade hinauf durch die Terrassen. Oben eine Lücke in der obersten Mauer.
- **Beete:**

| Station | Beet | frisch | jung | voll |
| --- | --- | --- | --- | --- |
| Synkopen (1) | unten: die untersten Rebzeilen | kahle Reben | grünes Laub | goldenes Laub mit Trauben |
| Triolen und Sechzehntel (1) | Mitte: die mittleren Terrassen, links helle, rechts dunkle Trauben | kahle Reben | grünes Laub | volle Trauben |
| Abschluss (keine) | oben: die obersten Terrassen mit Lesekörben | kahle Reben | – | reife Trauben, volle Körbe |

- **Anders als die Nachbarn:** Die goldenste Farbwelt, der Herbst. Nur Reben und Stein. Darunter der Schattengarten, darüber die Kapelle.
- **Eigene Prüfpunkte:** Die drei Höhen sind als drei Stellen zu erkennen, obwohl alle Reben ähnlich aussehen.
- **Bildprobe:** Frisch ist deutlich: kahle Reben auf brauner Erde. Oben malt die KI ein Gebäude und Himmel, im frischen Bild sogar einen Turm. Das muss in Phase 4 weg, oben folgt die Kapelle.

### Die Kapelle (Ziel)

- **Ambiente:** die Kuppe des Klosterhügels am Abend: eine kleine weiße Kapelle mit Glockenturm, eine alte Linde mit Rundbank, eine Wiese.
- **Farben:** Abendgold, weiße Wände, rotes Dach, Lindengrün, später die bunte Blumenwiese.
- **Weg:** Sand in weichen Kurven bis zum steinernen Vorplatz vor der Tür. Hier endet der Weg.
- **Keine Beete, zwei Zustände:**

| Zustand | wann | wie es aussieht |
| --- | --- | --- |
| vor dem Ziel | solange eine nötige Station offen ist | Tür geschlossen, schlichte Wiese, Linde grün ohne Blüten, etwas kühleres Licht |
| Ziel erreicht | wenn alle nötigen Stationen aller Etappen geschafft sind (ENTSCHEIDUNGEN.md, 19.11.2026) | Tür offen, Kerzenlicht in der Kapelle und in den Fenstern, Blumenwiese am Weg, Linde in Blüte |

- **Fassung:** Daniel hat am 01.12.2026 **B** gewählt: von der Seite vor dem Abendhimmel. Oben im Bildlauf ist Himmel, der Garten hört sichtbar auf. A (von oben wie der übrige Garten) ist verworfen.
- **Gedanken, nicht entschieden:** Beim Erreichen des Ziels könnte die Glocke einmal klingen. Daniels Gedanke vom 19.11.2026, die Abzeichen in einem Schrank oder einer Gartenscheune zu zeigen, gehört zum Schritt „Abzeichen“. Die Kapelle oder die Bank unter der Linde wären dafür auch ein Ort.
- **Anders als der Nachbar:** darunter der goldene Weinberg. Der einzige Bereich ohne Beete, das Ende des Weges.
- **Eigene Prüfpunkte:** Auf dem Handy erkennt man, ob die Tür offen oder zu ist. Vorher und nachher unterscheiden sich auch ohne Farbe deutlich, durch Blumenwiese und Licht.
- **Bildprobe:** Beide Fassungen ließen sich sauber in beide Zustände bringen, Kapelle, Linde und Weg blieben an ihrem Platz.

## Die ganze App (Schritt 3, Bestandsaufnahme)

Stand des Codes am 01.12.2026. Diese Ansichten und Zustände braucht die Optik, nicht nur der Garten:

| Ansicht | Zustände und Teile | heute in |
| --- | --- | --- |
| Anmelden | anmelden, Konto anlegen mit Chor-Code, Fehler | `js/views/anmeldung.js` |
| Start | Stimme wählen beim ersten Öffnen | `js/views/einstellungen.js` |
| Weg | wird der Garten: Bildlauf, Stationen, Plan, „Zu mir“, „Weiter“, Blatt nach Antippen eines Bereichs, Kapelle | `js/views/weg.js` |
| Runde einer Station | Frage mit Notenbild und Antwortknöpfen; eigene Ansichten (im Takt tippen, klopfen, Klaviatur, selbst singen mit Selbsteinschätzung); Rückmeldung richtig oder falsch; Erklärung als Blatt; Ergebnis mit „x von 8“, Punkten und Satz, geschafft oder nicht | `js/runde.js`, `js/uebungen/` |
| Themen | Liste der Themen, ein Thema mit seinen Übungen (wird mit Baustein J neu gefasst) | `js/views/themen.js` |
| Abzeichen | Liste mit Stand (wird mit Baustein F neu gefasst) | `js/views/abzeichen.js` |
| Üben | Übersicht; „Besser singen“ mit Übungen, Varianten, Erklärungen, Abläufen und Begleitung; „Chorlieder üben“ mit Liste, Suche, Lied mit PDF und Anhören | `js/views/ueben.js`, `js/views/lieder.js` |
| Einstellungen | Stimme, Lautstärke, Strohhalm, Abmelden | `js/views/einstellungen.js` |
| Rahmen | Reiterleiste unten (Weg, Themen, Abzeichen, Üben), Seitentitel, Hinweise und Fehler | `index.html`, `css/app.css` |

**Die erste Frage für Schritt 3:** Wie stark prägt der Garten die übrige App? Drei deutlich verschiedene Richtungen, die ich als Nächstes an echten Ansichten in Handygröße zeige:

- **A, Garten nur im Weg:** Alles andere bleibt ruhig und schlicht wie heute. Übungen und Noten sind am besten lesbar, der Aufwand ist klein. Garten und App wirken aber wie zwei Welten.
- **B, Garten als Farbwelt:** Die App übernimmt Papier, Farben und Schrift aus dem Bilderbuch, dazu wenige kleine gemalte Bilder, etwa beim Ergebnis eine Pflanze aus dem Beet der Station. Übungen bleiben auf hellem, ruhigem Grund.
- **C, ganz im Bilderbuch:** Jede Ansicht steht auf einem gemalten Grund aus dem Bereich ihrer Etappe, Knöpfe sehen aus wie bemalte Holzschilder. Am stärksten, aber Noten und Text sind schwerer zu lesen, und es braucht viele Bilder.

**Meine Einschätzung:** B. Garten und App gehören sichtbar zusammen, und die Übungen bleiben so klar wie heute.

**Bildprobe (01.12.2026):** [geruest/app-richtungen.html](geruest/app-richtungen.html). Vier echte Ansichten der App (Start, Erklärung vor einer Station, Frage mit Rückmeldung, Üben) in Handygröße, je Richtung nebeneinander. Für B und C liegt nur ein Stylesheet über der App (`geruest/richtungen/b.css`, `c.css`), am Code der App hat sich nichts geändert. Aufgenommen mit `geruest/richtungen/aufnahme.html` (gespielte Anmeldung wie im Klick-Test) und Chrome ohne Fenster:

```sh
chrome --headless=new --hide-scrollbars --force-device-scale-factor=2 --window-size=390,844 --user-data-dir=<leerer Ordner> --virtual-time-budget=9000 --screenshot=<datei>.png "http://localhost:8031/geruest/richtungen/aufnahme.html?r=b&v=antwort"
```

Beobachtungen: A wirkt neben dem bunten Garten wie eine zweite App. B unterscheidet sich von A vor allem in Wärme, Schrift und dem gemalten Streifen, die Aufgaben bleiben gleich ruhig. C wirkt am stärksten, braucht aber für jeden Text ein Papierblatt, sonst ist er auf dem Bild nicht lesbar (beim ersten Versuch stand der Titel der Runde ungeschützt auf den Blüten). Jede Ansicht lädt in C ein großes Bild.

### Richtung B in Worten (Vorschlag, 01.12.2026)

Daniel hat B gewählt (ENTSCHEIDUNGEN.md, 01.12.2026). Hier steht, was B genau heißt. Die Bildprobe dazu zeigt zehn echte Ansichten: [geruest/app-farbwelt.html](geruest/app-farbwelt.html), Stylesheet `geruest/richtungen/b.css`.

**Farben.** Gemessen ist der Kontrast nach WCAG. Für Text gilt mindestens 4,5 : 1, für den Fokusrahmen 3 : 1.

| Rolle | Farbe | wo | Kontrast |
| --- | --- | --- | --- |
| Papier | `#eef0e5` | Grund jeder Ansicht | – |
| Blatt | `#fbfbf5` | Karten, Antwortknöpfe, Eingabefelder, Reiterleiste, Fuß der Runde | – |
| Tinte | `#262b1e` | Text | 12,6 : 1 auf Papier |
| Tinte 2 | `#545c45` | Unterzeilen, Erklärungen | 6,1 : 1 |
| Tinte 3 | `#666d58` | leise Hinweise, nicht gewählte Reiter | 4,7 : 1 (in der ersten Probe 3,0, deshalb dunkler) |
| Linie | `#d6dbc6` | Ränder | – |
| Moos | `#3f5a2a` | Hauptknöpfe, gefüllte Flächen, gewählter Reiter, geschaffte Punkte | Weiß darauf 7,8 : 1 |
| Grün | `#4a7a2e` | „Richtig“, richtige Antwort | 4,6 : 1 auf dem Fuß |
| Rot | `#a3472f` | „Nicht ganz“, falsche Antwort | 5,3 : 1 auf dem Fuß (vorher 4,5) |
| Ocker | `#97701f` | Fokusrahmen beim Bedienen mit der Tastatur | 3,9 : 1 (vorher 2,8) |

**Schrift.** Überschriften, Kartentitel, der Titel der Runde und die Ergebniszahl in EB Garamond, der Schrift des Bilderbuchs. Alles andere bleibt in Atkinson Hyperlegible, die für Leseschwache gemacht ist. Größen wie heute.

**Knöpfe und Flächen.** Der Hauptknopf ist moosgrün mit weißer Schrift, der Zweitknopf hell mit Rand. Karten liegen hell mit leichtem Schatten auf dem Papier. Was heute mit der Textfarbe gefüllt ist (Ablauf-Karten, gewählte Umschalter, die gedrückte Tippfläche, Fortschrittsbalken), wird moosgrün.

**Gemalte Bilder.** Wenige, immer aus dem Garten (abgelöst am 10.12.2026: keine Streifen mehr über den Seiten außer bei Anmelden und Start, statt dessen ein rundes Bild des Bereichs je Thema; ENTSCHEIDUNGEN.md, „Fünf Störungen“):

| Ansicht | Bild | Form |
| --- | --- | --- |
| Anmelden, Start | Obstwiese, der Eingang des Gartens | Streifen oben, etwa 170 Pixel hoch, läuft nach unten ins Papier aus |
| Themen | Bereich der Etappe, an der man gerade ist | Streifen oben, etwa 130 Pixel |
| Abzeichen | Kapelle, das Ziel | Streifen oben |
| Üben und seine Unterseiten | Kräutergarten | Streifen oben |
| Runde einer Station | Bereich der Etappe der Station | schmaler Streifen oben, etwa 45 Pixel. Hinter Noten und Antworten bleibt das Papier ruhig |
| Ergebnis, Station geschafft | das Beet der Station in voller Blüte | runder Ausschnitt über der Zahl, etwa 150 Pixel |
| Einstellungen | keines | – |

**Reiterleiste.** Hell wie die Karten, der gewählte Reiter moosgrün mit einem Strich oben. Die Symbole bleiben.

**Noch nicht Teil von B:** die Abzeichen (eigener Schritt, Baustein F, heute noch blaue Medaillen) und der Weg, der in Phase 4 der Garten wird.

**Prüfpunkte.** Alle Texte erreichen mindestens 4,5 : 1. Kein Streifen liegt unter Text. In der Runde steht hinter Noten und Antworten kein Bild. Gefüllte Flächen sind nie fast schwarz.

**Dateigröße.** Die Probe nimmt für die Streifen das ganze Bild des Bereichs (100 bis 270 KB). In Phase 4 bekommt jeder Streifen einen eigenen kleinen Ausschnitt, etwa 30 KB.

## Abzeichen (Schritt 4, Bildprobe 01.12.2026)

**Am 23.12.2026 abgelöst:** Die Abzeichen stehen in einer gemalten Scheune (ENTSCHEIDUNGEN.md, „Abzeichen neu entwickeln“, Sammlung in ABZEICHEN.md). Dieser Abschnitt beschreibt den früheren Stand.

Welche Abzeichen es gibt und wofür, fasst Baustein F neu (heute: Themen mit Bronze, Silber, Gold; Etappe geschafft und „Am Ziel“; Übungstage; Runden ohne Fehler). Hier geht es nur um Ort, Aussehen und Stufen. Bildprobe: [geruest/abzeichen-ideen.html](geruest/abzeichen-ideen.html), jede Idee als nachgebaute Abzeichen-Ansicht in der Farbwelt B. Bilder in `garten/entwurf/abzeichen/`.

| Idee | Ort und Aussehen | Stufen | Vorteil | Nachteil |
| --- | --- | --- | --- | --- |
| A, Gartenscheune | Daniels Gedanke vom 19.11.2026: das Innere einer Gartenscheune, jedes Abzeichen ein Fundstück aus einem Bereich auf einem Regalbrett (Honig, Kürbis, Kräuterbund, Kirschen, Sonnenblume, Trauben, am Ziel die Glocke). Noch nicht Gefundenes ist ein leerer Platz. | es kommt mehr dazu, etwa ein, zwei, drei Gläser Honig | am stimmungsvollsten | ein Bild mit allen Fundstücken an festen Plätzen ist aufwendig, neue Abzeichen brauchen ein neues Bild |
| B, gemalte Siegel | runde Plaketten mit dem Motiv des Bereichs | am Rand: Holz, Silber, Gold | klar, klein, überall gleich einsetzbar, neue Abzeichen sind einfach | am wenigsten eigen |
| C, Herbarium | ein Kräuterbuch des Klosters, jedes Abzeichen eine Seite mit einer gepressten Pflanze aus dem Beet der Station und einem Etikett | die Pflanze wird vollständiger: Knospe, Blüte, Frucht | führt den Garten weiter, die Pflanzen gibt es schon in den Steckbriefen | Seiten brauchen mehr Platz als Siegel |

**Meine Einschätzung:** C. Am schönsten weitergeführt, und Knospe, Blüte, Frucht passt zum Wachsen der Beete. B ist die sichere Wahl, A die stimmungsvollste, aber aufwendigste.

**Bildprobe:** Die Siegel und die Herbariumseiten gelangen gleich im ersten Versuch. Bei der Scheune malte die KI zwei Kürbisse. Die Etiketten im Herbarium sind im Bild leer, die Schrift legt die App darüber.

**Stand 01.12.2026:** Daniel hat zuerst B (Siegel) gewählt, dann A (Gartenscheune, siehe „Abzeichen in Worten“). Dazwischen schrieb er: „Evtl. doch A. Es wäre sinnvoll, die Abzeichen nicht nur stumpf an den Leveln auszurichten, sondern auch an interessanteren Errungenschaften. Dazu würde sich A besser eignen.“ Die Siegel-Probe (14 Motive in Holz, Tulpe und Kirschen auch in Silber und Gold, per Bildbearbeitung mit gleichem Motiv) liegt in `garten/entwurf/abzeichen/siegel/`.

### A genauer: Gartenscheune mit Fundstücken

Bildprobe: [geruest/abzeichen-scheune.html](geruest/abzeichen-scheune.html), Bilder in `garten/entwurf/abzeichen/scheune/`.

- **Bauweise:** Das Regal ist ein eigenes Bild, jedes Fundstück auch, freigestellt auf durchsichtigem Grund. Der Code stellt die Fundstücke in die Fächer (Lage der Bretter in Prozent der Bildhöhe). Ein neues Abzeichen braucht nur ein neues kleines Bild. Damit fällt der Nachteil von A weg.
- **Leere Plätze:** Noch nicht Gefundenes ist ein gestrichelter leerer Platz.
- **Geschichte:** Antippen zeigt, was es ist, wofür man es bekommen hat und wann. Nach einer Runde erscheint „Neues Fundstück“.
- **Stufen** nur, wo sie sinnvoll bleiben: Übungstage geben mehrere Gießkannen.
- **Errungenschaften:** (07.12.2026 umgesetzt, mit Änderungen: siehe ENTSCHEIDUNGEN.md, „Selbstständig weiter“, Baustein F.) Vorschlag, Inhalt von Baustein F. Je Etappe ein Fundstück aus ihrem Bereich (Honig, Kürbis, Kräuterbund, Kirschen, Sonnenblume, Sonnenuhr, Seerose, Rosenstrauß, Lilie, Farnwedel, Traubensaft, am Ziel die Glocke). Dazu Besonderes: zum ersten Mal selbst gesungen (Amsel), eine Runde ohne Fehler (Bergkristall, lupenrein), an 7, 30, 100 Tagen geübt (Gießkannen), abends geübt (Laterne), morgens geübt (Tautropfen), Spätblüher geschafft (Herbstzeitlose), alle freiwilligen Stationen eines Bereichs (Schubkarre voller Blumen), alte Übung aufgefrischt (Gartenschere), Abschluss beim ersten Versuch (Schlüssel zum Gartentor), erstes Chorlied angehört (Gesangbuch), „Einsingen zu Hause“ fünfmal (Teekanne), nach dem Ziel weitergeübt (Bienenkorb).
- **Bildprobe:** Einzelne Fundstücke auf weißem Grund lassen sich sauber freistellen, auch eingeschlossene Flächen in Henkeln. Vierblättrigen Klee malt die KI nicht (immer drei Blätter), deshalb der Bergkristall. Ein leeres Regal an der Scheunenwand hat der Schutzfilter des Bilddienstes zweimal grundlos gesperrt, ein freistehendes Regal ging. Schatten der Fundstücke sind noch bläulich, am Honigglas fehlen zwei Stückchen Tuch.


### Abzeichen in Worten (Vorschlag, 01.12.2026)

Daniel hat die Gartenscheune gewählt (ENTSCHEIDUNGEN.md, 01.12.2026). Hier steht, wie sie genau aussieht und funktioniert. Welche Errungenschaften es gibt, legt Baustein F fest, die Liste oben ist Vorschlag.

- **Ort:** Der Reiter „Abzeichen“ zeigt die Gartenscheune. Oben der gemalte Streifen der Kapelle (Regel aus B), darunter der Titel und die Zahl der Fundstücke, dann die Regale.
- **Regale:** Ein gemaltes Regal hat vier Fächer mit je drei Plätzen. Das erste Regal gehört dem Weg: elf Etappen und die Glocke am Ziel, das sind genau zwölf Plätze, in der Reihenfolge der Etappen. Darunter folgen weitere Regale für die besonderen Errungenschaften, so viele wie nötig. Man scrollt nach unten.
- **Plätze:** Jedes Abzeichen hat einen festen Platz. Ein noch nicht gefundenes ist ein gestrichelter leerer Platz. So sieht man, wie viel es noch zu entdecken gibt, ohne dass es verraten wird.
- **Fundstücke:** gemalt wie der Garten (Gouache, kräftige Farben, keine Umrisse), einzeln auf weißem Grund erzeugt und freigestellt (`garten/werkstatt/freistellen.py`), etwa 360 Pixel groß, im Regal etwa 70 Pixel. Ein Fundstück der Etappe kommt aus ihrem Bereich (Steckbrief).
- **Antippen:** Eine Karte unter dem Regal zeigt das Fundstück, seinen Namen, einen Satz, wofür es steht, und das Datum.
- **Nach einer Runde:** Statt „Neues Abzeichen“ erscheint „Neues Fundstück“ mit Bild und Satz.
- **Stufen:** nur, wo sie sinnvoll bleiben. Dann steht dasselbe Fundstück mehrmals auf seinem Platz, höchstens drei (eine, zwei, drei Gießkannen).
- **Prüfpunkte:** Jedes Fundstück ist im Regal auf dem Handy (etwa 70 Pixel) zu erkennen und hebt sich vom Holz ab. Leere Plätze sind zu sehen, ohne zu stören. Das Regal sitzt ohne hellen Kasten auf dem Papier (in der Probe mit `background-blend-mode: multiply`).
- **Dateigröße:** Regal etwa 100 KB, ein Fundstück 10 bis 25 KB.

## Stichprobe (Phase 4, Vorschlag, 01.12.2026)

Nach Daniels „Passt, weiter“ zu „Abzeichen in Worten“ beginnt Phase 4 mit einem Muster von jedem Teil. Probeseite: [geruest/garten-stichprobe.html](geruest/garten-stichprobe.html).

- **Bereich 1, Obstwiese am Bach:** das Probebild des Steckbriefs als voller Garten, dazu alle Beete in frisch und jung (`garten/buehne/obstwiese/`, gezeichnet mit `garten/buehne.js`). Auf der Probeseite stellt ein Regler den Fortschritt ein, Antippen eines Trittsteins sagt, welches Beet dazugehört.
- **Ein Fundstück in endgültiger Güte:** Honigglas und Bergkristall, neu freigestellt. Auf dem Holz des Regals zeigten die ersten Fundstücke Löcher (helles Tuch, helle Kristallflächen) und einen bläulichen Schattenfleck. Jetzt schneidet eine Maske von SAM 3 den Gegenstand aus, der Schatten fällt weg (`freistellen.py --maske`).
- **„Station geschafft“ in B** mit dem echten Beet (`geruest/richtungen/bilder/b-geschafft.webp`, aufgenommen mit `aufnahme.html?r=b&v=geschafft`). Neu gegenüber der Bildprobe: Der runde Ausschnitt zeigt das Beet in seinem jetzigen Stand und kommt aus der Zone in `bereich.json`. Darunter ein Satz zum Garten: „Dein Tulpenbeet im Garten treibt aus. Es blüht, wenn du diese Übung auch schwerer schaffst.“ Statt „Neues Abzeichen“ steht „Neues Fundstück: Bergkristall. Für deine erste Runde ganz ohne Fehler. Du findest es unter ‚Abzeichen‘.“ Beide Texte hat ein frischer Leser ohne Notenkenntnis geprüft. Danach ist „mit den freiwilligen Stationen“ durch „wenn du diese Übung auch schwerer schaffst“ ersetzt, und die Karte sagt, wo das Fundstück liegt und dass es das nur einmal gibt.

**Erste Fassung (01.12.2026):** Daniel: „nein, sieht viel schlechter aus als die Idealbeispiel.“ Neben dem Probebild aus dem Steckbrief war es deutlich: grelles gelbgrünes Gras statt ruhigem Salbeigrün, die Hecke mit roten Früchten statt weißer Blüte, die Glockenblumen ein lila Fleck. Ursache: eine Kette von Bildbearbeitungen (frisch in drei Durchgängen, daraus die Beete). Jede Bearbeitung malt das ganze Bild neu, etwas heller, greller und leicht verschoben, und das summiert sich.

**Zweite Fassung (Vorschlag):** Das Idealbild bleibt unverändert der volle Garten (`voll.webp`, für alle Beete). Jedes Beet bekommt für „frisch“ und „jung“ je eine einzige Bearbeitung des Idealbilds. Davon übernimmt `garten/werkstatt/einpassen.py` nur die Zone des Beets: am Rasen rundherum ausgerichtet (Versatz bis 10 Pixel), Farben dort an das Idealbild angeglichen (Mittel und Streuung je Farbkanal), weich eingesetzt. Die Abweichung am Rand der Zone sinkt dabei etwa auf die Hälfte. `frisch.webp` ist das Idealbild mit allen frischen Zonen. Sechs Bilder, zusammen 1,1 MB (vorher elf mit 2,6 MB).

**Was die Stichprobe sonst gezeigt hat:**

- Junge Beete: „Blätter ohne Blüten“ malt die KI mit Blüten. Es hilft, nur das Sichtbare zu beschreiben („only clumps of long narrow upright green daffodil leaves, all green“).
- Was die KI außerhalb des Beets ändert (beim Vierfarbenbeet malte sie einen Baum ins Margeritenbeet), fällt weg, weil nur die Zone zählt.
- Je zwei Beete liegen auf gleicher Höhe, die Stationen stehen in gleichen Abständen am Weg. Jede Station liegt neben ihrem Beet.
- `buehne.js` kann die Sandfarbe des Wegs je Bereich nehmen (`weg.sand`). Die erste, grelle Fassung brauchte das, das Idealbild nicht.

Offen: Daniels Vergleich der zweiten Fassung mit dem Idealbild und den Worten.

## Bereich für Bereich (Phase 4, Vorschlag, ab 01.12.2026)

Daniel zur zweiten Fassung der Obstwiese: „Ja, weiter.“ Die Bereiche entstehen jetzt nacheinander nach diesem Muster. Probeseite mit allen fertigen Bereichen als ein Weg: [geruest/garten-bereiche.html](geruest/garten-bereiche.html).

**Bereich 2, Gemüsegarten** (`garten/buehne/gemuesegarten/`): Das Probebild aus dem Steckbrief ist unverändert der volle Garten. Sieben Parzellen haben frisch und jung, die Kürbisse nur frisch. Das Anzuchtbeet oben links gehört zur Kulisse. Acht Bilder, zusammen 1,6 MB.

- Das Werkzeug `einpassen.py` misst die Farbe jetzt an einem breiteren Rand (120 statt 50 Pixel) und gleicht danach die Erde jeder Zone an die Erde des Probebilds an (`"erde": true`). Ohne das wurde das leere Kürbisbeet grau, weil Schubkarre und Zaun am schmalen Rand die Farbe verfälschten. Die Obstwiese ist noch mit der ersten Fassung des Werkzeugs eingepasst, so wie Daniel sie gesehen hat.
- Die jungen Kohlköpfe malte die KI dreimal ins falsche Beet, auch wenn das Beet über seine Nachbarn benannt war. Geholfen hat, nur einen Ausschnitt mit diesem einen Beet zu bearbeiten (`garten/entwurf/ausschnitt/02-rotkohl.webp`) und das Ergebnis an seine Stelle zu setzen.
- Der Weg ist gestampfte Erde. Die Wegsuche bekommt deshalb ihre eigene Sandfarbe (`weg.sand`).

**Übergang zwischen zwei Bereichen:** Der obere Bereich liegt über dem unteren und blendet unten aus. Erste Fassung, Gemüsegarten über Obstwiese: 180 Pixel Überlappung, 140 Pixel Blende, bei 1024 Pixeln Bildbreite (verbessert, siehe unten). Sein Erdweg mündet so in die Lücke der Weißdornhecke, jede Seite behält ihre Grenze aus dem Steckbrief. Kein Streifen dazwischen, keine Mauer mit Bogen mehr. Noch roh: Die Kronen der Hecke werden nach oben blass, der Weg trifft die Lücke etwas links von ihrer Mitte. Gebaut ist das in der Probeseite, noch nicht in `garten/buehne.js`.

**Prüfung durch Claude (04.12.2026, auf Daniels „Prüfe selbst“):** in echter Größe (390 Pixel breit), in Farbe und in Grau, je Beet frisch, jung und voll nebeneinander, dazu der Übergang auf der echten Seite.

- Bestanden: Der Weg ist ohne Lücke zu sehen, frisch und voll unterscheiden sich auch in Grau auf einen Blick, Kürbisse und der Rot-Weiß-Wechsel sind oben die auffälligsten Stellen, der Bereich ist in Braun und Orange deutlich anders als die hellgrüne Obstwiese, jede Station liegt neben ihrem Beet.
- Nachgebessert: **Bohnen** hatten frisch sechs Stangen und voll drei, jung Ranken ohne Stangen, die voller wirkten als voll. Jetzt frisch drei kahle Stangen, jung Ranken bis zur Mitte an denselben Stangen (aus einem Ausschnitt, `garten/entwurf/ausschnitt/02-bohnen.webp`). **Kohl und Salat** jung zeigten Keimlinge statt kleiner Köpfe, jetzt neun kleine Köpfe (Ausschnitt `02-kohl.webp`).
- Nachgebessert: **Übergang.** Mit der geraden Blende schien über der Hecke ein Keil Wiese mit einem zweiten Wegstück durch, und der Erdweg traf die Lücke links von ihrer Mitte. Jetzt blendet der Gemüsegarten an den Seiten früh aus (über der Hecke) und in der Lücke spät, 260 Pixel Überlappung. Sein Weg reicht bis in die Lücke, die Hecke bleibt an den Seiten klar.
- Bleibt so: Das Anzuchtbeet oben links ist Kulisse und steht schon am Anfang mit Pflanzen da. Je zwei Beete liegen auf gleicher Höhe wie in der Obstwiese.

Daniels „Prüfe selbst“ ist als Annahme eingetragen, nicht als Entscheidung. Es geht mit Bereich 3 weiter.

**Bereich 3, Kräutergarten** (`garten/buehne/kraeutergarten/`, 04.12.2026, nach Daniels zweitem „Prüfe selbst“): Das Probebild ist unverändert der volle Garten. Die fünf Beete der Stationen liegen rechts untereinander: Salbei, Zitronenmelisse, Kamille, Lavendel, oben die Kräuterspirale. Das Raster links ist Kulisse.

- **Wie gemalt:** Salbei, Melisse und die Kräuterspirale als Ausschnitt, Kamille und Lavendel aus dem ganzen Bild (lila Lavendel und weiße Kamille findet die KI dort sicher). Ausschnitte zoomt die KI manchmal leicht. `einpassen.py` richtet sie jetzt selbst aus (`"ausschnitt"` im Auftrag: Maßstab und Verschiebung, verglichen außerhalb der Zone).
- **Stationen:** Die Beete liegen ungleich hoch. Deshalb gibt `bereich.json` die Höhe jeder Station an (`weg.stationenY`). Der Kies liegt auch zwischen den Beeten, die Wegsuche bekommt deshalb eine Spalte (`weg.spalte`). Beides kann `buehne.js` jetzt.
- **Übergang:** Der Kräutergarten liegt 150 Pixel über dem Gemüsegarten, weniger als dort, weil seine Hochbeete fast bis an den unteren Rand reichen. Sein Kies läuft in die Lücke des Flechtzauns.
- **Selbst geprüft:** Bestanden: Weg ohne Lücke, frisch und voll auch in Grau verschieden, die Kräuter unterscheiden sich in Farbe und Wuchs (silbriger Salbei, grüne Melisse, weiße Kamille, lila Lavendel), heller Kies und Silbergrün grenzen ihn klar vom Gemüsegarten ab, die Schilder sind als Schilder zu erkennen. Nachgebessert: Melisse jung behielt rechts die große Pflanze (jetzt links junge Pflanzen, rechts Keimlinge, Erde angeglichen); beim leeren Lavendelbeet hatte die KI ein zusätzliches Schild gemalt (übermalt); die Stationen lagen zuerst zwischen den Beeten (Spalte); die Trittsteine wirkten auf dem breiten Kies wie Findlinge (`buehne.js`: höchstens 60 Pixel breit).
- **Bleibt so:** Melisse und Kamille behalten im vollen Zustand ihre Begleitpflanzen aus dem Probebild (die große Blattpflanze, das spitze Gras). Die Spirale ist im Probebild ein Steinring, keine echte Spirale.

**Übergänge geprüft (04.12.2026, auf Daniels „Prüfe die Übergänge zwischen den Etappen“):** beide Übergänge in echter Größe, am Anfang und mit allem geschafft.

- Gefunden: Die langen Blenden (260 und 150 Pixel) liefen durch die untersten Beete des oberen Bereichs. Bohnen, Erbsen, Salbei und das Kulissenbeet verloren ihren unteren Rand in Hecke oder Zaun. Wo beide Bilder halb durchsichtig übereinanderlagen, entstand ein milchiger Schleier, über der Lücke im Flechtzaun eine weiße Wolke.
- Neue Regel (Vorschlag): Zwei Bereiche überlappen sich nur im freien Boden, also im Weg unter den untersten Beeten des oberen und im Rasen über der Grenze des unteren. Gemessen: über der Weißdornhecke etwa 70 Pixel Wiese, unter den Parzellen etwa 100 Pixel Erdweg, über dem Flechtzaun etwa 65 Pixel Rasen, unter den Hochbeeten etwa 60 Pixel Kies. Daraus 72 und 62 Pixel Überlappung, durchsichtig ab 30 bis 60 und ab 24 bis 50 Pixel.
- Eine kurze gerade Blende sah wie mit dem Lineal gezogen aus. Die Kante wandert jetzt um bis zu 10 Pixel unregelmäßig auf und ab (drei Sinuswellen). So endet der Erdweg wie ein Querweg ausgefranst in der Wiese über der Hecke, der Kies im Rasen vor dem Zaun.
- Für die nächsten Bereiche: Ein Probebild braucht unten unter den Beeten und oben über der Grenze einen Streifen freien Boden. Fehlt er, wird der Übergang eng.

**Bereich 4, Kirsch- und Beerengarten** (`garten/buehne/kirschgarten/`, 04.12.2026, nach Daniels „Ja, weiter“): Das Probebild ist unverändert der volle Garten. Johannisbeerstrauch, zwei Erdbeerbeete, Himbeeren am Spalier und zwei Heidelbeersträucher haben frisch und jung, der Kirschbaum mit Leiter nur frisch (kahl, ohne Korb).

- **Wie gemalt:** alles aus dem ganzen Bild, weil sich Strauch, Spalier, Busch, Beet und Baum in der Form klar unterscheiden. Der Erdabgleich gilt nur beim leeren Erdbeerbeet. Sonst gibt es hier kaum offene Erde, und der Abgleich träfe Stämme und Schatten (`einpassen.py` kann ihn jetzt je Ebene abschalten).
- **Selbst geprüft:** Bestanden: Die Pflanzungen unterscheiden sich in der Form, frisch und voll auch in Grau, die Kirschpaare sind zu erkennen, die rote Farbwelt grenzt ihn vom silbrigen Kräutergarten ab. Nachgebessert: Das Himbeerspalier baute die KI zuerst zu einem Gewirr dünner Äste um; die jungen Erdbeeren waren zuerst dichte Blütenteppiche ohne Beetrand und wirkten voller als die reifen.
- **Übergang zum Kräutergarten:** Über dessen Buchshecke ist nur etwa 30 Pixel Wiese frei, also 32 Pixel Überlappung. In der Heckenlücke wuchs Wiese, der Weg hatte dort eine Lücke. Jetzt führt der Kies des Kräutergartens durch die Lücke bis an den Bildrand (nur dieses Stück eingepasst, in `frisch.webp` und `voll.webp` des Kräutergartens) und trifft dort den rotbraunen Erdweg.
- **Bleibt so:** Die Spannschnüre am kahlen Himbeerspalier sind nur im frischen Zustand zu sehen.

**Bereich 5 bis 7** (Terrassen, Heckenlabyrinth, Teich, 04.12.2026, Claude selbstständig auf „erst alle Etappen zusammenfügen“): wie Bereich 4, das Probebild ist unverändert der volle Garten. Was je Bereich besonders war, steht im `_hinweis` seiner `bereich.json`.

- **Terrassen:** Jede Station hat ein Terrassenpaar links und rechts der Treppe (eine Zone aus zwei Flächen). Die KI verwechselte beim Abzählen die Terrassen, die oberen sind deshalb aus Ausschnitten je Seite bearbeitet (`garten/entwurf/ausschnitt/05-*.webp`). Der Weg ist die Sandsteintreppe.
- **Heckenlabyrinth:** Die drei Formschnittkugeln: Hof leer gemalt, dann die Kugeln aus dem Probebild verkleinert eingesetzt, damit es genau drei an denselben Stellen bleiben. Der Weg ist weißer Kies wie die Höfe (`weg.spalte`).
- **Teich:** Seerosen, Iris mit Spiegelbild und Weide aus dem ganzen Bild. Der Weg sind graue Trittsteine. Oben endet er im Rasen, der Ziegelweg des Laubengangs beginnt darüber.

**Bereich 8 und 9, vorläufig** (Laubengang, Kreuzgang, 07.12.2026, Claudes Wahl, ENTSCHEIDUNGEN.md „Selbstständig weiter“): Die Bildbearbeitung war nicht erreichbar. Die frischen Probebilder aus dem Steckbrief (`garten/entwurf/steckbrief/08-frisch`, `09-frisch`) sind aber fast gleich aufgebaut wie die vollen. Deshalb kommt frisch je Beet aus ihnen, eingepasst wie sonst. Eine junge Stufe fehlt: Ein Beet springt von frisch auf voll. Beim Kreuzgang ohne Erdabgleich, weil der die Erde grünlich färbte.

- Geprüft im Browser, am Anfang und mit allem geschafft. Der Abschluss-Stein des Laubengangs lag im dunklen Schatten der Laube, jetzt am hellen Eingang (`weg.stationenY`).
- Übergänge mit den bisherigen Werten (40 Pixel, Blende 10 bis 34): Der Ziegelweg endet weich im Rasen über dem Teich, das Pflaster des Kreuzgangs im Rasen über der Laube. Über dem Dach des Kreuzgangs liegt noch das Probebild des Schattengartens. Diese Naht wird erst mit Bereich 10 ordentlich.
- Für 10 und 11 taugen die frischen Probebilder nicht: Im Schattengarten blieben die Hortensien voll und alles lag versetzt, der Weinberg ist ganz anders aufgebaut. Sie warten auf die Bildbearbeitung, ebenso die junge Stufe von 8 und 9.
- Nachgeholt am selben Tag: die junge Stufe von 8 und 9 (Laubengang aus Ausschnitten, Kreuzgang aus dem ganzen Bild). Die Laube und das Abschlussbeet des Kreuzgangs brauchen keine, ihr Abschluss hat keine freiwilligen Stationen. Der Rosenbogen ist in jeder Stufe etwas anders geformt.

**Bereich 10, 11 und die Kapelle** (07.12.2026, Claudes Wahl): Die Bildbearbeitung geht wieder, über eine Kopie des pausierten Spaces.

- **Schattengarten:** Farne unten links, gelbe Blumen in der Sonne rechts, kahle Hortensien oben links am Abschluss. Bei den Hortensien setzte die KI kahle Sträucher erst zusätzlich ins Farnbeet. Geholfen hat „Remove all leaves and all blue flowers from …“ statt „they are small bare shrubs“. Die Trittsteine liegen teils in Sonne, teils im Schatten: `weg.sand` darf deshalb jetzt eine Liste von Farbbereichen sein (`garten/buehne.js`).
- **Weinberg:** Je Station zwei Flächen links und rechts von Weg und Treppe: unten die großen Reben, in der Mitte und oben die Terrassen. Eine Bearbeitung aller Reben auf einmal malte den Weinberg neu und mit anderen Terrassenhöhen. Örtlich begrenzt („Only change the big grapevines in the foreground … Do not change the upper half of the picture at all“) blieb alles an seinem Platz. Die Zonen überlappen sich um etwa 30 Pixel, sonst schien an den Mauern das volle Bild mit Herbstlaub durch.
- **Kapelle:** keine Stationen, ein „Beet“ über das ganze Bild (`garten/buehne/kapelle/`). Vor dem Ziel das frische Probebild (Tür zu, schlichte Wiese), am Ziel das volle (Tür offen, Kerzenlicht, Blumenwiese, Linde in Blüte).
- Geprüft im Browser am Anfang, mitten in der Etappe und mit allem geschafft. Die Nähte zwischen den Bereichen sind noch die einfache Blende von oben.

**Übergänge zwischen den Bereichen** (07.12.2026, Claudes Wahl, auf Daniels Auftrag vom 04.12.2026):

- Erst versucht: ein eigener Streifen zwischen zwei Bereichen, den die KI aus beiden Nachbarbildern ergänzt (`garten/werkstatt/naht.py`, Vorlagen in `garten/entwurf/naht/`). Das taugt mit Qwen-Image-Edit nicht. Beim ersten Versuch malte es einen Waldstreifen in anderer Perspektive und legte Trittsteine aufs Dach, beim zweiten malte es das ganze Bild neu.
- Stattdessen wie in echter Perspektive: Das Nahe (unten im Bild) verdeckt das Ferne (oben). Steht oben im unteren Bild etwas Hohes, liegt der untere Bereich vorn (`"vorne": "unten"` beim oberen Bereich in `garten/garten.json`), und sein oberer Rand ist im Bild selbst durchsichtig (`garten/werkstatt/vorne.py`).
  - Kreuzgang vor Schattengarten: Das Dach endet scharf am First, dahinter liegt der Waldboden, der Trittsteinweg verschwindet hinter dem Dach. Die Himmelsreste in den Dachecken sind durchsichtig.
  - Schattengarten vor Weinberg: Der obere Rand ist als Baumkronen ausgeschnitten (Bögen verschiedener Größe mit kleinen Blattbögen, schmale tiefe Kerben geschlossen). Darüber beginnt der Weinberg mit seinem Sandweg.
  - Weinberg vor Kapelle: Der Himmel oben rechts ist durchsichtig, dahinter liegt die Wiese der Kapelle. Zwischen den kahlen Zweigen der frischen Stufe ist auch der eingeschlossene Himmel herausgenommen, die Farbe am Rand ist vom Himmel befreit (kein heller Saum).
- Wo ein Weg in einer Wiese endete, ist er nachgemalt: KI-Bearbeitung des ganzen Bereichs, davon nur das Wiesenstück übernommen und farblich angeglichen (`garten/werkstatt/flicken.py`, frisch und voll gleich). Trittsteine vom Teich bis an den Rand unter dem Ziegelweg, ein kurzes Pflasterstück hinter der Laube bis an das Pflaster des Kreuzgangs, Sandsteinplatten von der Terrassentreppe durch das Gartentor im Kirschgarten.
- Fehler behoben: Jeder Bereich hatte die grüne Platzhalterfarbe als Hintergrund. An den Nähten blendete der obere Bereich deshalb in Grün statt in den unteren, es lag ein blasser Streifen über jeder Naht. Jetzt verschwindet die Farbe, sobald ein Bereich gezeichnet ist.
- Nebenbei behoben: ein schmaler schwarzer Streifen am rechten Rand des frischen Weinbergs und der jungen Johannisbeere (Versatz beim Einpassen).
- Die übrigen Nähte (1 bis 7 und Terrassen zum Labyrinth) blenden wie bisher von oben über. Dort führt der Weg schon hinüber.
- Geprüft im Browser auf Handygröße an jeder geänderten Naht, frisch und voll. Die Stationen liegen unverändert auf dem Weg.

## Wie es weitergeht (Vorschlag)

Für die ganze App ist B gewählt und beschrieben, Daniel: „Passt, weiter.“ Die Abzeichen sind als Gartenscheune gewählt und in Worten beschrieben. Daniel zu „Abzeichen in Worten“: „Passt, weiter.“ Damit ist Phase 3 beschrieben. Phase 4 hat mit der Stichprobe begonnen, Daniel hat ihre zweite Fassung angenommen („Ja, weiter“). Bereich 2 bis 7 und ihre Übergänge liegen vor, 8 und 9 vorläufig ohne junge Stufe (oben, „Bereich für Bereich“). Die Fundstücke und die Ansichten der App sind eingebaut (07.12.2026). Seit dem Abend des 07.12.2026 sind auch 10, 11, die Kapelle und die junge Stufe von 8 und 9 da, die Übergänge sind ausgearbeitet (oben). Offen: Daniels Blick auf den ganzen Garten.
