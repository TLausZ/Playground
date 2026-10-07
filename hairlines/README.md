# Hairlines

Live: <https://tlausz.github.io/Playground/hairlines/>

![Twelve isometric line figures on dark cards](preview.webp)

All twenty-seven figures from [hairline](https://github.com/lucasmarkes/hairline) by Lucas Marques on one page: isometric line drawings that answer the pointer. A tray of cards, a field of pillars, a vault dial, a laptop lid on a spring. Each card shows the figure's own caption, and one slider sets `intensity` for all of them.

The figures are not mine. This page loads `@lucasmarkes/hairline@0.3.0` from jsDelivr and only arranges it. The package is MIT licensed.

## Run

One `index.html`, no build. It needs a network connection for the CDN import. Serve it from the repo root:

```
python3 -m http.server 8000
```

then open <http://localhost:8000/hairlines/>.
