# Clawd at 50 fps

Live: <https://tlausz.github.io/Playground/clawd/>

![Clawd with a snowman, on ice skates, with a gift and riding a cloud](preview.webp)

**Unofficial fan project, not made or endorsed by Anthropic. Clawd and the artwork are © Anthropic.**

Small Clawd animations play above the input box on claude.ai/code. They run at 12 frames per second. This folder holds eight of them as GIFs, once as they are and once at 50 fps with generated in-between frames. The page shows both side by side.

- `12fps/`: the original frames
- `50fps/`: the same animations with in-betweens, same length

All GIFs are 550 × 370 pixels with a transparent background. 50 fps is the practical ceiling for GIF, because frame delays are counted in hundredths of a second and browsers slow down anything shorter than two.

The in-betweens come from a script. It matches the pixels of one pose to the next, moves the shapes along that path and blends their outlines. Eyes stay rigid rectangles. Fast moves still smear, most visibly the spin on ice skates, where the poses are too far apart to guess what lies between them.

## License

Clawd and the artwork are © Anthropic. That covers every GIF in this folder and `preview.webp`, including the 50 fps versions, which are derived from the original artwork. They are **excluded from this repository's MIT license**. For any use of your own, ask Anthropic.

The MIT license applies only to the code of `index.html`.
