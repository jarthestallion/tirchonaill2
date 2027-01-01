import re
import subprocess
import sys
import unittest
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent


class StaffPostParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_staff_post = False
        self.classes = []
        self.text = []
        self.location = None
        self.locations = {}
        self.group = None
        self.tabs = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article" and attrs.get("id") == "post-staff":
            self.in_staff_post = True
        if self.in_staff_post:
            self.classes.extend(attrs.get("class", "").split())
            if tag == "section" and "thread-post__claims-group" in attrs.get("class", "").split():
                self.group = attrs["id"]
                self.locations[self.group] = {}
            if attrs.get("role") == "tab":
                self.tabs.append(attrs.get("aria-controls"))
            if tag == "h4":
                self.location = ""
            if tag == "li" and self.group and self.locations[self.group]:
                locations = self.locations[self.group]
                locations[next(reversed(locations))] += 1

    def handle_data(self, data):
        if self.in_staff_post:
            self.text.append(data)
            if self.location is not None:
                self.location += data

    def handle_endtag(self, tag):
        if tag == "h4" and self.location is not None:
            self.locations[self.group][self.location.strip()] = 0
            self.location = None
        if tag == "section" and self.group:
            self.group = None
        if tag == "article" and self.in_staff_post:
            self.in_staff_post = False


class ArcParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_aspirations = False
        self.aspiration_count = 0
        self.aspiration_checkboxes = 0
        self.aspiration_categories = 0
        self.fate_cards = 0
        self.duplicate_requirements = 0

    def handle_starttag(self, tag, attrs):
        classes = dict(attrs).get("class", "").split()
        if "relationship-chart__aspirations" in classes:
            self.in_aspirations = True
        if self.in_aspirations and tag == "li":
            self.aspiration_count += 1
        if self.in_aspirations and tag == "input" and dict(attrs).get("type") == "checkbox":
            self.aspiration_checkboxes += 1
        if self.in_aspirations and tag in ("fieldset", "legend"):
            self.aspiration_categories += 1
        if "relationship-chart__fate-card" in classes:
            self.fate_cards += 1
        if "relationship-chart__requirements" in classes:
            self.duplicate_requirements += 1

    def handle_endtag(self, tag):
        if tag == "ul" and self.in_aspirations:
            self.in_aspirations = False


class ThreadPreviewTests(unittest.TestCase):
    def test_staff_claims_post_has_no_mini_profile(self):
        subprocess.run([sys.executable, "scripts/build-thread-preview.py"], cwd=ROOT, check=True)
        page = (ROOT / "thread-preview.html").read_text(encoding="utf-8")
        staff = StaffPostParser()
        staff.feed(page)
        self.assertIn("Aton Cimeni", staff.text)
        self.assertIn("Staff", staff.text)
        self.assertIn("thread-post--staff", staff.classes)
        self.assertIn("thread-post__claims", staff.classes)
        self.assertIn("Canol", staff.text)
        expected = {
            "claims-canol": ["The Village Hall", "Village Square", "Chief's House", "Grocery Store", "General Shop", "Inn & Tavern"],
            "claims-dwyrainol": ["Dirgel Forest", "Graveyard", "Pasture", "Wooden Watchtower", "Perygl Forest", "Moon Gate (Ciar Dungeon)"],
            "claims-gorllewinol": ["Church", "Academy", "Training Grounds", "Farmland", "Windmill", "Artisan House"],
            "claims-merventel": ["Sidhe Sneachta", "Alby Dungeon", "Moon Gate (North)", "Harvest King Side", "Healer's House", "Harvest Goddess Hill"],
            "claims-deheuol": ["Ciar Dungeon", "Garrison", "Log Cabin", "Moon Gate (South)", "South Fields & Forest", "Trading Post"],
        }
        self.assertEqual(staff.tabs, list(expected))
        self.assertEqual(staff.locations, {group: dict.fromkeys(locations, 1) for group, locations in expected.items()})
        self.assertNotIn("thread-post__profile", staff.classes)
        self.assertNotIn("thread-post__player", staff.classes)
        self.assertIn('id="post-1"', page)
        self.assertIn('id="post-2"', page)
        self.assertIn('id="post-3"', page)

    def test_relationship_journal_examples(self):
        source = (ROOT / "skin/templates/relationship-chart.html").read_text(encoding="utf-8")
        parser = ArcParser()
        parser.feed(source)
        self.assertEqual(parser.aspiration_count, 3)
        self.assertEqual(parser.aspiration_checkboxes, 0)
        self.assertEqual(parser.aspiration_categories, 0)
        self.assertEqual(parser.fate_cards, 2)
        self.assertEqual(parser.duplicate_requirements, 0)
        self.assertNotIn("Little things that make their day", source)
        self.assertNotIn("Ideas: missing sibling", source)
        self.assertNotIn("Ideas for stories and interactions", source)
        self.assertNotIn("<dt>Birthday</dt>", source)
        self.assertNotIn("<dt>Favorite activities</dt>", source)
        self.assertIn("<dt>Role</dt>", source)
        self.assertNotIn("<dt>Occupation</dt>", source)

    def test_post_content_warnings_appear_above_post_body(self):
        subprocess.run([sys.executable, "scripts/build-thread-preview.py"], cwd=ROOT, check=True)
        page = (ROOT / "thread-preview.html").read_text(encoding="utf-8")
        post = page.split('id="post-1"', 1)[1].split("</article>", 1)[0]
        warnings = re.search(
            r'<div class="thread-post__content-warnings"[^>]*>(.*?)</div>', post, re.S
        )
        self.assertIsNotNone(warnings)
        body = post.index('class="thread-post__body"')
        self.assertLess(warnings.start(), body)
        actions = post.split('class="thread-post__actions"', 1)[1].split("</div>", 1)[0]
        self.assertNotIn("thread-post__content-warnings", actions)
        self.assertIn('<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> NSFW', warnings.group(1))
        self.assertIn('<i class="fa-solid fa-circle-exclamation" aria-hidden="true"></i> Trigger warning: violence', warnings.group(1))

    def test_family_claims_match_guidebook_icons_and_member_groups(self):
        subprocess.run([sys.executable, "scripts/build-thread-preview.py"], cwd=ROOT, check=True)
        page = (ROOT / "thread-preview.html").read_text(encoding="utf-8")
        post = page.split('id="post-families"', 1)[1].split("</article>", 1)[0]
        guide = (ROOT / "skin/webpages/guidebook.html").read_text(encoding="utf-8")
        guide = guide.split('id="guide-families">', 1)[1].split("</article>", 1)[0]
        icons = dict((name, icon) for icon, name in re.findall(
            r'(<svg.*?</svg>).*?<h2>(.*?)</h2>', guide, re.S
        ))
        panels = re.findall(
            r'<section class="thread-post__claims-group" id="(family-[^"]+)"[^>]*>(.*?)</section>',
            post, re.S
        )
        self.assertEqual(len(panels), len(icons) + 1)
        groups = {"canol", "dwyrainol", "gorllewinol", "merventel", "deheuol"}
        for panel_id, panel in panels:
            with self.subTest(panel=panel_id):
                name = re.search(r"<h3>(.*?)</h3>", panel).group(1)
                self.assertIn(f'aria-controls="{panel_id}"', post)
                self.assertEqual(re.findall(r"<h4>(.*?)</h4>", panel),
                                 ["Head of Household", "Laureled", "Telluric"])
                entries = re.findall(
                    r'<li class="thread-post__claims--([a-z]+)">.*?&mdash; ([A-Za-z]+)</li>', panel
                )
                self.assertEqual(len(entries), 3)
                for group, label in entries:
                    self.assertIn(group, groups)
                    self.assertEqual(group, label.lower())
                if name == "Outlanders":
                    self.assertIn("fa-compass", panel)
                else:
                    self.assertEqual(re.search(r"<svg.*?</svg>", panel).group(), icons[name])

    def test_neighborhood_and_affiliation_posts(self):
        subprocess.run([sys.executable, "scripts/build-thread-preview.py"], cwd=ROOT, check=True)
        page = (ROOT / "thread-preview.html").read_text(encoding="utf-8")
        neighborhoods = page.split('id="post-neighborhoods"', 1)[1].split("</article>", 1)[0]
        panels = re.findall(r'<section class="thread-post__claims-group" id="([^"]+)"[^>]*>(.*?)</section>', neighborhoods, re.S)
        self.assertEqual([re.search(r"<h3>(.*?)</h3>", p).group(1) for _, p in panels],
                         ["Harvest King Side", "Harvest Goddess Hill"])
        expected_ranges = {
            "neighborhood-king": ["001&ndash;075", "101&ndash;175"],
            "neighborhood-goddess": ["201&ndash;275", "301&ndash;375"],
        }
        for panel_id, panel in panels:
            self.assertIn(f'aria-controls="{panel_id}"', neighborhoods)
            self.assertEqual(panel.count('class="thread-post__claims--merventel"'), 2)
            self.assertEqual(re.findall(r"<h4>(.*?)</h4>", panel), expected_ranges[panel_id])

        guide = (ROOT / "skin/webpages/guidebook.html").read_text(encoding="utf-8")
        guide = guide.split('id="guide-affiliations">', 1)[1].split("</article>", 1)[0]
        guide_icons = dict(re.findall(r'<i class="fa-solid (fa-[a-z-]+)"></i></span><h2>(.*?)</h2>', guide))
        post = page.split('id="post-affiliations"', 1)[1].split("</article>", 1)[0]
        panels = re.findall(r'<section class="thread-post__claims-group" id="([^"]+)"[^>]*>(.*?)</section>', post, re.S)
        post_icons = {}
        for panel_id, panel in panels:
            self.assertIn(f'aria-controls="{panel_id}"', post)
            self.assertIn("Example character", panel)
            icon = re.search(r'<i class="fa-solid (fa-[a-z-]+)"></i>', panel).group(1)
            post_icons[icon] = re.search(r"<h3>(.*?)</h3>", panel).group(1)
        self.assertEqual(len(panels), 14)
        self.assertEqual(post_icons, guide_icons)


if __name__ == "__main__":
    unittest.main()
