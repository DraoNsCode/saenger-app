# Stimmbildung: Texte für den Übe-Teil (Vorschlag)

Stand 27.11.2026, überarbeitet am 23.12.2026, Baustein D. Vorschlag von Claude. Festgelegt sind nur die Übungsliste (UEBEN.md, Bereich 1), die Form des Probestücks „Vom Summen ins a“ und die beiden Abläufe, siehe [ENTSCHEIDUNGEN.md](../ENTSCHEIDUNGEN.md), Abschnitt „Übe-Teil“. Die Texte unten prüft Daniel.

**Diese Datei wird erzeugt** aus `js/ueben/stimmbildung.js` (`node pruefung/stimmbildung-md.mjs`). Änderungen dort vornehmen, nicht hier. In der App stehen die Übungen im Reiter „Singen“.

## Für alle Übungen

Vorschlag, wie die Angaben gemeint sind:

- **Quelle:** **D** = Familie aus „dirigenten-app-uebungen“, **S** = Eintrag im Steinbruch „chor-uebungen“, **N** = neu. Die Texte sind für eine Person zu Hause neu geschrieben, Noten und Tempi meist übernommen.
- **Noten** in ABC wie in der Dirigenten-App, notiert in C. Die App verschiebt sie in die jeweilige Tonart.
- **Begleitung:**
  - **„Tonarten C bis F“** heißt: Die App beginnt in C und geht nach jedem Durchgang einen Halbton höher, bis F. Frauen singen wie notiert (C = c′), Männer eine Oktave tiefer. Wie weit Sopran und Tenor nach oben und Alt und Bass nach unten dürfen, wird in Phase 2 aus den Tonräumen in `js/musik.js` festgelegt.
  - **„Ein Ton zwischen es′ und g′“** heißt dasselbe für Übungen auf einem Ton: Die App beginnt auf es′ und wechselt nach jedem Durchgang um einen Halbton, bis g′.
  - **Übungen mit einem Muster aus mehreren Tönen:** Vor jedem Durchgang klingt kurz der Akkord der Tonart. Der erste Durchgang kommt zweimal, einmal zum Zuhören und einmal zum Mitsingen.
  - **Übungen auf einem Ton:** Die App spielt den Ton kurz vor und zählt vier Klicks vor. Während man singt, klingt der Ton leise weiter, und die Klicks laufen mit. So weiß man, wie lang jeder Teil dauert.
  - **Ende:** Ganz oben kehrt die App um, geht halbtonweise zurück bis zum Anfang und hört dann von selbst auf. „Nicht höher“ lässt sie sofort umkehren, „Stopp“ beendet die Übung.
  - **Knöpfe:** „Start“, „Stopp“, „Noch mal“ (dieselbe Höhe), „Nicht höher“, Tempo langsamer und schneller, auch während es läuft.
  - **„Klicks“** heißt: Die App gibt die Schläge im angegebenen Tempo hörbar vor. In den Texten für die Sänger steht „Klicks“, weil man sie hört. „Schlag“ lernen die Sänger erst in Etappe 2.
- **Für die App:** Zeilen, die so beginnen, sind Angaben für die Umsetzung. Die Sänger sehen sie nicht. Sie sehen den Text und das Notenbild.
- **Wörter**, die in den Texten für die Sänger vermieden werden (Prüfblicke vom 26. und 27.11.2026): „gebunden“, „absetzen“, „staccato“, „Phrase“ und „Stufen“ für Varianten, weil „Stufen“ im Chor die Ziffern meint. „Dreiklang“ kommt erst in Etappe 9 des Lernwegs und steht deshalb hier nicht.
- **Ziffern** stehen in den Angaben für Daniel. Für die Sänger sind sie nur eine Hilfe, keine Bedingung.
- **Prüfblick vom 27.11.2026:** Alle Texte sind aus Sicht eines Sängers ohne Notenkenntnis gelesen und danach überarbeitet worden: Dauer in Klicks, Ende jeder Übung, Widersprüche zwischen Übungen, Fachangaben aus den Texten genommen. Beim Probestück ist dadurch Schritt 4 um das Ende ergänzt.
- **Seit 23.12.2026** (Claudes Wahl) steht die Bedienung nicht mehr in den Schritten jeder Übung, sondern einmal je Art der Begleitung (unten). „{stimme}“ ersetzt die App durch die eigene Stimme.

---

## So läuft die Begleitung

Die Zeile über „Start“ und der Text hinter dem „?“, je Art.

- **muster:** „Erst hörst du einmal zu, dann singst du mit.“ Die App spielt einen Akkord und dann die Töne der Übung. Beim ersten Mal hörst du nur zu, danach singst du mit. Danach geht es jedes Mal ein kleines Stück höher. Ganz oben kehrt die App um und geht zurück bis zum Anfang. **Nicht höher**: Es geht ab jetzt wieder abwärts, etwa wenn es anstrengend wird. **Noch mal**: Dieselbe Höhe kommt noch einmal. Das **Tempo** kannst du auch zwischendurch ändern.
- **ton:** „Ton hören, vier Klicks abwarten, dann singen.“ Die App spielt den Ton kurz vor und zählt vier Klicks vor. Dann singst du. Der Ton klingt leise mit, und die Klicks laufen weiter. Danach geht es jedes Mal ein kleines Stück höher. Ganz oben kehrt die App um und geht zurück bis zum Anfang. **Nicht höher**: Es geht ab jetzt wieder abwärts, etwa wenn es anstrengend wird. **Noch mal**: Dieselbe Höhe kommt noch einmal. Das **Tempo** kannst du auch zwischendurch ändern.
- **halteton:** „Erst singst du mit, dann allein.“ Die App zählt vier Klicks vor. Beim ersten Mal spielt sie deine Töne mit, beim zweiten Mal singst du allein. Dazwischen ist kurz Zeit zum Einatmen. Danach geht es jedes Mal ein kleines Stück höher. Ganz oben kehrt die App um und geht zurück bis zum Anfang. **Nicht höher**: Es geht ab jetzt wieder abwärts, etwa wenn es anstrengend wird. **Noch mal**: Dieselbe Höhe kommt noch einmal. Das **Tempo** kannst du auch zwischendurch ändern.
- **gegen:** „Erst singst du mit, dann allein.“ Die App spielt deinen ersten Ton und zählt vier Klicks vor. Beim ersten Mal klingt deine Stimme leise mit, beim zweiten Mal singst du allein. Dazwischen ist kurz Zeit zum Einatmen. Danach geht es jedes Mal ein kleines Stück höher. Ganz oben kehrt die App um und geht zurück bis zum Anfang. **Nicht höher**: Es geht ab jetzt wieder abwärts, etwa wenn es anstrengend wird. **Noch mal**: Dieselbe Höhe kommt noch einmal. Das **Tempo** kannst du auch zwischendurch ändern.
- **abwaerts:** „Erst hörst du einmal zu, dann singst du mit.“ Die App spielt einen Akkord und dann die Töne der Übung. Beim ersten Mal hörst du nur zu, danach singst du mit. Danach geht es jedes Mal ein kleines Stück tiefer. Ist es dir tief genug, tippe auf **Stopp**. **Noch mal**: Dieselbe Höhe kommt noch einmal. Das **Tempo** kannst du auch zwischendurch ändern.
- **klicks:** „Die Klicks laufen, bis du auf „Stopp“ tippst.“
- **anfangston:** „Die App spielt nur den Anfangston.“

In der Liste stehen die Themen in vier Gruppen: Körper und Atem (Körper und Haltung, Atem); Stimme (Die Stimme in Gang bringen, Höhe und Tiefe, Beweglichkeit, Die Stimme pflegen); Klang (Vokale und Klang, Lauter und leiser); Im Chor (Sauber singen, Text und Aussprache).

---

## Wo hakt es?

### Hohe Töne werden eng

Oft wird nach oben immer mehr gedrückt. Der Hals wird eng, der Ton laut und scharf. Hohe Töne brauchen aber Leichtigkeit, nicht Kraft.

**Das hilft gleich:**
- Schon vor dem hohen Ton leiser und leichter werden.
- Oben den Mund weiter öffnen, auch bei „e“ und „i“. Der Unterkiefer hängt locker.
- Den Kopf gerade lassen, nicht nach oben recken.

**Dazu üben:** Fünf Töne abwärts · Sirene · Lippenflattern

**Nachlesen:** Brust- und Kopfstimme

### Meine Stimme kippt um

Zwischen der vollen Stimme unten und der leichten oben liegt ein Übergang. Wer mit viel Kraft hineinsingt, kippt dort um.

**Das hilft gleich:**
- Kurz vor der Stelle leichter werden, nicht lauter.
- Die Stelle erst auf „u“ üben, dann mit Text.

**Dazu üben:** Sirene · Fünf Töne abwärts: Abwärts gleiten · Lippenflattern: Gleiten

**Nachlesen:** Brust- und Kopfstimme

### Mir geht die Luft aus

Meist ist nicht zu wenig Luft da, sondern am Anfang der Zeile geht zu viel davon verloren.

**Das hilft gleich:**
- Die Zeile leiser beginnen.
- Vor dem Lied einmal ruhig ausatmen und die Luft dann von selbst kommen lassen. Zwischen den Zeilen nur kurz den Bauch loslassen.
- Im Chor: Atme mitten in einem langen Ton, wenn die neben dir weitersingen, und steig leise wieder ein.

**Dazu üben:** Langes Ausatmen auf „s“ · Eine lange Zeile in einem Atem · In die Flanken atmen

**Nachlesen:** Atem und Stütze

### Ich werde beim Singen tiefer

Der Ton sinkt, wenn die Luft nachlässt, der Körper zusammensackt oder man nicht mehr genau hinhört. Oft passiert das abwärts und wenn derselbe Ton mehrmals kommt.

**Das hilft gleich:**
- Geht die Melodie abwärts, geh lieber etwas zu wenig hinunter als zu viel. Aufwärts darf es ein großes Stück sein.
- Kommt derselbe Ton mehrmals, jeden neu beginnen, in Gedanken eher etwas höher.
- Aufrecht bleiben, auch im Sitzen.

**Dazu üben:** Gegen einen langen Ton · Im Kopf weitersingen · Auf einem Ton lauter und leiser

**Nachlesen:** Atem und Stütze

### Ich rutsche in eine andere Stimme

Eine andere Stimme ist lauter oder hat die Melodie, und das Ohr geht mit. Das geht vielen so und lässt sich üben.

**Das hilft gleich:**
- Vor dem Einsatz den ersten Ton leise summen oder im Kopf hören.
- Leiser singen, damit du dich und die anderen hörst.
- Am Lied üben: im Reiter „Lieder“ erst „Nur {stimme}“, dann „{stimme} laut“, zuletzt „Ohne {stimme}“.

**Dazu üben:** Auf dem eigenen Ton bleiben · Gegen einen langen Ton · Im Kopf weitersingen

**Nachlesen:** So übst du zu Hause

### Man versteht den Text nicht

Die Vokale tragen den Klang, erst die Konsonanten machen daraus Wörter. Im Chor gehen vor allem die Laute am Wortende verloren.

**Das hilft gleich:**
- Konsonanten kurz und deutlich, etwas früher, als man denkt.
- Ein „t“ am Ende der Zeile sprechen alle genau zusammen.
- Den Text einmal ohne Töne im Rhythmus sprechen.

**Dazu üben:** Konsonant vor den Schlag · Kurze Stöße: sch – sch – sch: p – t – k · Vokale auf einem Ton

**Nachlesen:** Deutsch singen

### Schnelle Töne verschwimmen

Meist ist zu viel Kraft dabei. Schnelle Töne brauchen eine leichte, leise Stimme.

**Das hilft gleich:**
- Leiser singen.
- Die Stelle erst langsam und kurz auf „ha“, dann schneller, dann mit Text.
- Nicht jeden Ton gleich stark betonen.

**Dazu üben:** Kurze Töne auf „ha“ · Kurze Töne auf „ha“: Lauf · Kurze Stöße: sch – sch – sch

**Nachlesen:** So übst du zu Hause

### Leise klingt es hauchig

Leise heißt weniger laut, nicht schlaff. Lässt der Körper nach, geht Luft neben dem Ton verloren, und er sinkt.

**Das hilft gleich:**
- Aufrecht und innen weit bleiben, wie beim lauten Singen.
- Die Stelle erst summen. Summen ist leise und trotzdem klar.
- Die Konsonanten deutlich sprechen, auch wenn es leise ist.

**Dazu üben:** Vom Summen ins „a“ · Auf einem Ton lauter und leiser · Konsonant vor den Schlag: Leise, aber deutlich

**Nachlesen:** Atem und Stütze

### Meine Stimme ist müde oder heiser

Nach viel Sprechen oder Singen oder bei einer Erkältung sind die Stimmlippen gereizt. Dann hilft vor allem Schonen.

**Achtung:** Tut das Singen weh, hör auf. Bist du länger als drei Wochen heiser, lass es ärztlich abklären.

**Das hilft gleich:**
- Heute leiser und weniger singen, oder gar nicht.
- Trinken statt räuspern.
- Ruhig und leise sprechen, aber nicht flüstern.

**Vor den Übungen:** Nur wenn nichts wehtut und die Stimme noch leicht anspringt, und dann ganz leise und kurz. Bist du richtig heiser, lass das Singen heute aus.

**Dazu üben:** Singen durch den Strohhalm: Nach dem Singen · Lippenflattern: Gleiten · Stimme abkühlen

**Nachlesen:** Wenn die Stimme müde wird · Die Stimme pflegen

---

## Körper und Haltung

### Nacken und Schultern lösen

*Für die App: Quelle D „Lockern“ · Begleitung: keine*

**In der Liste:** Locker werden, bevor es losgeht

**Wozu:** Spannung in Nacken und Schultern macht den Hals eng. Gelöst singt es sich leichter.

**So geht's:**
1. Neige den Kopf langsam zur rechten Schulter, dann zur linken. Nur so weit, wie es angenehm ist.
2. Kreise die Schultern ein paarmal nach hinten.
3. Zieh die Schultern hoch, halte sie kurz und lass sie fallen.

**Gelingt, wenn** die Schultern danach tiefer hängen als vorher und sich der Nacken lang anfühlt.

**Typischer Fehler:** Den Nacken mit Schwung oder Ruck dehnen. **Was hilft:** Langsam bewegen, ganz ohne Schwung.

**Achtung:** Tut der Nacken weh, bewege ihn nur ganz wenig oder lass diesen Teil aus.

**Varianten:**
- **Strecken und gähnen:** Strecke die Arme weit nach oben, mach dich lang und gähne dabei. Das Gähnen macht auch innen im Hals weit.
- **Ausschütteln:** Schüttle Arme und Beine nacheinander aus. Kopf, Schultern und Unterkiefer hängen dabei locker.
- **Kiefer lösen:** Streiche mit den Fingerspitzen über die Kiefergelenke vor den Ohren und lass den Unterkiefer locker hängen.

### In die Singhaltung stellen

*Für die App: Quelle D „Singhaltung“, Variante „Abrollen“ aus S „Aufrichten“ · Begleitung: keine*

**In der Liste:** Aufrecht stehen, ohne steif zu sein

**Wozu:** Aufrecht und locker hat der Atem Platz.

**So geht's:**
1. Stell die Füße etwa schulterbreit, das Gewicht auf beiden Füßen.
2. Die Knie sind locker, nicht durchgedrückt.
3. Stell dir vor, ein Faden zieht dich am Scheitel sanft nach oben. Die Schultern hängen.

**Gelingt, wenn** du so stehen bleiben und dabei ruhig atmen kannst.

**Typischer Fehler:** Aus „aufrecht“ wird „Brust raus“: ein Hohlkreuz, die Schultern nach hinten gezogen. **Was hilft:** Vom Scheitel aus nach oben wachsen und die Schultern fallen lassen.

**Varianten:**
- **Im Sitzen:** Setz dich vorn auf den Stuhl. Beide Füße stehen auf dem Boden, der Rücken lehnt nicht an.
- **Mit Noten:** Halte die Noten so hoch, dass der Kopf oben bleibt. Nur die Augen schauen nach unten.
- **Abrollen und aufrichten:** Lass den Kopf sinken und roll den Oberkörper langsam nach vorn ab, bis die Arme hängen. Dabei atmest du aus, die Knie sind leicht gebeugt. Dann rollst du dich langsam wieder auf, der Kopf kommt zuletzt. Mit Rückenbeschwerden rollst du nur ein kleines Stück. Wird dir leicht schwindlig, lass diese Variante aus.

---

## Atem

### In die Flanken atmen

*Für die App: Quelle D „Einatmen“ · Begleitung: keine, bei der Variante „Schnell einatmen“ Klicks*

**In der Liste:** Tief und leise einatmen

**Wozu:** Tief und leise einatmen, ohne die Schultern zu heben.

**So geht's:**
1. Leg die Hände seitlich an die unteren Rippen.
2. Atme auf „f“ ruhig aus, bis du merkst, dass kaum noch Luft da ist. Pressen musst du nicht.
3. Warte einen Moment. Dann lass die Luft von selbst einströmen, leise und gegen deine Hände.
4. Mach das drei- oder viermal.

**Gelingt, wenn** deine Hände zur Seite und nach hinten gehen, die Schultern ruhig bleiben und man das Einatmen nicht hört.

**Typischer Fehler:** Die Luft wird hochgezogen, hörbar und mit den Schultern. **Was hilft:** Nicht Luft holen, sondern kommen lassen. Vorher etwas länger ausatmen.

**Varianten:**
- **Ohne Hände:** Dieselbe Weite, jetzt nur noch spüren.
- **Schnell einatmen:** Die App gibt langsame Klicks. Vier Klicks lang atmest du auf „s“ aus, bis zum nächsten Klick atmest du leise ein. Mehrmals hintereinander.

*Für die App, Varianten:* „Schnell einatmen“ mit Klicks, Viertel = 60.

### Langes Ausatmen auf „s“

*Für die App: Quelle D „Luft führen“ · Begleitung: keine, bei der Variante „Vom s ins a“ ein Ton*

**In der Liste:** Damit die Luft länger reicht

**Wozu:** Die Luft gleichmäßig und lange abgeben. Das brauchst du für lange Töne und lange Zeilen.

**So geht's:**
1. Atme ruhig ein, die Schultern bleiben unten.
2. Atme auf „s“ aus, leise und gleichmäßig.
3. Hör auf, sobald das „s“ dünner wird. Press nicht den letzten Rest heraus.

**Gelingt, wenn** das „s“ vom Anfang bis zum Ende gleich stark klingt.

**Typischer Fehler:** Am Anfang entweicht viel Luft, am Ende wird gepresst. **Was hilft:** Leiser beginnen und früher aufhören.

**Varianten:**
- **Auf „sch“:** Dabei strömt mehr Luft, gleichmäßig zu bleiben ist schwerer.
- **Leise, lauter, leise:** Beginne leise, werde lauter und wieder leiser, alles auf einem „s“.
- **Vom s ins a:** Die App spielt einen Ton. Mach auf diesem Ton ein summendes „s“, wie am Anfang von „Sonne“ oder wie eine Biene. Dann öffnest du ohne Pause zum „a“.

*Für die App, Varianten:* „Vom s ins a“: ein Ton zwischen es′ und g′.

### Kurze Stöße: sch – sch – sch

*Für die App: Quelle D „Impuls“ · Begleitung: Klicks, bei der Variante „ha“ ein Ton*

**In der Liste:** Klare Einsätze aus dem Bauch

**Wozu:** Kurze, spürbare Stöße aus dem Bauch. Das macht Einsätze und kurze Töne leicht.

**So geht's:**
1. Leg eine Hand auf den Bauch.
2. Auf jeden Klick ein kurzes „sch“. Nach jedem „sch“ lässt du den Bauch wieder los.

**Gelingt, wenn** die Bauchdecke bei jedem „sch“ kurz nach innen federt und sich wieder löst und du zwischendurch nicht nach Luft schnappen musst.

**Typischer Fehler:** Der Stoß kommt aus dem Hals oder den Schultern, oder der Bauch bleibt fest und die Luft geht aus. **Was hilft:** Langsamer, und nach jedem Laut loslassen.

*Für die App, Noten:* drei Klicks, immer wieder von vorn, Viertel = 76.

```abc
X:1
M:3/4
L:1/4
Q:1/4=76
K:C clef=perc stafflines=1
|: B B B :|
w: sch sch sch
```

**Varianten:**
- **p – t – k:** Leichter und schneller, mit weniger Luft. Auf jeden Klick ein Laut: p, t, k, und wieder von vorn.
- **Kurz – kurz – lang:** sch – sch – schhh. Zwei kurze „sch“ auf zwei Klicks, dann ein langes „sch“, das zwei Klicks dauert.
- **„ha“ auf einem Ton:** Die App spielt einen Ton und gibt Klicks. Auf die ersten drei Klicks singst du je ein kurzes „ha“, jedes ein eigener kleiner Stoß. Auf den vierten Klick ist Pause.

*Für die App, Varianten:* „p – t – k“ Viertel = 100. „ha auf einem Ton“: ein Ton zwischen es′ und g′, Viertel = 92.

*Noten zu „p – t – k“:*

```abc
X:1
M:3/4
L:1/4
Q:1/4=100
K:C clef=perc stafflines=1
|: B B B :|
w: p t k
```

*Noten zu „Kurz – kurz – lang“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=76
K:C clef=perc stafflines=1
|: B B B2 :|
w: sch sch sch
```

*Noten zu „„ha“ auf einem Ton“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=92
K:C
|: .F .F .F z :|
w: ha ha ha
```

### Hecheln

*Für die App: Quelle D „Hecheln“ · Begleitung: keine*

**In der Liste:** Die Muskeln für den Atem wecken

**Wozu:** Die Muskeln für den Atem werden beweglich und wach.

**So geht's:**
1. Öffne den Mund locker.
2. Atme schnell und flach ein und aus, wie ein Hund nach dem Laufen. Nur ein paar Sekunden.
3. Dann atmest du normal weiter. Das Ganze zwei- oder dreimal.

**Gelingt, wenn** sich der Bauch und die Seiten unter den Rippen bewegen und der Brustkorb ruhig bleibt.

**Typischer Fehler:** Die Schultern heben sich, oder du hechelst zu lange. **Was hilft:** Nur wenige Sekunden am Stück.

**Achtung:** Wird dir schwindlig, hör sofort auf und atme normal weiter.

### Eine lange Zeile in einem Atem

*Für die App: Quelle N (23.12.2026) · Begleitung: Tonarten C bis E*

**In der Liste:** Die Luft bis zum Schluss einteilen

**Wozu:** Die Luft so einteilen, dass sie bis zum Ende der Liedzeile reicht.

**So geht's:**
1. Hör dir die Töne einmal an: zwei Wellen hintereinander, ohne Pause.
2. Atme ein, sobald der Akkord klingt.
3. Dann singst du alles auf „nu“ in einem Atem. Beginne leise, damit für den Schluss genug Luft bleibt.

**Gelingt, wenn** der letzte Ton noch ruhig klingt und du danach nicht nach Luft schnappst.

**Typischer Fehler:** Am Anfang geht zu viel Luft weg, und der Schluss wird dünn oder gepresst. **Was hilft:** Leiser beginnen. Reicht die Luft noch nicht, stell das Tempo schneller.

**Achtung:** Brauchst du eine Pause, setz ein Mal aus. Wird dir schwindlig, hör auf und atme normal weiter.

*Für die App, Noten:* 1 – 2 – 3 – 4 – 5 – 4 – 3 – 4 – 5 – 4 – 3 – 2 – 1 auf „nu“, Viertel = 88, etwa elf Sekunden.

```abc
X:1
M:4/4
L:1/4
Q:1/4=88
K:C
(C D E F | G F E F | G F E D | C4) |]
w: nu _ _ _ _ _ _ _ _ _ _ _ _
```

**Varianten:**
- **Auf „a“:** Dieselben Töne auf „a“. Beim offenen „a“ geht leicht mehr Luft verloren, beginne also noch sparsamer.

*Noten zu „Auf „a““:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=88
K:C
(C D E F | G F E F | G F E D | C4) |]
w: a _ _ _ _ _ _ _ _ _ _ _ _
```

---

## Die Stimme in Gang bringen

### Vom Summen ins „a“

*Für die App: Quelle D „Summen und öffnen“ · Begleitung: Tonarten C bis F · Probestück, von Daniel bestätigt (27.11.2026)*

**In der Liste:** Sanft in Gang kommen

**Wozu:** Die Stimme springt leicht an. Der leise, weiche Klang vom Summen soll im „a“ erhalten bleiben.

**So geht's:**
1. Schließe die Lippen locker. Die Zähne berühren sich nicht. Innen im Mund ist Platz, wie beim Gähnen mit geschlossenen Lippen.
2. Hör dir die fünf Töne einmal an: drei hinauf und wieder zurück. Dann summst du leise mit.
3. Beim letzten Ton öffnest du die Lippen zum „a“. Der Ton läuft dabei weiter, ohne Pause und ohne neu zu atmen.

**Gelingt, wenn** das „a“ so leise und weich bleibt wie das Summen davor.

**Typischer Fehler:** Beim Öffnen wird der Ton plötzlich laut oder hart. **Was hilft:** Insgesamt leiser singen. Beim „a“ öffnest du nur die Lippen, den Unterkiefer kaum. Innen bleibt der Platz wie in Schritt 1.

*Für die App, Noten:* 1 – 2 – 3 – 2 – 1 ohne Pause zwischen den Tönen, auf „mm“, der letzte Ton auf „a“. Viertel = 66.

```abc
X:1
M:4/4
L:1/4
Q:1/4=66
K:C
(C D E D | C4) |]
w: mm _ _ _ a
```

**Varianten:**
- **Auf „o“ und „e“:** statt auf „a“ einmal auf „o“, ein andermal auf „e“ öffnen.
- **Mit „ng“:** mit „ng“ statt „m“ summen, wie am Ende von „singen“. Der Mund ist dabei leicht offen.
- **Länger:** neun Töne, fünf hinauf und wieder zurück. Das „a“ kommt erst auf dem letzten Ton.

*Für die App, Varianten:* „Länger“: Tonarten C bis E.

*Noten zu „Mit „ng““:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=66
K:C
(C D E D | C4) |]
w: ng _ _ _ a
```

*Noten zu „Länger“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=66
K:C
(C D E F | G F E D | C4) |]
w: mm _ _ _ _ _ _ _ a
```

### Lippenflattern

*Für die App: Quelle S „Lippenflattern“ (Entwurf, mit Quellen) · Begleitung: Tonarten B bis F (B = zwei Halbtöne unter C)*

**In der Liste:** Ohne Druck warm werden

**Wozu:** Die Stimme kommt ohne Druck in Gang, und die Töne verbinden sich wie von selbst.

**So geht's:**
1. Leg die Lippen locker aufeinander und lass sie flattern, ohne Ton, so wie ein Pferd schnaubt.
2. Jetzt mit Ton: Hör dir die fünf Töne einmal an, dann flatterst du sie mit.
3. Die Lippen flattern ohne Unterbrechung, auch wenn der Ton wechselt.

**Gelingt, wenn** die Lippen vom Anfang bis zum Ende flattern, auch beim Tonwechsel, und der Hals locker bleibt.

**Typischer Fehler:** Das Flattern bleibt stehen. **Was hilft:** Die Luft gleichmäßig fließen lassen, nicht zu viel und nicht zu wenig. Klappt es gar nicht, schieb mit zwei Fingern die Wangen neben den Mundwinkeln leicht nach oben.

**Tipp:** Ist deine Stimme angeschlagen, probier die Variante „Gleiten“. Geht das Flattern dabei nicht frei von tief nach hoch, sing heute nur leise und wenig oder lass das Singen heute aus.

*Für die App, Noten:* 1 – 3 – 5 – 3 – 1 auf „brr“, Viertel = 92.

```abc
X:1
M:4/4
L:1/4
Q:1/4=92
K:C
(C E G E | C4) |]
w: brr _ _ _ _
```

**Varianten:**
- **Gleiten:** Flattere ohne einzelne Töne von tief nach hoch und wieder zurück, wie eine Sirene. Die App spielt nur den Anfangston.
- **Ins „u“:** Wechsle mitten im Muster vom Flattern zum „u“ und nimm die Leichtigkeit mit.

### Singen durch den Strohhalm

*Für die App: Quelle S „Singen durch den Strohhalm“ (Entwurf, mit Quellen) · Begleitung: Tonarten C bis E*

**In der Liste:** Entlastet die Stimme

**Wozu:** Der Strohhalm nimmt den Druck von der Stimme. Das hilft beim Einsingen und nach viel Sprechen oder Singen.

**So geht's:**
1. Nimm einen Trinkhalm zwischen die Lippen. Die Lippen schließen rundum, daneben geht keine Luft vorbei.
2. Hör dir die Töne einmal an. Es geht weit hinauf und wieder hinunter.
3. Dann singst du in den Strohhalm mit, als würdest du ein „u“ singen. Gleite von Ton zu Ton, ohne Pause.

**Gelingt, wenn** sich der Klang vorn im Gesicht anfühlt und die Stimme danach leichter ist als vorher.

**Typischer Fehler:** Ein Teil der Luft geht durch die Nase statt durch den Strohhalm. **Was hilft:** Halte dir kurz die Nase zu. Ändert sich dabei der Klang, ging Luft durch die Nase. Denk dann noch deutlicher an ein „u“ und schick alle Luft durch den Strohhalm.

**Tipp:** Beginne mit einem normalen Trinkhalm. Ein dünnerer wirkt stärker. Musst du pressen, ist er zu dünn.

*Für die App, Noten:* 1 – 5 – obere 1 – 5 – 3 – 1, gleitend auf „u“ in den Strohhalm, Viertel = 66.

```abc
X:1
M:4/4
L:1/4
Q:1/4=66
K:C
(C2 G2 | c4 | G2 E2 | C4) |]
w: u _ _ _ _ _
```

**Varianten:**
- **Eine Liedzeile:** Sing eine Zeile aus einem Chorlied, das du kennst, durch den Strohhalm. Dann dieselbe Zeile ohne Strohhalm auf „u“. Das leichte Gefühl nimmst du mit.
- **Nach dem Singen:** Ein bis zwei Minuten leise durch den Strohhalm gleiten, ohne Begleitung: langsam von tief nach hoch und zurück, wie bei der „Sirene“.

---

## Höhe und Tiefe

### Fünf Töne abwärts

*Für die App: Quelle D „Abwärts singen“ · Begleitung: Tonarten C bis G*

**In der Liste:** Die Leichtigkeit von oben mitnehmen

**Wozu:** Die leichte Stimme von oben mit nach unten nehmen. Dann klingen hohe und tiefe Töne gleich.

**So geht's:**
1. Hör dir die fünf Töne abwärts einmal an, dann singst du leise mit, auf „nu“.
2. Den ersten Ton beginnst du sanft, wie einen leisen Seufzer. Du rutschst nicht von einem anderen Ton hinein.
3. Nach unten wirst du nicht lauter und nicht schwerer.

**Gelingt, wenn** der unterste Ton so leicht ist wie der oberste und es unterwegs keinen Knick im Klang gibt.

**Typischer Fehler:** Der erste Ton kommt laut, oder du rutschst von unten in ihn hinein. **Was hilft:** Den Ton vorher in Gedanken hören und ihn dann leise genau treffen.

*Für die App, Noten:* 5 – 4 – 3 – 2 – 1 auf „nu“, Viertel = 72.

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
(G F E D | C4) |]
w: nu _ _ _ _
```

**Varianten:**
- **Auf „no“ und „na“:** Dieselben fünf Töne auf „no“, dann auf „na“. Der offenere Vokal darf nicht schwerer werden.
- **Abwärts gleiten:** Vom oberen zum unteren Ton langsam hinunterrutschen, ohne einzelne Töne, auf „u“.
- **Die ganze Tonleiter abwärts:** Acht Töne hinunter auf „no“, genauso leicht beginnen.

*Für die App, Varianten:* „Die ganze Tonleiter abwärts“ von der oberen 1, Tonarten C bis D.

*Noten zu „Abwärts gleiten“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=60
K:C
(G2 C2) |]
w: u _
```

*Noten zu „Die ganze Tonleiter abwärts“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=80
K:C
(c B A G | F E D C) |]
w: no _ _ _ _ _ _ _
```

### Sirene

*Für die App: Quelle S „Sirene durch den ganzen Umfang“ (Entwurf, mit Quellen) · Begleitung: nur ein Anfangston (Frauen c′, Männer c)*

**In der Liste:** Hoch und tief ohne Bruch verbinden

**Wozu:** Ohne feste Töne von tief nach hoch und zurück gleiten. So verbindest du tiefe und hohe Töne ohne Bruch.

**So geht's:**
1. Die App spielt einen tiefen, bequemen Ton. Summe ihn leise auf „ng“, wie am Ende von „singen“. Der Mund ist dabei leicht offen.
2. Gleite langsam nach oben, so hoch es leicht geht, und wieder zurück. Ohne einzelne Töne, wie eine leise Sirene in der Ferne.
3. Tippe noch einmal auf „Start“ und mach dasselbe auf „u“.

**Gelingt, wenn** du ohne Knick durch die Stelle gleitest, an der deine Stimme sonst umkippt.

**Typischer Fehler:** An dieser Stelle wird es lauter, und die Stimme bricht. **Was hilft:** Dort nicht lauter, sondern leichter werden. Oben kehrst du um, bevor es eng wird.

**Varianten:**
- **Mit flatternden Lippen:** Gleite mit flatternden Lippen statt auf „ng“.
- **Nur abwärts:** Gleite nur von oben nach unten, wie ein langer Seufzer. Beginne oben, wo es noch leicht geht. Der Ton der App ist dein Ziel unten.
- **Kleine Sirenen:** nur ein Stück hinauf und zurück. Die App spielt jedes Mal einen etwas höheren Anfangston.

*Für die App, Varianten:* „Kleine Sirenen“: Anfangston halbtonweise aufwärts, C bis F.

---

## Vokale und Klang

### Vokale auf einem Ton

*Für die App: Quelle D „Vokale angleichen“ · Begleitung: ein Ton zwischen es′ und g′*

**In der Liste:** Alle Vokale klingen gleich rund

**Wozu:** Alle Vokale klingen gleich rund. Es ändert sich nur der Vokal, nicht Klang und Lautstärke.

**So geht's:**
1. Sing auf einem Ton ohne Pause nacheinander u – o – a – e – i. Jeder Vokal dauert zwei Klicks, das „i“ am Schluss vier.
2. Der Unterkiefer bleibt ruhig. Den Vokal formen Zunge und Lippen.

**Gelingt, wenn** der Ton beim Wechsel gleich laut bleibt und „e“ und „i“ so rund klingen wie das „u“.

**Typischer Fehler:** „e“ und „i“ klingen plötzlich viel heller und lauter als die anderen Vokale, weil der Mund breit wird. **Was hilft:** Vom „u“ aus denken. Die Lippen bleiben etwas rund, innen bleibt der Platz.

*Für die App, Noten:* fünf lange Töne auf demselben Ton, Viertel = 72.

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
(F2 F2 | F2 F2 | F4) |]
w: u o a e i
```

**Varianten:**
- **Mit „n“ davor:** nu – no – na – ne – ni. Das „n“ vorn an den Zähnen hilft, dass alle Vokale gleich klar und nah klingen.
- **Vom „u“ zum „i“:** Abwechselnd: einmal u – i – u, beim nächsten Mal u – e – u. Die engen Vokale entstehen aus dem Platz des „u“ und kehren dorthin zurück.
- **Auf fünf Tönen:** Die App spielt fünf Töne vor, hinauf und wieder hinunter. Jeder Ton bekommt einen Vokal.

*Für die App, Varianten:* „Auf fünf Tönen“: 1 – 2 – 3 – 2 – 1, Tonarten C bis F, mit Zuhör-Durchgang wie bei den Mustern.

*Noten zu „Mit „n“ davor“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
F2 F2 | F2 F2 | F4 |]
w: nu no na ne ni
```

*Noten zu „Vom „u“ zum „i““:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
(F2 F2 | F4) |]
w: u i u
```

*Noten zu „Auf fünf Tönen“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
(C D E D | C4) |]
w: u o a e i
```

### Hell und dunkel

*Für die App: Quelle D „Klangfarben“ · Begleitung: ein Ton zwischen d′ und g′*

**In der Liste:** Den Klang färben

**Wozu:** Hören und spüren, wie sich der Klang färben lässt. Im Lied passt nicht zu jedem Text dieselbe Farbe.

**So geht's:**
1. Sing „no“ vier Klicks lang hell: Die Lippen sind etwas breiter, wie bei einem leichten Lächeln. Hier ist das helle Lächeln gewollt.
2. Atme kurz und sing vier Klicks lang dunkel: Die Lippen sind rund, innen ist es weit wie beim Gähnen. Tonhöhe und Lautstärke bleiben gleich.

**Gelingt, wenn** hell und dunkel deutlich verschieden klingen, aber gleich hoch und gleich laut.

**Typischer Fehler:** Dunkel wird dumpf und sinkt, hell wird spitz und steigt. **Was hilft:** Dunkel heißt runder, nicht tiefer im Hals. Hell heißt klarer, nicht schärfer.

*Für die App, Noten:* ein Ton, vier Klicks hell, vier Klicks dunkel, Viertel = 72.

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
"^hell"F4 | "^dunkel"F4 |]
w: no no
```

**Varianten:**
- **Fließend:** Ein Ton acht Klicks lang, ganz langsam von hell nach dunkel, in einem Atem. Die Lippen gehen langsam von breit nach rund. Beim nächsten Durchgang umgekehrt.
- **Eine Zeile, eine Farbe:** Die App spielt fünf Töne abwärts vor. Sing sie auf „no“, einmal hell und einmal dunkel. Die Farbe bleibt bis zum letzten Ton gleich.
- **Eine Melodie, zwei Farben:** Dieselben fünf Töne mit Text: „Lob und Dank sei Gott“ hell und freudig, „Herr, erbarme dich“ dunkel. Tempo und Lautstärke bleiben gleich.

*Für die App, Varianten:* „Eine Zeile, eine Farbe“ und „Eine Melodie, zwei Farben“: Tonarten C bis E, mit Zuhör-Durchgang wie bei den Mustern.

*Noten zu „Fließend“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
"^hell"F4- | "^dunkel"F4 |]
w: no _
```

*Noten zu „Eine Zeile, eine Farbe“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
"^hell"G F E D | C4 || "^dunkel"G F E D | C4 |]
w: no no no no no no no no no no
```

*Noten zu „Eine Melodie, zwei Farben“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
"^hell"G F E D | C4 || "^dunkel"G F E D | C4 |]
w: Lob und Dank sei Gott. Herr, er-bar-me dich.
```

---

## Beweglichkeit

### Kurze Töne auf „ha“

*Für die App: Quelle D „Beweglichkeit“ · Begleitung: Tonarten C bis A*

**In der Liste:** Schnelle Töne klar singen

**Wozu:** Jeder Ton bekommt einen kurzen Stoß aus dem Bauch, ohne Druck im Hals. Das macht die Stimme beweglich.

**So geht's:**
1. Hör dir die fünf kurzen Töne einmal an, hinauf und wieder hinunter.
2. Dann singst du mit. Jeder Ton ist ein eigenes, kurzes „ha“. Die Töne hängen nicht zusammen.

**Gelingt, wenn** die Bauchdecke bei jedem Ton kurz nach innen federt und die Töne kurz, klar und gleich laut sind.

**Typischer Fehler:** Die Töne werden im Hals abgeschnitten oder hart angesetzt. **Was hilft:** Leiser singen und das „h“ vor jedem Ton deutlich hauchen.

**Tipp:** Geht es leicht, stell das Tempo etwas schneller.

*Für die App, Noten:* 1 – 3 – 5 – 3 – 1, kurze Töne, Viertel = 92.

```abc
X:1
M:4/4
L:1/8
Q:1/4=92
K:C
.C.E.G.E .C2 z2 |]
w: ha ha ha ha ha
```

**Varianten:**
- **Erst kurz, dann verbunden:** Das Muster zuerst kurz auf „ha“, dann ohne Pause zwischen den Tönen auf „ja“. Auch verbunden bleibt der Hals so locker wie bei den kurzen Tönen.
- **Weiter hinauf:** Sieben kurze Töne, höher hinauf als in der Grundübung und zurück. Mehr Umfang, derselbe leichte Stoß.
- **Lauf:** Neun schnelle Töne hinauf und wieder hinunter, leise auf „no“, ohne Pause dazwischen. Die Töne perlen, statt einzeln gestoßen zu werden.

*Für die App, Varianten:* „Weiter hinauf“: Tonarten C bis E. „Lauf“: Viertel = 100, Tonarten C bis G.

*Noten zu „Erst kurz, dann verbunden“:*

```abc
X:1
M:4/4
L:1/8
Q:1/4=92
K:C
.C.E.G.E .C2 z2 | (CEGE C2) z2 |]
w: ha ha ha ha ha ja _ _ _ _
```

*Noten zu „Weiter hinauf“:*

```abc
X:1
M:4/4
L:1/8
Q:1/4=92
K:C
.C.E.G.c .G.E.C2 |]
w: ha ha ha ha ha ha ha
```

*Noten zu „Lauf“:*

```abc
X:1
M:4/4
L:1/8
Q:1/4=100
K:C
(CDEF GFED | C4) z4 |]
w: no _ _ _ _ _ _ _ _
```

---

## Lauter und leiser

### Auf einem Ton lauter und leiser

*Für die App: Quelle D „Lauter und leiser“ · Begleitung: ein Ton zwischen d′ und g′, mit Klicks*

**In der Liste:** Laut und leise, ohne zu sinken

**Wozu:** Gleichmäßig lauter und leiser werden, ohne dass sich Tonhöhe und Klang ändern.

**So geht's:**
1. Sing „no“. Werde vier Klicks lang gleichmäßig lauter, dann halte das Laute vier Klicks lang.
2. Atme schnell, beginne laut und werde vier Klicks lang leiser. Das Leise hältst du noch vier Klicks lang.

**Gelingt, wenn** die Lautstärke über alle vier Klicks wächst, nicht erst am Ende, und der Ton laut und leise gleich hoch klingt.

**Typischer Fehler:** Beim Leiserwerden fällt der Klang zusammen, und der Ton sinkt. **Was hilft:** Beim Lauterwerden innen Platz machen und diesen Platz beim Leiserwerden behalten. Die Luft strömt weiter, nur weniger.

**Tipp:** Nimm dich mit dem Handy auf. Beim Anhören merkst du, ob du wirklich gleichmäßig lauter und leiser wirst.

*Für die App, Noten:* ein Ton, Viertel = 72.

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
!p!!<(!F4- | !<)!!f!F4 !breath! | !>(!F4- | !>)!!p!F4 |]
w: no _ no _
```

**Varianten:**
- **In einem Atem:** Vier Klicks lauter, vier Klicks leiser, dann noch vier Klicks leise halten, alles ohne zu atmen.
- **Aufwärts leiser, abwärts lauter:** Die App spielt neun Töne vor, fünf hinauf und wieder hinunter. Aufwärts wirst du leiser, abwärts lauter, also absichtlich anders als gewohnt. So bleiben die hohen Töne leicht. Lauter heißt hier voller, nicht gedrückt.

*Für die App, Varianten:* „Aufwärts leiser, abwärts lauter“: Viertel = 80, Tonarten C bis E, mit Zuhör-Durchgang wie bei den Mustern.

*Noten zu „In einem Atem“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
!p!!<(!F2-F2- | !<)!!f!!>(!F2-F2- | !>)!!p!F4 |]
w: no _ _ _ _
```

*Noten zu „Aufwärts leiser, abwärts lauter“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=80
K:C
!f!!>(!(C D E F | !>)!!p!!<(!G F E D | !<)!!f!C4) |]
w: no _ _ _ _ _ _ _ _
```

---

## Sauber singen

### Gegen einen langen Ton

*Für die App: Quelle D „Die eigene Stimme halten“, Grundübung „Gegen einen Halteton“, für eine Person umgebaut · Begleitung: Tonarten C bis E in Ganztonschritten, langer Ton als Orgelton, Klicks; je Tonart erst mit, dann ohne Tonleiter*

**In der Liste:** Töne sauber treffen

**Wozu:** Die eigenen Töne sauber treffen, während ein anderer Ton dazu klingt. Das brauchst du im Chor ständig.

**So geht's:**
1. Die App hält einen langen, tiefen Ton. Dazu spielt sie fünf Töne hinauf und wieder hinunter, jeder zwei Klicks lang. Sing diese Töne mit, auf „no“ oder auf Ziffern, wenn du sie kennst. Atme zwischendurch, wann du willst.
2. Beim zweiten Mal singst du allein, nur der lange Ton und die Klicks bleiben. Hör, wie jeder deiner Töne zum langen Ton klingt.

**Gelingt, wenn** dein letzter Ton mit dem langen Ton verschmilzt, auch wenn der tiefer klingt.

**Typischer Fehler:** Deine Töne werden unterwegs tiefer, und der letzte passt nicht mehr zum langen Ton. **Was hilft:** Leiser singen und genauer hinhören. Denk den nächsten Ton, bevor du ihn singst.

*Für die App, Noten:* oben deine Linie 1 – 2 – 3 – 4 – 5 – 4 – 3 – 2 – 1, unten der lange Ton eine Oktave tiefer. Viertel = 72. Hinweis für Phase 2: Für Männer läge der lange Ton dann sehr tief, und Handylautsprecher geben sehr tiefe Töne kaum wieder. Für sie klingt er besser auf der Höhe ihrer 1 oder eine Oktave darüber.

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
V:1 clef=treble
C2 D2 | E2 F2 | G2 F2 | E2 D2 | C4 |]
w: 1 2 3 4 5 4 3 2 1
V:2 clef=bass
C,4- | C,4- | C,4- | C,4- | C,4 |]
```

**Varianten:**
- **Ein anderer langer Ton:** Die App spielt zuerst kurz deinen ersten Ton und hält dann einen anderen langen Ton. Du singst dieselben Töne wie in der Grundübung. Beim vierten Ton reiben sich die beiden Töne. Bleib trotzdem genau auf deinem. (Gelingt, wenn du jeden Ton triffst und am Ende wieder auf deinem ersten Ton ankommst.)

*Noten zu „Ein anderer langer Ton“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
V:1 clef=treble
C2 D2 | E2 F2 | G2 F2 | E2 D2 | C4 |]
w: 1 2 3 4 5 4 3 2 1
V:2 clef=bass
G,4- | G,4- | G,4- | G,4- | G,4 |]
```

### Auf dem eigenen Ton bleiben

*Für die App: Quelle N (23.12.2026), nach D „Die eigene Stimme halten“ · Begleitung: Tonarten B bis D in Ganztonschritten (B = zwei Halbtöne unter C), zweite Stimme als Klavier, Klicks; je Tonart erst mit, dann ohne die eigene Stimme*

**In der Liste:** Nicht in eine andere Stimme rutschen

**Wozu:** Deine Stimme halten, während eine andere etwas anderes singt. So ist es im Chor fast immer.

**So geht's:**
1. Die App spielt kurz deinen Ton und zählt vier Klicks vor. Dann singst du fünfmal „no“, immer auf diesem Ton. Jedes „no“ dauert zwei Klicks, das letzte vier.
2. Dazu bewegt sich eine zweite Stimme. Beim ersten Mal spielt die App auch deinen Ton leise mit, er klingt wie eine Orgel. Die andere Stimme klingt wie ein Klavier.
3. Beim zweiten Mal singst du allein gegen die zweite Stimme. Bleib auf deinem Ton, egal wohin sie geht.

**Gelingt, wenn** dein letztes „no“ genauso hoch ist wie dein erstes.

**Typischer Fehler:** Du rutschst der anderen Stimme hinterher. **Was hilft:** Leiser singen und den eigenen Ton in Gedanken weiterhören. Du kannst dir auch ein Ohr locker zuhalten, dann hörst du dich besser.

*Für die App, Noten:* oben deine Stimme, unten die andere. Viertel = 72.

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
V:1 clef=treble
G2 G2 | G2 G2 | G4 |]
w: no no no no no
V:2 clef=treble
E2 F2 | E2 D2 | C4 |]
```

**Varianten:**
- **Über der anderen:** Jetzt bewegt sich auch deine Stimme: drei Töne hinauf und wieder zurück, immer ein Stück über der anderen. Deine Stimme klingt wie eine Orgel. Wenn du magst, hör erst nur zu und tippe auf „Noch mal“.
- **Unter der anderen:** Dieselbe Bewegung, aber du singst die tiefere Stimme. Deine klingt wieder wie eine Orgel. Die höhere hört man leichter, deshalb ist das schwerer.

*Noten zu „Über der anderen“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
V:1 clef=treble
E2 F2 | G2 F2 | E4 |]
w: no no no no no
V:2 clef=treble
C2 D2 | E2 D2 | C4 |]
```

*Noten zu „Unter der anderen“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
V:1 clef=treble
C2 D2 | E2 D2 | C4 |]
w: no no no no no
V:2 clef=treble
E2 F2 | G2 F2 | E4 |]
```

### Im Kopf weitersingen

*Für die App: Quelle N (23.12.2026) · Begleitung: Tonarten C bis E, mit Klicks; beim Mitsingen schweigt die App in der Mitte*

**In der Liste:** Den nächsten Ton schon vorher hören

**Wozu:** Wer den nächsten Ton schon im Kopf hört, trifft ihn sicherer. Das hilft bei jedem Einsatz im Chor.

**So geht's:**
1. Hör dir die neun Töne einmal ganz an, fünf hinauf und wieder hinunter.
2. Dann singst du auf „no“ mit: die ersten drei Töne hörbar, die drei blassen in der Mitte nur in Gedanken, die letzten drei wieder hörbar.
3. In der Mitte schweigt auch die App. Nur die Klicks laufen weiter.

**Gelingt, wenn** du nach der Stille denselben Ton singst wie die App.

**Typischer Fehler:** In der Stille wartest du nur. Der nächste Ton kommt dann zu spät oder daneben. **Was hilft:** Bewege in der Stille die Lippen mit, als würdest du weitersingen.

*Für die App, Noten:* 1 – 2 – 3 – (4 – 5 – 4) – 3 – 2 – 1, die Töne in Klammern stumm. Viertel = 72.

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
C D E F | G F E D | C4 |]
w: no no no * * * no no no
```

**Varianten:**
- **Nur Anfang und Ende:** Du singst nur den ersten und den letzten Ton. Alles dazwischen läuft im Kopf.

*Noten zu „Nur Anfang und Ende“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
C D E F | G F E D | C4 |]
w: no * * * * * * * no
```

---

## Text und Aussprache

### Konsonant vor den Schlag

*Für die App: Quelle D „Konsonanten gemeinsam“ · Begleitung: ein Ton zwischen d′ und g′, mit Klicks*

**In der Liste:** Damit man den Text versteht

**Wozu:** Der Text wird verständlich, und der Rhythmus bleibt klar.

**So geht's:**
1. Beim ersten Mal sprichst du die Zeile nur zu den Klicks, auf jeden Klick eine Silbe: Lob – und – Dank – sei – Gott. „Gott“ dauert zwei Klicks, auf den Klick danach kommt das „t“. Die Konsonanten sprichst du übertrieben deutlich.
2. Ab dem zweiten Mal singst du die Zeile auf dem Ton, genauso verteilt. Die Konsonanten kommen kurz vor dem Klick, damit der Vokal genau auf dem Klick liegt. Nur das letzte „t“ kommt genau auf den Klick.

**Gelingt, wenn** die Vokale genau auf den Klicks liegen und das „t“ am Ende genau auf seinem Klick kommt.

**Typischer Fehler:** Die Konsonanten kommen erst auf den Klick, die Vokale rutschen dahinter, und der Rhythmus verschwimmt. **Was hilft:** Die Zeile noch einmal sprechen, die Konsonanten etwas früher.

*Für die App, Noten:* fünf Silben auf einem Ton, das „t“ auf Schlag 3 im zweiten Takt. Viertel = 72.

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
F F F F | F2 "^t"z2 |]
w: Lob und Dank sei Gott
```

**Varianten:**
- **Fünf Töne abwärts:** Hier hörst du erst zu, statt zu sprechen: Die App spielt fünf Töne abwärts vor. Dann singst du die Zeile darauf, eine Silbe je Ton. Die Konsonanten bleiben so deutlich, auch wenn sich der Ton bewegt.
- **Leise, aber deutlich:** Dieselbe Zeile leise. Die Vokale werden leise, die Konsonanten nicht.

*Für die App, Varianten:* „Fünf Töne abwärts“: 5 – 4 – 3 – 2 – 1, Tonarten C bis E, mit Zuhör-Durchgang wie bei den Mustern.

*Noten zu „Fünf Töne abwärts“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
G F E D | C2 "^t"z2 |]
w: Lob und Dank sei Gott
```

*Noten zu „Leise, aber deutlich“:*

```abc
X:1
M:4/4
L:1/4
Q:1/4=72
K:C
!p!F F F F | F2 "^t"z2 |]
w: Lob und Dank sei Gott
```

---

## Die Stimme pflegen

### Stimme abkühlen

*Für die App: Quelle S „Stimme abkühlen“ (abgenommen) · Begleitung: Tonarten C abwärts bis G darunter*

**In der Liste:** Nach langem Singen zur Ruhe kommen

**Wozu:** Nach dem Singen die Stimme ruhig zur Sprechstimme zurückführen. Wie nach einem Lauf: langsam ausgehen, statt plötzlich stehen zu bleiben.

**So geht's:**
1. Hör dir die Töne einmal an: kleine Wellen nach unten. Dann summst du leise auf „m“ mit, leiser als beim Einsingen.
2. Es geht jedes Mal ein kleines Stück tiefer. Sind die Töne so tief wie deine Sprechstimme, tippe auf „Stopp“. Wie tief sie ist, hörst du, wenn du entspannt „Hallo, wie geht’s?“ sagst.
3. Sprich zum Schluss auf dieser Höhe ruhig ein paar Worte.

**Gelingt, wenn** sich deine Sprechstimme danach frei und ruhig anfühlt.

**Typischer Fehler:** Zu laut oder mit Anstrengung summen. **Was hilft:** Ganz leise. Es geht ums Lösen, nicht ums Üben.

**Achtung:** Bist du heiser oder tut es weh, summe nur sehr leise oder lass die Übung aus.

*Für die App, Noten:* 5 – 4 – 5 – 3 – 4 – 2 – 3 – 1, leise auf „m“, Viertel = 66.

```abc
X:1
M:4/4
L:1/4
Q:1/4=66
K:C
!p!(G F G E | F D E2 | C4) |]
w: m _ _ _ _ _ _ _
```

**Varianten:**
- **Auf „wu“:** dieselben Wellen auf „wu“.
- **Seufzer:** Beginne auf einem bequemen, mittleren Ton und lass ihn als leisen Seufzer auf „hm“ nach unten sinken, ohne Begleitung.

---

## Erklärungen

Kurze Texte zum Lesen. Grafiken gibt es im Steinbruch zu „Atem“, „Brust- und Kopfstimme“ und „Aufrecht“. Sie sind noch nicht übernommen.

### Atem und Stütze

*Für die App: Quelle S „Zwerchfell und Stütze“, D Themenseite „Atem“ · passt zu: In die Flanken atmen, Langes Ausatmen auf „s“*

**Kurz:** Singen ist langsames Ausatmen. Stütze heißt, die Weite vom Einatmen zu halten und die Luft langsam abzugeben, nicht, sie herauszudrücken.

Beim Einatmen zieht sich das Zwerchfell nach unten. Das ist ein Muskel, der wie eine Kuppel unter der Lunge liegt. Bauch, Seiten und Rücken werden weit. Das Zwerchfell selbst spürst du nicht, nur diese Weite.

Beim Singen lässt du die Weite nur langsam los. Seiten und Rücken bleiben weit, der Brustkorb sinkt nicht ein. So strömt die Luft gleichmäßig, und sie reicht länger.

Stütze ist kein Drücken. Wer den Bauch anspannt und die Luft herauspresst, macht den Ton eng.

„Tief Luft holen“ führt oft zu hochgezogenen Schultern und zu viel Luft. Besser: den Bauch loslassen, dann kommt die Luft von selbst.

### Brust- und Kopfstimme

*Für die App: Quelle S „Brust- und Kopfstimme“ · passt zu: Fünf Töne abwärts, Sirene*

**Kurz:** Jede Stimme hat einen vollen Klang für die Tiefe und einen leichten für die Höhe. In der Mitte mischen sich beide.

Die Bruststimme ist der Klang, mit dem wir sprechen: voll und kräftig, in der Tiefe zu Hause. Die Kopfstimme ist leicht und schlank und trägt in die Höhe. Beide reichen ein Stück in die Mitte hinein.

Wer mit der Bruststimme immer weiter nach oben drückt, wird lauter und enger, bis die Stimme umkippt. Besser ist eine gemischte Stimme: je höher, desto mehr Kopfstimme, je tiefer, desto mehr Bruststimme, ohne Bruch dazwischen. Deshalb lohnt es sich, oben leicht zu beginnen und diese Leichtigkeit nach unten mitzunehmen.

### Aufrecht, ohne steif zu werden

*Für die App: Quelle D Themenseite „Körper und Haltung“, S „Aufrichten“ · passt zu: Nacken und Schultern lösen, In die Singhaltung stellen*

**Kurz:** Dein Körper ist dein Instrument. Aufrecht und beweglich hat der Atem Platz, steif nimmt man ihm den Platz.

Spannung in Nacken, Schultern und Kiefer überträgt sich auf den Hals. Der Ton wird eng, und die Stimme ermüdet schnell. Deshalb steht das Lockern am Anfang. Ein bis zwei Minuten genügen.

„Steh gerade!“ macht steif: Brust heraus, Schultern zurück, Knie durchgedrückt. Besser ist: nach oben wachsen, als zöge dich ein Faden am Scheitel, und die Schultern hängen lassen. Von der Seite gesehen liegen Ohr, Schulter, Hüfte und Knöchel dann ungefähr auf einer Linie.

### So übst du zu Hause

*Für die App: Quelle S „Zu Hause üben“, für die App ergänzt*

**Kurz:** Kurz und oft üben bringt mehr als selten und lang.

Zehn Minuten an mehreren Tagen bringen mehr als eine Stunde am Abend vor der Probe. Am besten immer gleich: kurz lockern und atmen, die Stimme einsingen, dann eine Stelle üben. Durch das Einsingen führt dich „Einsingen zu Hause“.

Bei einem Lied nicht immer von vorn beginnen, sondern die zwei oder drei Stellen üben, die in der Probe unsicher waren. Erst den Rhythmus, dann die Töne, dann mit Text.

Unter „Lieder“ hörst du zuerst „Nur {stimme}“ und singst mit, dann „{stimme} laut“. Zuletzt wählst du „Ohne {stimme}“ und hältst deine Stimme gegen die anderen. Mit „Stelle“ wiederholt die App nur die Takte, die noch nicht sitzen.

Sich selbst mit dem Handy aufnehmen und anhören zeigt, was man beim Singen nicht hört.

### Die Stimme pflegen

*Für die App: Quelle S „Die Stimme pflegen“ (Entwurf) · Quellen dort: Medical Voice Center Hamburg, Merkblatt Stimmhygiene; Jennie Weyman, „How to Self-Assess Your Vocal Health“ (Chorus Connection)*

**Kurz:** Die Stimme bleibt gesund, wenn du sie feucht hältst, nicht gegen Lärm anredest und ihr Pausen gönnst.

Trink über den Tag verteilt genug. Die Stimmlippen brauchen eine feuchte Schleimhaut. Trockene und verrauchte Räume schaden ihr.

Räuspere dich nicht. Häufiges Räuspern reizt die Stimmlippen. Besser einen Schluck Wasser trinken, schlucken oder leise summen.

Rede nicht gegen Lärm an und flüstere nicht gepresst. Beides strengt die Stimme mehr an als ruhiges Sprechen.

Plane Pausen ein. Als Faustregel: etwa zehn Minuten Ruhe nach anderthalb Stunden Stimmgebrauch. Nach langem Singen hilft „Nach dem Singen“ zum Abkühlen.

### Wenn die Stimme müde wird

*Für die App: Quelle S „Wenn die Stimme müde wird“ (Entwurf) · Quellen dort: Jennie Weyman (Chorus Connection); Mary J. Sandage und Mariah E. Morton-Jones, Choral Journal 65/2 (2024)*

**Kurz:** Kostet das Singen spürbar Kraft, ist es Zeit, leiser zu singen oder eine Pause zu machen, nicht, mehr zu drücken.

Zeichen einer müden Stimme sind ein rauer oder hauchiger Klang, hohe Töne, die nicht mehr leicht gehen, leises Singen, das nicht mehr gelingt, ein Kloß- oder Engegefühl im Hals und der Drang, sich ständig zu räuspern.

Dann leiser und leichter singen, schwierige Stellen nur in Gedanken mitsingen, ohne Ton, oder eine Pause machen. Durchdrücken schadet.

Ein einfacher Test: mit flatternden Lippen von tief nach hoch gleiten. Geht das nicht frei, schone die Stimme.

Bist du länger als drei Wochen heiser, lass es ärztlich abklären, am besten in einer HNO-Praxis.

### Deutsch singen

*Für die App: Quelle S „Deutsch singen“ · Quelle dort: Lindsey Christiansen, „Pitfalls for Americans Singing German“, Westminster Choir College*

**Kurz:** Deutsch klingt im Gesang klar, wenn die Endsilben leicht bleiben, das R sauber sitzt und neue Wörter neu beginnen.

Endsilben wie -e, -en, -el und -er sind kurz und leicht. Ihr „e“ ist ein schwacher Laut, nie ein betontes „ä“. Auf einem langen Ton bleibst du auf dem betonten Vokal, die Endsilbe kommt kurz am Schluss. Ein Beispiel: Liegt „Lie-be“ auf einem langen Ton, bleibst du lange auf dem „ie“, und „-be“ kommt erst ganz am Ende.

Das R am Anfang einer Silbe schlägst du mit der Zungenspitze kurz an oder rollst es. Dann trägt es und ist verständlich. In der Endung -er deutest du es nur an.

Beginnt ein Wort mit einem Vokal, setzt es neu an: „und ich“ wird nicht zu „undich“. Der neue Beginn ist weich, nicht gestoßen.

„ch“ klingt nach a, o und u dunkel wie in „Nacht“, sonst hell wie in „ich“, nie wie „sch“ oder „k“.

Konsonanten kommen kurz vor dem Schlag, damit der Vokal pünktlich ist (Übung „Konsonant vor den Schlag“).

---

## Abläufe

Daniel: Beide Abläufe soll es geben (27.11.2026). Wie sie aufgebaut sind, ist Vorschlag. Je Schritt wählt die App von Mal zu Mal die nächste Möglichkeit. „Einsingen zu Hause“ gibt es kurz (Schritte mit „kurz“) und ausführlich (alle). „Weiter“ geht jederzeit. Den Strohhalm wählt die App für alle; die Frage danach in den Einstellungen gibt es seit 10.12.2026 nicht mehr.

### Einsingen zu Hause

**Kurz:** Die App führt dich Schritt für Schritt, von locker werden bis zum Singen.

| Schritt | Möglichkeiten, von Mal zu Mal die nächste |
| --- | --- |
| Körper (kurz) | Nacken und Schultern lösen · Nacken und Schultern lösen: Strecken und gähnen · Nacken und Schultern lösen: Ausschütteln |
| Atem | In die Flanken atmen · Langes Ausatmen auf „s“ · Kurze Stöße: sch – sch – sch |
| Stimme in Gang bringen (kurz) | Vom Summen ins „a“ · Lippenflattern · Singen durch den Strohhalm |
| Von oben nach unten (kurz) | Fünf Töne abwärts · Fünf Töne abwärts: Auf „no“ und „na“ |
| Klang oder Beweglichkeit | Vokale auf einem Ton · Kurze Töne auf „ha“ |

Zum Schluss: „Deine Stimme ist wach. Jetzt ist ein guter Moment für ein Lied.“

### Nach dem Singen

**Kurz:** Die Stimme abkühlen, nach der Probe oder nach langem Singen.

| Schritt | Möglichkeiten, von Mal zu Mal die nächste |
| --- | --- |
| Stimme abkühlen | Stimme abkühlen |
| Strohhalm | Singen durch den Strohhalm: Nach dem Singen |

Zum Schluss: „Sprich jetzt ruhig weiter, nicht flüsternd und nicht laut, und trink etwas.“
