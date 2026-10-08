# Hairlines

Spielwiese für «hairline» von Lucas Marques (<https://github.com/lucasmarkes/hairline>, MIT): 27 isometrische Linienfiguren, die auf den Pointer reagieren. Die Figuren stammen aus dem Paket, diese Seite ordnet sie nur an.

## Struktur

`index.html` lädt `@lucasmarkes/hairline@0.3.0` als ESM von jsDelivr (`/+esm`). Kein Build, keine lokale Kopie des Pakets. Braucht Netz. `preview.webp` ist vorerst ein Standbild aus einem Headless-Chrome-Screenshot, keine Schleife.

Ein lokaler Clone des Originals liegt in `~/Documents/Claude/Projects/hairline` (pnpm-Monorepo, nicht installiert). Dort stehen Quelltext der Figuren (`packages/hairline/src/figures/`) und die README mit allen Optionen.

## Wie es funktioniert

`names` listet die 27 Funktionsnamen in der Reihenfolge der Original-README. Für jeden Namen ein `<section>` mit Box und Bildlegende. `hairline[name](box, options)` zeichnet in die Box (volle Breite, 5:4) und gibt `{ update, destroy }` zurück. `onRead` schreibt die Bildlegende der Figur («rest», «gap 5.0», «rate 1.00×») rechts in die Legende. Der Slider ruft `update({ intensity })` auf allen Figuren auf.

Alle Figuren teilen sich laut Paket eine `requestAnimationFrame`-Schleife, Figuren ausserhalb des Viewports rechnen nicht. 27 auf einer Seite sind deshalb unproblematisch.

### Eigene Figur: `bitcoin.html`

Gebaut nach dem Skill `hairline-create` aus dem Clone (`skills/hairline-create/`). Quelle ist `bitcoin.js`. `bitcoin.html` wird daraus erzeugt und nie von Hand bearbeitet: `node <clone>/skills/hairline-create/build.mjs bitcoin.js` schreibt `hairline-bitcoin.html`, das wird in `bitcoin.html` umbenannt. Danach `validate.mjs` darüber laufen lassen. Engine (`kernel.js`) und Seite (`bench.html`) bleiben unverändert, so verlangt es der Skill.

Das B ist ein extrudierter Glyph: die Umrisse (`OUTER`, zwei `HOLES`) in Glyph-Koordinaten mit Eckradien, Breite ×1.12. Referenz war ein dickes, rundes 3D-₿ ohne Münze (Vecteezy 47398477, vom User geschickt). Es liegt flach auf dem Boden, Oberseite nach oben, ohne Sockel (User-Entscheid). Frühere Fassungen standen auf einem runden Sockel, erst um 14° gekippt wie im Logo, dann gerade. Die Lage `W`: Glyph-rechts entlang −y, Glyph-oben entlang −x. Ausprobiert wurde auch rechts entlang +x, oben entlang −y; so liest es sich schlechter. Ganz frontal zur Kamera gelegt sieht es aus wie ein stehendes B, das nach unten extrudiert ist.

Silhouette des Aussenumrisses: Die Oberseite wird entlang der Dicke nach unten verschoben (`sweep`). Kanten, die nach unten zeigen, wandern um `d` mit, an Wechselstellen kommt ein Verbindungsstück dazu, Schlaufen schneidet `untangle` weg. Die Innenräume laufen nicht über `sweep`. Sie sind konvex, und was von ihnen offen bleibt, ist die Schnittmenge des Lochs mit sich selbst, verschoben um `d` (`through`, Sutherland-Hodgman). Über `sweep` mit `untangle` sind kleine, fast verdeckte Löcher zu Fliegen-Formen zerfallen. Die Kante ist die Oberseite, um `B` eingerückt, nur dort, wo die Seitenwand nach unten läuft.

Stauchen: Bei der Landung wird das B dünner (`h = D·(1−q)`) und in Glyph-Breite breiter (`k = 1 + 0.6·q`). Die Geometrie wird nur neu berechnet, wenn sich `q` ändert (auf 1/200 gerundet). Die Höhe ist ein `translate` der Gruppe. Der gestrichelte Umriss am Boden ist die Landemarke. Er schrumpft mit der Höhe und liegt in Ruhe unter dem B.

Physik: Schwerkraft `G` 520, Rückprall `E` 0.56. Solange der Zeiger auf dem B ist, startet jede Landung einen neuen Sprung mit voller Höhe. Nach dem Verlassen verliert jeder Aufprall Tempo, bis das B ruht. Gestaucht wird über eine schwach gedämpfte Feder (k 380, c 9), damit es wie Gummi nachschwingt. Der Slider ist die Sprunghöhe (12/24/40). Die Trefferfläche ist die Bounding-Box des ruhenden B (Regel 01). Die Feder hat `eps` 0.001, sonst bleibt das B nach dem Ausschwingen minimal gestaucht liegen.

Testen: Ein Claude-in-Chrome-Tab im Hintergrund liefert keine Frames (`visibilityState` hidden), Headless Chrome mit `--dump-dom` auch nicht. Für Bewegungstests in einer Kopie `requestAnimationFrame` durch einen 16-ms-Timer ersetzen und Pointer-Events per `dispatchEvent` auslösen.

### Eigene Figur: `hamster.html`

Gleicher Weg wie beim B: Quelle `hamster.js`, mit `build.mjs` bauen, `hairline-hamster.html` in `hamster.html` umbenennen, `validate.mjs` laufen lassen.

Ein Drahtrad, Achse entlang y, auf einem Pfosten über einer Bodenplatte. Hinten eine gefüllte Scheibe mit sechs Speichen, vorne nur der Ring, dazwischen 16 Sprossen.

Der Hamster ist eine flache Profil-Silhouette, kein 3D-Körper (User-Entscheid; eine Fassung aus Ellipsoid-Hüllen gab es, sie wirkte wie eine Maus mit Teddykopf). Referenz: Zeitlupenvideo «Hamster wheel in slow motion» (YouTube cHI2hzL-pcQ, 0:25 bis 0:42) und eine Stock-Silhouette eines springenden Hamsters, beide vom User. Drei Schlüsselposen in `POSE`: `sit`, `gather` (Hinterbeine unter dem Bauch, Rücken rund) und `reach` (gestreckt, in der Luft). Beim Laufen wird pro Schritt zwischen `gather` und `reach` geblendet, das Ganze mit dem Tempo aus `sit` heraus. Die Silhouette ist bildschirmparallel gezeichnet, am Fusspunkt im Rad verankert. In der Radebene projiziert schert die 2:1-Ansicht das Profil zu einem Klumpen. Das Auge ist der helle Punkt, die Ruhemarke nach Regel 04. Die Sprossen werden jedes Frame nach Tiefe sortiert (`near`, Blickrichtung der 2:1-Kamera): näher als der Hamster heisst danach malen.

Tempo: eine weiche, kritisch gedämpfte Feder (k 1.4, c 2.4) auf Umdrehungen pro Sekunde. Hover setzt das Ziel auf den Sliderwert (0.6/1/1.6), Verlassen auf 0. So steigt das Tempo über rund fünf Sekunden an und läuft ebenso aus, wie vom User gewünscht («je länger hover desto schneller»). Mit dem Tempo reitet der Hamster bis 10° die Vorderseite hoch, drei Galoppsprünge pro Radumdrehung. Trefferfläche ist die Bounding-Box des Rads, das sich nicht bewegt.

## Regeln

- Version im CDN-Pfad gepinnt lassen. Ohne Version zieht jsDelivr das neuste Release, und eine neue Major-Version kann Figuren umbenennen.
- `--hairline-plate` muss der Kartenhintergrund (`--surface`) sein. Die Platten der Figuren sind gefüllt, nicht transparent. Eine andere Farbe zeigt sich als Rechteck hinter jeder Figur.
- Die Seite ist nur dunkel. `theme: "dark"` ist fest gesetzt, damit das nicht von `color-scheme` im CSS abhängt, das «auto» lesen würde.
- Credit und Lizenz im Header nicht entfernen.
