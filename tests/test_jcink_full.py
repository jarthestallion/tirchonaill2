import re
import json
import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BUILDER = ROOT / "scripts/build-jcink-full.py"
EXPORT = ROOT / "skin/export/tir-chonaill-full.xml"


class FullSkinTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "full.xml"
            subprocess.run(["python3", str(BUILDER), str(output)], check=True, cwd=ROOT)
            cls.skin = output.read_text()
        cls.templates = dict(re.findall(r"<item name='([^']+)'>(.*?)</item>", re.search(
            r"<templates>(.*?)</templates>", cls.skin, re.S
        )[1], re.S))

    def test_committed_download_matches_builder(self):
        self.assertEqual(EXPORT.read_text(), self.skin)

    def test_shop_uses_guidebook_italic_font_and_sidebar_typography(self):
        self.assertIn("Old+Standard+TT:ital,wght@0,400;0,700;1,400;1,700", self.skin)
        self.assertIn('color: #303030; font: 700 13px/1.35 "Open Sans",Arial,sans-serif;', self.skin)

    def test_updates_card_contains_only_the_topic_title(self):
        card = re.search(r'<section class="card announcements"[^>]*>(.*?)</section>', self.skin, re.S)
        self.assertIsNotNone(card)
        self.assertIn('class="recent-thread__title"', card[1])
        for field in ("recent-thread__avatar", "recent-thread__meta", "recent-thread__count"):
            self.assertNotIn(field, card[1])
        self.assertIn('class="card-tab card-tab--blue"', card[1])

    def test_native_utility_menu_and_content_backgrounds_are_dark(self):
        self.assertRegex(
            self.skin,
            r"\.tc-native-utility \.tc-native-content :is\(#ucpmenu,#ucpcontent\),[^}]+\{\s*background: #4a4a4a;",
        )

    def test_footer_affiliates_and_group_icons_are_packaged(self):
        self.assertRegex(self.skin, r"\.board-footer__affiliates\s*\{[^}]*flex-wrap:\s*wrap;[^}]*justify-content:\s*center;")
        self.assertIn('.purple-membergroups .membergroup-icon { background: #343536 url("data:image/png;base64,', self.skin)
        self.assertEqual(self.skin.count('<div class="membergroup-icon" aria-hidden="true"></div>'), 5)
        self.assertIn('<div id="tc-copyright"><% COPYRIGHT %></div>', self.skin)
        self.assertIn("moveBoardCopyright(footer)", self.skin)
        self.assertIn("moveBoardCopyright(preview)", self.skin)
        self.assertIn("loadRecentFooterTopic(footer)", self.skin)
        self.assertIn("loadRecentFooterTopic(preview)", self.skin)
        footer_avatar = re.findall(r"\.board-footer__latest \.recent-thread__avatar\s*\{([^}]*)\}", self.skin)
        self.assertTrue(any("default-character-portrait-small.jpg" in rule for rule in footer_avatar))
        self.assertIn("fillVisibleThreadTotal(board, preview)", self.skin)
        self.assertIn("data-tc-total-threads", self.skin)
        for total, icon in (("members", "users"), ("threads", "comments"), ("posts", "file-lines")):
            self.assertRegex(
                self.skin,
                rf'<span data-tc-total-{total}>[^<]*</span><i class="fa-solid fa-{icon}" aria-hidden="true"></i>',
            )
        for action, direction in (("prev", "left"), ("next", "right")):
            button = re.search(rf'<button\b[^>]*data-tc-recent-{action}[^>]*>(.*?)</button>', self.skin, re.S)
            self.assertIsNotNone(button)
            self.assertEqual(button[1], f'<i class="fa-solid fa-arrow-{direction}" aria-hidden="true"></i>')
        self.assertIn('<span id="tc-newest-member"><!-- |newest_member| --></span>', self.templates["board_stats"])
        self.assertNotIn("Forum credits and hosting information", self.skin)

    def test_signed_in_header_uses_native_profile_name(self):
        self.assertIn("showSignedInHeader(preview, userLinks)", self.skin)
        self.assertIn('showSignedInHeader(shell, document.getElementById("userlinks"))', self.skin)
        self.assertIn('name.textContent = member.textContent.trim()', self.skin)
        self.assertIn('name.href = member.href', self.skin)
        self.assertIn('heading.replaceChildren(document.createTextNode("Welcome,"), document.createElement("br"), name)', self.skin)

    def test_native_sections_and_required_outputs_are_present(self):
        for name in ("cat_head", "forum_row", "subf_head", "redirect_row",
                     "topic_row", "topic_list_head", "board_stats", "mini_profile",
                     "post_row", "profile", "memberlist_head", "memberlist_row"):
            self.assertIn(name, self.templates)
        for name, token in (
            ("cat_head", "<% FORUM_ROWS %>"),
            ("subf_head", "<% FORUM_ROWS %>"),
            ("forum_row", '<span class="tc-subforum-links"><!-- |subforums| --></span>'),
            ("redirect_row", '<h3 class="forum-row__name">'),
            ("topic_list_head", "<% TOPIC_ROWS %>"),
            ("topic_list_head", "<% ANNOUNCEMENTS %>"),
            ("topic_list_head", "<!-- |mod_form_end| -->"),
            ("topic_list_head", '<div class="tc-forum-active"><!-- |forum_active| --></div>'),
            ("topic_list_head", '<div class="tc-forum-sort"><!-- |sort_options| --></div>'),
            ("memberlist_head", "<% MEMBERLIST_ROWS %>"),
        ):
            self.assertIn(token, self.templates[name])

    def test_member_form_and_permission_dependent_post_controls_survive(self):
        header = self.templates["memberlist_head"]
        for token in ("<form action='index.php' method='post'>",
                      "name='act' value='Members'", 'name="name_box"',
                      "<!-- |pages| -->", "<!-- |group_dropdown| -->",
                      "<!-- |search_input| -->", "<!-- |order_dropdown| -->",
                      "<!-- |sortby_dropdown| -->", "<!-- |max_dropdown| -->",
                      "<!-- |photoonly_checkbox| -->"):
            self.assertIn(token, header)
        post = self.templates["post_row"]
        for token in ("report_link", "delete_button", "edit_button", "quote_button",
                      "mod_checkbox", "attachment", "ip_address", "pm", "email"):
            self.assertIn("<!-- |" + token + "| -->", post)
        anchor = "<a name='entry<!-- |pid| -->'></a>"
        quick_edit = '<div id="pid_<!-- |pid| -->"><!-- THE POST <!-- |pid| --> --><div class=\'postcolor\'><!-- |post| --></div><!-- |signature| --><!-- THE POST --></div>'
        self.assertEqual(post.count(anchor), 1)
        self.assertEqual(post.count(quick_edit), 1)
        self.assertEqual(post.count('id="pid_'), 1)

    def test_forum_page_keeps_native_controls_and_uses_forum_listing(self):
        wrapper = re.search(r"<wrappers>(.*?)</wrappers>", self.skin, re.S)[1]
        self.assertIn('item.querySelector(".locations__subtitle[href]")', wrapper)
        self.assertIn('row?.querySelector(".forum-desc")', wrapper)
        self.assertIn('group.classList.add("tc-forum-toolbar__group--moderation")', wrapper)
        self.assertIn('credentials: "same-origin"', wrapper)
        self.assertIn('nativeTitle.append(newTopic)', wrapper)
        self.assertIn("<!-- |forum_name| -->", self.templates["topic_list_head"])
        self.assertIn("<!-- |description| -->", self.templates["forum_row"])
        self.assertIn('background: #414243;', self.skin)

    def test_live_subforum_cards_use_the_red_header_design(self):
        row = self.templates["forum_row"]
        self.assertIn('<h3 class="forum-row__name"><a class="tooltip"', row)
        self.assertEqual(len(re.findall(r"<td\b", row)), 5)
        for token in ("forum_id", "topics", "replies", "last_topic", "last_poster", "moderators"):
            self.assertIn("<!-- |" + token + "| -->", row)
        self.assertNotIn("<!-- |last_unread| -->", row)
        self.assertIn("arrangeNativeForumCards();", self.skin)
        self.assertIn('table.classList.add("tc-forum-card-table")', self.skin)
        self.assertIn("background: #ac4f5f;", self.skin)

    def test_single_card_and_poll_link_styles_are_packaged(self):
        self.assertIn(
            "tr.forum-row--card:nth-child(1 of .forum-row--card):nth-last-child(1 of .forum-row--card) "
            "{ width: calc((100% - 24px) / 2); justify-self: center; }",
            self.skin,
        )
        self.assertIn(
            '#tc-index-board :is(a:has(.tc-new-poll),.tc-new-poll) { display: none !important; }',
            self.skin,
        )
        self.assertIn("<item name='A_POLL'><div class='button-large tc-new-poll'>New Poll</div></item>", self.skin)

    def test_topic_titles_do_not_include_the_new_post_arrow(self):
        row = self.templates["topic_row"]
        self.assertIn("<!-- |topic| -->", row)
        self.assertNotIn("<!-- |go_new_post| -->", row)

    def test_forum_card_latest_topic_precedes_the_date(self):
        row = self.templates["forum_row"]
        title = '<span class="tc-forum-last-topic"><!-- |last_topic| --></span>'
        self.assertEqual(row.count(title), 1)
        self.assertLess(row.index(title), row.index("<!-- |last_post| -->"))
        self.assertIn("<!-- |last_poster| -->", row)

    def test_quick_login_is_removed_but_statistics_remain(self):
        self.assertNotIn("|quick_login|", self.skin)
        self.assertIn("<!-- |toplinks| -->", self.templates["board_stats"])
        self.assertIn('id="boardstats"', self.templates["board_stats"])

    def test_search_layout_is_packaged_without_sample_forums(self):
        self.assertIn('<template id="tc-search-form-source">', self.skin)
        self.assertIn("Search the Site", self.skin)
        self.assertIn('searchForm && arrangeNativeSearchForm(searchForm)', self.skin)
        self.assertIn('original.append(...form.childNodes)', self.skin)
        self.assertIn('form.append(layout, original)', self.skin)
        source = (ROOT / "skin/templates/search-form-jcink.html").read_text()
        self.assertNotIn("<option", source)
        self.assertNotIn("<input", source)
        self.assertIn('data-tc-search-slot="forums"', source)

    def test_stylesheet_has_no_backslash_escapes(self):
        # JCink strips backslashes on import, turning "\2727" into the text 2727.
        stylesheet = re.search(r"<stylesheet>(.*?)</stylesheet>", self.skin, re.S)[1]
        self.assertNotIn("\\", stylesheet)

    def test_ucp_precedes_logout_in_top_navigation(self):
        wrapper = re.search(r"<wrappers>(.*?)</wrappers>", self.skin, re.S)[1]
        self.assertIn(
            '<a href="index.php?act=UserCP&amp;CODE=00" data-tc-nav-ucp hidden>UCP</a>\n'
            '      <a data-tc-nav-logout hidden>Log out</a>',
            wrapper,
        )
        self.assertNotIn("login-panel__control-panel", self.skin)

    def test_forum_preview_has_a_new_topic_link(self):
        preview = (ROOT / "forum-preview.html").read_text()
        self.assertIn('class="forum-display__new-topic" href="new-topic-preview.html">New Topic</a>', preview)
        self.assertEqual(preview.count('class="forum-display__new-topic" href="new-topic-preview.html">New Topic</a>'), 2)
        self.assertIn('class="tc-forum-sort"', preview)
        self.assertIn('class="tc-forum-active">1 User(s) are browsing this forum', preview)
        self.assertNotIn("Find your next story", preview)

    def test_skin_includes_native_route_adapters_and_guidebook_not_mock_posts(self):
        wrapper = re.search(r"<wrappers>(.*?)</wrappers>", self.skin, re.S)[1]
        for route in ("members", "online", "calendar", "store", "search", "stats", "post"):
            self.assertIn('"' + route + '"', wrapper)
        self.assertIn('<template id="tc-guidebook-source">', wrapper)
        for filename in ("profile-preview.css", "memberlist-preview.css", "posting-preview.css",
                         "search-preview.css", "calendar-preview.css", "store-preview.css",
                         "activity-preview.css"):
            self.assertIn("/* " + filename + " */", self.skin)
        for sample in ("A little room for another story", "Rowan Alby", "Jar Jar"):
            self.assertNotIn(sample, "".join(self.templates.values()))
        self.assertNotIn("-forum_posts[4]", self.templates["board_stats"])

    def test_actual_custom_field_numbers_and_plain_text_alias(self):
        fields = json.loads((ROOT / "original/Tir Chonaill-pfields-01-01-2027.json").read_text())
        for name in ("profile", "mini_profile", "memberlist_row"):
            for field in re.findall(r"<!-- \|field_(\d+)\| -->", self.templates[name]):
                self.assertIn(field, fields)
        self.assertIn("<dt>Played by</dt><dd><!-- |field_22| --></dd>", self.templates["profile"])
        self.assertIn('data-tc-alias><!-- |field_22| --></p>', self.templates["memberlist_row"])
        self.assertIn("<!-- |field_43| -->", self.templates["profile"])
        self.assertIn("<!-- |field_44| -->", self.templates["mini_profile"])
        self.assertIn('name="name_box"', self.templates["memberlist_head"])


if __name__ == "__main__":
    unittest.main()
