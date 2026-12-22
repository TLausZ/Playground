# Planet Walk

[`index.html`](index.html), a small first-person game on a planet grown from
a wave function collapse. Open it in a browser; no dependencies, nothing to
build.

Grow the planet as in [WFC Planet](../planetWebGL/): **Grow**, **Auto**,
**Finish**, **New**. Then press **Land**, and the player is dropped on a
random spot of dry ground. Walk with W/S or the up and down arrows, turn
with A/D or the left and right arrows, look around with a two-finger swipe on
the trackpad, or click once and move the pointer like a mouse (Esc gives the
pointer back). Shift runs. Shallow turquoise water can be waded
through, with the view just above the surface; dark blue water is deep, and
stepping into it drowns you, then you start again somewhere else on land.
Wading is slower than walking, and wading along the shelves gets you to some
of the other islands. **M** switches to the outside view, with a red
arrow where the player stands, pointing the way they face; the map shows the
shallow and the deep water, so you can plan a route to another island.

The planet is a sphere, so walking straight ahead long enough takes you once
round the world and back to where you started.

## How it works

The planet generator is the one from WFC Planet, with the render mesh at the
finest resolution a 16-bit index buffer allows (64k vertices), because the
ground is now seen from a few steps away.

The player is a direction from the planet's centre plus a heading tangent to
the surface; up is always away from the centre. Each step moves along the
heading, renormalises, and casts a ray from the centre through the rendered
triangles to find the ground. The feet sit on exactly the surface that is
drawn, and the interpolated terrain height under them decides whether that
surface is water.

The walk view uses the same planet shader with the eye subtracted on the GPU,
a full-screen sky that shades each pixel by its height above the local
horizon, and distance haze in the horizon colour. The sun travels with the
player at 40 degrees above the horizon, so it is always day.

Space jumps; deep water only drowns you when you land, so a good jump
clears a narrow channel.

The walk view is cel-shaded. Light on land falls in three steps, the terrain
colours are flat areas with hard, pixel-sharp borders, and a
second pass draws a fine dark line wherever the depth jumps or land meets
water. It finds the jumps with the Laplacian of inverse depth, which is zero
across any flat surface on screen, so slopes stay clean however steep they
are and only real contours get a line.

## Origin

Made with two boys, 8 and 10, who saw WFC Planet and wanted to walk on it.
