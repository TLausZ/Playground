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

### Eigene Figur: `lighter.html`

Gleicher Weg wie beim B: Quelle `lighter.js`, mit `build.mjs` bauen, `hairline-lighter.html` in `lighter.html` umbenennen, `validate.mjs` laufen lassen.

Einwegfeuerzeug als Explosionszeichnung, nach einer Stiftskizze des Users (Tank, Feder, Feuerstein, Ventil, Gashebel, Reibrad, Windschutz, Callout-Kreise rechts). Zuerst war ein Zippo angedacht, die Skizze zeigt aber ein Einwegfeuerzeug. In Ruhe ist das Feuerzeug zusammengebaut (User-Entscheid), erst der Zeiger zieht es auseinander. Die Teile stehen in `PARTS` von unten nach oben. `ASM` ist die Einbaulage: Feder, Feuerstein und Ventil stecken im Tank, Hebel und Windschutz sitzen auf dem Tank, das Rad auf dem Dach des Windschutzes. `stack(g)` ist die gestapelte Explosion beim Abstand `g`, `pos(g)` blendet über die ersten 4 Einheiten von `ASM` zu `stack`. Der Hebel (`HOLD`) bleibt auf 0. Zwei gestrichelte Achsen, nur geöffnet sichtbar: Feuerstein und Rad auf `FX`, Ventil auf `VX`. Gemalt wird nach Unterkante, jedes Teil in einer eigenen Gruppe, die bei Bedarf umgehängt wird. Teile, die noch im Tank stecken, kommen hinter den Tank, sonst scheinen sie durch. Achsen und Hinweislinien werden zuerst gemalt, damit Teile sie verdecken (Regel 06). Das Reibrad sind drei Körper, ferne Scheibe, gerändelte Trommel, nahe Scheibe.

Callouts: leere Kreise in einer Spalte rechts, fest an ihrem Platz der geöffneten Zeichnung (`target(H)`), in Ruhe fächern die Linien zum zusammengebauten Feuerzeug, ohne Buchstaben (Regel 10, der Name steht in der Anzeige). Gewählt wird das Teil, dessen Callout im geöffneten Zustand (`target(H)`) dem Zeiger in der Höhe am nächsten liegt; ob der Zeiger drauf ist, prüft die Box der Zielpose (Regel 01). Der helle Strich geht an Teil, Kreis und Hinweislinie zusammen, in Ruhe ans Rad. Kreis und Linie tragen sonst `lo`; das muss beim Hervorheben weg, weil `.lo` im Kernel-CSS nach `.hi` steht und gewinnt.

Rahmen: S 2.1, Abstand 0 in Ruhe, Slider 5/7.5/10. Bei 10 reicht die Zeichnung von y 28 bis 303.

## Regeln

- Version im CDN-Pfad gepinnt lassen. Ohne Version zieht jsDelivr das neuste Release, und eine neue Major-Version kann Figuren umbenennen.
- `--hairline-plate` muss der Kartenhintergrund (`--surface`) sein. Die Platten der Figuren sind gefüllt, nicht transparent. Eine andere Farbe zeigt sich als Rechteck hinter jeder Figur.
- Die Seite ist nur dunkel. `theme: "dark"` ist fest gesetzt, damit das nicht von `color-scheme` im CSS abhängt, das «auto» lesen würde.
- Credit und Lizenz im Header nicht entfernen.
