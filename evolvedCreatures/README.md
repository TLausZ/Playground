# Evolved Creatures

Block creatures that evolve a body and a way to move, in the browser. The model
follows Karl Sims' "Evolving Virtual Creatures" (1994): a genome is a small
directed graph, each node a box-shaped limb with a hinge joint, each connection
a place to attach a child limb. Self-connections make chains, mirrored
connections make pairs of legs. The physics is MuJoCo, compiled to WebAssembly.

Live: https://tlausz.github.io/Playground/evolvedCreatures/

Every generation, 30 creatures get two seconds to settle and six seconds to
cover ground. The six best survive, the rest are mutated copies of them. The
page replays the current champion while the next generation is evaluated in the
background. Tumbling does not count: a creature that flips its root limb over
scores zero, so walking and crawling win over rolling.

The joints are driven by sine oscillators, one frequency per creature, with a
phase that adds up along the limbs. There is no neural network yet.

Progress is kept in `localStorage`, so evolution continues where it stopped.
Add `?reset` to the URL to start over.

Inspired by the breveCreatures screensaver and by "The Simsulator" (Finn and
Bräunl, ISAL 2024), which rebuilt Sims' model in Unity.

## Running it

Serve the folder over HTTP, for example with `python3 -m http.server`. It does
not run from `file://`. It needs a network connection: Three.js and the MuJoCo
bindings (`@mujoco/mujoco`, 11 MB of WebAssembly) come from jsDelivr.

## Files

`index.html` holds the whole thing, no build step.
