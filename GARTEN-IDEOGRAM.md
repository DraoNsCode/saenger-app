# Ideogram ausprobieren (Anleitung von Claude, 11.12.2026)

Vorschlag, keine Vorgabe. Daniel möchte den Garten selbst mit [Ideogram](https://ideogram.ai) versuchen (11.12.2026).

**Was die Versuche klären sollen:** Malt Ideogram einen langen Garten aus einem Guss, lebendig (geschwungener Weg, runde Beete, Bäume) statt Kästen, ohne Fluchtpunkt (oben alles so groß wie unten) und als Gouache wie Stil B, nicht wie ein Computerspiel?

## Vorbereitung

1. [ideogram.ai](https://ideogram.ai) öffnen und anmelden (Google-Konto oder E-Mail).
2. Im kostenlosen Zugang sind die Bilder meines Wissens öffentlich sichtbar und die Zahl pro Tag ist begrenzt. Für diese Versuche reicht das.
3. Ergebnisse als PNG hier speichern: `C:\Users\Daniel\Documents\saenger-app-optik\garten\neu\ideogram\`, Namen wie `v1-a.png`, `v2-b.png`. Dann Claude Bescheid geben, am besten mit den Einstellungen, die Ideogram unter dem Bild anzeigt.

## Versuch 1: ein langes Bild, nur Text

- Text unten in das Eingabefeld kopieren.
- Einstellungen neben dem Eingabefeld:
  - Seitenverhältnis **1:4** (Ideogram erlaubt bis 1:6). Fehlt 1:4, das schmalste Hochformat nehmen.
  - **Magic Prompt aus**, sonst schreibt Ideogram den Text um.
  - Modell: das neueste.
- Erzeugen. Meist kommen vier Varianten. Die besten herunterladen.

```
A long vertical illustrated map of a monastery garden in a children's picture book, painted in opaque gouache with thick matte paint and visible broad brush strokes, warm natural colors, simplified shapes, no outlines. Seen from above at an angle, as if flying over it. The ground fills the whole picture: no sky, no horizon, no vanishing point; things at the top are exactly as large as things at the bottom. One sandy footpath of even width starts at the bottom center and winds in wide, lively curves all the way up to a small white chapel with a red roof at the very top. Along the path, from bottom to top, garden areas flow into each other without walls: a spring orchard with blossoming apple trees and tulips, a vegetable garden with cabbages and bean poles, an herb garden with lavender, a berry garden, a bee garden with straw beehives and sunflowers, a rose garden, a pond with water lilies and stepping stones, a cottage flower garden, a small cloister courtyard, an autumn garden with pumpkins, a vineyard. Beds have soft rounded shapes, trees and bushes overlap them, a little brook wanders through. No people, no animals, no text, no letters.
```

Worauf achten: Wirkt es lebendig? Ist oben alles so groß wie unten? Bleibt der Weg gleich breit? Gouache oder Computerspiel?

## Versuch 2: mit Stilvorlage

- Modell **3.0** wählen. Nur dort gibt es „Style reference“ (bis zu zehn Bilder).
- Als Stilvorlage hochladen:
  - `C:\Users\Daniel\Documents\saenger-app-optik\geruest\stil2\b-geruest.webp` (dein gewählter Stil B)
  - `C:\Users\Daniel\Documents\saenger-app-optik\garten\buehne\obstwiese\voll.webp`
- Gleicher Text, gleiche Einstellungen wie bei Versuch 1.

## Versuch 3: nach oben verlängern

Zeigt, ob man den Garten Stück für Stück ohne sichtbare Naht weiterbauen kann.

- Das beste Bild aus Versuch 1 oder 2 im Editor (Studio) öffnen und **Extend** wählen.
- Den Rahmen nach oben ziehen, etwa um die halbe Bildhöhe.
- Diesen Text eingeben und den Teil in spitzen Klammern ersetzen:

```
Continue the same garden upward in exactly the same painting style, the same viewing angle and the same scale. The sandy footpath continues with the same width in lively curves into the next area: <a bee garden with straw beehives and sunflowers>. No sky, no horizon, no text.
```

Worauf achten: Sieht man, wo verlängert wurde? Passen Weg, Maßstab und Farben?

## Versuch 4 (wenn Zeit ist): ein Beet ändern

Zeigt, ob die Beete wachsen können, ohne dass sich der Rest verändert.

- Im Studio ein Beet auswählen (Bereich auswählen oder Maske) und eingeben:

```
the same bed, but freshly planted: bare brown soil with a few tiny green seedlings, no flowers
```

Worauf achten: Bleibt alles außerhalb des Beets gleich?
