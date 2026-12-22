# DESIGN.md: Planet Walk

```yaml
color:
  space:
    background: "#04060b"        # page and GL clear, near-black blue
    star: "rgb(217, 227, 255)"   # star points, cold white
    halo: "rgb(77, 133, 217)"    # atmosphere band, additive
  sky:                           # walk view only
    zenith: [0.30, 0.52, 0.85]   # same blue as the halo
    horizon: [0.70, 0.80, 0.90]  # also the fog colour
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
dauerhaft, weil er der Weg ins Spiel ist.

In der Ich-Ansicht wird die Bühne zum Taghimmel: Zenit im Blau des
Atmosphärenrings, zum Horizont hin blass. Die Horizontfarbe ist zugleich der
Dunst, in dem fernes Gelände verschwindet, darum gibt es keine harte Kante
zwischen Land und Himmel. Die Sonne steht immer 40° über dem Horizont des
Spielers; es gibt keine Nacht.

Die Ich-Ansicht ist cel-shaded: Das Licht auf Land fällt in drei Stufen
(Schatten, halb, voll), die Geländefarben sind klare Flächen ohne Verlauf
(Sand, Gras, Wald, Fels, Schnee), das Wasser zwei Flächen, Türkis zum Waten
und Dunkelblau, wo man ertrinkt, die Kanten pixelscharf, Konturen und Küste tragen eine feine, fast schwarze
Linie von einem Pixel, die in der Ferne im Dunst verschwindet. Die Karte von
aussen bleibt weich schattiert wie in WFC Planet, nur das Wasser zeigt
auch dort die zwei Zonen Türkis und Dunkelblau. Auf der Karte markiert ein roter Pfeil mit weissem Rand
den Spieler und seine Blickrichtung, die einzige kräftige Farbe neben dem
Planeten.
