# Hairlines

Live: <https://tlausz.github.io/Playground/hairlines/>

![Twelve isometric line figures on dark cards](preview.webp)

All twenty-seven figures from [hairline](https://github.com/lucasmarkes/hairline) by Lucas Marques on one page: isometric line drawings that answer the pointer. A tray of cards, a field of pillars, a vault dial, a laptop lid on a spring. Each card shows the figure's own caption, and one slider sets `intensity` for all of them.

The figures are not mine. This page loads `@lucasmarkes/hairline@0.3.0` from jsDelivr and only arranges it. The package is MIT licensed.

## Own figures

[`bitcoin.html`](bitcoin.html) is a figure of my own, drawn with the package's `hairline-create` skill on its engine: a thick, rounded ₿ lying flat that hops like a rubber ball while the pointer is on it, squashes on every landing, and bounces out when the pointer leaves. Its dashed outline on the ground marks where it lands. The slider sets the hop height. The page is self-contained and also opens from disk; `bitcoin.js` is its source.

[`hamster.html`](hamster.html) is a hamster in a wire wheel. While the pointer is on the wheel the hamster runs, faster the longer the pointer stays, up to a top speed the slider sets, and it rides a little up the front of the wheel as it speeds up. When the pointer leaves, the wheel coasts to a stop. `hamster.js` is its source.

## Run

One `index.html`, no build. It needs a network connection for the CDN import. Serve it from the repo root:

```
python3 -m http.server 8000
```

then open <http://localhost:8000/hairlines/>.
