# La Morrina

Tuschezeichnung des Blicks von La Morrina über den Lago di Lugano, im Stil von shan-shui-inf, aber nicht generativ: Die Bergkonturen stammen 1:1 aus dem Foto `view.jpg`. Statisch, ein festes Bild im Querrollenformat 8:3, Tusche auf Papier.

## Struktur

- `index.html`: das Werk. Oben die Pinsel-Bibliothek aus shan-shui-inf (PRNG, Noise, PolyTools, stroke, blob, texture, Tree, Mount, Arch, Man, water; MIT, Lingdong Huang, Lizenz im Kopf). Unten rund 150 Zeilen eigene Komposition ab dem Kommentar «La Morrina: fixed composition».
- `view.jpg`: Vorlage, 4032×2268, sRGB. `detail.jpg`: Zoom auf See und Damm, 2276×1280, leicht verdreht gegenüber view.jpg.
- `ridges.json`: 13 Gratlinien in Pixelkoordinaten von view.jpg, erzeugt von `scripts/trace.py`.
- `features.json`: Damm, See (`lake`), zweite Wasserfläche jenseits des Damms (`lake_far`), Turm, Antenne, erzeugt von `scripts/detail.py`.
- `scripts/trace.py`: pro Ebene eine handgesetzte Führungslinie (`GUIDES`, halbe Auflösung), darum ein Suchband, darin Dynamic Programming entlang des stärksten vertikalen Helligkeitsabfalls. Optionen pro Ebene: `band`, `lam`. Nachbearbeitung: near-left wird gerade bis zum Anfang von near-center gezogen, die Baumlinie `trees` wird unter alle vorderen Kämme gedrückt.
- `scripts/detail.py`: Affintransformation detail.jpg → view.jpg (Matrix `A`, aus sieben NCC-gematchten Kontrollpunkten, Residuen unter 2 px). Damm sind nur zwei Endpunkte, gerade Linie.
- Skripte aus dem Projektordner starten (`python3 scripts/trace.py`), sie lesen und schreiben relativ dazu. Brauchen numpy und Pillow.

## Wie es funktioniert

Weltkoordinaten sind Fotopixel mal 0.5 (`K`). Der viewBox zeigt die Fotozeilen 756 bis 2268, das ergibt 8:3; das Foto-Overlay im CSS ist mit `top: -50%` auf denselben Ausschnitt gelegt, bei Änderung von `Y0` beides anpassen.

Jede Gratlinie wird mit `resample()` auf 6 px Abstand gebracht und an beiden Enden 15 Weltpixel entlang der letzten Steigung verlängert, damit das Ende unter der vorderen Ebene verschwindet. `mountain()` zeichnet pro Linie: weisse Fläche bis unter den Bildrand, Schraffur (`texture`) auf neun vertikal gestauchten Kopien der Kontur, exakte Umrisslinie (`stroke` wackelt nur in der Breite, nicht in der Lage), auf vorderen Ebenen Rim-Bäumchen. Vier Tiefenstufen in `STYLE` regeln Linienstärke, Schraffurdichte, Dunst.

Dunstbänder (`haze`) der hinteren Ebenen werden gesammelt und ganz am Schluss gezeichnet. Inline gezeichnet schneidet sie die Flächenkante der nächsten Ebene senkrecht ab, das gab einen hellen Block am Übergang far-left/brè. Maskierung mit den vorderen Silhouetten wurde probiert und erzeugt denselben Block, darum unmaskiert.

Reihenfolge `ORDER`: Wolkenband, drei ferne Ketten, vier mittlere (back-hills vor salvatore, weil salvatore davor liegt), zwei nahe, See, drei vordere Kämme, Antenne, Baumkronen. Der Vordergrund ist eine Blob-Laubwand entlang der Baumlinie, keine Einzelbäume: tree01/tree03 sahen in dieser Grösse aus wie ein Zaun.

Lokal: Python-HTTP-Server aus dem Repo-Root, die Seite lädt die JSON per `fetch`, `file://` geht nicht. Taste `p` oder Knopf «photo» schaltet zwischen Zeichnung und Foto um, genau zwei Zustände, keine Zwischenstufe (vom Auftraggeber so verlangt). Knopf «svg» lädt die Zeichnung herunter. Zum Prüfen ohne Browserfenster: Headless-Chrome mit `--virtual-time-budget=40000` und Cache-Buster `?v=` an der URL, sonst kommt eine alte Version.

## Regeln

- Gratlinien nie von Hand im Renderer verschieben. Korrekturen gehen über die Führungspunkte in `trace.py`, dann neu erzeugen.
- Die Umrisslinie muss auf den Fotopunkten bleiben. Kein Lage-Noise auf `stroke` für Konturen.
- Foto-Umschalter bleibt zweistufig.
- Nichts einbauen, was nicht verlangt ist; Ideen als Vorschlag nennen.
- Ohne Auftrag keinen Strommast.

## Stand (18. Oktober 2026)

Fertig und committed: Konturen, See mit Damm und zweiter Wasserfläche, Turm, Antenne, Wolkenband, Format 8:3, Dunstbänder.

Offen, vom Auftraggeber noch nicht entschieden:

- Schraffur auf mittleren und vorderen Bergen ist dünn, Flächen wirken leer.
- Vordergrund als Laubmasse statt erkennbarer Baumkronen mit Stämmen.
- Rim-Bäumchen auf den vorderen Kämmen kaum sichtbar.
- Aufnahme in den Playground fehlt noch: `README.md` im Projektordner, `preview.webp`, Kacheln in Root-`README.md` und Root-`index.html`.

Im Ordner liegen zwei Screenshots des Auftraggebers (`viewvonchrome-grün.jpg`, `viewvonvorschau-keingrün.jpg`) aus einer Farbdebatte: Bereichs-Screenshots von Browserfenstern kommen auf diesem Mac verfärbt (Himmel 224/254/255 statt 167/205/251), Screenshots der Vorschau nicht. Verdacht: laufendes YouTube-Video schaltet den Browser in EDR. Ungeklärt, nicht Teil des Projekts. Die Dateien nicht löschen ohne Rückfrage.
