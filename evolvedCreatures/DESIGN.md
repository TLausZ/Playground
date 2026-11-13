# DESIGN.md: Evolved Creatures

```yaml
color:
  sky: "#5BB8F5"          # Himmelblau, oberer Himmel
  horizon: "#D9EEFB"      # Horizont, Nebel, Hintergrund vor dem ersten Frame
  floor-light: "#FBF8F0"  # helles Schachfeld
  floor-dark: "#E2DACA"   # dunkles Schachfeld
  surface: "#FCFBF7"      # Dashboard, Schildchen
  rule: "#E3DFD3"         # Trennlinien, Raster in Diagrammen
  ink: "#26251F"          # Text, Pfeile im Genotyp-Graphen
  ink-2: "#5E5B52"        # Nebentext, Achsenbeschriftung
  node-0: "#2a78d6"       # Genom-Knoten 0 (Wurzel), blau
  node-1: "#eb6834"       # Knoten 1, orange
  node-2: "#1baf7a"       # Knoten 2, aqua
  node-3: "#eda100"       # Knoten 3, gelb
  best: "#6250d6"         # Diagramm: beste Fitness
  mean: "#8f8c84"         # Diagramm: mittlere Fitness, Sollwinkel, Rhythmus im Netz
  w-pos: "#26251F"        # Netz: positive Gewichte und Aktivierungen
  w-neg: "#d55181"        # Netz: negative Gewichte (gestrichelt) und Aktivierungen
  highlight: "#e34948"    # roter Umriss der Kreatur beim Hover über ihren Namen; in stats.html der pulsierende Punkt vor «live»
  coral-top: "#FFB4A0"    # Parcours: Laufflächen
  coral-side: "#E2614D"   # Parcours: Seiten, Setzstufen, Streifen der Slalomstangen
typography:
  body: system-ui, -apple-system, sans-serif
  mono: ui-monospace, "SF Mono", Menlo, monospace  # alle Zahlen
floor:
  square: 1 m
ghost:
  fade-to-white: [0.35, 0.5, 0.65]   # jüngster bis ältester
  opacity: [0.42, 0.32, 0.24]
```

Die Tokens stehen als CSS-Variablen in `:root` von `index.html`. Three.js und die Canvas-Diagramme lesen sie von dort.

Die Szene ist ein heller Tag: himmelblauer Himmel, der zum Horizont hin ausbleicht, und ein Schachboden in zwei Papiertönen. Der Boden bleibt blass, damit die Kreaturen die einzigen kräftigen Farben im Bild sind. Ein Feld ist 1 m gross, so kann man Strecken am Boden ablesen.

Die vier Knotenfarben tragen Bedeutung: Ein Glied hat die Farbe des Genom-Knotens, aus dem es gebaut wurde. Dieselbe Farbe hat der Knoten im Genotyp-Graphen und die Kurve des Gelenks im Dashboard. Die Reihenfolge blau, orange, aqua, gelb ist fest und auf Unterscheidbarkeit bei Farbsehschwäche geprüft. Aqua und Gelb haben auf der hellen Fläche weniger als 3:1 Kontrast, darum steht im Graphen unter jedem Knoten eine Beschriftung. Ein fünfter Knoten bekäme keine neue Farbe; das Genom ist auf vier begrenzt.

Ghosts tragen dieselben Knotenfarben, zu Weiss hin aufgehellt und halbtransparent, je älter desto blasser. Sie werfen keinen Schatten.

Im Dashboard ist Farbe den Daten vorbehalten. Text ist immer `ink` oder `ink-2`, nie eine Datenfarbe. Die beste Fitness ist violett, weil Violett keine Knotenfarbe ist; die mittlere Fitness und der Sollwinkel sind grau, weil sie Vergleichslinien sind. Flach: keine Schatten und keine Verläufe im UI (einzige Ausnahme: der leuchtende «live»-Punkt in `stats.html`, wie ein «On air»-Zeichen), 1px-Linien in `rule`. Überschriften der Abschnitte klein, in Versalien und `ink-2`.

Der Parcours (`course.html`) ist korallenfarben in zwei Tönen: helle Laufflächen, dunkle Seiten, damit man Stufen auch von schräg oben liest (Wunsch von TLausZ). Jedes Hindernis verschiebt den Ton leicht, vorne pfirsich, hinten rosa; Teile eines Hindernisses wechseln leicht in der Helligkeit. Die Slalomstangen sind gestreift, `coral-side` und `surface` im 10-cm-Takt. Koralle liegt nahe bei `node-1`; ein oranges Glied hebt sich auf einem Hindernis darum schwächer ab. Start, Bahnränder und Ziel sind `ink`, das Ziel als Schachmuster.
