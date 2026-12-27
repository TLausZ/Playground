# Clawd at 50 fps

Live: <https://tlausz.github.io/Playground/clawd/>

![Clawd with a snowman, on ice skates, with a gift and riding a cloud](preview.webp)

**Unofficial fan project, not made or endorsed by Anthropic. Clawd and the artwork are © Anthropic.**

Small Clawd animations play above the input box on claude.ai/code. They run at 12 frames per second. This folder holds eight of them, once as they are and once at 50 fps with generated in-between frames. The page shows both side by side.

- `12fps/`: the original frames
- `50fps/`: the same animations with in-betweens, same length
- `lottie/`: the original Lottie JSON files the 12 fps versions were rendered from. They use a shortened form of the format, and a standard player such as lottie-web may show nothing

Each one comes as WebP and as GIF, 550 × 370 pixels with a transparent background. The frames are identical, but the WebP files are about seven times smaller, so the readme and the page show those. 50 fps is the practical ceiling for GIF, because frame delays are counted in hundredths of a second and browsers slow down anything shorter than two.

The in-betweens come from `inbetween.py`. It matches the pixels of one pose to the next, moves the shapes along that path and blends their outlines. Eyes stay rigid rectangles. Fast moves still smear, most visibly the spin on ice skates, where the poses are too far apart to guess what lies between them.

To run it again, or on pixel art of your own:

```bash
pip install numpy scipy pillow
```

```bash
python3 inbetween.py
```

Without arguments it turns everything in `12fps/` into `50fps/`, in about a minute. It also takes single files and an output folder: `python3 inbetween.py my.webp -o out`. It expects 12 fps and 10 pixels per art cell, and the colour groups in `family()` are tuned to Clawd.

## Animations

Every animation is available as GIF and as WebP, at 12 and at 50 fps. The links are below each picture. The Lottie source is linked by name.

| | Original, 12 fps | With in-betweens, 50 fps |
|---|---|---|
| Laptop<br>[JSON](lottie/laptop.json) | <img src="12fps/laptop.webp" width="330" alt="Laptop, original at 12 fps"><br>[GIF](12fps/laptop.gif?raw=true) · [WebP](12fps/laptop.webp?raw=true) | <img src="50fps/laptop.webp" width="330" alt="Laptop, with in-betweens at 50 fps"><br>[GIF](50fps/laptop.gif?raw=true) · [WebP](50fps/laptop.webp?raw=true) |
| Sleep<br>[JSON](lottie/sleep.json) | <img src="12fps/sleep.webp" width="330" alt="Sleep, original at 12 fps"><br>[GIF](12fps/sleep.gif?raw=true) · [WebP](12fps/sleep.webp?raw=true) | <img src="50fps/sleep.webp" width="330" alt="Sleep, with in-betweens at 50 fps"><br>[GIF](50fps/sleep.gif?raw=true) · [WebP](50fps/sleep.webp?raw=true) |
| Stretch<br>[JSON](lottie/stretch.json) | <img src="12fps/stretch.webp" width="330" alt="Stretch, original at 12 fps"><br>[GIF](12fps/stretch.gif?raw=true) · [WebP](12fps/stretch.webp?raw=true) | <img src="50fps/stretch.webp" width="330" alt="Stretch, with in-betweens at 50 fps"><br>[GIF](50fps/stretch.gif?raw=true) · [WebP](50fps/stretch.webp?raw=true) |
| Walk<br>[JSON](lottie/walk.json) | <img src="12fps/walk.webp" width="330" alt="Walk, original at 12 fps"><br>[GIF](12fps/walk.gif?raw=true) · [WebP](12fps/walk.webp?raw=true) | <img src="50fps/walk.webp" width="330" alt="Walk, with in-betweens at 50 fps"><br>[GIF](50fps/walk.gif?raw=true) · [WebP](50fps/walk.webp?raw=true) |
| Cloud ride<br>[JSON](lottie/cloud-ride.json) | <img src="12fps/cloud-ride.webp" width="330" alt="Cloud ride, original at 12 fps"><br>[GIF](12fps/cloud-ride.gif?raw=true) · [WebP](12fps/cloud-ride.webp?raw=true) | <img src="50fps/cloud-ride.webp" width="330" alt="Cloud ride, with in-betweens at 50 fps"><br>[GIF](50fps/cloud-ride.gif?raw=true) · [WebP](50fps/cloud-ride.webp?raw=true) |
| Ice skates<br>[JSON](lottie/ice-skates.json) | <img src="12fps/ice-skates.webp" width="330" alt="Ice skates, original at 12 fps"><br>[GIF](12fps/ice-skates.gif?raw=true) · [WebP](12fps/ice-skates.webp?raw=true) | <img src="50fps/ice-skates.webp" width="330" alt="Ice skates, with in-betweens at 50 fps"><br>[GIF](50fps/ice-skates.gif?raw=true) · [WebP](50fps/ice-skates.webp?raw=true) |
| Snowman<br>[JSON](lottie/snowman.json) | <img src="12fps/snowman.webp" width="330" alt="Snowman, original at 12 fps"><br>[GIF](12fps/snowman.gif?raw=true) · [WebP](12fps/snowman.webp?raw=true) | <img src="50fps/snowman.webp" width="330" alt="Snowman, with in-betweens at 50 fps"><br>[GIF](50fps/snowman.gif?raw=true) · [WebP](50fps/snowman.webp?raw=true) |
| Gift<br>[JSON](lottie/gift.json) | <img src="12fps/gift.webp" width="330" alt="Gift, original at 12 fps"><br>[GIF](12fps/gift.gif?raw=true) · [WebP](12fps/gift.webp?raw=true) | <img src="50fps/gift.webp" width="330" alt="Gift, with in-betweens at 50 fps"><br>[GIF](50fps/gift.gif?raw=true) · [WebP](50fps/gift.webp?raw=true) |

## License

Clawd and the artwork are © Anthropic. That covers every GIF, WebP and Lottie JSON file in this folder, including the 50 fps versions, which are derived from the original artwork. They are **excluded from this repository's MIT license**. For any use of your own, ask Anthropic.

The MIT license applies only to the code: `index.html` and `inbetween.py`.
