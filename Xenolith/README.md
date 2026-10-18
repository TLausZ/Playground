# Xenolith

Live: <https://tlausz.github.io/Playground/Xenolith/>

![A porous shell drawn with contour lines, turning slowly](preview.webp)

A gyroid surface cut out of an ellipsoid, drawn as an engraving: contour lines wrap around the shell, a second set fills the shade and cross-hatching darkens the recesses. The shell twists back and forth while the view turns around it. Click the drawing to pause. Two sliders set the rotation and twist speed, reset puts everything back to the start.

This is a port of [Xenolith](https://turtletoy.net/turtle/47d790cc5f) by Infolk on Turtletoy, licensed CC BY-NC-SA 4.0. The original draws one still image with turtle graphics in a few minutes; here the same field maths runs in a WebGL2 fragment shader, so it animates. The lines are shader pixels instead of plotter paths, the look is otherwise the original's with pores 2.5, wall 0.31 and spacing 0.035.

One HTML file, WebGL2, no dependencies. Needs a browser that can render to float textures (every current desktop and mobile browser).

Licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), same as the original.
