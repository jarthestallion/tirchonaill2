import re
import subprocess
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1]
BUILDER = ROOT / "scripts/build-jcink-index.py"
MAIL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m4 7 8 6 8-6"></path></svg>'
BELL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"></path></svg>'
BASE = """<?xml version="1.0"?>
<skin><skinname>Base</skinname>
<stylesheet>
.post1 { background: #fff; }
a:link, a:visited, a:active { color: #550464; text-decoration: underline; }
a:hover { color: gray; }
</stylesheet>
<wrappers><html><head><title><% TITLE %></title><% CSS %><% JAVASCRIPT %></head><body>
<{LOGO}><% BOARD HEADER %><% NAVIGATION %><% DSHOUTBOX %>
<% BOARD %><% SKIN_SELECTOR %><% COPYRIGHT %>
</body></html></wrappers>
<macros><item name='B_NEW'><img src="new.png"></item></macros>
<templates></templates></skin>"""


class IndexSkinTests(unittest.TestCase):
    def test_profile_character_portrait_uses_face_centered_photo(self):
        stylesheet = (ROOT / "skin/css/profile-preview.css").read_text()
        self.assertEqual(stylesheet.count("default-character-portrait-small.jpg"), 2)
        self.assertEqual(stylesheet.count("center 35% / cover no-repeat"), 2)

    def assert_roleplay_accordions(self, menu):
        roleplay = menu.split('<section class="site-menu__group site-menu__roleplay', 1)[1]
        roleplay = '<section class="site-menu__group site-menu__roleplay' + roleplay.split(
            '\n    </div>', 1
        )[0]
        panel = ElementTree.fromstring(roleplay)
        accordions = panel.findall("./details")
        self.assertEqual([item.findtext("summary") for item in accordions],
                         ["Inside Tir Chonaill", "Outside Tir Chonaill"])
        self.assertEqual(len(accordions[0].findall(".//a[@data-village-forum]")), 5)
        self.assertEqual(len(accordions[1].findall(".//a[@data-outside-forum]")), 6)

    def test_preview_menus_share_search_and_account_controls(self):
        for page in [ROOT / "index.html", *ROOT.glob("*-preview.html")]:
            with self.subTest(page=page.name):
                text = page.read_text()
                menu = text.split('<div class="site-menu" id="site-menu" hidden>', 1)[1].split(
                    '\n  </nav>\n  <main', 1
                )[0]
                self.assertEqual(menu.count("<details"), 2)
                self.assert_roleplay_accordions(menu)
                self.assertIn('data-tc-messages', menu)
                self.assertIn(MAIL_ICON, menu)
                self.assertIn('data-tc-notifications', menu)
                self.assertIn(BELL_ICON, menu)
                notification_end = menu.index("</a>", menu.index("data-tc-notifications"))
                divider = menu.index('class="site-menu__icon-divider"')
                self.assertIn('<span class="site-menu__icon-divider" aria-hidden="true">✦</span>', menu)
                quick_links_start = menu.index('<div class="site-menu__quick-links">')
                quick_links = menu[quick_links_start:].split("</div>", 1)[0]
                self.assertLess(notification_end, divider)
                self.assertLess(divider, quick_links_start)
                self.assertEqual(quick_links.count('class="site-menu__icon-link"'), 3)
                for destination in ("Site Shop", "Updates", "Site Calendar"):
                    self.assertIn(f'title="{destination}"', quick_links)
                self.assertEqual(
                    re.findall(r'title="([^"]+)"', quick_links),
                    ["Updates", "Site Calendar", "Site Shop"],
                )
                style = text.split("<style>", 1)[1].split("</style>", 1)[0]
                self.assertIn("transition: color .18s ease, border-color .18s ease, transform .18s ease;", style)
                self.assertIn("transform: translateY(-2px);", style)
                self.assertIn("color: var(--yellow);", style)
                self.assertIn("font-weight: 700;", style)
                self.assertIn("letter-spacing: .12em;", style)
                self.assertIn("gap: 8px;", style)
                self.assertIn("justify-content: flex-start;", style)
                self.assertIn('<div class="login-panel__portrait" aria-hidden="true"><!-- |avatar| --></div>', text)
                self.assertIn("assets/images/backgrounds/default-character-portrait-small.jpg", text)
                self.assertIn('action="https://tirchon.jcink.net/index.php?act=Search&amp;CODE=01" method="post"', menu)
                self.assertIn('name="keywords"', menu)
                mechanics = menu.split(">Mechanics</a></h3>", 1)[1].split("</section>", 1)[0]
                self.assertEqual(
                    re.findall(r'<a href="([^"]+)">([^<]+)</a>', mechanics),
                    [
                        ("https://tirchon.jcink.net/index.php?act=Pages&amp;pid=1#guide-quick-start", "Quick Start"),
                        ("https://tirchon.jcink.net/index.php?act=Pages&amp;pid=1#guide-mechanics", "Full Guide"),
                    ],
                )
                notice = menu.split("> Notice Board</h2>", 1)[1].split("</section>", 1)[0]
                self.assertIn('<a href="https://tirchon.jcink.net/index.php?showforum=52">Updates</a>', notice)
                miscellaneous = menu.split("> Miscellaneous</h2>", 1)[1].split("</section>", 1)[0]
                self.assertIn("<h3>Muse</h3>", miscellaneous)
                self.assertNotIn("site-menu__muse-panel", menu)
                for label in ("Pinterest", "Playlist", "Wikipedia", "Writing Resources"):
                    self.assertIn(f">{label}</a>", miscellaneous)
                self.assertIn('href="https://pin.it/4a3rcL6ru"', miscellaneous)
                self.assertIn('href="https://youtube.com/playlist?list=RDi43f50ipbvc&amp;playnext=1&amp;si=HAXvBTw8Sx06U_7p"', miscellaneous)

    def test_build_preserves_jcink_tags_and_connects_index(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "base.xml"
            output = Path(directory) / "test.xml"
            source.write_text(BASE)
            subprocess.run(
                ["python3", str(BUILDER), str(source), str(output)],
                check=True, capture_output=True, text=True,
            )
            result = output.read_text()

        tags = re.findall(r"<%.*?%>|<\{.*?\}>", BASE)
        for tag in tags:
            with self.subTest(tag=tag):
                self.assertEqual(result.count(tag), 1)
        self.assertLess(result.index("<% BOARD HEADER %>"), result.index('id="tc-index-preview"'))
        self.assertIn('<div id="tc-index-board"><% BOARD %></div>', result)
        self.assertIn('<div id="tc-shoutbox-output"><% DSHOUTBOX %></div>', result)
        self.assertIn("@scope (.tc-preview)", result)
        self.assertIn("a:link:not(:where(.tc-preview *))", result)
        self.assertIn("a:visited:not(:where(.tc-preview *))", result)
        self.assertIn("a:hover:not(:where(.tc-preview *))", result)
        self.assertIn("tc-native-suppressed", result)
        # The loading screen must take effect before any native styles or markup.
        self.assertLess(result.index("classList.add('tc-loading')"), result.index("<% CSS %>"))
        self.assertIn("This forum is not available to your account.", result)
        self.assertIn('data-tc-notifications aria-label="Notifications unavailable" aria-disabled="true"', result)
        self.assertIn('data-tc-messages aria-label="Messages unavailable" aria-disabled="true"', result)
        self.assertIn(MAIL_ICON, result)
        self.assertIn(BELL_ICON, result)
        self.assertIn('indicator.classList.toggle("has-alerts", unread > 0)', result)
        self.assertIn('<div class="login-panel__portrait" aria-hidden="true"><!-- |avatar| --></div>', result)
        self.assertIn("https://raw.githubusercontent.com/jarthestallion/tirchonaill2/main/assets/images/backgrounds/default-character-portrait-small.jpg", result)
        self.assertIn('class="site-menu__profile-photo" src="https://raw.githubusercontent.com/jarthestallion/tirchonaill2/main/assets/images/backgrounds/default-character-portrait-small.jpg"', result)
        self.assertIn('data-tc-online-avatars', result)
        self.assertIn('avatar.title = name;', result)
        self.assertIn('memberPhoto?.getAttribute("src") ? memberPhoto.src : placeholder', result)
        self.assertIn('<a data-tc-nav-logout hidden>Log out</a>', result)
        self.assertIn("navLogout.href = logout.href;", result)
        self.assertIn('<a href="https://tirchon.jcink.net/index.php?showforum=40">Member Directory</a>', result)
        community = result.split('<section class="universe__column universe__column--community"', 1)[1].split("</section>", 1)[0]
        self.assertIn('<a href="https://tirchon.jcink.net/index.php?showforum=44" data-tc-direct-link>Site codes</a>', community)
        self.assertIn('if (link.hasAttribute("data-tc-direct-link")) return;', result)
        self.assertNotIn(">Member directory</a>", community)
        self.assertIn('<a href="https://discord.gg/KTfE4EPDY">Discord</a>', community)
        self.assertIn(".universe__links a:is(:hover, :focus-visible),", result)
        self.assertNotIn(".universe__links a:hover:not(:where(.universe__column--community *))", result)
        self.assertIn('<a href="https://tirchon.jcink.net/index.php?act=Search&amp;CODE=getactive">Recent Topics</a>', result)
        self.assertIn('<a href="https://tirchon.jcink.net/index.php?act=Online&amp;CODE=listall&amp;sort_key=click">Recent Clicks</a>', result)
        menu = result.split('<div class="site-menu" id="site-menu" hidden>', 1)[1].split(
            '<main class="scene">', 1
        )[0]
        self.assertNotIn("Character Applications", menu)
        self.assertNotIn("Character Creation Forums", menu)
        self.assertNotIn("Applications Forum", menu)
        self.assertEqual(menu.count("<details"), 2)
        self.assertIn("<summary>Inside Tir Chonaill</summary>", menu)
        self.assertIn("<summary>Outside Tir Chonaill</summary>", menu)
        self.assert_roleplay_accordions(menu)
        self.assertIn('href="https://tirchon.jcink.net/index.php?act=store" aria-label="Site Shop" title="Site Shop"', menu)
        self.assertIn('href="https://tirchon.jcink.net/index.php?showforum=52" aria-label="Updates" title="Updates"', menu)
        notice = menu.split("> Notice Board</h2>", 1)[1].split("</section>", 1)[0]
        self.assertIn('<a href="https://tirchon.jcink.net/index.php?showforum=52">Updates</a>', notice)
        self.assertIn('href="https://tirchon.jcink.net/index.php?act=calendar" aria-label="Site Calendar" title="Site Calendar"', menu)
        self.assertIn('href="https://tirchon.jcink.net/index.php?act=Pages&amp;pid=1#guide-join">Application Guide</a>', menu)
        muse = menu.split("<h3>Muse</h3>", 1)[1].split("</div>", 1)[0]
        self.assertIn('href="https://youtube.com/playlist?list=RDi43f50ipbvc&amp;playnext=1&amp;si=HAXvBTw8Sx06U_7p"', muse)
        self.assertIn('href="https://pin.it/4a3rcL6ru"', muse)
        self.assertEqual(muse.count('target="_blank" rel="noopener noreferrer"'), 4)
        self.assertIn('aria-disabled="true" target="_blank" rel="noopener noreferrer">Wikipedia</a>', muse)
        self.assertIn('aria-disabled="true" target="_blank" rel="noopener noreferrer">Writing Resources</a>', muse)
        self.assertIn('<a href="https://tirchon.jcink.net/index.php?showforum=44">Site Codes</a>', menu)
        self.assertIn('<a href="https://tirchon.jcink.net/index.php?showforum=46">Wanted Ads</a>', menu)
        self.assertIn('<form class="site-menu__search" action="https://tirchon.jcink.net/index.php?act=Search&amp;CODE=01" method="post" role="search">', menu)
        self.assertLess(menu.index('href="https://tirchon.jcink.net/index.php?act=store"'), menu.index('<form class="site-menu__search"'))
        self.assertIn('<input type="hidden" name="forums" value="all">', menu)
        self.assertIn('name="keywords" aria-label="Search the forum"', menu)
        self.assertIn('class="fa-solid fa-magnifying-glass"', menu)
        self.assertNotIn("site-menu__muse-panel", menu)
        self.assertIn(
            '<a class="card-tab card-tab--blue" href="https://tirchon.jcink.net/index.php?showforum=52">updates</a>',
            result,
        )
        self.assertIn(
            '<a class="notice-board__event-label" href="https://tirchon.jcink.net/index.php?showforum=24">current event</a>',
            result,
        )
        self.assertEqual(result.count('href="https://discord.gg/KTfE4EPDY"'), 5)
        self.assertNotIn('href="https://tirchon.jcink.net/index.php?showforum=38"', result)
        self.assertIn('<a href="https://discord.gg/KTfE4EPDY">Discord</a>', menu)
        self.assertIn('announced on <a href="https://discord.gg/KTfE4EPDY">Discord</a>', result)
        guest_links = result.split('<div class="login-panel__links"', 1)[1].split("</div>", 1)[0]
        for label, destination in (
            ("RULES", "act=Pages&amp;pid=1#guide-rules"),
            ("CLAIMS", "showforum=3"),
            ("CODES", "showforum=44"),
            ("WANTED ADS", "showforum=46"),
            ("SHOP", "act=store"),
        ):
            with self.subTest(guest_link=label):
                self.assertIn(f'<a href="https://tirchon.jcink.net/index.php?{destination}">{label}</a>', guest_links)
        self.assertIn('<a href="https://discord.gg/KTfE4EPDY">DISCORD</a>', guest_links)
        self.assertIn("https://tirchon.jcink.net/index.php?act=Login&amp;CODE=00", result)
        self.assertIn("https://tirchon.jcink.net/index.php?act=Reg&amp;CODE=00", result)
        self.assertIn("https://tirchon.jcink.net/index.php?act=Pages&amp;pid=1", result)
        self.assertIn(
            '<div class="development-header"><a href="https://tirchon.jcink.net/index.php?showforum=5">Development</a></div>',
            result,
        )
        for label, forum_id in (
            ("Journals", 45), ("Wanted ads", 46), ("Party", 47),
            ("Familial", 48), ("Romantic", 49), ("Platonic", 50),
            ("Antagonistic", 51),
        ):
            with self.subTest(label=label):
                self.assertIn(
                    f'<a href="https://tirchon.jcink.net/index.php?showforum={forum_id}">{label}</a>',
                    result,
                )
        footer = result.split('<div class="board-footer__links"', 1)[1].split("</div>", 1)[0]
        for label, url in (
            ("Last click", "index.php?act=Online&amp;CODE=listall&amp;sort_key=click"),
            ("Member list", "index.php?act=Members"),
            ("Active threads", "index.php?act=Search&amp;CODE=getactive"),
            ("Search", "index.php?act=Search"),
            ("Top posters", "index.php?act=Members&amp;max_results=10&amp;sort_key=posts&amp;sort_order=desc"),
        ):
            with self.subTest(footer_link=label):
                self.assertIn(f'<a href="{url}">{label}</a>', footer)
        self.assertNotIn("Long title goes here, something goes here", result)
        self.assertNotIn("By Bettlejuice", result)

    def test_does_not_overwrite_base_export(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "base.xml"
            source.write_text(BASE)
            result = subprocess.run(
                ["python3", str(BUILDER), str(source), str(source)],
                capture_output=True, text=True,
            )
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(source.read_text(), BASE)

    def test_skin_name_can_be_set_and_keeps_required_sections(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "base.xml"
            output = Path(directory) / "skin.xml"
            source.write_text(BASE)
            result = subprocess.run(
                ["python3", str(BUILDER), str(source), str(output), "--name", "Tir & Chonaill"],
                capture_output=True, text=True,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            skin = output.read_text()
            self.assertIn("<skinname>Tir &amp; Chonaill</skinname>", skin)
            for tag in ("stylesheet", "wrappers", "macros", "templates"):
                self.assertEqual(skin.count(f"<{tag}>"), 1)
                self.assertEqual(skin.count(f"</{tag}>"), 1)

    def test_output_is_ascii_and_keeps_the_stylesheet_xml_safe(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "base.xml"
            output = Path(directory) / "skin.xml"
            source.write_text(BASE)
            subprocess.run(
                ["python3", str(BUILDER), str(source), str(output)],
                check=True, capture_output=True, text=True,
            )
            skin = output.read_text()
        self.assertTrue(skin.isascii())
        stylesheet = re.search(r"<stylesheet>(.*?)</stylesheet>", skin, re.S)[1]
        self.assertNotIn("<", stylesheet)
        self.assertIn("@container recent-panels not (width >= 1146.667px)", stylesheet)
        self.assertNotIn("\\0025b8", stylesheet)
        self.assertEqual(stylesheet.count("border-left: 5px solid currentColor;"), 2)
        self.assertIn("members \\u00b7 ${guests} guests", skin)

    def test_rejects_base_exports_that_jcink_would_not_accept(self):
        for label, broken in (
            ("templates", BASE.replace("<templates></templates>", "")),
            ("post1", BASE.replace(".post1 { background: #fff; }", "")),
        ):
            with self.subTest(missing=label), tempfile.TemporaryDirectory() as directory:
                source = Path(directory) / "base.xml"
                output = Path(directory) / "skin.xml"
                source.write_text(broken)
                result = subprocess.run(
                    ["python3", str(BUILDER), str(source), str(output)],
                    capture_output=True, text=True,
                )
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("would not import cleanly", result.stderr)
                self.assertFalse(output.exists())

    def test_rejects_unknown_base_link_styles(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "base.xml"
            output = Path(directory) / "test.xml"
            source.write_text(BASE.replace("a:hover { color: gray; }", ""))
            result = subprocess.run(
                ["python3", str(BUILDER), str(source), str(output)],
                capture_output=True, text=True,
            )
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("Expected the base skin's default JCink link styles", result.stderr)
            self.assertFalse(output.exists())


if __name__ == "__main__":
    unittest.main()
