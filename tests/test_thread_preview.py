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
            "claims-merventel": ["Sidhe Sneachta", "Alby Dungeon", "Moon Gate (Sidhe Sneachta)", "Harvest King Side", "Healer's House", "Harvest Goddess Hill"],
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
        parser = ArcParser()
        parser.feed((ROOT / "skin/templates/relationship-chart.html").read_text(encoding="utf-8"))
        self.assertEqual(parser.aspiration_count, 3)
        self.assertEqual(parser.aspiration_checkboxes, 3)
        self.assertEqual(parser.aspiration_categories, 0)
        self.assertEqual(parser.fate_cards, 2)
        self.assertEqual(parser.duplicate_requirements, 0)


if __name__ == "__main__":
    unittest.main()
