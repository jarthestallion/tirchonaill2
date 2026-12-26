import re
import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BUILDER = ROOT / "scripts/build-jcink-index.py"
BASE = """<skin><skinname>Base</skinname>
<stylesheet>/* existing styles */</stylesheet>
<wrappers><html><head><% CSS %><% JAVASCRIPT %></head><body>
<{LOGO}><% BOARD HEADER %><% NAVIGATION %><% DSHOUTBOX %>
<% BOARD %><% SKIN_SELECTOR %><% COPYRIGHT %>
</body></html></wrappers></skin>"""


class IndexSkinTests(unittest.TestCase):
    def test_build_preserves_jcink_tags_and_connects_index(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "base.xml"
            output = Path(directory) / "test.xml"
            source.write_text(BASE)
            subprocess.run(
                ["python3", str(BUILDER), str(source), str(output)],
                check=True, capture_output=True, text=True,
            )
            result = output.read_text()

        tags = re.findall(r"<%.*?%>|<\{.*?\}>", BASE)
        for tag in tags:
            with self.subTest(tag=tag):
                self.assertEqual(result.count(tag), 1)
        self.assertLess(result.index("<% BOARD HEADER %>"), result.index('id="tc-index-preview"'))
        self.assertIn('<div id="tc-index-board"><% BOARD %></div>', result)
        self.assertIn('<div id="tc-shoutbox-output"><% DSHOUTBOX %></div>', result)
        self.assertIn("@scope (.tc-preview)", result)
        self.assertIn("tc-native-suppressed", result)
        self.assertIn("This forum is not available to your account.", result)
        self.assertIn("https://tirchon.jcink.net/index.php?act=Login&amp;CODE=00", result)
        self.assertIn("https://tirchon.jcink.net/index.php?act=Reg&amp;CODE=00", result)
        self.assertIn("https://tirchon.jcink.net/index.php?act=Pages&amp;pid=1", result)
        self.assertNotIn("Long title goes here, something goes here", result)
        self.assertNotIn("By Bettlejuice", result)

    def test_does_not_overwrite_base_export(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "base.xml"
            source.write_text(BASE)
            result = subprocess.run(
                ["python3", str(BUILDER), str(source), str(source)],
                capture_output=True, text=True,
            )
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(source.read_text(), BASE)


if __name__ == "__main__":
    unittest.main()
