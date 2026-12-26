#!/usr/bin/env python3
"""Build a Webpage Maker copy of the guidebook with public asset URLs."""

import base64
from pathlib import Path
import re
from urllib.parse import unquote

root = Path(__file__).resolve().parent.parent
guide = (root / "skin/webpages/guidebook.html").read_text(encoding="utf-8")
home = (root / "index.html").read_text(encoding="utf-8")
public_root = "https://raw.githubusercontent.com/jarthestallion/tirchonaill2/main/"

arch = re.search(r'--arch-art:\s*url\("data:image/jpeg;base64,([^"]+)"\)', home)
if not arch:
    raise ValueError("The homepage guidebook background was not found")
arch_path = root / "assets/images/backgrounds/guidebook-arch.jpg"
arch_path.write_bytes(base64.b64decode(arch.group(1), validate=True))

assets = re.findall(r"""(?<=['"])assets/[^'"]+""", guide)
if not assets:
    raise ValueError("No relative guidebook assets were found")
for asset in assets:
    path = unquote(asset.split("?", 1)[0])
    if not (root / path).is_file():
        raise FileNotFoundError(path)
guide = re.sub(r"""(?<=['"])assets/""", public_root + "assets/", guide)

old_link = '"forum-preview.html"'
if guide.count(old_link) != 1:
    raise ValueError("Expected one Tir Chonaill forum preview link")
guide = guide.replace(old_link, '"https://tirchon.jcink.net/index.php?showforum=6"')

style = """<style>
  @import url("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css");
"""
if guide.count("<style>\n") != 1:
    raise ValueError("Expected one guidebook style block")
guide = guide.replace("<style>\n", style, 1)
guide = guide.replace(
    "  .guidebook-shell {\n",
    '  .guidebook-shell {\n    --arch-art: url("'
    + public_root
    + 'assets/images/backgrounds/guidebook-arch.jpg");\n',
    1,
)

destination = root / "skin/webpages/guidebook-jcink.html"
destination.write_text(guide, encoding="utf-8")
