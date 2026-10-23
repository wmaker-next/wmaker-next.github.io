# wmaker-next.github.io

Website for **Window Maker: next**, the modernized, feature-rich, power-user
fork of the classic Window Maker window manager.

Live at: <https://wmaker-next.github.io>

## Editing

Plain static HTML/CSS/JS, no build step and no framework. GitHub Pages serves it
as-is.

- `index.html`: landing page with hero, stats, feature cards and quick start
- `features.html`: the full feature tour
- `build.html`: build, test and configuration guide
- `404.html`: GitHub Pages not-found page
- `robots.txt`, `sitemap.xml`: crawler hints
- `assets/style.css`: the design system, NeXTSTEP-inspired (sharp corners,
  bevels, pinstriped titlebars)
- `assets/script.js`: copy-to-clipboard buttons, footer year, one easter egg
- `assets/wmaker.png`, `assets/info-panel.png`: desktop screenshots captured
  from wmaker-next on a 1920x1080 Xvfb display, with `-480/-960/-1920` and
  `-1100` AVIF/WebP variants served through `<picture>`/`srcset`
- `assets/og.png`: 1200x630 social card used by the Open Graph / Twitter meta tags
- `assets/logo.png`: the wmaker-next org avatar

## Checks

`script/check-site.py` is a dependency-free validator: tag balance, local
file targets, and in-page / cross-page anchors. CI runs it on every push and
pull request (`.github/workflows/site-check.yml`). Run it locally with:

```sh
python3 script/check-site.py
```

## Serving locally

Any static server works:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publishing (GitHub Pages)

1. Push this repository to the `wmaker-next` GitHub org as
   `wmaker-next/wmaker-next.github.io`.
2. Settings → Pages → Deploy from branch → `main` / root.
3. The site is served at `https://wmaker-next.github.io`.

## Credits

- Window Maker is copyright the Window Maker Team, Alfredo K. Kojima and
  Dan Pascu, licensed through the GNU GPL, see `COPYING` in the source tree.
- NeXT, OpenStep and NEXTSTEP are trademarks of NeXT Computer, Inc.
