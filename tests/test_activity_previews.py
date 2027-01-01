import subprocess
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
PAGES = {
    "recent-clicks-preview.html": ("Recent Clicks", "Last activity", "Location"),
    "active-threads-preview.html": ("Active Threads", "Replies", "Last post"),
    "recent-topics-preview.html": ("Recent Topics", "Started by", "Started"),
    "top-posters-preview.html": ("Top Posters", "Posts", "Member group"),
}


class ActivityPreviewTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        subprocess.run([sys.executable, "scripts/build-activity-previews.py"], cwd=ROOT, check=True)

    def test_previews_have_distinct_content_and_shared_navigation(self):
        for filename, (title, *headings) in PAGES.items():
            with self.subTest(page=filename):
                page = (ROOT / filename).read_text(encoding="utf-8")
                self.assertIn(f"<h1>{title}</h1>", page)
                self.assertIn('activity-preview.css?v=', page)
                self.assertIn("not live forum data", page)
                for heading in headings:
                    self.assertIn(f'<th scope="col">{heading}</th>', page)
                for destination in PAGES:
                    self.assertIn(f'href="{destination}"', page)
                self.assertIn(f'href="{filename}" aria-current="page"', page)
                self.assertNotIn("{{", page)


if __name__ == "__main__":
    unittest.main()
