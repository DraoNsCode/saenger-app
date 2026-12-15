# Dritte frische Prüfung von garten2 (12.12.2026)

Prüfung durch einen frischen Subagenten ohne Kenntnis der Entstehung, nach dem Auftrag der zweiten Prüfung (gleicher Prüfmaßstab), dazu eine Liste früherer Befunde zum Nachsehen. Screenshots nach Commit `08354c5` (nicht im Repository). Bericht ungekürzt.

---

# Prüfbericht: neuer Klostergarten (`#/garten-neu`)

Alle Pixelangaben beziehen sich auf die Screenshots (Handy 750 × 1624 px, also 2 px je Punkt). „Bildpixel“ heißt: gemessen im zusammengesetzten Gartenbild aus den Kacheln, 1024 px breit.

## 1. Tabelle

| Nr | Urteil | Beleg |
|---|---|---|
| 1 Blickwinkel | teilweise | Die Kapelle ist wie vorgesehen von der Seite gemalt (start-01). Sonst ist der Garten meist schräg von oben gesehen, mit Sprüngen. Die Kreuzgang-Beete sind genau von oben gemalt (start-04, x 100–650, y 0–370). Direkt darunter steht der Bogengang von vorn (y 600–720) und die Pergola mit Bänken schräg von vorn (x 310–580, y 740–900). Die Terrassen wirken fast wie ein Grundriss (start-07). Die Hochbeete im Kräutergarten sind deutlich schräg gemalt, mit sichtbarer Vorderwand (start-09, x 415–640, y 520–1150). Die Seitenwände des Kreuzgangs sind umgeklappte Halbkreise (start-04, x 35–75 und 680–720, y 0–520). |
| 2 Maßstab | erfüllt | Die Bänke im Laubengang sind je etwa 75 px breit (start-04, x 350–425 und 480–555, y 850–900), die Bank im Labyrinth etwa 70 px (mitte-06, x 430–500, y 680–720). Die Tore messen 85–110 px (start-03, x 330–415, y 940–1000; start-07, x 330–440, y 150–250; start-08, x 325–435, y 30–90). Die Bäumchen im Labyrinth (65–70 px, mitte-06, x 210–370, y 815–945) sind so groß wie die kleinen Bäume im Kirschgarten (start-08, x 125–200, y 210–310). Die Beete sind 190–330 px breit. Nur die Tür der Kapelle ist mit 30 px klein (start-01, x 430–460, y 615–670); sie gehört zur Ausnahme Kapelle. |
| 3 Weg | teilweise | An 10 von 11 Übergängen ändert sich die Wegbreite um höchstens etwa ein Fünftel, der Versatz ist höchstens 1,5 % (z. B. Schattengarten → Kreuzgang 92 → 80 Bildpixel). Ausnahme Teich → Labyrinth: Zwischen Teich und Heckenbogen ist der Weg etwa 60 px breit (start-06, x 327–387, y 140–200), gleich hinter dem Bogen 90–95 px (x 367–460, y 330–420). Das ist gut ein Drittel Unterschied. Durch Wasser führt der Weg nur gewollt: über Trittsteine (start-05, x 270–470, y 940–1340) und über die Brücke (start-12, x 345–420, y 1165–1300). Er stößt nirgends auf eine Mauer oder einen Zaun ohne Tor. |
| 4 Farben | teilweise | Eine nackte gerade Farbnaht gibt es nicht. Die Farbwechsel liegen aber gebündelt an den Quermauern, statt sich zu verteilen: vom dunklen Kapellenhügel zum olivgrünen Weinberg an der Mauer (start-01, y 1220–1300); vom hellen Labyrinth zum dunkleren Grün der Terrassen an der geraden Steinmauer (start-07, y 140–270); blasser Rasen im Kreuzgang zwischen zwei geraden Mauern (mitte-0, y 310–400 und 1100–1200). Weich ist nur der Übergang vom Weinberg zum Schattengarten über die Bäume (start-02, y 1100–1380, bis start-03, y 0–300). |
| 5 Nichts abgeschnitten | erfüllt | Mauern, Hecken und Zäune laufen bis zum Bildrand oder enden an Torpfosten (start-01, y 1220–1290; start-06, y 170–270; start-07, y 1230–1290; start-09, y 100–200 und 1275–1340; start-11, y 415–500). Die Bäume an der Grenze Weinberg/Schattengarten laufen sichtbar weiter (start-02, y 1050–1380, und start-03, y 0–200). |
| 6 Gesamteindruck | teilweise | Der Garten wirkt eher als ein Garten denn als Stapel. Dafür spricht: ein durchgehender Weg, gleiche Malweise, ähnliche Grüntöne, keine harten Nähte (Übersichtsbögen von start, mitte und alles). Dagegen spricht: An 10 von 11 Übergängen liegt ein Riegel über die ganze Breite (Mauer, Hecke, Zaun, Bogengang), und nichts ragt über eine Grenze. Man liest den Garten als Folge von Streifen. Die Kapelle ist flächiger gemalt als der Rest (start-01 gegenüber start-02). |
| 7 Stationen | erfüllt | Im Code ist `.gb-station` 48 × 48 Punkte groß, der sichtbare Stein 32 Punkte (padding 8), der Abschlussstein 38 Punkte. Zwei Stationen liegen mindestens 80 Punkte auseinander. Die Steine heben sich klar ab (start-02, x 330–405, y 325–400). Schwächer: Geschaffte hellbraune Steine auf hellbraunem Weg (mitte-10, x 405–470, y 1220–1290); dort hilft das Häkchen. |
| 8 Geschafft / offen | erfüllt | Geschaffte Steine tragen ein weißes Abzeichen mit Haken, 20 Punkte groß (mitte-0, x 330–415, y 995–1075). Offene Steine haben keins (mitte-0, x 345–425, y 455–530). Der Unterschied liegt in der Form, nicht nur in der Farbe. Dazu wächst das Beet. |
| 9 Wo bin ich? | erfüllt | Die Ansicht öffnet bei der eigenen Station, mit Ring, Name und dem Knopf „Weiter: …“ (start-0, x 90–455, y 915–1090, Knopf x 35–715, y 1370–1470; mitte-0, x 270–500, y 795–975). Ist alles geschafft, öffnet sie oben „Am Ziel“ (alles-0 ist gleich alles-01). Kleine Schwäche: Die Kopfzeile „40 von 49“ ist dann aus dem Bild gescrollt. |
| 10 Nichts verdeckt | teilweise | Lernbeete und Steine bleiben frei. Aber: Stationsname und Etappenschild stoßen aneinander (start-0 und start-12, x 90–730, y 1045–1150). Schild 4 verdeckt ein Zier-Hochbeet, dessen Rest unten herausschaut (start-08, x 515–640, y 1255–1290). Schild 8 deckt einen Teil der Rosenhecke ab (start-05, x 400–480, y 290–440). |
| 11 Geräte | erfüllt | Handy: alle Bilder. Tablet: Spalte 512 Punkte breit (tablet-mitte). PC: 512 Punkte, Bild 1:1 scharf (pc-mitte). Einschränkungen am PC: Man sieht nur einen Bereich. Daneben ist der Bildschirm leer (pc-mitte, Originalpixel x 500–1015 und 2045–2560). Der Knopf ist breiter als das Bild (x 965–2095 gegenüber x 1018–2043). Schmale Handys (320 Punkte) zeigen die Bilder nicht, das ist nicht prüfbar. |
| 12 Datenmenge | erfüllt | 104 Bilddateien, zusammen 3,47 MB (Kacheln 2,17 MB, Ebenen 1,30 MB), dazu 19 kB Daten. Ferne Kacheln lädt die App erst beim Hinscrollen (`loading: lazy` im Code). |
| 13 frisch / jung / voll | teilweise | Klar zu unterscheiden in Obstwiese (start-12, mitte-12, alles-12), Kreuzgang (start-04, mitte-04, alles-04, x 100–650, y 0–370), Laubengang, Teich und Labyrinth. Unklar im Gemüsegarten: „jung“ sieht fast aus wie „frisch“, es kommen nur 3–5 kleine Salatköpfe dazu (start-10 gegenüber mitte-10, x 410–670, y 590–735 und x 390–660, y 965–1125). Unklar im Kräutergarten: „jung“ sieht fast aus wie „voll“ (mitte-09 gegenüber alles-09, x 400–595, y 685–805 und x 415–610, y 1010–1150). Laut den Ebenen-Dateien: Im Weinberg ist die linke Reihe von `rf-synkope` bei „jung“ und „voll“ gleich (grünes Laub, vgl. alles-02, x 0–330, y 840–930). Im Labyrinth ist `zc-ablauf-jung` mit drei dichten, großen Büschen voller als die drei Bäumchen bei „voll“ (mitte-06, x 210–370, y 815–945). Manches „frisch“ wirkt schon fertig: die kahle Pergola mit Bänken (start-04, x 310–580, y 740–900) und der trockene Brunnen (start-06, x 200–390, y 400–560). |
| 14 Lageplan | teilweise | Teich, Labyrinth und die geraden Achsen bringen Abwechslung. Aber sechs Bereiche folgen demselben Muster: Der Weg läuft als gleichmäßige Schlangenlinie, die Beete liegen in gleichen Abständen abwechselnd links und rechts (start-03, start-06, start-08, start-10, start-11, start-12). Dazu kommen drei streng symmetrische Raster (Weinberg start-02, Kreuzgang start-04, Terrassen start-07). |
| 15 Bildfehler | teilweise | Keine Schrift, keine Gesichter, keine Figuren. Auf dem Weg liegt nichts außer einem kurzen Draht. Dafür gibt es mehrere kleine Fehler, siehe Fehlerliste. |

## 2. Fehler nach Schwere

**Schwer:** keine gefunden.

**Mittel**
1. **Wachstum kaum zu sehen (Gemüse- und Kräutergarten).** Im Gemüsegarten ist „jung“ fast gleich „frisch“ (start-10 gegenüber mitte-10, x 410–670, y 590–735 und x 390–660, y 965–1125). Im Kräutergarten ist „jung“ fast gleich „voll“ (mitte-09 gegenüber alles-09, x 400–595, y 685–805 und x 415–610, y 1010–1150). Laut den Ebenen-Dateien ebenso: In `rf-synkope` ist die linke Reihe bei „jung“ und „voll“ gleich, und `zc-ablauf` wirkt bei „jung“ voller als bei „voll“.
2. **Zierpflanzen sehen bei „nichts geschafft“ schon aus wie fertige oder wachsende Lernbeete** (früherer Befund, nur teilweise behoben).
   - Blühende Rosen (start-04, x 0–320, y 830–1110; start-05, x 205–480, y 230–460) gleichen dem vollen Lernbeet daneben (alles-04, x 200–380, y 1160–1290).
   - Blühender Lavendel (start-12, x 25–185, y 840–970) gleicht dem vollen Glockenblumenbeet (alles-12, x 175–390, y 255–400). Auch die Obstbäume blühen schon bei „nichts geschafft“.
   - Die grünen Zier-Reben im Weinberg (start-02, x 420–750, y 715–810 und x 0–750, y 990–1100) sehen aus wie Lernreihen im Zustand „jung“.
   - Leere Zier-Töpfe im Kräutergarten sehen aus wie frische Lernbeete (start-09, x 235–300, y 275–320 und x 135–200, y 720–765).
3. **Am Teichausgang wird der Weg schlagartig breiter**: etwa 60 px vor dem Heckenbogen, 90–95 px dahinter (start-06, x 327–387, y 140–200, dann x 367–460, y 330–420).
4. **Die Seitenwände des Kreuzgangs bestehen aus umgeklappten Halbkreisen ohne Dach**, während Ober- und Unterseite Ziegeldächer haben (start-04, x 35–75 und 680–720, y 0–520; mitte-0, gleiche x, y 340–1100). Das sieht man bei „mitte“ gleich beim Öffnen.
5. **Blickwinkel springt in einem Bild**: Kreuzgang-Beete genau von oben, Bogengang von vorn, Pergola schräg von vorn (start-04, x 100–650, y 0–370, dann y 600–720, dann x 310–580, y 740–900).
6. **Ein Beet wechselt den Kasten von Zustand zu Zustand** (Lernbeet `ac-hoeren`): bei „frisch“ ein dunkler Holzkasten, bei „jung“ ein oranger Trog, bei „voll“ ein offener Lattenrahmen (start-08, mitte-08, alles-08, jeweils x 385–630, y 690–790).
7. **PC ohne Überblick** (früherer Befund, nur teils behoben). Das Bild ist nicht mehr hochgezogen. Man sieht aber nur einen Bereich, etwa 8 % des Gartens und damit weniger als am Handy. Daneben ist der Bildschirm leer (pc-mitte, Originalpixel x 500–1015 und 2045–2560).

**Leicht**
- **Heidelbeeren** (früherer Befund, noch zu sehen): neun gleiche runde Kugeln auf Stielen, jetzt mit blauen statt schwarzen Punkten. Sie wirken wie Lutscher oder Kugeln (mitte-08, x 130–365, y 440–640). Der Zustand „jung“ sieht aus wie Kohlköpfe (Ebene `ac-klopfen-jung`).
- **Weinberg**: Drähte ohne Pfosten quer über die leeren Terrassen (start-02, x 0–330 und 410–750, y 465–505). Ein Drahtstück ragt in den Weg (start-02, x 335–360, y 318–324). Hinter den kahlen Spalieren liegt ein heller, verwaschener Schleier (start-02, x 0–750, y 290–330).
- **Kahle Weide** (Teich, „frisch“): heller Schleier um den Stamm und oben rechts ein Rest der grünen Krone (start-05, x 420–560, y 520–700 und x 680–750, y 520–600).
- **Kahler Baum in der Obstwiese** steht auf einem hellen, verwischten Oval (start-11, x 205–390, y 640–830).
- **Wirbel in der Wiese** des Gemüsegartens, in allen Ständen (start-10, x 590–750, y 760–940).
- **Grüne „Kapseln“ ohne Sinn** im Kirschgarten (start-08, x 540–610, y 485–535 und x 615–705, y 580–640).
- **Busch wie ein Schneemann** in der Obstwiese (start-12, x 535–650, y 600–735).
- **Dunkler Ring im Rasen** des Kreuzgangs (start-04, x 180–205, y 478–503).
- **Zweig liegt quer auf einem Terrassenbeet** (start-07, x 620–700, y 325–370).
- **Halb aufgelöstes Zier-Hochbeet unter Schild 4**, der Rest schaut unten heraus (start-08, x 515–640, y 1255–1290).
- **Stationsname und Etappenschild stoßen aneinander** (start-12, x 90–730, y 1045–1150).
- **Mitte des Platzes mit der Sonnenuhr**: Dort steht nur ein graues Kästchen, als Sonnenuhr nicht zu erkennen (mitte-06, x 410–480, y 1075–1165).
- **Grün gestreifter Bogen im Tor des Bogengangs** (start-04, x 335–410, y 560–600).
- **Kapelle in anderer Malweise**: flächig, wie ein Plakat (start-01 gegenüber start-02).
- **Knopf am PC breiter als das Bild** (pc-mitte, Originalpixel x 965–2095 gegenüber Bild x 1018–2043).

## 3. Was gut gelungen ist

- **Ein Weg ohne Bruch** vom Bach bis zur Kapelle. Jede Mauer hat ein Tor. An 10 von 11 Übergängen passen Breite und Lage des Weges.
- **Stationen** sind groß und gut zu sehen (Tippfläche 48 Punkte). Das Häkchen ist eindeutig.
- **Orientierung beim Öffnen**: Die Ansicht springt zur eigenen Station mit Ring, Name und „Weiter“. Ist alles geschafft, öffnet sie oben an der Kapelle.
- **Gleicher Maßstab** für Bänke, Tore und Beete.
- **Drei klare Stufen** in Obstwiese, Kreuzgang, Laubengang, Teich und Labyrinth.
- **3,47 MB**, weit unter der Grenze.
- **Behobene frühere Fehler**:
  - Maßstab im Labyrinth stimmt jetzt.
  - Die Sonnenuhr bleibt in der Mitte, nur der Ring wächst von Erde über Hecke zu blühender Hecke (start-06, mitte-06, alles-06, x 350–545, y 1035–1205).
  - Im Weinberg steht bei „frisch“ jetzt ein kahles Spalier von der Seite (start-02).
  - Am Teichausgang führt der Weg jetzt durch einen Heckenbogen, nicht mehr unter einen Heckenkeil (start-06, x 320–420, y 200–275).
  - Am PC ist das Bild nicht mehr hochgezogen.

## 4. Urteil

Der Prüfmaßstab ist nicht ganz erfüllt: 7 Punkte erfüllt, 8 teilweise, keiner ganz verfehlt. Am schwächsten sind das sichtbare Wachstum in Gemüse- und Kräutergarten und die Zierpflanzen, die schon bei „nichts geschafft“ wie fertige Beete blühen. Dazu kommen einzelne Stellen am Teichausgang und im Kreuzgang.

Für Sänger ist der neue Garten trotzdem klar besser als der bisherige. Im alten brechen Weg und Farbe an harten Kanten: Der orange Weinberg stößt gerade an den dunklen Schattengarten, und der breite Weg wird zu Trittsteinen (alt-weg-2, y 600–640). Der Kiesweg im Labyrinth endet an einer geraden Linie (alt-weg-5, y 960–985). Der Blickwinkel wechselt stark (alt-weg-3 mit Fluchtpunkt, alt-weg-5 von oben). Und die Stationen sind kleine graue Steinchen (alt-weg-2, x 400–440, y 435–460) statt gut sichtbarer Steine (start-02).

Der alte Garten ist dafür stimmungsvoller, und seine Orte sind leichter zu erkennen: der Kreuzgang mit Bogengang (alt-weg-3, y 150–330) und die Sonnenuhr (alt-weg-5, x 490–690, y 640–790). Das hat der neue noch nicht erreicht.
