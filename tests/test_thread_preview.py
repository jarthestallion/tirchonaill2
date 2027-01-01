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

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article" and attrs.get("id") == "post-staff":
            self.in_staff_post = True
        if self.in_staff_post:
            self.classes.extend(attrs.get("class", "").split())
            if tag == "h4":
                self.location = ""
            if tag == "li" and self.locations:
                self.locations[next(reversed(self.locations))] += 1

    def handle_data(self, data):
        if self.in_staff_post:
            self.text.append(data)
            if self.location is not None:
                self.location += data

    def handle_endtag(self, tag):
        if tag == "h4" and self.location is not None:
            self.locations[self.location.strip()] = 0
            self.location = None
        if tag == "article" and self.in_staff_post:
            self.in_staff_post = False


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
        self.assertEqual(staff.locations, {
            "The Village Hall": 1,
            "Village Square": 1,
            "Chief's House": 1,
            "Grocery Store": 1,
            "General Shop": 1,
            "Inn & Tavern": 1,
        })
        self.assertNotIn("thread-post__profile", staff.classes)
        self.assertNotIn("thread-post__player", staff.classes)
        self.assertIn('id="post-1"', page)
        self.assertIn('id="post-2"', page)
        self.assertIn('id="post-3"', page)


if __name__ == "__main__":
    unittest.main()
