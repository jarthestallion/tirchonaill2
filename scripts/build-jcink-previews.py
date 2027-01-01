#!/usr/bin/env python3
"""Build paste-ready JCink Webpage Maker copies of every preview page.

Run the individual preview builders first. To point the pages at each other on
JCink, fill in skin/webpages/jcink-preview-links.json and run this again.
"""

import base64
import hashlib
import json
from pathlib import Path
import posixpath
import re

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = "https://jarthestallion.github.io/tirchonaill2/"
FORUM = "https://tirchon.jcink.net/"
OUTPUT = ROOT / "skin/webpages/jcink-previews"
LINKS = ROOT / "skin/webpages/jcink-preview-links.json"
EMBEDDED = "assets/images/jcink"


def extract_images(text):
    """Move large embedded images into hosted files to keep pages small."""

    def save(match):
        data = base64.b64decode(match[2])
        name = f"{hashlib.sha256(data).hexdigest()[:12]}.{match[1].replace('jpeg', 'jpg')}"
        (ROOT / EMBEDDED).mkdir(parents=True, exist_ok=True)
        (ROOT / EMBEDDED / name).write_bytes(data)
        return f"{PUBLIC}{EMBEDDED}/{name}"

    return re.sub(r"data:image/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/=]{8000,})", save, text)


def hosted_css(path):
    def absolute(match):
        target = posixpath.normpath(posixpath.join(posixpath.dirname(path), match[2]))
        return f"url({match[1]}{PUBLIC}{target}{match[1]})"

    css = (ROOT / path).read_text(encoding="utf-8")
    return re.sub(r"""url\((["']?)(?!https?:|data:|#)([^"')]*(?:\([^)"']*\)[^"')]*)*)\1\)""", absolute, css)


def convert(html, links):
    html = re.sub(
        r'<link rel="stylesheet" href="(skin/[^"?]+\.css)(?:\?[^"]*)?">',
        lambda m: f"<style>\n{hosted_css(m[1])}</style>",
        html,
    )

    # Inline scripts cannot be deferred, so they move to the end of the body.
    deferred = []

    def collect(match):
        script = (ROOT / match[1]).read_text(encoding="utf-8")
        deferred.append(f"<script>\n{script}</script>\n")
        return ""

    html = re.sub(r'<script src="(skin/[^"?]+\.js)(?:\?[^"]*)?"[^>]*></script>\n?', collect, html)
    if deferred:
        head, closing, tail = html.rpartition("</body>")
        html = head + "".join(deferred) + closing + tail

    def page(match):
        quote, name, suffix = match[1], match[2], match[3]
        if name == "index.html":
            target = FORUM
        else:
            target = links.get(name) or PUBLIC + name
        if suffix == "?" and "?" in target:
            suffix = "&"
        return quote + target + suffix

    html = re.sub(r"""(["'`])(index\.html|[a-z-]+-preview\.html)([?#]|(?=\1))""", page, html)
    html = re.sub(r"""(?<=["'`(])(?=(?:assets|skin)/)""", PUBLIC, html)
    return extract_images(html)


def main():
    links = json.loads(LINKS.read_text(encoding="utf-8")) if LINKS.exists() else {}
    sources = sorted(ROOT.glob("*-preview.html"))
    if not LINKS.exists():
        LINKS.write_text(
            json.dumps({source.name: "" for source in sources}, indent=2) + "\n",
            encoding="utf-8",
        )
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for source in sources:
        name = source.name.replace("-preview", "")
        (OUTPUT / name).write_text(
            convert(source.read_text(encoding="utf-8"), links), encoding="utf-8"
        )


if __name__ == "__main__":
    main()
