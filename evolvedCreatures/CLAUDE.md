# CLAUDE.md

Evolvierte virtuelle Kreaturen nach Karl Sims (1994), simuliert mit MuJoCo im Browser. Gedacht als Screensaver nach dem Vorbild von breveCreatures. Zweite Referenz ist «The Simsulator» von Finn und Bräunl (ISAL 2024), eine Unity-Umsetzung desselben Modells.

## Struktur

Ein einziges `index.html`, dazu `DESIGN.md` mit den Farb-Tokens und `scripts/build_offline.py`. Zwei Dependencies per Importmap ab jsDelivr: Three.js 0.166.0 für die Anzeige (samt `OrbitControls` aus den Addons) und `@mujoco/mujoco` 4.0.1 für die Physik (offizielle WASM-Bindings von Google DeepMind, 11 MB). Das ist neben `block-cloud` die zweite Ausnahme von der Regel «keine Dependencies».

Das Modulskript hat zwei Teile. Zwischen den Markern `//<core>` und `//</core>` stehen Genom, Mutation, MJCF-Erzeugung, Controller und Evolution. Dieser Block fasst kein DOM an. Danach kommen Speicherstand, Szene, die Kreaturen auf dem Boden, das Dashboard und die Hauptschleife.

Läuft auch per `file://` (Doppelklick auf `index.html`): Das Modulskript steht inline, und alle Imports samt WASM kommen per HTTPS ab jsDelivr. Der Speicherstand unter `file://` ist ein anderer als unter `localhost`. Claudes Chrome-Erweiterung kann `file://`-Seiten nicht ansteuern; für Tests durch Claude braucht es darum den Python-HTTP-Server. `preview.webp` und die Kacheln auf der Landingpage fehlen noch; damit warten, bis das Projekt fertig ist.

### Offline-Fassung

Ziel ist ein Screensaver, der ohne Server und ohne Internet läuft. `python3 scripts/build_offline.py` erzeugt dafür `Evolved Creatures offline.html` (17 MB): `index.html` mit Three.js, `OrbitControls`, `mujoco.js` und dem WASM als Base64 eingebettet. Ein Startskript macht aus den Modulen Blob-URLs, trägt sie als Importmap ein und legt das WASM in `window.MUJOCO_WASM`. Die Versionen liest das Skript aus der Importmap von `index.html`, die Downloads liegen in `scripts/.cache`. Offline-Datei und Cache stehen in `.gitignore`.

Das ist die einzige Ausnahme von «kein Build» und gleich gemeint wie die Datenskripte in `collatz-visualizer`: `index.html` bleibt die Quelle und läuft für sich. Nach jeder Änderung an `index.html` das Skript neu laufen lassen.

## Wie es funktioniert

Das Genom ist ein gerichteter Graph mit höchstens 4 Knoten und 6 Verbindungen. Ein Knoten beschreibt ein Glied: einen Quader, die Achse und den Bereich des Hinge-Gelenks zum Elternglied, die Amplitude des Oszillators und das Rekursionslimit. Eine Verbindung hängt ein Kindglied an: Versatz entlang des Elternglieds, Yaw, Pitch, Skalierung, Phasenversatz, dazu die Schalter `mirror` (zweites Kind gespiegelt an der xz-Ebene), `anti` (das gespiegelte Kind läuft gegenphasig) und `terminal` (nur am Ende einer rekursiven Kette). Alle kontinuierlichen Gene liegen in [0,1] und werden erst beim Bauen auf Meter und Radiant abgebildet.

`grow` läuft den Graphen ab Knoten 0 in der Breite ab und zählt pro Pfad, wie oft ein Knoten schon vorkam. Eine Selbstverbindung mit `recur` 3 ergibt so eine Kette aus drei Gliedern. Bei 10 Gliedern ist Schluss. `limbXML` macht daraus verschachtelte MJCF-Bodies. Ein Kindglied setzt an der Oberfläche des Elternglieds an: Yaw und Pitch geben eine Richtung, ein Strahl von der Längsachse des Elternglieds in diese Richtung trifft die Oberfläche am Ansatzpunkt, und das Kind zeigt von dort nach aussen. `hatch` kompiliert das Modell und setzt die Starthöhe so, dass nichts im Boden steckt.

Der Controller ist ein CPG. Jedes Gelenk bekommt als Sollwinkel einen Sinus, ein Positions-Aktuator fährt ihn an. Die Frequenz gilt für die ganze Kreatur, die Phase summiert sich entlang der Verbindungen. Ein neuronales Netz gibt es nicht.

Fitness ist die horizontale Strecke des Schwerpunkts in 6 Sekunden, gemessen nach 2 Sekunden Settling, multipliziert mit `upright`. Das ist der kleinste Kosinus der Neigung des Wurzelglieds gegenüber seiner Lage beim Messbeginn, abgetastet alle 50 Schritte. Wer sich überschlägt, kommt auf 0. Es gibt 3 Inseln, also 3 unabhängige Populationen, die reihum je eine Generation rechnen; der Generationszähler zählt jeden dieser Schritte. Der Champion ist das beste `top` aller Inseln, und sein `generation` ist die Generation, in der diese Kreatur zum ersten Mal vorn lag. Eine Insel, die 100 eigene Generationen ohne Fortschritt bleibt und nicht den Champion stellt, beginnt mit Zufallskreaturen neu.

Eine Population ist 30, die besten 6 überleben unverändert. Von den Nachkommen sind 80 % Kopien eines Überlebenden, 10 % Crossover und 10 % Grafting nach Sims, alle mit je 2 Mutationen. `tidy` räumt danach auf: nur von der Wurzel erreichbare Knoten bleiben, innerhalb der Grenzen.

Bleibt die beste Fitness einer Insel 50 eigene Generationen gleich, läuft für 10 Generationen ein Schub: dreifache Mutation, und der zweite Elternteil einer Kreuzung ist in der Hälfte der Fälle ein frisches Zufallsgenom. Das wiederholt sich alle 50 Generationen, solange der Stillstand anhält. Die Bewertung läuft im Hauptthread mit 8 ms Budget pro Frame, in Scheiben von 100 Simulationsschritten. Die Bewertung liefert neben der Fitness auch die zurückgelegten Meter ohne Abzug (`dist`) und die Laufrichtung (`heading`). Das Dashboard zeigt beide Werte und ihren Quotienten als «upright factor».

Die Anzeige spielt den Champion in Echtzeit ab und stellt nach jedem Durchlauf neu auf. Alle 100 Generationen geht der Champion ins Archiv `ghosts`, aber nur, wenn er besser ist als der letzte Ghost; die letzten 3 bleiben. Sie laufen halbtransparent mit, je älter desto blasser, alle vom selben Startpunkt. Jede Kreatur auf dem Boden hat ihr eigenes `MjModel`, darum berühren sie sich nie. Die Anzeige dreht jede Kreatur um ihr `heading`, sodass alle nach +x laufen und man ein Rennen sieht.

Das Dashboard rechts zeigt die Fitnesskurve (beste und mittlere Fitness pro Generation aus `history`), die Liste der Kreaturen auf dem Boden, den Genotyp-Graphen des Champions als SVG, dazu Soll- und Istwinkel jedes Gelenks über die letzten 3 Sekunden. Unter dem Titel steht die beste Fitness pro Insel, die Erklärung samt Zahl der Neustarts liegt hinter dem «?». Neben «Restart» hält «Pause» Evolution und Wiedergabe an; die Kamera bleibt bedienbar, und die Pausenzeit zählt nicht in die Generationen pro Minute. Darunter stehen fünf Kacheln: Generation, Generationen pro Minute, beste und mittlere Fitness, Meter pro 10 s des Champions. Die Kamera folgt dem Champion; mit der Maus dreht und zoomt man um ihn. Der Knopf oben rechts in der Szene klappt das Dashboard ein und aus; der Zustand liegt unter `evolvedCreatures.panel`, getrennt vom Lauf.

Der Abschnitt «Settings» im Dashboard hat einen Regler pro Eintrag in `SPEC` (im Kern): Vererbung, Selektion, Körper, Bewertung. Jeder Regler und jede Abschnittsüberschrift (`data-help`) hat ein Fragezeichen; Hover oder Fokus zeigt die Erklärung aus `help` in einem Popover links daneben, nach dem Muster von `Plotter/ContourDrawing`. Geänderte Werte gelten erst nach «Apply» (zwei Klicks), das löscht den Lauf. «Randomize» würfelt alle Regler gleichverteilt über ihre Stufen, «Defaults» setzt sie zurück; beide wenden nichts an. Die Einstellungen kommen aus der URL, wenn sie welche nennt, sonst aus `evolvedCreatures.settings`. Nach dem Laden steht jede vom Standard abweichende Einstellung in der Adresszeile, ein Link reproduziert also die Konfiguration. Ein gespeicherter Lauf trägt seine Einstellungen mit und wird verworfen, wenn sie nicht zu den aktuellen passen.

Jede Kreatur hat einen Namen im Muster «Adjektiv Tier» (`nameOf`), berechnet als Hash über ihr Genom. Er steht als Schildchen über der Kreatur und in der Liste der Kreaturen. Die Schildchen weichen sich pro Frame aus: wer ein gesetztes überdeckt, rutscht nach oben, der Champion zuerst. Gespeichert wird er nicht.

Nach jeder Generation gehen Generationszähler und Champion in `localStorage` (Schlüssel `evolvedCreatures.v4`): die Inseln mit ihren Populationen, dazu `ghosts` und `history`. `?reset` in der URL löscht den Stand und verschwindet danach aus der Adresszeile; ebenso löscht der Knopf «Restart» im Dashboard. Der Knopf braucht zwei Klicks innert 3 Sekunden, weil er den ganzen Fortschritt löscht; ein Browser-Dialog (`confirm`) kommt dafür nicht in Frage, er würde einen Screensaver blockieren.

## Regeln

- `<compiler angle="radian"/>` muss im MJCF bleiben. Ohne die Zeile liest MuJoCo Gelenkbereiche in Grad, die Gelenke sind dann praktisch starr und jede Fitness ist 0.
- Kindglieder setzen an der Oberfläche an, nicht im Inneren des Elternglieds. Vorher lag der Ansatzpunkt auf der Mittelachse, und die Kreaturen waren Knäuel aus ineinander steckenden Quadern.
- Glieder kollidieren nur mit dem Boden (`contype`/`conaffinity`), nicht untereinander. Geschwisterglieder sitzen oft am selben Punkt und überlappen; mit Selbstkollision explodiert die Simulation. Der Simsulator beschreibt zudem einen Exploit, bei dem Kreaturen ihre Glieder gegeneinander quetschen und davon ins Drehen kommen.
- Die Settling-Phase nicht streichen. Ohne sie gewinnen hohe Kreaturen, die umfallen.
- Den Faktor `upright` nicht streichen. Ohne ihn gewinnen Kreaturen, die rollen oder purzeln, weil das mit Quadern die billigste Fortbewegung ist.
- Ändert sich die Fitnessfunktion oder das Genomformat, die Versionsnummer im Speicherschlüssel erhöhen. Sonst mischt sich ein alter Stand mit nicht vergleichbaren Fitnesswerten in die neue Population.
- Die Speicherung steht ausserhalb des `<core>`-Blocks und bleibt dort.
- Bei einem gespiegelten Glied kehrt der Yaw um, und die Gelenkachse (ax, ay, az) wird zu (−ax, ay, −az). Nur so bewegt sich ein gleichphasiges Paar spiegelbildlich.
- Den Anteil der Kreuzungen nicht auf Sims' 60 % anheben. Gemessen am 12. November 2026 über je 4 bis 5 Läufe mit 1000 Generationen (beste Fitness am Ende, Mittel und Spanne): nur Kopie plus Mutation 7,33 (6,02 bis 7,91); 60 % Kreuzung mit Schub 5,93 (3,71 bis 7,87), dazu deutlich langsamer in den ersten 100 Generationen; 20 % Kreuzung mit Schub 8,13 (5,91 bis 12,58); Kreuzung nur im Schub 6,26 (4,82 bis 7,38). Die Streuung zwischen Läufen ist grösser als der Unterschied zwischen den Varianten. Keine Variante behebt den Stillstand; wie weit ein Lauf kommt, hängt vor allem vom Zufall des Starts ab.
- Die Inseln behalten. Gemessen am 12. November 2026 über je 4 Läufe mit 1000 Generationen, also gleich vielen bewerteten Kreaturen: eine Population endet im Mittel bei 7,24 (4,71 bis 10,72), drei Inseln bei 8,27 (5,62 bis 12,26, 8 Läufe). Die Inseln heben vor allem die schlechten Läufe an; zwei von vier Läufen mit einer Population blieben unter 7. Ob der Neustart stiller Inseln zusätzlich hilft, zeigt die Messung nicht: er kam in 1000 Generationen nur ein- bis zweimal pro Lauf vor.
- Nach dem Laden zeigt `champion` wieder auf das `top` seiner Insel. JSON trennt die beiden beim Speichern; ohne das Zusammenführen gälte die beste Insel nicht mehr als beste und könnte neu beginnen.
- Änderungen an der Evolution vor dem Commit so messen: `<core>`-Block in Node ausschneiden, mehrere Läufe parallel, Varianten per Textersetzung. Ein einzelner Lauf sagt nichts.
- Die Elite wird nicht neu bewertet. Das stimmt nur, solange die Physik deterministisch ist, also kein Zufall in `advance` oder im MJCF.
- Jedes `MjModel` und `MjData` liegt auf dem WASM-Heap und braucht `free()`. Pro Bewertung wird ein Modell kompiliert, ein vergessenes `free` füllt den Speicher in Minuten.
- Der `<core>`-Block bleibt frei von DOM und Three.js. So lässt er sich in Node ausschneiden und headless testen (Determinismus, Spiegelsymmetrie, Rekursion, Fortschritt über 40 Generationen).
- Dateien neben `index.html` zu legen ersetzt das Einbetten nicht. Unter `file://` blockiert Chrome den Import lokaler ES-Module und `fetch` auf lokale Dateien.
- `loadMujoco` bekommt in der Offline-Fassung `wasmBinary` und `locateFile`. Ohne `locateFile` bildet `mujoco.js` die WASM-Adresse relativ zur Modul-URL, und das wirft bei einer Blob-URL.
- Keine weiteren externen URLs in `index.html` einführen (Fonts, Bilder, Analytics). Das Build-Skript bricht sonst ab, weil die Offline-Datei nicht mehr ohne Netz liefe.
- `file://` prüfen: Chrome headless mit `--remote-debugging-port` und `--proxy-server=127.0.0.1:9` (toter Proxy als Ersatz für «kein Internet») starten, in Echtzeit warten, Zustand über das DevTools-Protokoll lesen. `--virtual-time-budget` hängt, sobald die Hauptschleife läuft.
- Die Single-Thread-Variante von MuJoCo behalten. Die Multi-Thread-Variante (`/mt`) braucht COOP/COEP-Header, die GitHub Pages nicht setzt.
- Farben stehen als CSS-Variablen in `:root` und in `DESIGN.md`. Three.js und die Canvas-Diagramme lesen sie per `getComputedStyle`; keine Hex-Werte im Skript verteilen.
- Ein Glied trägt die Farbe seines Genom-Knotens, im 3D-Bild, im Genotyp-Graphen und in den Gelenkkurven. Die Farbe folgt dem Knoten, nie der Reihenfolge der Glieder.
- `limbXML` füllt `out.nodes` und `out.joints` in Dokumentreihenfolge, vor dem Abstieg in die Kinder. Davon hängt ab, dass Geom i+1 zu `nodes[i]` gehört und Gelenk i in `qpos[7 + i]` liegt.
- Der Himmel ist eine Kugel um die Kamera, kein CSS-Verlauf. Mit einem CSS-Verlauf stimmt der Horizont nicht mehr, sobald man die Kamera schwenkt.
- Das Hemisphärenlicht bleibt weiss. Mit Himmelblau färbt es den Schachboden blaugrau.
- Ghosts werfen keinen Schatten und schreiben nicht in den Tiefenpuffer.
- Die Wortlisten `ADJECTIVES` und `ANIMALS` nicht mehr ändern, sobald Kreaturen gespeichert und geladen werden können. Der Name hängt an der Länge der Listen; jede Änderung benennt alle Kreaturen um. Bei 4'608 Namen können zwei Kreaturen gleich heissen, der Name taugt also nicht als Schlüssel.
- Werte aus URL und Speicher gehen immer durch `cleanSettings`: Zahl erzwingen, auf den Bereich in `SPEC` begrenzen, auf die Schrittweite runden, unbekannte Schlüssel verwerfen. Die URL ist fremde Eingabe.
- Den Standardwert eines Reglers nicht als Text zeigen, sondern als Ghost-Knopf auf der Spur (`.slider .ghost`, Lage über `--d`). Der Regler ist darum selbst gezeichnet: Spur und Ghost liegen unter dem Input, dessen eigene Spur ist durchsichtig, die Knopfgrösse `--t` gilt für beide.
- UI-Text minimal halten («minimize to the max»). Gestrichen auf Wunsch: Kachel «upright factor» (doppelt Fitness durch Meter), Abschnitt «Champion» mit Masse, Frequenz und Tempo, «gen» auf den Schildchen. Erklärungen gehören hinter das Fragezeichen, nicht als Hinweissatz ins Dashboard; zwei solche Sätze hat TLausZ schon streichen lassen.
- Ein neuer Regler braucht nur einen Eintrag in `SPEC` (mit `help`) und die Stelle im Kern, die `S.<key>` liest. Die Standardwerte in `SPEC` müssen das bisherige Verhalten genau treffen; die Schwellen in `mutate` sind so gebaut, dass `struct` 0,15 die alten Werte 0,7 / 0,85 / 0,92 / 0,96 ergibt.
- Im Modul `window.history` schreiben, nicht `history`. Der Kern benutzt `history` für den Fitnessverlauf und überdeckt damit den Browser-Verlauf; ein `history.replaceState` scheitert still.
- Höchstens 4 Gliedsorten, weil es 4 Gliedfarben gibt (`DESIGN.md`). Mit nur einer Gliedsorte hebt `cleanSettings` die Kettenlänge auf mindestens 2, sonst entsteht ein einzelner Quader ohne Gelenk.
- Es gibt kein neuronales Netz. Im UI nichts «neural» nennen, solange der Controller ein CPG ist. Ein echtes Netz mit Sensoren ist als nächste Etappe vorgesehen.
