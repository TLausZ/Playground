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
shallow and the deep water, so you can plan a route to another island, and
a red trail of where you have been, blue for the second player. The last
minute of it also hangs in the air in the walk view, fading, so you can follow
each other. A compass strip runs across the top
of the walk view.

The goal is a red flag on the highest point of the planet. You always land on
ground from which the flag can be reached on foot, wading allowed, never
through deep water. Easy, Medium and Hard set how far from the flag you land:
60 to 140 metres, 160 to 280, or 320 and more, less if the island is too small.
Picking one grows a new planet. The clock starts when you land and stops when you reach
the flag; the best time is kept per
planet and difficulty, and one seed always grows the same planet. A red flag in the compass
strip shows which way to go and how many metres are left as the crow flies, and the map marks the flag with a red dot, which
is there as soon as the planet has settled.

Two can play at once: "2 Players" splits the screen down the middle. The
left player walks with W A S D, runs with the left Shift and jumps with E;
the right player uses the arrow keys, the right Shift and Enter. Q and the
key next to the right Shift (- or /) open a map in that player's half only:
reading it means standing still while the clock and the other player go on.
M opens the big map with the menu for both. On any map the walking keys turn
the globe. Both start
side by side and race to the flag, each sees the other as a block figure in
red or blue, and each hears their own footsteps on their own side.

Trees and stones help you find your way: palms on the beach, leafy trees and
a few pink cherries in the grass, firs in the forest, dead trees and stones
higher up, and one giant orange tree on every planet. They stand in the same
spots on the same planet and show on the map too. You slide round them.

Twelve gold coins lie about the land, the same spots on the same planet.
Each coin takes five seconds off your time at the flag, so the one who
arrives second can still win with more coins. A coin taken is gone for the
other player, and drowning costs half of what you carry. With two players
the first to arrive waits at the flag; when both are there, both halves
show who won.

Days pass: the sky turns once every five minutes, three of light and two of
night, with sunrise in the east, an orange sunset in the west and stars at
night. The time of day depends on where you stand, so walking east brings
the evening sooner. Footsteps sound different on grass, sand, rock, snow
and in the water, and the surf grows louder near the sea; the speaker
button turns the sound off.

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
horizon, and distance haze in the horizon colour. The sun stands still in space
while the sky turns about the poles; how much light falls depends on its
height above the player's horizon, from day through dusk to a dim blue
moonlight. All sound is made in the browser from one buffer of noise, each
footstep a short burst through a filter chosen by the ground.

Space jumps; deep water only drowns you when you land, so a good jump
clears a narrow channel.

Grass and flowers grow round the player: tufts of two crossed upright quads
with a small pixel texture, drawn by the code itself, whose gaps are cut
out. They are rebuilt as you walk, shrink away at the rim of their circle,
and sway in the wind.

The walk view is cel-shaded. Light on land falls in three steps, the terrain
colours are flat areas with hard, pixel-sharp borders, and a
second pass draws a fine dark line wherever the depth jumps or land meets
water. It finds the jumps with the Laplacian of inverse depth, which is zero
across any flat surface on screen, so slopes stay clean however steep they
are and only real contours get a line.

## Origin

Made with two boys, 8 and 10, who saw WFC Planet and wanted to walk on it.
