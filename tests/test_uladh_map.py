import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
IMAGE = "assets/images/backgrounds/mapofuladh.png"
RAW = "https://raw.githubusercontent.com/jarthestallion/tirchonaill2/main/"


class UladhMapTests(unittest.TestCase):
    def test_erinn_map_navigates_to_uploaded_region_maps(self):
        assets = {
            "assets/images/backgrounds/iria-world-map.png",
            "assets/images/backgrounds/belvast-world-map.png",
        }
        for asset in assets:
            self.assertTrue((ROOT / asset).is_file())
        for path in ("skin/webpages/guidebook.html", "guidebook-preview.html",
                     "skin/webpages/guidebook-jcink.html", "skin/webpages/guidebook-jcink-split.html"):
            with self.subTest(page=path):
                text = (ROOT / path).read_text()
                article = text.split('id="guide-map-erinn">', 1)[1].split("</article>", 1)[0]
                self.assertIn('data-erinn-map="iria"', article)
                self.assertIn('data-erinn-map="belvast"', article)
                self.assertIn("guidebook-map__region-eye--iria", article)
                self.assertIn("guidebook-map__region-eye--belvast", article)
                self.assertIn('href="#guide-map-uladh"', article)
                self.assertIn("assets/images/backgrounds/iria-world-map.png", text)
                self.assertIn("assets/images/backgrounds/belvast-world-map.png", text)
                self.assertIn('id="erinn-detail-viewport"', article)
                self.assertIn("Back to Erinn map", article)
                self.assertNotIn('addMapPoints(document.getElementById("erinn-map")', text)

    def test_tir_chonaill_neighborhood_descriptions_are_in_all_guidebooks(self):
        descriptions = (
            "A peaceful and well-established neighborhood, Harvest King Side is known for its quiet atmosphere",
            "A lively and expressive neighborhood, Harvest Goddess Hill is where much of the village's social life unfolds",
        )
        pages = (
            "skin/webpages/guidebook.html",
            "guidebook-preview.html",
            "skin/webpages/guidebook-jcink.html",
            "skin/webpages/guidebook-jcink-split.html",
        )
        for path in pages:
            text = (ROOT / path).read_text()
            with self.subTest(page=path):
                for description in descriptions:
                    self.assertIn(description, text)

    def test_tir_chonaill_uses_canol_art_and_category(self):
        for path in ("skin/webpages/guidebook.html", "guidebook-preview.html",
                     "skin/webpages/guidebook-jcink.html", "skin/webpages/guidebook-jcink-split.html"):
            with self.subTest(page=path):
                text = (ROOT / path).read_text()
                self.assertIn('"https://i.ibb.co/SVMCmvW/centralimage.png": ["Tir Chonaill"]', text)
                self.assertRegex(text, r'\["Tir Chonaill", 78, 19, [^\n]+'
                                       r'"https://tirchon\.jcink\.net/index\.php\?act=SC&c=5"\]')
                self.assertIn("Visit Inside Tir Chonaill</a>", text)

    def test_locations_with_dedicated_images(self):
        images = {
            "Cuilin Marketplace": "senmagmarekt.jpg",
            "Sen Mag Marketplace": "senmagmarketplace.jpg",
            "Dugald Marketplace": "dugald_marketplace.jpg",
            "Dugald Castle": "dugald_castle.jpg",
            "Sen Mag Castle": "senmag.jpg",
            "Abb Neagh": "ABBNEAGH.jpg",
        }
        for image in images.values():
            self.assertTrue((ROOT / "assets/images/backgrounds" / image).is_file())
        for path in ("skin/webpages/guidebook.html", "guidebook-preview.html",
                     "skin/webpages/guidebook-jcink.html", "skin/webpages/guidebook-jcink-split.html"):
            with self.subTest(page=path):
                text = (ROOT / path).read_text()
                artwork = text.split("const uladhArtwork = {", 1)[1].split("};", 1)[0]
                entries = re.findall(r'"([^"]+)":\s*(\[[^\]]*\])', artwork)
                for location, image in images.items():
                    matches = [filename for filename, names in entries
                               if location in json.loads(names)]
                    self.assertEqual(matches, [image])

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
                self.assertIn(">Tara</text>", detail)
                self.assertIn(">Dunbarton</text>", detail)
                self.assertIn("double-click to zoom in, right-click to zoom out", viewport)
                labels = re.findall(r"<text\b[^>]*>([^<]+)</text>", detail)
                locations = text.split("const mapLocations = [", 1)[1].split("];", 1)[0]
                names = re.findall(r'\["([^"]+)",', locations)
                self.assertEqual(len(labels), len(set(labels)))
                self.assertTrue(set(labels).issubset(names))
                self.assertNotIn("guidebook-map__point", detail)
                self.assertNotIn("addMapPoints(uladhDetailMap,", text)


if __name__ == "__main__":
    unittest.main()
