#!/usr/bin/env python3
"""Dependency-free sanity checks for the wmaker-next.github.io site.

Verifies, for every HTML file at the repo root:
  * start/end tag balance (ignoring void elements)
  * that every local href/src target exists on disk
  * that every in-page anchor (#frag) and cross-page anchor resolves

Exits non-zero on the first category of problems found. Run from the repo root.
"""

import glob
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input",
        "link", "meta", "param", "source", "track", "wbr"}


class Balance(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append("</%s> (open: %s)" % (tag, self.stack[-3:]))
        else:
            self.stack.pop()


def main():
    os.chdir(ROOT)
    pages = sorted(glob.glob("*.html"))
    if not pages:
        print("no HTML files found")
        return 1

    ids = {}
    sources = {}
    for page in pages:
        src = open(page, encoding="utf-8").read()
        sources[page] = src
        ids[page] = set(re.findall(r'id="([^"]+)"', src))

    problems = []
    warnings = []

    for page, src in sources.items():
        parser = Balance()
        parser.feed(src)
        for err in parser.errors:
            problems.append("%s: tag mismatch %s" % (page, err))
        if parser.stack:
            problems.append("%s: unclosed tags %s" % (page, parser.stack))

        for attr in re.findall(r'(?:href|src)="([^"]+)"', src):
            if attr.startswith(("http://", "https://", "mailto:", "data:")):
                if attr.startswith("http://"):
                    warnings.append("%s: insecure link %s" % (page, attr))
                continue
            if attr.startswith("#"):
                if attr[1:] and attr[1:] not in ids[page]:
                    problems.append("%s: missing anchor %s" % (page, attr))
                continue
            target, _, frag = attr.partition("#")
            if not target:
                continue
            if not os.path.exists(target):
                problems.append("%s: missing file %s" % (page, target))
            elif frag and target.endswith(".html") and target in ids \
                    and frag not in ids[target]:
                problems.append("%s: missing anchor %s" % (page, attr))

    for w in warnings:
        print("warning: " + w)
    if problems:
        print("FAIL")
        for p in problems:
            print("  " + p)
        return 1

    print("ok: %d pages, tags balanced, links and anchors resolve" % len(pages))
    return 0


if __name__ == "__main__":
    sys.exit(main())
