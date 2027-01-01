#!/usr/bin/env python3
"""Check a JCink skin XML file and make generated content safe to import.

JCink skin files are raw dumps: the Admin CP extracts each section by its tag,
and the wrapper holds <% TAGS %> and HTML, so the file is deliberately not
well-formed XML (JCink's own export is not either). The checks follow that
export format instead of strict XML, plus two requirements reported by other
JCink theme tooling: a `.post1` rule in the stylesheet for the upload
validation, and content that does not depend on the file's character set.

Usage: python3 scripts/jcink_skin.py skin.xml
"""

import re
import sys
from pathlib import Path

SECTIONS = ("stylesheet", "wrappers", "macros", "templates")
WRAPPER_TAGS = (
    "<% TITLE %>", "<% CSS %>", "<% JAVASCRIPT %>", "<% BOARD HEADER %>",
    "<% NAVIGATION %>", "<% BOARD %>", "<% COPYRIGHT %>",
)
NON_ASCII = re.compile(r"[^\x00-\x7f]")
SCRIPT = re.compile(r"(<script\b[^>]*>)(.*?)(</script>)", re.S | re.I)


def sections(text):
    return {tag: re.findall(rf"<{tag}>(.*?)</{tag}>", text, re.S) for tag in SECTIONS}


def replace_section(text, tag, convert):
    pattern = re.compile(rf"(<{tag}>)(.*?)(</{tag}>)", re.S)
    if len(pattern.findall(text)) != 1:
        raise ValueError(f"Expected exactly one <{tag}> section")
    return pattern.sub(lambda match: match[1] + convert(match[2]) + match[3], text, count=1)


def ascii_css(css):
    return NON_ASCII.sub(lambda match: f"\\{ord(match[0]):06x}", css)


def html_references(text):
    return text.encode("ascii", "xmlcharrefreplace").decode("ascii")


def script_escapes(script):
    def escape(match):
        units = match[0].encode("utf-16-be")
        return "".join(
            f"\\u{int.from_bytes(units[index:index + 2], 'big'):04x}"
            for index in range(0, len(units), 2)
        )

    return NON_ASCII.sub(escape, script)


def ascii_wrapper(wrapper):
    """Use HTML references in markup and \\u escapes inside scripts."""
    parts, last = [], 0
    for match in SCRIPT.finditer(wrapper):
        parts.append(html_references(wrapper[last:match.start()]))
        parts.append(html_references(match[1]) + script_escapes(match[2]) + match[3])
        last = match.end()
    parts.append(html_references(wrapper[last:]))
    return "".join(parts)


def braces_balanced(css):
    bare = re.sub(r"""/\*.*?\*/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'""", "", css, flags=re.S)
    depth = 0
    for character in bare:
        depth += character == "{"
        depth -= character == "}"
        if depth < 0:
            return False
    return depth == 0


def problems(text, base=None):
    """List everything that would stop a one-click import or break the board."""
    found = []
    if not text.startswith('<?xml version="1.0"'):
        found.append('The file must start with the <?xml version="1.0"?> line JCink writes.')
    if text.count("<skin>") != 1 or text.count("</skin>") != 1 or not text.rstrip().endswith("</skin>"):
        found.append("The file must be a single <skin> element.")
    if not re.search(r"<skinname>[^<]+</skinname>", text):
        found.append("The <skinname> is missing or empty.")

    parts = sections(text)
    starts = []
    for tag in SECTIONS:
        opening, closing = text.count(f"<{tag}>"), text.count(f"</{tag}>")
        if opening != 1 or closing != 1 or len(parts[tag]) != 1:
            found.append(f"Expected exactly one <{tag}> section, found {opening} opening and {closing} closing tags.")
        else:
            starts.append(text.index(f"<{tag}>"))
    if starts != sorted(starts):
        found.append("Sections must follow JCink's order: stylesheet, wrappers, macros, templates.")

    if len(parts["stylesheet"]) == 1:
        css = parts["stylesheet"][0]
        if ".post1" not in css:
            found.append("The stylesheet needs a .post1 rule for JCink's upload validation.")
        if "<" in css:
            found.append("The stylesheet contains a raw < character.")
        if re.search(r"&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)", css, re.I):
            found.append("The stylesheet contains a bare & character.")
        if not braces_balanced(css):
            found.append("The stylesheet has unbalanced braces.")
        if "<item" in css or "</style" in css.lower():
            found.append("The stylesheet contains markup that could end it early.")

    if len(parts["wrappers"]) == 1:
        wrapper = parts["wrappers"][0]
        positions = []
        for tag in WRAPPER_TAGS:
            if wrapper.count(tag) != 1:
                found.append(f"The wrapper needs exactly one {tag}.")
            else:
                positions.append(wrapper.index(tag))
        if positions != sorted(positions):
            found.append("The wrapper's JCink tags are out of order.")
        if len(re.findall(r"<script\b", wrapper, re.I)) != len(re.findall(r"</script", wrapper, re.I)):
            found.append("The wrapper has an unclosed <script>.")
        if "<item" in wrapper:
            found.append("The wrapper contains an <item> tag.")

    if len(parts["macros"]) == 1 and not re.search(r"<item name='[A-Z_]+'>", parts["macros"][0]):
        found.append("The macros section has no <item name='...'> macros.")

    character = NON_ASCII.search(text)
    if character:
        found.append(f"The file contains non-ASCII text: {character[0]!r}.")

    if base is not None:
        original = sections(base)
        for tag in ("macros", "templates"):
            if parts[tag] != original[tag]:
                found.append(f"The {tag} differ from the base export.")
    return found


def main(argv):
    if len(argv) != 2:
        sys.exit(__doc__)
    found = problems(Path(argv[1]).read_text(encoding="utf-8"))
    for problem in found:
        print(f"- {problem}")
    print("No problems found." if not found else f"{len(found)} problem(s) found.")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
