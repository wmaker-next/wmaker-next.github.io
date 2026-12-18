#!/usr/bin/env python3
"""Generate the unlinked news.html page from the wmaker-next NEWS file.

Usage: build-news.py [NEWS] [news.html]
"""

import html
import pathlib
import sys

SITE = "https://wmaker-next.github.io"
PAGE = SITE + "/news.html"

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0d10">
  <link rel="canonical" href="{page}">
  <title>NEWS · Window Maker: next</title>
  <meta name="description" content="The full NEWS file for Window Maker: next from the next branch, covering performance, rendering, window management, utilities and every change.">
  <link rel="icon" type="image/png" href="assets/logo.png">
  <style>
    body {{ margin: 0; background: #0b0d10; color: #cdd3da; font: 14px/1.55 ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace; }}
    main {{ max-width: 1000px; margin: 0 auto; padding: 40px 24px 80px; }}
    h1 {{ color: #e6e4df; font: 600 28px/1.2 system-ui, sans-serif; margin: 0 0 8px; }}
    p {{ color: #9aa2ac; margin: 0 0 24px; }}
    code {{ color: #55e6f0; }}
    pre {{ white-space: pre-wrap; word-break: break-word; margin: 0; }}
  </style>
</head>
<body>
  <main>
    <h1>NEWS</h1>
    <p>The full NEWS file from the <code>next</code> branch of Window Maker: next.</p>
    <pre>{body}</pre>
  </main>
</body>
</html>
"""


def main():
    src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "NEWS")
    dst = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "news.html")
    text = src.read_text(encoding="utf-8")
    body = html.escape(text.rstrip("\n"), quote=False)
    dst.write_text(HEAD.format(page=PAGE, body=body), encoding="utf-8")


if __name__ == "__main__":
    main()
