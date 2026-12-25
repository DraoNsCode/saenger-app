# Optik der ganzen App (Vorschlag)

**Vorschlag von Claude, 25.12.2026.** Erster Teil von Bereich 12 ([BEREICHE.md](BEREICHE.md)). Daniels Auftrag: „Anmeldebildschirm usw. sieht jetzt sehr gut aus, viel besser als vorher. Jetzt prüfe mit ähnlichem Ansatz und Maßstab die Optik der ganzen App.“ Entschieden ist nichts, an der App ist nichts geändert.

Bilder: [Handy](geruest/optik/uebersicht-handy.webp), [PC](geruest/optik/uebersicht-pc.webp), [Richtung A, weitere Ansichten](geruest/optik/richtung-a.webp). Es sind Aufnahmen der echten App mit erfundenen Liedern, darüber liegt nur das Aussehen der Richtung.

## Befund

1. **Bruch nach dem Anmelden.** Anmeldung und Vorstellung sind dunkelgrün, gemalt und stimmungsvoll. Dahinter liegen überall blasses Graugrün und weiße Kästen. Es wirkt wie zwei Apps.
2. **Übungen sind leer.** Bei Hörübungen ist die Mitte des Handys leer. Am PC steht alles klein oben, mehr als die Hälfte bleibt frei.
3. **Das Ergebnis feiert nicht.** „8 von 8“ sieht aus wie jede andere Seite.
4. **Der PC ist ein gestrecktes Handy.** Das betrifft vor allem „Themen“, „Einstellungen“, Übung und Ergebnis.
5. **Der Garten** ist ein gutes Bild in einem blassen Rahmen.
6. **In Ordnung:** die Lied-Seite (die Noten stehen im Mittelpunkt), die Reihenfolge der Inhalte, Lesbarkeit und Schriftgrößen.

## Drei Richtungen

| | Idee | Dafür | Dagegen |
| --- | --- | --- | --- |
| **A Rotkehlchen durch die ganze App** | Dunkles, gemaltes Grün wie auf der Anmeldung, darauf cremefarbene Blätter, Orange als Signalfarbe. Bei Hörübungen hört das Rotkehlchen mit, beim Ergebnis bringt es eine Blüte. | Setzt fort, was Daniel gefällt. Die Übungen bekommen eine Mitte. Der helle Garten leuchtet auf dem Grund. | Dunkle Flächen spiegeln draußen stärker. Es braucht mehr gemalte Rotkehlchen. |
| **B Altes Liederbuch** | Cremepapier, Tinte, rote Anfangsbuchstaben, Stiche. Am PC ein aufgeschlagenes Buch mit Lesezeichen als Menü. | Passt zu Chor und Liedern. Eigenste Lösung für den PC. | Wirkt ernster. Der bunte Garten und die gemalte Anmeldung passen nicht dazu, die Anmeldung müsste neu. |
| **C Heller Morgen** | Eine kräftige Farbe je Bereich: Üben grün, Lieder blau, Singen gelb, Ich koralle. Flache Bilder. | Freundlich, man weiß immer, wo man ist. | Wirkt eher wie eine Sprachlern-App. Bruch zur Anmeldung und zum Garten. |

**Empfehlung von Claude: A.** Die Anmeldung bleibt, der Garten passt dazu, und die größten Schwächen (Übung, Ergebnis, PC) werden gelöst. Die Aufteilung in linke und rechte Seite aus B lässt sich für den PC mitnehmen.

## Was bei A frühere Entscheidungen berührt

- **Gemalte Streifen:** Am 10.12.2026 sind die gemalten Streifen über den Seiten weggefallen (Daniel: „Ja, alle fünf“). A bringt ein Bild im Kopf der Hauptseiten zurück. Anders als damals zeigt es, worum es auf der Seite geht, der Titel steht darin, und es ist etwa 130 Punkte hoch.
- **Farbwelt B vom 01.12.2026** (helles Papier als Grund) wäre abgelöst.

## Was noch fehlt

- Die Entwürfe sind Bilder, keine fertigen Seiten. Scheune, Erklärungen vor einer Übung, Rückmeldung bei falscher Antwort und die Abläufe beim Einsingen sind noch nicht entworfen.
- A ist in sieben Größen aufgenommen (Handy, kleines Handy, Safari mit Leisten, Tablet, Laptop, PC, großer Monitor), B und C nur am Handy und am PC. Auf echten Geräten ist nichts geprüft.
- In B und C sitzt die Lied-Seite am PC noch zu weit links.
- Vor dem Einbau: Kontraste messen und die Ladezeit der Bilder prüfen.

## Vorgehen, falls eine Richtung gewählt ist

1. Rahmen: Grund, Menü, Köpfe, Knöpfe, Farben.
2. Übung und Ergebnis.
3. Lieder und Singen.
4. Garten, Themen, Scheune, Ich.

Jeder Schritt mit Klick-Test und Bildern.

## Werkzeug

`node geruest/optik/aufnehmen.mjs <ordner> [0abc] [größen] [ansichten]` nimmt die Ansichten auf, das Aussehen steht in `geruest/optik/richtungen.mjs`, `python geruest/optik/uebersicht.py <ordner> geruest/optik` baut die Übersichten. Eingaben der Bilder: `geruest/optik/eingaben.json`.
