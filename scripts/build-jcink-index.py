#!/usr/bin/env python3
"""Build an index test skin from a full JCink skin export."""

import argparse
import base64
from html import escape
from pathlib import Path
import re
import sys
from urllib.parse import unquote

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import jcink_skin

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("input", type=Path, help="Full JCink skin export")
parser.add_argument("output", type=Path, help="New test-skin file")
parser.add_argument("--name", default="Tir Chonaill - index test", help="Skin name shown in the Admin CP")
args = parser.parse_args()
if args.input.resolve() == args.output.resolve():
    parser.error("Input and output must be different files")

home = (root / "index.html").read_text(encoding="utf-8")
skin = args.input.read_text(encoding="utf-8")
base_skin = skin
integration = "\n".join(
    (root / "skin/javascript" / name).read_text(encoding="utf-8")
    for name in ("board-footer.js", "account-header.js", "index-jcink.js")
)
public_root = "https://raw.githubusercontent.com/jarthestallion/tirchonaill2/main/"
guide_url = "https://tirchon.jcink.net/index.php?act=Pages&amp;pid=1"
login_url = "https://tirchon.jcink.net/index.php?act=Login&amp;CODE=00"
register_url = "https://tirchon.jcink.net/index.php?act=Reg&amp;CODE=00"


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f"Expected exactly one occurrence of {old!r}")
    return text.replace(old, new, 1)


def exclude_preview_from_base_links(match):
    selectors = match.group(1).split(",")
    return ", ".join(
        selector.strip() + ":not(:where(.tc-preview *))" for selector in selectors
    ) + " {"


stylesheet_start = skin.index("<stylesheet>") + len("<stylesheet>")
stylesheet_end = skin.index("</stylesheet>", stylesheet_start)
base_css = skin[stylesheet_start:stylesheet_end]
for pattern in (
    r"(?m)^(a:link\s*,\s*a:visited\s*,\s*a:active)\s*\{",
    r"(?m)^(a:hover)\s*\{",
):
    base_css, count = re.subn(pattern, exclude_preview_from_base_links, base_css)
    if count != 1:
        raise ValueError("Expected the base skin's default JCink link styles")
skin = skin[:stylesheet_start] + base_css + skin[stylesheet_end:]


style = home.split("<style>", 1)[1].split("</style>", 1)[0]
fonts, style = style.split("    :root {", 1)
variables, style = style.split("    }", 1)
variables = ".tc-preview {" + variables + "}"
variables = re.sub(
    r'--arch-art:\s*url\("data:image/jpeg;base64,[^"]+"\)',
    '--arch-art: url("' + public_root + 'assets/images/backgrounds/guidebook-arch.jpg")',
    variables,
)
style = style.replace(".login-panel__actions button", ".login-panel__actions :is(button, a)")
# JCink's importer can strip CSS escape backslashes. Draw these markers using
# borders instead of serializing the non-ASCII glyph as a CSS escape.
style = style.replace(
    'content: "▸";',
    'content: ""; display: inline-block; width: 0; height: 0; '
    'border-top: 4px solid transparent; border-bottom: 4px solid transparent; '
    'border-left: 5px solid currentColor;',
)
# Range syntax needs a raw "<", which a skin file's stylesheet must not contain.
style = re.sub(r"\(\s*width\s*<\s*([\d.]+px)\s*\)", r"not (width >= \1)", style)

start = home.index("  <svg ", home.index("<body>"))
end = home.index("\n  </main>", start) + len("\n  </main>")
content = home[start:end]
interaction = home[end:].split("<script>", 1)[1].split("</script>", 1)[0]

assets = re.findall(r"""(?<=['"])assets/[^'"]+""", style + content)
for asset in set(assets):
    if not (root / unquote(asset.split("?", 1)[0])).is_file():
        raise FileNotFoundError(asset)
style = re.sub(r"""(?<=['"])assets/""", public_root + "assets/", style)
content = re.sub(r"""(?<=['"])assets/""", public_root + "assets/", content)

footer_start = content.index('<div class="board-footer__links"')
footer_end = content.index("</div>", footer_start)
footer_links = content[footer_start:footer_end].replace(
    'href="https://tirchon.jcink.net/index.php?', 'href="index.php?'
)
content = content[:footer_start] + footer_links + content[footer_end:]

content = content.replace("guidebook-preview.html", guide_url)
group_icon = (root / "assets/images/backgrounds/mabinogi symbol.png").read_bytes()
group_icon_uri = "data:image/png;base64," + base64.b64encode(group_icon).decode("ascii")
icon_markup = '<img class="membergroup-icon" src="' + public_root + 'assets/images/backgrounds/mabinogi%20symbol.png" alt="">'
if content.count(icon_markup) != 5:
    raise ValueError("Expected five character group icons")
content = content.replace(icon_markup, '<div class="membergroup-icon" aria-hidden="true"></div>')
style += '\n.purple-membergroups .membergroup-icon { background: #343536 url("' + group_icon_uri + '") center / 20px 20px no-repeat; }\n'
content = re.sub(r"memberlist-preview\.html\?Group=[A-Za-z]+", "index.php?act=Members", content)
content = content.replace("memberlist-preview.html", "index.php?act=Members")
content = replace_once(content, '<a href="#">Home</a>', '<a href="index.php?act=idx">Home</a>')
content = content.replace('href="#"', 'aria-disabled="true"')
content = re.sub(r'aria-label="([^"]+) group, sample count loading"', r'aria-label="\1 group; open member directory"', content)
content = replace_once(
    content, '            <script src="skin/javascript/character-groups-preview.js" defer></script>', ""
)
content = content.replace(
    '<button class="site-menu__account-action" type="button" disabled>Log in</button>',
    f'<a class="site-menu__account-action" data-tc-login href="{login_url}">Log in</a>',
)
content = content.replace(
    '<button class="site-menu__account-action" type="button" disabled>Register</button>',
    f'<a class="site-menu__account-action" data-tc-register href="{register_url}">Register</a>',
)
content = content.replace(
    '<button type="button" disabled>Log in</button>',
    f'<a data-tc-login href="{login_url}">Log in</a>',
)
content = content.replace(
    '<button type="button" disabled>Register</button>',
    f'<a data-tc-register href="{register_url}">Register</a>',
)
content = content.replace(
    "Sign-in and other links are not connected in this preview.",
    "Log in or register to join the community.",
)
content = content.replace("Long title goes here, something goes here", "Activity not connected")
content = content.replace(">xxxx<", ">Not connected<")
content = content.replace("100 posts, 100 threads", "Counts unavailable")
content = replace_once(
    content,
    '''<article class="recent-thread">
                  <span class="recent-thread__avatar" aria-hidden="true"></span>
                  <div>
                    <h3 class="recent-thread__title">Activity not connected</h3>
                    <p class="recent-thread__meta">Not connected</p>
                  </div>
                  <div class="recent-thread__footer">
                    <span class="recent-thread__count">Counts unavailable</span>
                  </div>
                </article>''',
    '''<article class="recent-thread">
                  <h3 class="recent-thread__title">Activity not connected</h3>
                </article>''',
)
content = content.replace("No recent thread yet", "Activity not connected")
content = content.replace("Awaiting updates", "Not connected")
content = content.replace("Name of the long thread", "Activity not connected")
content = content.replace("By Bettlejuice", "Not connected")
content = replace_once(content, "Recent threads will appear on the forum.", "Loading recent threads...")
content = replace_once(
    content,
    'aria-label="Previous recent threads" disabled>&#8592;</button>',
    'aria-label="Previous recent threads" disabled><i class="fa-solid fa-arrow-left" aria-hidden="true"></i></button>',
)
content = replace_once(
    content,
    'aria-label="Next recent threads" disabled>&#8594;</button>',
    'aria-label="Next recent threads" disabled><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>',
)
content = content.replace(
    '<img class="recent-thread__avatar" src="https://i.ibb.co/zZgr7ts/Nao-Ailionoa.jpg" alt="">',
    '<span class="recent-thread__avatar" aria-hidden="true"></span>',
)
content = content.replace(
    "&mdash; online &nbsp; &mdash; members &nbsp; &mdash; guests",
    "Online counts unavailable",
)
content = content.replace(
    "<p>Member activity will appear here.</p>",
    '<p data-tc-online-today>Online today unavailable</p>',
)
content = replace_once(
    content,
    '<p class="board-footer__total">&mdash; members</p>',
    '<p class="board-footer__total"><span data-tc-total-members>Member total unavailable</span><i class="fa-solid fa-users" aria-hidden="true"></i></p>',
)
content = replace_once(
    content,
    '<p class="board-footer__total">&mdash; threads</p>',
    '<p class="board-footer__total"><span data-tc-total-threads>Thread total unavailable</span><i class="fa-solid fa-comments" aria-hidden="true"></i></p>',
)
content = replace_once(
    content,
    '<p class="board-footer__total">&mdash; posts</p>',
    '<p class="board-footer__total"><span data-tc-total-posts>Post total unavailable</span><i class="fa-solid fa-file-lines" aria-hidden="true"></i></p>',
)
content = replace_once(
    content,
    '<div class="board-footer__credits">Powered by Invision Power Board (Jcink.com Forum Hosting) &copy; 2026 IPS, Inc.<br>Page creation time: 0.2752 &middot; Mobile Version &middot; Privacy Policy</div>',
    '<div class="board-footer__credits"></div>',
)

css = (
    "\n/* Tir Chonaill index. The native JCink ad remains in the board header. */\n"
    + fonts
    + "\n"
    + variables
    + """
.tc-preview { color: #fff; background: #343536; font: 13px "Open Sans", sans-serif; }
@scope (.tc-preview) {
"""
    + style
    + """
  .login-panel__actions a { opacity: 1; cursor: pointer; }
  [hidden] { display: none !important; }
}
html.tc-index-active body { margin: 0; background: #343536; }
html.tc-index-active #wrapper { width: 100%; margin: 0; padding: 0; background: #343536; box-shadow: none; }
html.tc-index-active #innerwrapper { padding: 0; }
.tc-native-suppressed { display: none !important; }
.board-footer__credits #tc-copyright, .board-footer__credits #tc-copyright :is(div,table,tbody,tr,td,span,p) {
  background: transparent !important; border: 0 !important; box-shadow: none !important;
}
.board-footer__credits #tc-copyright { color: inherit; margin: 0; padding: 0; }
.board-footer__credits #tc-copyright a { color: inherit; }
"""
)
markup = (
    '<div class="tc-preview" id="tc-index-preview" hidden>\n'
    + content
    + "\n</div>"
)
script = (
    "\n<script>\ndocument.addEventListener('DOMContentLoaded', () => {\n"
    "  const preview = document.getElementById('tc-index-preview');\n"
    "  const params = new URLSearchParams(location.search);\n"
    "  const act = (params.get('act') || '').toLowerCase();\n"
    "  if (!preview || !/\\/(?:index\\.php)?$/i.test(location.pathname)"
    " || [...params.keys()].some((key) => /^show/i.test(key) || key.toLowerCase() === 'c')"
    " || (act && act !== 'idx') || !document.querySelector('#tc-index-board #boardstats')) return;\n"
    + interaction
    + "\n"
    + integration
    + "\n});\n</script>\n"
)

skin = replace_once(skin, "</stylesheet>", css + "\n</stylesheet>")
skin = replace_once(skin, "<% BOARD HEADER %>", "<% BOARD HEADER %>\n" + markup)
skin = replace_once(
    skin, "<% DSHOUTBOX %>", '<div id="tc-shoutbox-output"><% DSHOUTBOX %></div>'
)
skin = replace_once(skin, "<% BOARD %>", '<div id="tc-index-board"><% BOARD %></div>')
skin = replace_once(skin, "<% COPYRIGHT %>", '<div id="tc-copyright"><% COPYRIGHT %></div>')
skin = re.sub(r'(?m)^[ \t]*(<div id="tc-copyright">)', r'    \1', skin, count=1)
skin = replace_once(skin, "</body>", script + "</body>")
# Hide the default JCink layout until the DOMContentLoaded adapters have run.
# The class is added by script, so visitors without JavaScript are not blocked.
loader = (
    "<style>html.tc-loading { background: #343536 !important; }"
    " html.tc-loading body { visibility: hidden !important; }</style>\n"
    "<script>\n(() => {\n"
    "  const root = document.documentElement;\n"
    "  const reveal = () => root.classList.remove('tc-loading');\n"
    "  root.classList.add('tc-loading');\n"
    "  document.addEventListener('DOMContentLoaded', () => setTimeout(reveal, 0));\n"
    "  setTimeout(reveal, 8000);\n"
    "})();\n</script>"
)
skin = replace_once(skin, "<head>", "<head>\n" + loader)
skin = replace_once(
    skin,
    "</head>",
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Old+Standard+TT:ital,wght@0,400;0,700;1,400;1,700&amp;family=Open+Sans:wght@400;600;700&amp;display=swap">\n'
    '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">\n'
    "</head>",
)
skin, count = re.subn(
    r"(<skinname>).*?(</skinname>)",
    lambda match: match[1] + jcink_skin.html_references(escape(args.name, quote=False)) + match[2],
    skin, count=1, flags=re.DOTALL,
)
if count != 1:
    raise ValueError("Expected one skin name")
skin = jcink_skin.replace_section(skin, "stylesheet", jcink_skin.ascii_css)
skin = jcink_skin.replace_section(skin, "wrappers", jcink_skin.ascii_wrapper)
found = jcink_skin.problems(skin, base=base_skin)
if found:
    raise ValueError("The skin file would not import cleanly:\n- " + "\n- ".join(found))
args.output.write_text(skin, encoding="utf-8")
