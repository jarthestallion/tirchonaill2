#!/usr/bin/env python3
"""Build a multi-page live skin from the supplied native JCink templates."""

import argparse
import json
from html import escape
from pathlib import Path
import re
import subprocess
import sys
import tempfile

import jcink_skin

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = "https://raw.githubusercontent.com/jarthestallion/tirchonaill2/main/"
CSS_FILES = (
    "forum-row.css", "forum-display-preview.css", "thread-preview.css",
    "profile-preview.css", "memberlist-preview.css", "memberlist-portraits.css",
    "posting-preview.css", "search-preview.css", "calendar.css",
    "calendar-preview.css", "store-preview.css", "activity-preview.css",
    "relationship-chart.css", "live-jcink.css",
)


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def template_items(text):
    section = re.search(r"<templates>(.*?)</templates>", text, re.S)
    if not section:
        raise ValueError("The supplied template export has no templates section.")
    return dict(re.findall(r"<item name=['\"]([^'\"]+)['\"]>(.*?)</item>", section[1], re.S))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    base = ROOT / "original/Jcink Forum Hosting Purple-Full.xml"
    if args.output.resolve().is_relative_to(ROOT / "original"):
        parser.error("Do not overwrite reference exports.")
    with tempfile.TemporaryDirectory() as directory:
        intermediate = Path(directory) / "index.xml"
        subprocess.run([
            sys.executable, str(ROOT / "scripts/build-jcink-index.py"),
            str(base), str(intermediate), "--name", "Tir Chonaill - All Pages",
        ], check=True)
        skin = intermediate.read_text(encoding="utf-8")

    items = template_items(read("original/Jcink Forum Hosting Default 1.0.1-templates.xml"))
    items.update(template_items(read("original/Jcink Member List-default-templates.xml")))
    # The later supplied default documentation confirms these current tokens.
    items["board_stats"] = items["board_stats"].replace(
        "<script>document.write(<!-- |total_posts| -->-forum_posts[4]);</script>",
        "<!-- |total_posts| -->",
    )
    items["board_stats"] = items["board_stats"].replace(
        "<!-- |newest_member| -->",
        '<span id="tc-newest-member"><!-- |newest_member| --></span>',
    )
    items["board_stats"] += '\n<script type="application/json" id="tc-member-groups"><!-- |member_groups| --></script>'
    items["mini_profile"] = items["mini_profile"].replace(
        "http://files.b1.jcink.com/themes/", "https://files.jcink.net/themes/"
    )
    items["topic_row"] = read("skin/templates/topic-row-jcink.html")
    items["board_stats"], quick_login_count = re.subn(
        r"<div id='quick-login'>\s*<!-- \|quick_login\| -->\s*</div>\s*<br\s*/>\s*", "", items["board_stats"]
    )
    if quick_login_count != 1:
        raise ValueError("Expected one quick-login block.")
    if items["forum_row"].count("<!-- |subforums| -->") != 1:
        raise ValueError("Expected one subforum-list token.")
    items["forum_row"] = items["forum_row"].replace(
        "<!-- |subforums| -->", '<span class="tc-subforum-links"><!-- |subforums| --></span>'
    )
    if items["forum_row"].count("<!-- |last_unread| -->") != 1:
        raise ValueError("Expected one forum last-unread marker.")
    items["forum_row"] = items["forum_row"].replace("<!-- |last_unread| -->", "")
    last_post = "<!-- |last_post| --><br />\n\t\tIn:&nbsp;<!-- |last_topic| --><br />"
    if items["forum_row"].count(last_post) != 1:
        raise ValueError("Expected one forum last-post block.")
    items["forum_row"] = items["forum_row"].replace(
        last_post, '<span class="tc-forum-last-topic"><!-- |last_topic| --></span>\n\t\t'
        "<!-- |last_post| --><br />"
    )
    for name in ("forum_row", "redirect_row"):
        items[name], heading_count = re.subn(
            r'<b>(<a class="tooltip".*?</a>)</b>\s*<br\s*/>',
            r'<h3 class="forum-row__name">\1</h3>',
            items[name], flags=re.S,
        )
        if heading_count != 1:
            raise ValueError(f"Expected one native forum name heading in {name}.")
    if items["topic_list_head"].count("<!-- |forum_active| -->") != 1:
        raise ValueError("Expected one forum activity token.")
    items["topic_list_head"] = items["topic_list_head"].replace(
        "<!-- |forum_active| -->", '<div class="tc-forum-active"><!-- |forum_active| --></div>'
    )
    items["topic_list_head"] = items["topic_list_head"].replace(
        "<!-- |sort_options| -->", '<div class="tc-forum-sort"><!-- |sort_options| --></div>'
    )
    items["post_row"] = read("skin/templates/post-row-jcink.html")
    items["mini_profile"] = read("skin/templates/mini-profile-jcink.html")
    items["profile"] = read("skin/templates/profile-jcink.html")

    # Retain the native member-list form, controls, field names and pagination.
    header = items["memberlist_head"]
    header = re.sub(r"<tr class='member-list-header'>.*?</tr>", "", header, count=1, flags=re.S)
    header = header.replace('<table width="100%"', '<table class="tc-member-table" width="100%"', 1)
    header = header.replace("<div class=\"maintitle\">Member List</div>",
        '<div class="maintitle">Member List</div><label class="tc-alias-filter">Filter writer aliases on this page <input type="search" data-tc-alias-filter></label>', 1)
    items["memberlist_head"] = header
    items["memberlist_row"] = """<tr class="tc-member-card"><td colspan="7">
<article class="memberlist-card">
  <a class="memberlist-card__art memberlist-card__portrait" href="index.php?showuser=<!-- |id| -->"><!-- |avatar| --></a>
  <div class="memberlist-card__body">
    <p class="memberlist-card__eyebrow" data-tc-group><!-- |group| --></p>
    <h3><!-- |name| --></h3>
    <p class="memberlist-card__writer" data-tc-alias><!-- |field_22| --></p>
    <p class="memberlist-card__quote"><!-- |title| --></p>
    <div class="memberlist-card__footer"><span><!-- |field_5| --></span><span><!-- |field_8| --></span><span><!-- |posts| --> posts</span></div>
    <p>Joined <!-- |joined| --> &middot; <!-- |pips| --></p>
    <a href="index.php?act=Search&amp;CODE=getalluser&amp;mid=<!-- |id| -->&amp;type=posts">Find posts</a>
    <!-- |email_macro| --><!-- |photo_macro| -->
  </div>
</article></td></tr>"""
    fields = json.loads(read("original/Tir Chonaill-pfields-01-01-2027.json"))
    used_fields = set(re.findall(r"<!-- \|field_(\d+)\| -->", "".join(items.values())))
    if used_fields - fields.keys():
        raise ValueError("Unmapped custom fields: " + ", ".join(sorted(used_fields - fields.keys())))
    template_set = "\n" + "\n".join(
        f"<item name='{escape(name, quote=True)}'>{body}</item>" for name, body in items.items()
    ) + "\n"
    template_set = jcink_skin.html_references(template_set)
    skin = jcink_skin.replace_section(skin, "templates", lambda _: template_set)
    skin = re.sub(r"(<item name='NO_PHOTO'>).*?(</item>)",
        lambda m: m[1] + '<img src="' + PUBLIC + 'assets/images/backgrounds/default-character-portrait-small.jpg" alt="">' + m[2],
        skin, count=1, flags=re.S)
    poll_macro = "<item name='A_POLL'><div class='button-large'>New Poll</div></item>"
    if skin.count(poll_macro) != 1:
        raise ValueError("Expected one native New Poll macro.")
    skin = skin.replace(poll_macro, "<item name='A_POLL'><div class='button-large tc-new-poll'>New Poll</div></item>", 1)
    if len(items) != 12:
        raise ValueError(f"Expected twelve native template sections, found {len(items)}.")

    css = "\n/* All-page theme styles and native adapters. */\n"
    for filename in CSS_FILES:
        source = read("skin/css/" + filename)
        # The wrapper already loads this font; @import also introduces a raw &.
        source = re.sub(r'^@import url\("https://fonts.googleapis.com/[^"]+"\);\n', "", source, flags=re.M)
        source = source.replace("../../assets/", PUBLIC + "assets/")
        css += "\n/* " + filename + " */\n" + source
    css = jcink_skin.ascii_css(css)
    skin = skin.replace("</stylesheet>", css + "\n</stylesheet>", 1)
    guidebook = read("skin/webpages/guidebook-jcink.html")
    # A guidebook bundled in the skin opens in a dialog; no Webpage Maker write is needed.
    guidebook = '<template id="tc-guidebook-source">\n' + guidebook + "\n</template>\n"
    search_form = read("skin/templates/search-form-jcink.html")
    scripts = "\n".join(read("skin/javascript/" + filename) for filename in (
        "board-footer.js", "account-header.js", "search-jcink.js", "pages-jcink.js", "relationship-chart.js", "claims-tabs.js",
    ))
    script = "<script>\ndocument.addEventListener('DOMContentLoaded', () => {\n" + scripts + "\n});\n</script>"
    skin = skin.replace("</body>", guidebook + search_form + script + "\n</body>", 1)
    skin = jcink_skin.replace_section(skin, "wrappers", jcink_skin.ascii_wrapper)
    problems = jcink_skin.problems(skin)
    if problems:
        raise ValueError("Invalid full skin:\n- " + "\n- ".join(problems))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(skin, encoding="utf-8")


if __name__ == "__main__":
    main()
