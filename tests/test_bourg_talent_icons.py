import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
TALENTS = {
    "Harvesting": "harvesting.png",
    "Fishing": "fishing.png",
    "Mining": "mining.png",
    "Forestry": "forestry.png",
    "Husbandry": "husbandry.png",
    "Glyphwright": "glyphwright.png",
    "Medicine | Remedies, Medicines, and Toxins": "medicine.png",
    "Culinary Arts | Cooking, Baking, and Brewing": "culinary-arts.png",
    "Smithing | Blacksmithing and Armorsmithing": "smithing.png",
    "Ornamenting": "ornamenting.png",
    "Construction": "construction.png",
    "Tailoring | Garments and Fabric Making": "tailoring.png",
}


class BourgTalentIconTests(unittest.TestCase):
    def test_every_bourg_talent_has_its_icon_in_guidebook_variants(self):
        pages = (
            "skin/webpages/guidebook.html",
            "guidebook-preview.html",
            "skin/webpages/guidebook-jcink.html",
            "skin/webpages/guidebook-jcink-split.html",
        )
        for name, filename in TALENTS.items():
            self.assertTrue((ROOT / "assets/images/icons" / filename).is_file())
            for path in pages:
                with self.subTest(talent=name, page=path):
                    text = (ROOT / path).read_text()
                    pattern = (
                        r'<h3><img class="guidebook-bourg__talent-icon" '
                        rf'src="[^"]*assets/images/icons/{re.escape(filename)}"'
                        rf'[^>]*alt="">{re.escape(name)}</h3>'
                    )
                    self.assertRegex(text, pattern)


if __name__ == "__main__":
    unittest.main()
