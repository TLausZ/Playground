# Hairlines

Spielwiese für «hairline» von Lucas Marques (<https://github.com/lucasmarkes/hairline>, MIT): 27 isometrische Linienfiguren, die auf den Pointer reagieren. Die Figuren stammen aus dem Paket, diese Seite ordnet sie nur an.

## Struktur

`index.html` lädt `@lucasmarkes/hairline@0.3.0` als ESM von jsDelivr (`/+esm`). Kein Build, keine lokale Kopie des Pakets. Braucht Netz. `preview.webp` ist vorerst ein Standbild aus einem Headless-Chrome-Screenshot, keine Schleife.

Ein lokaler Clone des Originals liegt in `~/Documents/Claude/Projects/hairline` (pnpm-Monorepo, nicht installiert). Dort stehen Quelltext der Figuren (`packages/hairline/src/figures/`) und die README mit allen Optionen.

## Wie es funktioniert

`names` listet die 27 Funktionsnamen in der Reihenfolge der Original-README. Für jeden Namen ein `<section>` mit Box und Bildlegende. `hairline[name](box, options)` zeichnet in die Box (volle Breite, 5:4) und gibt `{ update, destroy }` zurück. `onRead` schreibt die Bildlegende der Figur («rest», «gap 5.0», «rate 1.00×») rechts in die Legende. Der Slider ruft `update({ intensity })` auf allen Figuren auf.

Alle Figuren teilen sich laut Paket eine `requestAnimationFrame`-Schleife, Figuren ausserhalb des Viewports rechnen nicht. 27 auf einer Seite sind deshalb unproblematisch.

## Regeln

- Version im CDN-Pfad gepinnt lassen. Ohne Version zieht jsDelivr das neuste Release, und eine neue Major-Version kann Figuren umbenennen.
- `--hairline-plate` muss der Kartenhintergrund (`--surface`) sein. Die Platten der Figuren sind gefüllt, nicht transparent. Eine andere Farbe zeigt sich als Rechteck hinter jeder Figur.
- Die Seite ist nur dunkel. `theme: "dark"` ist fest gesetzt, damit das nicht von `color-scheme` im CSS abhängt, das «auto» lesen würde.
- Credit und Lizenz im Header nicht entfernen.
