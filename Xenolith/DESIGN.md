---
version: alpha
name: Xenolith
description: >
  Corporate Identity von Xenolith. Format nach
  github.com/google-labs-code/design.md, übernommen von Sliced Portrait
  (dort von Contour Drawing im Plotter-Projekt) und auf diese Seite
  angepasst. Tokens haben Vorrang vor eigenen Annahmen.
omitted:
  - Elevation & Depth
colors:
  primary: "{colors.ink}"
  paper: "#ece2cd"                      # Seitenhintergrund, Bildfläche, Panel, Papier der Zeichnung
  paper-bright: "#f2ead6"               # Text auf dunklen Flächen
  ink: "#5c4a34"                        # Überschriften, aktive Elemente, Buttons, Links, Linien der Zeichnung
  ink-soft: "#6b5a42"                   # Regler-Beschriftung
  ink-faint: "#8a7a5e"                  # Grundtext, Hinweise, Status, Bildunterschriften
  border: "rgba(110,92,64,0.25)"        # Trennlinien Panel/Titelleiste, Bildrahmen
  border-strong: "rgba(110,92,64,0.4)"  # Button-, Select- und Eingabefeld-Rahmen
typography:
  title:                                # h1 Titelleiste
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 15px
    fontWeight: 600
  base:                                 # Grundschrift
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
  ui:                                   # Regler, Buttons, Hinweise, Statuswerte in der Titelleiste
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: 12px
    fontWeight: 400
rounded:
  button: 4px
spacing:
  page: 16px                            # Aussenabstand Titelleiste und Bildfläche
  panel: 12px                           # Innenabstand Panel, Abstand zwischen Panel-Blöcken
  control: 8px                          # Abstand benachbarter Buttons in einer Reihe
components:
  button:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.button}"
    border: "1px solid {colors.border-strong}"
  frame:                                # Rahmen um die Zeichnung
    border: "1px solid {colors.border}"
  drawing:                              # die Gravur selbst
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"           # Linienfarbe
---

## Overview

Die Seite sieht aus wie ein Blatt auf einem Zeichentisch: Sepia-Papier,
braune Beschriftung, die Gravur in der Mitte mit einem dünnen Rahmen.
Eine einzige Farbfamilie (warme Braun- und Beigetöne), kein reines
Schwarz, kein reines Weiss, keine Akzentfarbe. Anders als bei Sliced
Portrait ist das Werk selbst getönt: Tusche `ink` auf Papier `paper`, das
Canvas hat dieselbe Farbe wie die Seite und hebt sich nur durch den Rahmen
ab.

## Colors

Alle Farben stammen aus einer Familie. `paper` ist die einzige
Flächenfarbe; Panel, Titelleiste und Bildfläche unterscheiden sich nur
durch Trennlinien (`border`). Text staffelt sich von `ink` (wichtig) bis
`ink-faint` (beiläufig). Der aktive Button invertiert: Grund `ink`, Text
`paper-bright`. Linien und Rahmen sind nie voll deckend, nur Flächen sind
es. Keine neuen Alpha-Stufen. Die Linien der Zeichnung sind `ink`, mit
Antialiasing gegen `paper` gemischt; das ist die einzige Stelle, an der
Zwischentöne entstehen.

## Typography

Systemschrift ohne Ausnahme, keine Webfonts. Drei Grössen genügen; nichts
unter 12px, nichts über 15px. Fett (600) nur für den Titel. Titel,
Buttons, Hinweise und Statuswerte in Kleinschreibung («click the drawing
to pause»). Die Werte in der Titelleiste laufen mit Tabellenziffern, damit
sie beim Zählen nicht zappeln.

## Layout

Feste Masse ausserhalb des Token-Schemas:

- Titelleiste: 61px hoch, links der Titel, rechts die laufenden Werte
  twist, yaw, pitch und der Vermerk «paused»
- Panel: 276px breit, rechts, mit Lasche zum Einklappen
- Bildfläche: ein quadratisches Canvas, so gross wie die Fläche hergibt,
  zentriert, 16px Abstand zum Rand

## Components

- **Buttons**: 1px-Rahmen `border-strong`, Text `ink`, transparenter
  Grund, «pause» und «reset» teilen sich eine Reihe. Aktiver Zustand invertiert (Grund `ink`, Text
  `paper-bright`), benutzt für «play» während der Pause. Kein
  Hover-Effekt.
- **Regler**: native range-Inputs mit `accent-color: ink`, Beschriftung
  links in `ink-soft`, aktueller Wert mit Einheit rechts in `ink`
  («6°/s», «1.0×»).
- **Bildrahmen**: 1px `border` um das Canvas, kein Passepartout, kein
  Schatten. Cursor Zeiger, weil Klick pausiert.
- **Hinweise**: `ink-faint`, Links darin `ink` mit Unterstreichung des
  Browsers.
- **Status**: die drei Werte in der Titelleiste, mit «·» getrennt.

## Do's and Don'ts

- Keine Interface-Animationen und keine Übergänge. Zustandswechsel
  springen. Einzige Ausnahme: das Panel gleitet beim Ein-/Ausklappen mit
  0.2s heraus, die Lasche wandert mit. Die Drehung der Schale ist Inhalt,
  nicht Interface.
- Keine Schatten, keine Verläufe.
- Interface-Sprache: Englisch, knapp, Kleinschreibung.
- Keine Emojis, keine Icons. Die Lasche benutzt ein Textzeichen (›/‹).
- Die Zeichnung nicht auf Schwarz-Weiss zurückstellen, auch wenn das
  Original so aussieht: Papier und Tusche sind die Tönung.
