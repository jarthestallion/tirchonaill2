import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PAGES = (
    "skin/webpages/guidebook.html",
    "skin/webpages/guidebook-jcink.html",
    "skin/webpages/guidebook-jcink-split.html",
    "guidebook-preview.html",
)


class GuidebookSectionIconTests(unittest.TestCase):
    def test_affiliations_and_beings_use_site_icons(self):
        for path in PAGES:
            with self.subTest(page=path):
                text = (ROOT / path).read_text(encoding="utf-8")
                for article_id, expected in (("guide-affiliations", 14), ("guide-people", 10)):
                    article = text.split(f'id="{article_id}">', 1)[1].split("</article>", 1)[0]
                    circles = re.findall(
                        r'<span class="guidebook-family__icon" aria-hidden="true">'
                        r'<i class="fa-solid fa-[a-z-]+"></i></span>',
                        article,
                    )
                    self.assertEqual(len(circles), expected)
                    self.assertNotIn("<svg", article)
                affiliations = text.split('id="guide-affiliations">', 1)[1].split("</article>", 1)[0]
                self.assertEqual(affiliations.count('class="guidebook-family__header"'), 14)


if __name__ == "__main__":
    unittest.main()
