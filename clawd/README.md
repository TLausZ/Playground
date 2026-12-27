# Clawd at 50 fps

Live: <https://tlausz.github.io/Playground/clawd/>

![Clawd with a snowman, on ice skates, with a gift and riding a cloud](preview.webp)

**Unofficial fan project, not made or endorsed by Anthropic. Clawd and the artwork are © Anthropic.**

Small Clawd animations play above the input box on claude.ai/code. They run at 12 frames per second. This folder holds eight of them, once as they are and once at 50 fps with generated in-between frames. The page shows both side by side.

- `12fps/`: the original frames
- `50fps/`: the same animations with in-betweens, same length

Each one comes as WebP and as GIF, 550 × 370 pixels with a transparent background. The frames are identical, but the WebP files are about seven times smaller, so the readme and the page show those. 50 fps is the practical ceiling for GIF, because frame delays are counted in hundredths of a second and browsers slow down anything shorter than two.

The in-betweens come from a script. It matches the pixels of one pose to the next, moves the shapes along that path and blends their outlines. Eyes stay rigid rectangles. Fast moves still smear, most visibly the spin on ice skates, where the poses are too far apart to guess what lies between them.

## Animations

| | Original, 12 fps | With in-betweens, 50 fps |
|---|---|---|
| Laptop | <img src="12fps/laptop.webp" width="330" alt="Laptop, original at 12 fps"> | <img src="50fps/laptop.webp" width="330" alt="Laptop, with in-betweens at 50 fps"> |
| Sleep | <img src="12fps/sleep.webp" width="330" alt="Sleep, original at 12 fps"> | <img src="50fps/sleep.webp" width="330" alt="Sleep, with in-betweens at 50 fps"> |
| Stretch | <img src="12fps/stretch.webp" width="330" alt="Stretch, original at 12 fps"> | <img src="50fps/stretch.webp" width="330" alt="Stretch, with in-betweens at 50 fps"> |
| Walk | <img src="12fps/walk.webp" width="330" alt="Walk, original at 12 fps"> | <img src="50fps/walk.webp" width="330" alt="Walk, with in-betweens at 50 fps"> |
| Cloud ride | <img src="12fps/cloud-ride.webp" width="330" alt="Cloud ride, original at 12 fps"> | <img src="50fps/cloud-ride.webp" width="330" alt="Cloud ride, with in-betweens at 50 fps"> |
| Ice skates | <img src="12fps/ice-skates.webp" width="330" alt="Ice skates, original at 12 fps"> | <img src="50fps/ice-skates.webp" width="330" alt="Ice skates, with in-betweens at 50 fps"> |
| Snowman | <img src="12fps/snowman.webp" width="330" alt="Snowman, original at 12 fps"> | <img src="50fps/snowman.webp" width="330" alt="Snowman, with in-betweens at 50 fps"> |
| Gift | <img src="12fps/gift.webp" width="330" alt="Gift, original at 12 fps"> | <img src="50fps/gift.webp" width="330" alt="Gift, with in-betweens at 50 fps"> |

## License

Clawd and the artwork are © Anthropic. That covers every GIF and WebP in this folder, including the 50 fps versions, which are derived from the original artwork. They are **excluded from this repository's MIT license**. For any use of your own, ask Anthropic.

The MIT license applies only to the code of `index.html`.
