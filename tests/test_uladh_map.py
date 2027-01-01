import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
IMAGE = "assets/images/backgrounds/mapofuladh.png"
RAW = "https://raw.githubusercontent.com/jarthestallion/tirchonaill2/main/"


class UladhMapTests(unittest.TestCase):
    def test_map_views_and_asset_in_source_and_deployments(self):
        pages = {
            "skin/webpages/guidebook.html": IMAGE,
            "guidebook-preview.html": IMAGE,
            "skin/webpages/guidebook-jcink.html": RAW + IMAGE,
            "skin/webpages/guidebook-jcink-split.html": RAW + IMAGE,
        }
        for path, image in pages.items():
            with self.subTest(page=path):
                text = (ROOT / path).read_text()
                article = text.split('id="guide-map-uladh">', 1)[1].split("</article>", 1)[0]
                toggle = re.search(r'<button\b[^>]*\bdata-uladh-view\b[^>]*>', article).group()
                viewport = re.search(r'<div\b[^>]*\bid="uladh-detail-viewport"[^>]*>', article).group()
                detail = article.split('id="uladh-detail-map">', 1)[1]
                self.assertIn('aria-controls="uladh-detail-viewport"', toggle)
                self.assertIn('aria-expanded="false"', toggle)
                self.assertIn('id="uladh-map"', article)
                self.assertRegex(viewport, r'\bhidden\b')
                self.assertIn('tabindex="0"', viewport)
                self.assertIn(f'src="{image}"', detail)
                self.assertNotIn("guidebook-map__point", detail)
                self.assertNotIn('addMapPoints(document.getElementById("uladh-detail-map")', text)


if __name__ == "__main__":
    unittest.main()
