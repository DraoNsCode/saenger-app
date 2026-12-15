# Prüfbericht: neuer Klostergarten (#/garten-neu), fünfte Prüfung

Frische Prüfung durch einen Subagenten ohne Kenntnis der Entstehung, 15.12.2026, Stand nach Commit `9cac1f9`. Auftrag wie bei der vierten Prüfung, dazu die Befunde der vierten als Nachprüfliste. Screenshots (nicht im Repository): Handy 375 x 812 Punkte, doppelte Pixel, Stände start (nichts geschafft), mitte (Etappe 1 bis 8), alles; dazu Tablet, PC und der alte Garten zum Vergleich. Bericht ungekürzt:

---

Grundlage: alle Bögen und Einzelbilder in `pruef6`, die Dateien `garten-neu.js`, `app.css` und `garten.json`. Ich habe außerdem das ganze Bild aus den 19 Kacheln zusammengesetzt und alle 85 Ebenen (frisch und jung) einzeln mit „voll“ verglichen. Die Pixelangaben in Bildschirmfotos gelten für 750 x 1624 Pixel. „Bildpunkte“ heißt: im Gartenbild mit 1024 Pixeln Breite.

## 1. Tabelle

| Nr | Urteil | Beleg |
|---|---|---|
| 1 | teilweise | Fast überall dieselbe Schrägsicht von oben. Die Rebstöcke im Weinberg sind aber reine Vorderansicht, der Boden zwischen den Reihen Draufsicht (alles-02, x 0-750, y 320-420, 575-670, 845-930). Die Arkade am Kreuzgang ist flach von vorn gemalt, direkt über Beeten in Draufsicht (start-04, x 0-750, y 520-720). Die Kapelle (alles-0) ist die erlaubte Ausnahme. |
| 2 | teilweise | Bänke passen: Pergola je 75 px (start-04, x 350-425 und 480-555), Labyrinth-Bank etwa 66 px. Auch die Wegbreite passt überall. Bäume passen nicht: 65-70 px in start-08 (x 95-165, y 655-760), start-07 (x 210-275, y 1115-1180) und start-06 (x 60-130, y 315-410). Dagegen 155-170 px in start-02 (x 375-545, y 1055-1235) und start-12 (x 535-690, y 255-420). Runde Erdbeete: 165 px in start-03 (x 365-530, y 410-535), 245 px in start-04 (x 380-625, y 975-1110). |
| 3 | erfüllt | Quer zur Laufrichtung gemessen ist der Weg an allen 11 Übergängen 74-85 Bildpunkte breit. Das sind höchstens 13 % Unterschied, und er ist nirgends versetzt. Teichausgang jetzt etwa 78 zu 76 Bildpunkte (start-06, x 320-480, y 120-360). An jeder Mauer, jedem Zaun und jeder Hecke gibt es einen Durchlass. Über Wasser geht es nur auf Trittsteinen (so geplant) und über die Brücke. Nirgends gegen eine Mauer oder unter einem Zaun hindurch. |
| 4 | teilweise | Zwischen den Bereichen wechseln die Farben weich. Gemessen ist der Rasen beiderseits der Hecken Weinberg/Schatten und Teich/Labyrinth fast gleich. Im Zustand „nichts geschafft“ gibt es aber gelbliche Schleierbänder mit geraden Kanten im Weinberg (start-02, x 0-750, y 296-431, 554-685, 803-939). Dazu ein helles Rechteck neben der Pergola (start-04, x 570-640, y 730-910). |
| 5 | teilweise | Bäume, Hecken und Mauern laufen sichtbar über die Übergänge. Ausnahme: Die Mauer unter der Weinberg-Hecke ist in versetzte Stücke zerbrochen, mit roten Streifen und einem grünen Kringel (start-02, x 0-750, y 1060-1105; Kringel bei x 653-671). |
| 6 | erfüllt | Es wirkt wie ein Garten: ein Malstil, keine Bildnähte, ein durchgehender Weg (vgl. die Übersicht aller Kacheln). Die Bereiche sind Gartenräume mit Querhecken und Zäunen, etwa alle 1 bis 1,5 Bildschirmhöhen. Einschränkung: Die Kapelle ist flach wie ein Plakat gemalt und wirkt wie ein eigenes Bild (alles-0, x 0-750, y 228-1250). |
| 7 | erfüllt | Code: `.gb-station` 48 x 48 Punkte (app.css Z. 2188-2199), sichtbarer Stein 32 Punkte, Abschluss 38 Punkte (Z. 2114-2121). Die Steine sind hell und rund, haben Schatten und liegen immer auf dem Weg. Kleine Einschränkung: Die grauen Trittsteine im Teich sind ähnlich groß (start-05, x 300-410, y 980-1330). |
| 8 | erfüllt | Ein Haken-Abzeichen zeigt „geschafft“ über die Form, nicht nur über die Farbe. Dazu wächst das Beet (mitte-10, x 280-510, y 290-1260). |
| 9 | erfüllt | Die Ansicht öffnet beim aktuellen Stein: Ring, Name darüber, Knopf „Weiter: …“ (start-0, Ring bei x 210-340, y 915-1040; Knopf bei x 36-714, y 1368-1470; ebenso mitte-0). Die nächsten Steine liegen sichtbar darüber. Wenn alles geschafft ist, öffnet die Kapelle (alles-0). Kleinigkeit: „Zu mir“ erscheint, obwohl der eigene Stein noch zu sehen ist (mitte-04: Stein bei x 385, y 233). |
| 10 | teilweise | Der Name „Dur oder Moll?“ verdeckt den oberen Rand seines Beets: mitte-0 (x 447-677, y 838-882), tablet-mitte (x 668-900, y 1140-1185), pc-mitte (etwa x 1430-1660, y 915-960). Das Schild „4 Achtel und Auftakt“ verdeckt den Busch von ac-zaehlen zur Hälfte (start-08, x 430-490, y 1145-1190), später dessen Stamm (alles-08, x 400-560, y 1160-1175). Alle anderen Schilder liegen frei. |
| 11 | erfüllt | tablet-mitte und pc-mitte: Das Bild ist höchstens 512 Punkte breit und mittig, der Knopf so breit wie das Bild, alles lesbar und bedienbar. |
| 12 | erfüllt | 3,41 MB: Kacheln 2,14 MB, 85 Ebenen 1,25 MB, garten.json 19 KB. Je Beet wird nur eine Ebene geladen, ferne Kacheln erst beim Hinscrollen. |
| 13 | teilweise | Meist klar, z. B. start-12, mitte-12 und alles-12 (Obstwiese) oder start-09, mitte-09 und alles-09 (Kräutergarten). Aber: pk-hoeren „jung“ hat weiße Blüten (mitte-04, x 390-615, y 975-1110). ac-hoeren „jung“ hat Blüten, „voll“ nur Beeren (Ebene ac-hoeren-jung.webp). st-werte „jung“ wirkt voller als „voll“ (st-werte-jung.webp gegen mitte-10, x 140-360, y 1200-1310). pk-punkt frisch und jung sind kaum zu unterscheiden (start-05 gegen mitte-05, x 240-350, y 210-255). Bei mehreren Beeten wechselt der Rahmen mit dem Zustand (siehe Fehlerliste). |
| 14 | erfüllt | Der Weg schlängelt sich. Die Bereiche sind sehr verschieden: Teich, Labyrinth, Terrassen, Kreuzgang, runde und eckige Beete. Etwas gleichförmig: Der Weg bleibt immer in der Bildmitte, und die Beete wechseln streng links/rechts (start-10, start-12). |
| 15 | nicht erfüllt | Viele Fehler sind klein. Einige sind aber deutlich, gerade im Zustand „nichts geschafft“, z. B. start-05 (x 386-750, y 540-918) und start-11 (x 5-240, y 730-940). Liste unten. |

## 2. Fehler nach Schwere

**Schwer:** keine gefunden.

**Mittel**
1. **Schleier und Geister-Reste bei Baum- und Strauchbeeten im Zustand frisch.** Man sieht verschwommene helle Flecken, den Schatten des fertigen Baums und Reste von Ästen.
   - Weide: start-05 (x 386-750, y 540-918), dazu eine helle senkrechte Kante bei x 619, y 720-745.
   - Apfel: start-11 (x 200-400, y 640-830).
   - Kirsche ac-abschluss: start-08 (x 335-539, y 214-406), rote Aststriche im Bogen.
   - ac-zaehlen: start-08 (x 389-563, y 1026-1206), großer dunkler Schattenfleck.
   - Iris iv-hoeren: start-05 (x 211-366, y 849-991).
   - Heller Fleck bei ac-klopfen: start-08 (x 108-382, y 422-662).
2. **„Jung“ wirkt blühend oder fertig.** pk-hoeren (mitte-04, x 390-615, y 975-1110), ac-hoeren (ac-hoeren-jung.webp) und st-werte, wo jung voller ist als voll (mitte-10, x 140-360, y 1200-1310).
3. **Der Rahmen wechselt mit dem Zustand.**
   - st-abschluss: bei frisch kein Flechtrand (start-10 gegen alles-10, x 356-631, y 259-435).
   - Kräuterspirale: frisch ein Steinring, voll ein Steinhaufen (start-09 gegen mitte-09, x 415-610, y 290-445).
   - Erdbeerkästen ac-auftakt: Holz, dann rosa Stein, dann grau (start-08 und alles-08, x 145-380, y 860-975).
   - tn-vorzeichen: Rand, dann Mulde (start-03 gegen alles-03, x 209-403, y 635-775).
   - zc-zeichen: Steinring nur bei frisch (start-06, x 350-545, y 1035-1205).
   - zc-ablauf: Töpfe nur bei frisch (start-06, x 200-385, y 830-985).
   - pk-hoeren: ovaler Rand nur bei jung (mitte-04).
   - nb-linie: Rand braun, dann dunkelgrün (start-12 gegen mitte-12, x 355-590, y 905-1055).
   - Pergola: Bänke und Bodenfarbe ändern sich (start-04 gegen alles-04, x 303-609, y 722-922).
4. **Kreuzgang: Steine passen nicht eindeutig zu ihren Beeten.** Je Beetreihe liegen zwei Steine, einer am oberen und einer am unteren Rand. Links und rechts unterscheiden sie sich nur um 20 px (mitte-0: Steine bei y 598/730/858/990, x 365/385; Beetreihen bei y 600-750 und 835-990).
5. **Zierpflanzen wirken bei „nichts geschafft“ fertig.** Weiß blühende Obstbäume im Gemüsegarten sehen aus wie der volle Apfelbaum der Obstwiese (start-11: x 0-90, y 240-355 und x 190-270, y 300-385; start-10: x 665-750, y 1070-1175). Dazu die blühende Hecke (start-11, x 0-750, y 415-500) und 22 Buchs-Töpfe im Kräutergarten, die wie Beete wirken (start-09, x 15-300, y 245-1210).
6. **Baum mit verschwommenen rotbraunen Aststümpfen links und rechts,** in allen Zuständen (start-11, mitte-11, alles-11: x 5-240, y 730-940).
7. **Gelbliche Schleierbänder mit geraden Kanten im Weinberg** bei „nichts geschafft“ (start-02, x 0-750, y 296-431, 554-685, 803-939). Die kahlen Reben wirken dazu fast abgestorben.
8. **Name und Schild verdecken Beete** (siehe Punkt 10): mitte-0 (x 447-677, y 838-882); start-08 (x 430-490, y 1145-1190).
9. **Bäume uneinheitlich groß**, von 65 bis 215 px (Belege bei Punkt 2).

**Leicht**
- Zerbrochene Mauer am Übergang Weinberg/Schattengarten (start-02, x 0-750, y 1060-1105).
- Senkrechte gerade Linie im Rasen, in allen Zuständen (start-08, x 585-590, y 1070-1170).
- Senkrechter Schnitt durch die Krone des vollen Apfelbaums (alles-11, x 248-254, y 765-805).
- Ebene nn-zaehlen: Bei frisch passt die Erde nicht in den Trog, am Rand liegen grüne Reste. Bei jung sind Blätter gerade abgeschnitten (start-09, x 405-595, y 690-800; nn-zaehlen-jung.webp etwa x 40-150, y 95-130).
- nb-schritt-jung.webp ist fleckig und unförmig, man erkennt keine Pflanzen.
- zk-einsatz-jung.webp und zk-dreiklang-jung.webp: Heckenrand ausgefranst und körnig (mitte-0, x 105-325, y 835-990).
- Pergola bei frisch: helles Rechteck, Kiesboden endet mit gerader Kante (start-04, x 330-640, y 722-922).
- Ast im Beet (start-07, x 595-705, y 325-370).
- Pfahl mit Knauf neben dem Weg im Weinberg (start-02, x 625-642, y 940-985).
- Flache dunkelgrüne Ovale im Rasen (start-08, x 535-605, y 480-530 und x 618-708, y 580-645).
- Weißer Wirbel im Rasen (start-10, x 640-656, y 382-397).
- Gelbe Scheiben und eine rote Scheibe am Kapellenhügel (alles-0: x 618-651, y 936-965; x 480-508, y 1001-1021; x 533-562, y 1164-1185; x 639-663, y 1121-1139).
- Spiegelbild-Muster unter der Hecke am Kapellenhügel (alles-0, x 138-228, y 1135-1184).
- Grün-weiß gestreifte Kuppel im Kreuzgang-Tor (mitte-0, x 340-410, y 1190-1245).
- Dunkle Geister-Kreise unter den kleinen Seerosenblättern bei frisch (start-05, x 410-560, y 1095-1170).
- Graue Flecken oben an der Iris bei jung (mitte-05, x 220-345, y 865-900).
- Rote Tulpenspitzen ragen bei frisch und jung über den Rand von nb-linie (start-12, x 536-550, y 888-896). Kohlreste ragen bei st-welcher über den Rand.
- st-ergaenzen jung ist nur wenig anders als frisch (st-ergaenzen-jung.webp). Lose flache grüne Scheiben zwischen den Möhren bei voll (alles-10 bzw. mitte-10, x 110-330, y 770-880).
- tn-abschluss frisch zeigt nur Rasen und Schatten, man erkennt kein Beet (start-03, x 96-354, y 147-380).
- Graue Trittsteine im Teich ähnlich wie Stationen (start-05, x 300-410, y 980-1330).
- Die Brücke unten führt in das blasse Auslaufen des Bildes (start-12, x 345-420, y 1165-1285). Die harte Kante ist aber weg.
- Der Bienenkorb kann wie ein Gesicht wirken: zwei dunkle Löcher und zwei Striche (start-12, x 650-740, y 450-540).
- „Zu mir“ erscheint, obwohl der eigene Stein sichtbar ist (mitte-04).
- Kapelle in anderem, flachem Malstil (alles-0).

**Frühere Befunde, die nicht mehr zu sehen sind:**
- Weg am Teichausgang zu schmal.
- ac-klopfen jung verschwommen.
- rf-gruppen jung mit Trauben.
- Kräutergarten voll ohne Blüten.
- ac-zaehlen jung wie voll.
- „Frisch“ als tote Bäume (jetzt junge Bäumchen).
- Name und Schild überlappen am Anfang.
- Harte Kante unten.
- Farbsprung an den Heckenlinien zwischen Bereichen (gemessen gering).

## 3. Was gut gelungen ist

- Der Weg läuft ohne Bruch durch den ganzen Garten, überall etwa gleich breit (gemessen 74-85 Bildpunkte, höchstens 13 % Unterschied).
- Keine harten Bildkanten zwischen den Bereichen, ein Malstil, ein Licht.
- Die Stationen sind groß und klar, gut zu tippen (48 Punkte). Der aktuelle Stein hat Ring, Namen und Weiter-Knopf. Name und Schild überlappen am Anfang nicht mehr (start-0).
- In den meisten Beeten sind die drei Zustände klar: Obstwiese, Kräutergarten (voll jetzt mit Blüten), Terrassen, Weinberg (jung ohne Trauben), Kreuzgang.
- Kleine Datenmenge (3,41 MB). Tablet und PC sind sauber.

## 4. Urteil

Der Prüfmaßstab ist noch nicht ganz erfüllt: 8 Punkte erfüllt, 6 teilweise, 1 nicht erfüllt. Offen sind vor allem Schleier und Reste im Zustand „nichts geschafft“, einige „junge“ Beete, die schon blühen, wechselnde Beetrahmen und ungleich große Bäume.

Für Sänger ist dieser Garten trotzdem deutlich besser als der bisherige:
- **Bruchkanten:** Der alte Garten wechselt Blickwinkel und Farben mit harten Kanten. Zum Beispiel springt in alt-weg-2 bei y ≈ 600 der orange Weinberg in den dunklen Wald, in alt-weg-5 bei y ≈ 970 das Labyrinth in die Treppe. Der neue Garten hat solche Brüche nicht.
- **Stationen:** Im alten Garten sind sie winzige graue Kiesel von etwa 20 px, die man im Teich mit den Trittsteinen verwechselt (alt-weg-4, x 430-450, y 352-366). Hier sind es klare Steine mit 64 px.
- **Was der alte besser kann:** Er hat größere, besser erkennbare Pflanzen, etwa Kirschen und Kürbisse (alt-weg-6, alt-weg-7). Der neue Garten wirkt auf dem Handy kleinteiliger.
