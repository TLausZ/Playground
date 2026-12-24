# DESIGN.md: Planet Walk

```yaml
color:
  space:
    background: "#04060b"        # page and GL clear, near-black blue
    star: "rgb(217, 227, 255)"   # star points, cold white
    halo: "rgb(77, 133, 217)"    # atmosphere band, additive
  sky:                           # walk view only, mixed by the sun's elevation
    zenith: [0.30, 0.52, 0.85]   # day, same blue as the halo
    horizon: [0.70, 0.80, 0.90]  # day, also the fog colour
    dusk-zenith: [0.18, 0.24, 0.45]
    dusk-horizon: [0.86, 0.58, 0.40]
    night-zenith: [0.01, 0.015, 0.05]
    night-horizon: [0.04, 0.06, 0.12]
    sun-disc: [1.0, 0.95, 0.82]
    sun-glow: [1.0, 0.92, 0.75]  # orange [1.0, 0.50, 0.20] when the sun is low
  light-dusk: [0.95, 0.55, 0.30] # key at sunset
  light-moon: [0.22, 0.27, 0.42] # key at night, from the opposite of the sun
  ambient-night: [0.07, 0.09, 0.16]
  trail: [1.0, 0.42, 0.36]       # map trail dots, player 1
  marker: [0.95, 0.20, 0.15]     # player arrow on the map, white rim
  ink: [0.07, 0.09, 0.11]        # walk view outlines, 85% over the colour
  ui:
    bg: "rgba(10, 14, 22, 0.78)" # panel, blurred
    border: "rgba(159, 216, 255, 0.22)"
    text: "rgba(226, 234, 244, 0.94)"
    text-muted: "rgba(226, 234, 244, 0.62)"
    accent: "#9fd8ff"            # titles, active button
  terrain:                       # fragment shader ramp, by height
    sea-deep: [0.03, 0.14, 0.24]   # walk view: flat, deeper than 0.1 drowns
    sea-shallow: [0.12, 0.45, 0.50]
    sand: [0.66, 0.60, 0.44]
    grass: [0.22, 0.40, 0.20]
    forest: [0.12, 0.28, 0.15]
    rock: [0.42, 0.39, 0.34]
    snow: [0.93, 0.95, 0.97]
  light:
    ambient: [0.30, 0.36, 0.47]  # sky fill, faintly blue, all a shadow gets
    key: [0.98, 0.92, 0.80]      # warm white sun
type:
  family: system sans (ui-sans-serif stack)
  panel-title: 13px, uppercase, letter-spacing 0.12em, accent
  panel-body: 12-13px, line-height 1.45
layout:
  panel: fixed top-left, 250px, radius 14px, backdrop blur 12px
  canvas: fullscreen, planet centered
motion:
  terrain-morph: shownH -> targetH at 8% per frame
  idle-spin: 0.0016 rad per frame, pauses 3s after a drag
  ocean-swirl: slow sine field in model space, amplitude 6%
```

Die Bühne ist Weltraum: fast schwarzer Hintergrund, kaltweisse Sterne, ein
additiver blauer Atmosphärenring. Alles Helle und Warme gehört dem Planeten.

Das Terrain wird nicht durch Materialfarben dramatisiert, sondern durch Licht:
bläuliches Himmels-Ambient füllt die Schattenseiten, warmweisses Hauptlicht
die Sonnenseite, zusammen fast neutral. Die Rampe folgt der Höhe wie eine
hypsometrische Karte: Tiefsee, Schelf, Sandsaum, Gras, Wald, Fels, Schnee.
Steilhänge brechen unabhängig von der Höhe zu Fels.

Das UI bleibt ein einzelnes ruhiges Panel oben links, Akzentfarbe nur für den
Titel und den aktiven Auto-Knopf. Keine weiteren Farben im UI: die Show ist
der Planet. Einzige Ausnahme ist der Land-Knopf, er trägt den Akzentrand
dauerhaft, weil er der Weg ins Spiel ist. Darüber steht die Schwierigkeit als
Reihe aus drei Knöpfen, der gewählte sieht aus wie der aktive Auto-Knopf.

In der Ich-Ansicht wird die Bühne zum Taghimmel: Zenit im Blau des
Atmosphärenrings, zum Horizont hin blass. Die Horizontfarbe ist zugleich der
Dunst, in dem fernes Gelände verschwindet, darum gibt es keine harte Kante
zwischen Land und Himmel. Der Tag dreht durch: Morgensonne im Osten mit
weissem Hof, abends ein oranger Hof um die tiefe Sonne und ein oranger
Horizont, dann Dämmerung und eine dunkelblaue Nacht mit Sternen. Das Gelände
bleibt nachts im schwachen bläulichen Mondlicht lesbar, Spielen soll auch
nachts gehen.

Im Splitscreen ist Spieler 1 rot (Figur 0.88, 0.24, 0.20; Kartenpfeil
0.95, 0.20, 0.15; Spur hellrot 1.0, 0.42, 0.36, auch allein) und Spieler 2 blau (Figur 0.22,
0.46, 0.92; Kartenpfeil 0.22, 0.48, 0.96; Spur hellblau 0.55, 0.88, 1.0).
Die Figuren haben einen hautfarbenen Kopf (0.96, 0.80, 0.64). Jede
Hälfte hat einen 5 px breiten Rahmen in der Spielerfarbe, der Timer ist damit
gefüllt, Text weiss (rot 204, 44, 36; blau 44, 96, 214, etwas dunkler als die
Figuren, damit die Schrift lesbar bleibt). Die eigene Karte füllt nur die
eigene Hälfte, Rahmen, Kompass und Timer bleiben stehen, der eigene Pfeil liegt
zuoberst.

Münzen sind gold (Flächen 1.0, 0.80, 0.22; Rand 0.72, 0.50, 0.10), auf
der Karte gelbe Punkte. Im Timer steht der Münzzähler hinter einem kleinen
goldenen Kreis (#f5c542 mit Rand #a8781a).

Bäume und Steine bestehen aus Quadern in flachen Farben, passend zur
Klotzfigur, mit Konturlinien. Jede Art hat eine eigene Silhouette: Palme
(0.28, 0.52, 0.20), Laubbaum hellgrün (0.36, 0.60, 0.22), Kirschbaum rosa
(0.95, 0.58, 0.72), Tanne dunkelgrün (0.10, 0.32, 0.20), toter Baum und
Steine grau. Orange (1.0, 0.36, 0.04) gehört allein dem Riesenbaum.

Die Gipfelflagge ist rot (0.91, 0.22, 0.18) an einem weissen Mast, flach
gefärbt und vom Licht der Tageszeit getroffen. Im Kompass steht sie als
kleines rotes Fähnchen, auf der Karte und auf dem fertig gebauten
Planeten als roter Punkt mit weissem Ring. Der
Timer ist eine Pille im Panel-Stil oben links, auf der Karte oben in der
Mitte, die Bestzeit kleiner und gedämpft daneben. «Summit!» erscheint gross
und weiss mit weichem Schatten über dem Bild, ohne Fläche dahinter.

Gras und Blumen sind Pixelkunst, 16 × 16 Pixel pro Kachel, ungefiltert:
Gras in drei hellen Grüntönen (rgb 70/125/60, 95/150/75, 52/100/48), im
Waldgürtel dunkler (40/90/48, 58/110/60, 30/70/38), etwas heller als der
Boden darunter, damit die Halme sich abheben. Blumen sind weiss mit gelber
Mitte, rot oder blau, etwa jedes zwanzigste Büschel im Grasgürtel. Gras
trägt keine Konturlinien.

Oben läuft in der Ich-Ansicht ein Kompassband über die ganze Breite, im
Panel-Stil (gleicher Hintergrund, Blur, Rand unten), 54 px hoch: oben die
Richtungen in 15 px, darunter das Fähnchen mit der Distanz in Metern, unten
die Striche. N trägt die
Akzentfarbe, die anderen Richtungen die Textfarbe, eine kleine Marke in
Akzentfarbe zeigt die Blickrichtung. Die runden Knöpfe für Ton und «?» sitzen
darunter. Auf der Karte zeigen Punkte in der Spielerfarbe den
bisherigen Weg, Gelb ist dort den Münzen vorbehalten. In der Ich-Ansicht
schweben dieselben Punkte knapp über dem Gras, 55 % deckend, und verblassen
innert 60 Sekunden.

Die Ich-Ansicht ist cel-shaded: Das Licht auf Land fällt in drei Stufen
(Schatten, halb, voll), die Geländefarben sind klare Flächen ohne Verlauf
(Sand, Gras, Wald, Fels, Schnee), das Wasser zwei Flächen, Türkis zum Waten
und Dunkelblau, wo man ertrinkt, die Kanten pixelscharf, Konturen und Küste tragen eine feine, fast schwarze
Linie von einem Pixel, die in der Ferne im Dunst verschwindet. Die Karte von
aussen bleibt weich schattiert wie in WFC Planet, nur das Wasser zeigt
auch dort die zwei Zonen Türkis und Dunkelblau. Auf der Karte markiert ein roter Pfeil mit weissem Rand
den Spieler und seine Blickrichtung, die einzige kräftige Farbe neben dem
Planeten.
