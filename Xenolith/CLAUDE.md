# Xenolith

Animierte Portierung von «Xenolith» von Infolk auf Turtletoy (<https://turtletoy.net/turtle/47d790cc5f>, CC BY-NC-SA 4.0): eine Gyroid-Schale in einem Ellipsoid, als Gravur mit Höhenlinien und Kreuzschraffur gezeichnet. Twist pendelt, yaw dreht endlos durch, pitch schwankt leicht. Klick auf die Zeichnung pausiert.

## Struktur

`index.html`, WebGL2, keine Dependencies, kein Build. Farben, Schrift und Panel-Masse in `DESIGN.md` (von Sliced Portrait übernommen), vor visueller Arbeit lesen. Läuft auch per `file://`. Lizenz der Bearbeitung ist CC BY-NC-SA 4.0 wie das Original, die Attribution steht im Panel und im README und bleibt drin.

## Wie es funktioniert

Zwei Fragment-Pässe über ein Vollbild-Dreieck (`gl_VertexID`, keine Buffer):

1. `TRACE` rendert in eine RGBA32F-Textur: pro Pixel Tiefe z (oder -10 für «kein Treffer»), Licht, und die zwei Gravur-Felder `bands` (.75·y + .25·z im Objektraum) und `hatch` (.6·x - .3·y + .5·z). Distanzfeld, Sphere-Tracing (260 Schritte, Schrittweite max(.0005, .8·d), Treffer unter .0008), Normale, Openness-Sonden (.03/.08/.18) und Lichtformel sind Zeile für Zeile Infolks Turtle. Fixe Werte aus der User-URL: pores 2.5, wall 0.31, spacing 0.035. Das Bildfenster ist x, y in [-2.8, 2.8] wie im Original, orthografisch entlang -z.
2. `DRAW` zieht aus der Textur die Linien. Das Original macht Marching Triangles über ein 751er-Raster und zeichnet Pfade; hier ist eine Linie der Pixelabstand zum nächsten Niveau: `abs(fract(f/spacing + .5) - .5) · spacing / |grad f|`, mit `grad` aus Nachbartexeln. Nachbarn zählen nur, wenn sie getroffen sind und der Tiefensprung unter .12 liegt (Original: Dreiecke über Tiefensprünge werden nicht graviert). Drei Familien wie im Original: Hauptlinien überall, versetzte Schattenlinien bei Licht unter .48, Kreuzschraffur (Abstand .85·spacing) unter .24; die Schwellen sind mit smoothstep ±.02 weich. Silhouette: Papierpixel, die innerhalb der Linienbreite einen getroffenen Nachbarn haben. Linienbreite `size/750 · 1.1` Gerätepixel, mindestens 1, damit die Dichte zum 750er-Raster des Originals passt.

Animation in `pose(t)`: yaw und twist summieren ihre Phase pro Frame in `motion` auf (`advance(t)`), damit ein Reglerwechsel ab der aktuellen Lage weiterläuft statt zu springen. Regler «rotation speed» 0 bis 30 °/s, Standard 6 (eine Drehung pro Minute). Regler «twist speed» 0 bis 4×, Standard 1× = eine Hin-und-her-Periode in 23 s; twist = 0.2·sin(Phase). pitch = 38 + 12·sin(2πt/37) bleibt an der Uhr, ohne Regler. Sinus ist von selbst ease-in-out an den Umkehrpunkten, kein hartes Bouncen. Die Uhr `now()` steht bei Pause still (`acc` + Laufzeit seit `started`). «reset» setzt beide Regler auf ihren `defaultValue`, Uhr und Phasen auf den Start (yaw 30, twist 0, pitch 38) und lässt den Pause-Zustand, wie er ist.

Canvas ist quadratisch, so gross wie die Bildfläche hergibt, Gerätepixel auf 1500 gedeckelt. Ein Frame kostet rund 1 ms auf einem M-Series-Mac bei 1128 px.

## Regeln

- Feldmathematik nicht «verbessern»: sie ist das Original, Abweichungen verändern die Form.
- Float-Rendertarget (RGBA32F, `EXT_color_buffer_float`) bleibt: mit Halbfloat wackeln die Linien, weil die Niveauabstände (0.035) in die Präzision von 16 Bit bei Werten um 3 kommen. Fehlt die Extension, zeigt die Seite eine Meldung statt Canvas.
- Erster Frame im `requestAnimationFrame` zeichnen, nicht direkt im Ladescript: Chrome verwirft den direkt beim Laden abgesetzten Draw, die Seite blieb leer (beobachtet am 17. Oktober 2026, in Chrome stabil und headless).
- `#t=12.5` in der URL startet pausiert bei dieser Sekunde; dient den Preview-Aufnahmen. `preview.webp` ist eine eigene, nahtlose Schleife (24 Frames à 166 ms, 360 px, quality 40, rund 350 KB; feine Linien komprimieren schlecht, twist eine Periode, yaw und pitch kleine Pendel), nicht die Laufzeit-Animation, weil deren Perioden sich erst nach Minuten schliessen. Aufnahme: im Browser `pose` überschreiben, `render(0)`, Canvas auf 480 px kopieren, Frames per POST an einen lokalen Python-Empfänger, dann mit Pillow zu einer animierten WebP (`save_all`); das Homebrew-ffmpeg hat keinen libwebp-Encoder. Headless Chrome liefert hier kein WebGL-Bild (SwiftShader wie GPU-Modus bleiben leer), darum der Weg über den echten Browser.
- Linien in `ink` auf `paper`, nicht Schwarz auf Weiss: DESIGN.md, kein reines Schwarz, kein reines Weiss.
- Bedienung: Pause, «reset» und zwei Geschwindigkeitsregler (Wunsch vom 18. Oktober 2026). Keine Regler für die Werte selbst (twist-Amplitude, Winkel) ohne Auftrag; der Wunsch war Animation, nicht Werkzeug.
- UI-Sprache Englisch, Kleinschreibung. Codekommentare Englisch, das Warum statt das Was.
