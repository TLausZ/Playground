# Hairlines

Live: <https://tlausz.github.io/Playground/hairlines/>

![Twelve isometric line figures on dark cards](preview.webp)

All twenty-seven figures from [hairline](https://github.com/lucasmarkes/hairline) by Lucas Marques on one page: isometric line drawings that answer the pointer. A tray of cards, a field of pillars, a vault dial, a laptop lid on a spring. Each card shows the figure's own caption, and one slider sets `intensity` for all of them.

The figures are not mine. This page loads `@lucasmarkes/hairline@0.3.0` from jsDelivr and only arranges it. The package is MIT licensed.

## Own figures

[`bitcoin.html`](bitcoin.html) is a figure of my own, drawn with the package's `hairline-create` skill on its engine: a thick, rounded ₿ lying flat that hops like a rubber ball while the pointer is on it, squashes on every landing, and bounces out when the pointer leaves. Its dashed outline on the ground marks where it lands. The slider sets the hop height. The page is self-contained and also opens from disk; `bitcoin.js` is its source.

[`lighter.html`](lighter.html) is a disposable lighter as an exploded drawing, after a pen sketch: tank, spring, flint, valve, lever, knurled striker wheel and hood on their assembly axes, each with an empty callout circle. At rest it is put together; the pointer pulls the parts apart around the lever; the part under it and its callout light up, and the corner names it. The slider sets the gap. `lighter.js` is its source.

## Run

One `index.html`, no build. It needs a network connection for the CDN import. Serve it from the repo root:

```
python3 -m http.server 8000
```

then open <http://localhost:8000/hairlines/>.
