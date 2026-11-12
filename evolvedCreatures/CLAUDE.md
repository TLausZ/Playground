# CLAUDE.md

Evolvierte virtuelle Kreaturen nach Karl Sims (1994), simuliert mit MuJoCo im Browser. Gedacht als Screensaver nach dem Vorbild von breveCreatures. Zweite Referenz ist «The Simsulator» von Finn und Bräunl (ISAL 2024), eine Unity-Umsetzung desselben Modells.

## Struktur

Ein einziges `index.html`. Zwei Dependencies per Importmap ab jsDelivr: Three.js 0.166.0 für die Anzeige und `@mujoco/mujoco` 4.0.1 für die Physik (offizielle WASM-Bindings von Google DeepMind, 11 MB). Das ist neben `block-cloud` die zweite Ausnahme von der Regel «keine Dependencies».

Das Modulskript hat zwei Teile. Zwischen den Markern `//<core>` und `//</core>` stehen Genom, Mutation, MJCF-Erzeugung, Controller und Evolution. Dieser Block fasst kein DOM an. Danach kommt die Anzeige mit Three.js und dem HUD.

Läuft nur über HTTP, nicht per `file://` (ES-Module und WASM-Fetch). `preview.webp` und die Kacheln auf der Landingpage fehlen noch; damit warten, bis das Projekt fertig ist.

## Wie es funktioniert

Das Genom ist ein gerichteter Graph mit höchstens 4 Knoten und 6 Verbindungen. Ein Knoten beschreibt ein Glied: einen Quader, die Achse und den Bereich des Hinge-Gelenks zum Elternglied, die Amplitude des Oszillators und das Rekursionslimit. Eine Verbindung hängt ein Kindglied an: Position am Elternglied, Yaw, Pitch, Skalierung, Phasenversatz, dazu die Schalter `mirror` (zweites Kind gespiegelt an der xz-Ebene), `anti` (das gespiegelte Kind läuft gegenphasig) und `terminal` (nur am Ende einer rekursiven Kette). Alle kontinuierlichen Gene liegen in [0,1] und werden erst beim Bauen auf Meter und Radiant abgebildet.

`grow` läuft den Graphen ab Knoten 0 in der Breite ab und zählt pro Pfad, wie oft ein Knoten schon vorkam. Eine Selbstverbindung mit `recur` 3 ergibt so eine Kette aus drei Gliedern. Bei 10 Gliedern ist Schluss. `limbXML` macht daraus verschachtelte MJCF-Bodies, `hatch` kompiliert das Modell und setzt die Starthöhe so, dass nichts im Boden steckt.

Der Controller ist ein CPG. Jedes Gelenk bekommt als Sollwinkel einen Sinus, ein Positions-Aktuator fährt ihn an. Die Frequenz gilt für die ganze Kreatur, die Phase summiert sich entlang der Verbindungen. Ein neuronales Netz gibt es nicht.

Fitness ist die horizontale Strecke des Schwerpunkts in 6 Sekunden, gemessen nach 2 Sekunden Settling, multipliziert mit `upright`. Das ist der kleinste Kosinus der Neigung des Wurzelglieds gegenüber seiner Lage beim Messbeginn, abgetastet alle 50 Schritte. Wer sich überschlägt, kommt auf 0. Die Population ist 30, die besten 6 überleben unverändert, der Rest sind Kopien mit je 2 Mutationen. Crossover gibt es nicht. Die Bewertung läuft im Hauptthread mit 8 ms Budget pro Frame, in Scheiben von 100 Simulationsschritten. Die Anzeige spielt den Champion in Echtzeit ab und wechselt nach jedem Durchlauf auf den neuesten.

Nach jeder Generation gehen Population, Generationszähler und Champion in `localStorage` (Schlüssel `evolvedCreatures.v1`). `?reset` in der URL löscht den Stand.

## Regeln

- `<compiler angle="radian"/>` muss im MJCF bleiben. Ohne die Zeile liest MuJoCo Gelenkbereiche in Grad, die Gelenke sind dann praktisch starr und jede Fitness ist 0.
- Glieder kollidieren nur mit dem Boden (`contype`/`conaffinity`), nicht untereinander. Geschwisterglieder sitzen oft am selben Punkt und überlappen; mit Selbstkollision explodiert die Simulation. Der Simsulator beschreibt zudem einen Exploit, bei dem Kreaturen ihre Glieder gegeneinander quetschen und davon ins Drehen kommen.
- Die Settling-Phase nicht streichen. Ohne sie gewinnen hohe Kreaturen, die umfallen.
- Den Faktor `upright` nicht streichen. Ohne ihn gewinnen Kreaturen, die rollen oder purzeln, weil das mit Quadern die billigste Fortbewegung ist.
- Ändert sich die Fitnessfunktion oder das Genomformat, die Versionsnummer im Speicherschlüssel erhöhen. Sonst mischt sich ein alter Stand mit nicht vergleichbaren Fitnesswerten in die neue Population.
- Die Speicherung steht ausserhalb des `<core>`-Blocks und bleibt dort.
- Bei einem gespiegelten Glied kehrt der Yaw um, und die Gelenkachse (ax, ay, az) wird zu (−ax, ay, −az). Nur so bewegt sich ein gleichphasiges Paar spiegelbildlich.
- Die Elite wird nicht neu bewertet. Das stimmt nur, solange die Physik deterministisch ist, also kein Zufall in `advance` oder im MJCF.
- Jedes `MjModel` und `MjData` liegt auf dem WASM-Heap und braucht `free()`. Pro Bewertung wird ein Modell kompiliert, ein vergessenes `free` füllt den Speicher in Minuten.
- Der `<core>`-Block bleibt frei von DOM und Three.js. So lässt er sich in Node ausschneiden und headless testen (Determinismus, Spiegelsymmetrie, Rekursion, Fortschritt über 40 Generationen).
- Die Single-Thread-Variante von MuJoCo behalten. Die Multi-Thread-Variante (`/mt`) braucht COOP/COEP-Header, die GitHub Pages nicht setzt.
- Das Aussehen ist provisorisch, es gibt noch keine `DESIGN.md`. Vor visueller Arbeit nachfragen.
