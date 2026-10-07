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

Das B ist ein extrudierter Glyph: die Umrisse (`OUTER`, zwei `HOLES`) in Glyph-Koordinaten mit Eckradien, gerade stehend (`TILT` 0; die 14°-Neigung des Logos gab es, ist auf Wunsch raus), Breite ×1.12. Es steht auf den beiden unteren Strichen. Referenz war ein dickes, rundes 3D-₿ ohne Münze (Vecteezy 47398477, vom User geschickt). Die Silhouette auf dem Bildschirm entsteht durch Verschieben des Umrisses entlang der Tiefe (`sweep`): Kanten, die zur Tiefe zeigen, werden um `d` verschoben, an Wechselstellen kommt ein Verbindungsstück dazu, Schlaufen schneidet `untangle` weg. Bei den Innenräumen muss der Startpunkt ein unverschobener Punkt ganz vorne entlang `d` sein, sonst schneidet `untangle` fast das ganze Loch weg (das gab es, die Innenräume waren nur noch Dreiecke). Berechnet wird das einmal. Ein Sprung verschiebt und staucht nur die Gruppe per `transform`, die Strichstärke bleibt dank `non-scaling-stroke` im Kernel gleich.

Physik: Schwerkraft `G` 520, Rückprall `E` 0.56. Solange der Zeiger auf dem B ist, startet jede Landung einen neuen Sprung mit voller Höhe. Nach dem Verlassen verliert jeder Aufprall Tempo, bis das B ruht. Gestaucht wird über eine schwach gedämpfte Feder (k 380, c 9), damit es wie Gummi nachschwingt. Der Slider ist die Sprunghöhe (12/24/40). Die Trefferfläche ist die Bounding-Box des ruhenden B (Regel 01). Durch den unteren Innenraum sieht man die Sockelkante, das ist korrekt.

Testen: Ein Claude-in-Chrome-Tab im Hintergrund liefert keine Frames (`visibilityState` hidden), Headless Chrome mit `--dump-dom` auch nicht. Für Bewegungstests in einer Kopie `requestAnimationFrame` durch einen 16-ms-Timer ersetzen und Pointer-Events per `dispatchEvent` auslösen.

## Regeln

- Version im CDN-Pfad gepinnt lassen. Ohne Version zieht jsDelivr das neuste Release, und eine neue Major-Version kann Figuren umbenennen.
- `--hairline-plate` muss der Kartenhintergrund (`--surface`) sein. Die Platten der Figuren sind gefüllt, nicht transparent. Eine andere Farbe zeigt sich als Rechteck hinter jeder Figur.
- Die Seite ist nur dunkel. `theme: "dark"` ist fest gesetzt, damit das nicht von `color-scheme` im CSS abhängt, das «auto» lesen würde.
- Credit und Lizenz im Header nicht entfernen.
