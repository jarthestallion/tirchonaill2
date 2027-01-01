import subprocess
import sys
import unittest
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent


class StoreParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.menu = False
        self.menu_heading = False
        self.anchor = None
        self.groups = {}
        self.categories = []
        self.category = None
        self.capture_category = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "nav" and attrs.get("aria-label") == "Shop menu":
            self.menu = True
        if self.menu and tag == "h3":
            self.menu_heading = True
        if self.menu and tag == "a":
            self.anchor = []
        if tag == "section" and attrs.get("id") in ("bourg", "adventure", "progression"):
            self.category = []
            self.categories.append(self.category)
        if self.category is not None and tag in ("h2", "li"):
            self.capture_category = True

    def handle_data(self, data):
        if self.menu_heading:
            self.groups[data] = []
        if self.anchor is not None:
            self.anchor.append(data)
        if self.capture_category and data.strip():
            self.category.append(data.strip())

    def handle_endtag(self, tag):
        if self.menu and tag == "nav":
            self.menu = False
        if self.menu_heading and tag == "h3":
            self.menu_heading = False
        if self.anchor is not None and tag == "a":
            self.groups[next(reversed(self.groups))].append("".join(self.anchor).strip())
            self.anchor = None
        if self.category is not None and tag in ("h2", "li"):
            self.capture_category = False
        if self.category is not None and tag == "section":
            self.category = None


class StorePreviewTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        subprocess.run([sys.executable, "scripts/build-store-preview.py"], cwd=ROOT, check=True)
        cls.page = (ROOT / "store-preview.html").read_text(encoding="utf-8")
        cls.store = StoreParser()
        cls.store.feed(cls.page)

    def test_reference_menu_sections_and_controls(self):
        self.assertEqual(self.store.groups, {
            "Personal Links": ["Inventory", "Bank", "Send Money", "Send an Item"],
            "Shop Categories": ["Shop", "Bourg", "Adventure", "Progression", "Recent Purchases"],
            "Stats": ["Richest Members", "Richest Bank Members", "Richest Overall Members", "Other Stats"],
            "Misc Links": ["Quiz", "Posting Points"],
            "Staff": ["Fine Members", "Edit Points", "Edit Inventory"],
        })
        self.assertIn("Staff controls shown for preview only.", self.page)
        self.assertIn("not connected to JCink", self.page)

    def test_shop_categories(self):
        self.assertEqual(self.store.categories, [
            ["Bourg", "Sources", "Ateliers", "Events"],
            ["Adventure", "Dungeon Scrolls", "Eweca Crystal", "Narrative Items"],
            ["Progression", "Talent Upgrades"],
        ])
        for category in ("bourg", "adventure", "progression"):
            self.assertIn(f'href="#{category}"', self.page)

    def test_shop_reuses_guidebook_layout(self):
        self.assertIn('class="guidebook-page__layout"', self.page)
        self.assertIn('class="guidebook-page__sidebar"', self.page)
        self.assertIn('class="guidebook-page__article" id="categories"', self.page)
        self.assertIn('class="guidebook-shell__heading">Site Shop', self.page)


if __name__ == "__main__":
    unittest.main()
