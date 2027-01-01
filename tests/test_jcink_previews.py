import importlib.util
from pathlib import Path
import re
import unittest
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("jcink", ROOT / "scripts/build-jcink-previews.py")
jcink = importlib.util.module_from_spec(spec)
spec.loader.exec_module(jcink)


class JcinkPreviewTests(unittest.TestCase):
    def test_every_preview_has_a_self_contained_page(self):
        for source in ROOT.glob("*-preview.html"):
            with self.subTest(source.name):
                page = (jcink.OUTPUT / source.name.replace("-preview", "")).read_text(encoding="utf-8")
                relative = re.findall(
                    r"""(?:(?:href|src)=["']|url\(["']?)(?!https?:|#|data:|mailto:|//|["'$)%])([^"')]+)""",
                    page,
                )
                self.assertEqual([url for url in relative if url != "IMAGE-URL"], [])
                hosted = re.findall(re.escape(jcink.PUBLIC) + r"""((?:assets|skin)/[^"'?#]+?\.\w+)""", page)
                for path in hosted:
                    self.assertTrue((ROOT / unquote(path)).is_file(), path)

    def test_configured_links_keep_query_parameters(self):
        links = {"memberlist-preview.html": "https://tirchon.jcink.net/index.php?act=Pages&pid=3"}
        html = jcink.convert('<a href="memberlist-preview.html?Group=a">x</a>', links)
        self.assertIn('pid=3&Group=a"', html)


if __name__ == "__main__":
    unittest.main()
