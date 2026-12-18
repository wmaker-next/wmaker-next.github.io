#!/usr/bin/env python3
"""Dependency-free sanity checks for the wmaker-next.github.io site.

Verifies, for every HTML file at the repo root:
  * start/end tag balance (ignoring void elements)
  * that every local href/src target exists on disk
  * that every in-page anchor (#frag) and cross-page anchor resolves
  * that sitemap.xml is well-formed, lists exactly the canonical pages
    (absolute https URLs on this host whose <link rel="canonical"> matches),
    with parseable <lastmod> values, that sitemap.txt lists the same URLs,
    and that robots.txt points at both

Exits non-zero on the first category of problems found. Run from the repo root.
"""

import glob
import os
import re
import sys
import xml.etree.ElementTree as ET
from datetime import date, datetime
from html.parser import HTMLParser
from urllib.parse import urlparse

SITE = "https://wmaker-next.github.io"
SITEMAP_NS = "{http://www.sitemaps.org/schemas/sitemap/0.9}"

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

    # --- sitemap.xml / sitemap.txt / robots.txt (Googlebot must be able to fetch these) ---
    locs = []
    try:
        root = ET.parse(os.path.join(ROOT, "sitemap.xml")).getroot()
    except (OSError, ET.ParseError) as e:
        problems.append("sitemap.xml: not well-formed XML (%s)" % e)
        root = None
    if root is not None:
        if root.tag != SITEMAP_NS + "urlset":
            problems.append("sitemap.xml: root is %r, expected urlset in "
                            "sitemaps.org 0.9 namespace" % root.tag)
        for url in root.iter(SITEMAP_NS + "url"):
            loc = url.findtext(SITEMAP_NS + "loc", "").strip()
            lastmod = url.findtext(SITEMAP_NS + "lastmod", "").strip()
            locs.append(loc)
            parsed = urlparse(loc)
            if parsed.scheme != "https" or parsed.netloc != "wmaker-next.github.io" \
                    or parsed.query or parsed.fragment:
                problems.append("sitemap.xml: bad <loc> %r" % loc)
                continue
            try:
                if "T" in lastmod:
                    datetime.fromisoformat(lastmod.replace("Z", "+00:00"))
                else:
                    date.fromisoformat(lastmod)
            except ValueError:
                problems.append("sitemap.xml: bad <lastmod> %r for %s"
                                % (lastmod, loc))
            target = "index.html" if parsed.path == "/" else parsed.path.lstrip("/")
            if target not in sources:
                problems.append("sitemap.xml: <loc> %s has no page %s"
                                % (loc, target))
                continue
            m = re.search(r'<link rel="canonical" href="([^"]+)"', sources[target])
            if not m or m.group(1) != loc:
                problems.append("sitemap.xml: <loc> %s != canonical of %s (%s)"
                                % (loc, target, m.group(1) if m else None))
        if len(locs) != len(set(locs)):
            problems.append("sitemap.xml: duplicate <loc> entries")
        for page, src in sources.items():
            m = re.search(r'<link rel="canonical" href="([^"]+)"', src)
            if m and m.group(1).startswith(SITE + "/") and m.group(1) not in locs:
                problems.append("sitemap.xml: canonical page %s (%s) missing"
                                % (page, m.group(1)))
    txt_locs = None
    try:
        txt = open(os.path.join(ROOT, "sitemap.txt"), encoding="utf-8").read()
    except OSError as e:
        problems.append("sitemap.txt: unreadable (%s)" % e)
    else:
        txt_locs = [line.strip() for line in txt.splitlines() if line.strip()]
        if len(txt_locs) != len(set(txt_locs)):
            problems.append("sitemap.txt: duplicate URLs")
        if root is not None and set(txt_locs) != set(locs):
            missing = sorted(set(locs) - set(txt_locs))
            extra = sorted(set(txt_locs) - set(locs))
            if missing:
                problems.append("sitemap.txt: missing URLs %s" % missing)
            if extra:
                problems.append("sitemap.txt: extra URLs %s" % extra)
    try:
        robots = open(os.path.join(ROOT, "robots.txt"), encoding="utf-8").read()
    except OSError as e:
        problems.append("robots.txt: unreadable (%s)" % e)
    else:
        if ("Sitemap: %s/sitemap.xml" % SITE) not in robots:
            problems.append("robots.txt: no 'Sitemap: %s/sitemap.xml' line" % SITE)
        if ("Sitemap: %s/sitemap.txt" % SITE) not in robots:
            problems.append("robots.txt: no 'Sitemap: %s/sitemap.txt' line" % SITE)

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
