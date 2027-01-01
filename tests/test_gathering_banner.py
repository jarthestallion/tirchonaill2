import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
IMAGES = {
    "Gathering": "assets/images/backgrounds/gathering.gif",
    "Crafting": "assets/images/backgrounds/crafting.gif",
}


class GatheringBannerTests(unittest.TestCase):
    def test_gathering_and_crafting_banners_use_supplied_gifs(self):
        for image in IMAGES.values():
            self.assertTrue((ROOT / image).is_file())
        pages = (
            "skin/webpages/guidebook.html",
            "guidebook-preview.html",
            "skin/webpages/guidebook-jcink.html",
            "skin/webpages/guidebook-jcink-split.html",
        )
        for path in pages:
            text = (ROOT / path).read_text()
            with self.subTest(page=path):
                for heading, image in IMAGES.items():
                    section = text.split(f"<h2>{heading}</h2>", 1)[0]
                    section = section.rsplit('<div class="guidebook-mana__media"', 1)[-1]
                    self.assertIn(image, section)


if __name__ == "__main__":
    unittest.main()
