# CLAUDE.md: Planet Walk

Ein kleines Spiel für zwei Jungs (8 und 10 Jahre) auf dem Planeten aus `planetWebGL`. Zuerst wird der Planet gebaut wie dort, dann setzt «Land» den Spieler auf festen Boden, und man läuft in der Ich-Ansicht herum. Wasser ist tödlich. M zeigt den Planeten von aussen mit Spielerpunkt. Münzen sammeln kommt später.

## Struktur

Ein einziges File: `index.html`. Rohes WebGL 1, keine Dependencies, kein Build. Zum Testen den Python-HTTP-Server aus dem Repo-Root nehmen. Der Planet-Teil (Solver, Höhen, Mesh) ist eine Kopie aus `planetWebGL`, die dortige `CLAUDE.md` erklärt ihn. Das Original bleibt unverändert.

## Wie es funktioniert

- **Mesh**: `MESH_FREQ = 80` statt 48, weil man das Gelände aus nächster Nähe sieht. 64'002 Vertices, das Maximum für Uint16-Indizes. Höher geht nur mit `OES_element_index_uint`.
- **Spieler**: `player.p` ist die Richtung vom Planetenmittelpunkt (Einheitsvektor), `player.f` die Blickrichtung tangential dazu. Oben ist immer `p`. Nach jedem Schritt werden `p` normalisiert und `f` wieder tangential gemacht, sonst kippt die Kamera mit der Zeit.
- **Boden**: `groundAt(d)` sucht den nächsten Vertex (Brute Force über alle 64k, unter 0.1 ms) und schneidet einen Strahl vom Mittelpunkt mit den Dreiecken um diesen Vertex. So stehen die Füsse genau auf der gezeichneten Fläche. Die interpolierte Höhe `h` unter den Füssen ist dieselbe, die der Shader zum Einfärben nimmt: `h < 0` ist Wasser, also ertrunken. Die Küste im Bild und die tödliche Linie fallen damit zusammen.
- **Land**: Überspringt den Morph (`shownH.set(targetH)`), weil der Boden fertig sein muss, bevor jemand darauf steht. Spawn auf einem zufälligen Vertex mit `h > 0.04`. Das darf `Math.random` sein, es berührt die Geometrie nicht.
- **Kamera**: Der Planet-Shader zieht das Auge (`uEye`) auf der GPU ab statt in einer Matrix auf der CPU. Das Auge sitzt 0.008 über dem Boden, bei Planetenradius 1 (verdoppelt auf Wunsch der Jungs, damit man weiter sieht). Die Orbit-Ansicht nutzt denselben Shader mit `uEye = 0` und `uDist`. Walk hat eine eigene Projektion mit Near 0.0004, sonst wird der Boden vor den Füssen weggeschnitten.
- **Licht**: `uLight` kommt in View-Koordinaten. Im Orbit ist das die feste Lichtrichtung aus `planetWebGL`, also sieht der Planet aus wie dort. Im Walk wandert die Sonne mit dem Spieler, fest 40° über dem Horizont, mit der Himmelsrichtung von `SUN` auf den lokalen Boden projiziert. Eine feste Sonne gäbe auf der halben Welt Nacht. Nicht höher stellen: Das Gelände ist sanft, bei steiler Sonne lag gemessen fast alles über `lam` 0.8, und die Cel-Stufen verschwanden.
- **Cel-Shading, nur im Walk**: Die Szene geht erst in eine Farb- und eine Tiefentextur (`sceneFb`, braucht `WEBGL_depth_texture`, 24 Bit). `outlineProg` zeichnet dann eine dunkle Linie, 1 CSS-Pixel breit: wo der Laplace der inversen Tiefe negativ ausschlägt (die inverse Tiefe ist auf jeder ebenen Fläche im Bildraum linear, Hänge bleiben also linienfrei, nur Sprünge zählen), und wo Land an Wasser grenzt. Dafür schreibt der Planet-Shader bei `uToon` ein Land-Flag ins Alpha, der Himmel schreibt 0. Die Linien verblassen mit dem Dunst. Das Licht auf Land fällt in drei Stufen (Grenzen bei `lam` 0.35 und 0.78), und auch die Geländefarben werden zu Flächen: `band()` macht aus jeder weichen Rampe der Höhenskala bei `uToon` eine harte Kante in ihrer Mitte, die Steilhang-Felsgrenze ebenso. Alle Kanten laufen über `edge()`, das mit `fwidth` auf genau ein Pixel glättet (`OES_standard_derivatives`, muss vor dem Kompilieren aktiviert sein). Ein festes Fenster geht nicht: Aus der Nähe verteilt ein grosses Dreieck eine kleine Änderung über viele Pixel, und die Kante verschmiert. Fehlt die Extension, rendert der Walk direkt und ohne Linien. Nachteil: Das Offscreen-Bild hat kein Multisampling, die Linien überdecken die Treppchen an den Silhouetten.
- **Himmel und Dunst**: Vollbild-Quad, das pro Pixel den Blickstrahl rekonstruiert und nach Höhe über dem lokalen Horizont einfärbt. Der Planet-Shader mischt nach Distanz in die Horizontfarbe (`uFog`). Rim-Glow ist im Walk aus (`uRim`), er ist nur von aussen sinnvoll.
- **Steuerung**: Tasten über `e.code`, damit sie auf QWERTZ gleich liegen. Trackpad: Zwei-Finger-Swipe kommt als `wheel` und schaut ohne Klick herum. Ein Klick holt Pointer Lock, dann schaut die normale Fingerbewegung (`movementX/Y`), Esc gibt den Zeiger zurück. Beides behalten: Kinder finden den Swipe ohne Erklärung, Pointer Lock fühlt sich an wie Minecraft.
- **Kartenpfeil**: `arrowAt(s)` legt eine Pfeilspitze mit Kerbe hinten in die Tangentialebene am Spieler, Spitze entlang `player.f`. Zwei Durchgänge, weiss gross, dann rot kleiner, ohne Tiefentest. Die Kerbe bleibt drin: ohne sie ist ein Dreieck von vorn und hinten kaum zu unterscheiden.
- **Springen**: `player.alt` ist der Radius der Füsse, `player.r` der Boden darunter. Leertaste setzt `vy`, Schwerkraft zieht zurück, Gipfel etwa 0.007, 0.6 s Luft. Der Tastendruck wird in `jumpQueued` gemerkt, weil ein kurzer Tipp zwischen zwei Frames runter und wieder rauf gehen kann (beim Test mit einem echten Tastendruck passiert). Bergab bleiben die Füsse am Boden, solange die Lücke unter 0.003 bleibt, sonst stolpert man jeden Frame in einen Minifall. Ertrinken erst beim Aufsetzen, ein Sprung kann also über einen schmalen Kanal tragen. Space wird per `preventDefault` abgefangen, und `land()` nimmt den Fokus vom Knopf, sonst drückt die Leertaste «Land» nochmals.
- **Modi**: `build` (Planet bauen, Panel sichtbar), `walk` (Ich-Ansicht, Panel weg), `map` (Orbit mit Spielerpfeil, Panel sichtbar, Planet zum Spieler gedreht, kein Auto-Spin). «New» geht immer zurück zu `build`.

## Regeln

- Single-File-Charakter beibehalten: kein Build, keine Dependencies, kein Splitting ohne Auftrag.
- README und UI englisch, Codekommentare englisch, ganze Sätze, das Warum statt das Was.
- `DESIGN.md` vor visueller Arbeit lesen; Himmel, Dunst und Spielerpunkt stehen dort.
- Ein Seed, ein Planet: nichts einbauen, das unseeded `Math.random` in die Geometrie mischt. Spawn-Ort und Blickrichtung dürfen zufällig sein.
- Boden und Ertrinken immer über `groundAt` auf dem gezeichneten Mesh, nie über eine eigene Höhenformel. Sonst schwebt der Spieler oder ertrinkt an Land.
- UI-Text minimal. Die Tastenliste steht hinter dem «?»-Knopf.
- `preserveDrawingBuffer: true` bleibt an, `preview.webp` wird per `toDataURL` aus dem Canvas gezogen.

## Im Browser testen

`walk(dt)` ist synchron und lässt sich mit `keys.add('KeyW')` aus der Konsole treiben, ohne echte Tastendrücke. `spawn()` prüft per `console.assert`, dass `groundAt` über einem Vertex genau diesen Vertex trifft.
