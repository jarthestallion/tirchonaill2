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

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article" and attrs.get("id") == "post-staff":
            self.in_staff_post = True
        if self.in_staff_post:
            self.classes.extend(attrs.get("class", "").split())

    def handle_data(self, data):
        if self.in_staff_post:
            self.text.append(data)

    def handle_endtag(self, tag):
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
        self.assertNotIn("thread-post__profile", staff.classes)
        self.assertNotIn("thread-post__player", staff.classes)
        self.assertIn('id="post-1"', page)
        self.assertIn('id="post-2"', page)
        self.assertIn('id="post-3"', page)


if __name__ == "__main__":
    unittest.main()
