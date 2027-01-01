import importlib.util
import re
import subprocess
import tempfile
import unittest
from pathlib import Path
from xml.dom import minidom

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / "original/Jcink Forum Hosting Purple-Full.xml"
EXPORT = ROOT / "skin/export/tir-chonaill-skin.xml"
BUILDER = ROOT / "scripts/build-jcink-index.py"

spec = importlib.util.spec_from_file_location("jcink_skin", ROOT / "scripts/jcink_skin.py")
jcink_skin = importlib.util.module_from_spec(spec)
spec.loader.exec_module(jcink_skin)


def outside_sections(text):
    return re.sub(r"<(stylesheet|wrappers|macros|templates)>.*?</\1>", r"<\1></\1>", text, flags=re.S)


class SkinExportTests(unittest.TestCase):
    def test_checker_accepts_jcinks_own_export(self):
        self.assertEqual(jcink_skin.problems(REFERENCE.read_text(encoding="utf-8")), [])

    def test_download_is_current_and_passes_every_check(self):
        export = EXPORT.read_text(encoding="utf-8")
        reference = REFERENCE.read_text(encoding="utf-8")
        self.assertEqual(jcink_skin.problems(export, base=reference), [])
        with tempfile.TemporaryDirectory() as directory:
            rebuilt = Path(directory) / "skin.xml"
            subprocess.run(
                ["python3", str(BUILDER), str(REFERENCE), str(rebuilt), "--name", "Tir Chonaill"],
                check=True, capture_output=True, text=True, cwd=ROOT,
            )
            self.assertEqual(
                export, rebuilt.read_text(encoding="utf-8"),
                "Regenerate skin/export/tir-chonaill-skin.xml (see docs/jcink-deployment.md).",
            )

    def test_download_keeps_jcinks_file_layout(self):
        export = EXPORT.read_text(encoding="utf-8")
        reference = REFERENCE.read_text(encoding="utf-8")
        self.assertEqual(
            outside_sections(export),
            outside_sections(reference).replace("Jcink Forum Hosting Purple", "Tir Chonaill"),
        )
        for tag in jcink_skin.SECTIONS:
            with self.subTest(section=tag):
                self.assertEqual(len(jcink_skin.sections(export)[tag]), 1)

    def test_stylesheet_is_well_formed_xml_text(self):
        # The wrapper and macros cannot be (JCink's own export has <% TAGS %> and bare <img>).
        stylesheet = jcink_skin.sections(EXPORT.read_text(encoding="utf-8"))["stylesheet"][0]
        minidom.parseString(f"<css>{stylesheet}</css>".encode("ascii"))

    def test_checker_reports_what_would_break_an_import(self):
        reference = REFERENCE.read_text(encoding="utf-8")
        macros = re.search(r"<macros>.*?</macros>", reference, re.S)[0]
        cases = {
            "templates": reference.replace("<templates>", "").replace("</templates>", ""),
            "post1": reference.replace(".post1", ".post9"),
            "raw <": reference.replace("</stylesheet>", "@container x (width < 5px) { a { b: c } }</stylesheet>"),
            "braces": reference.replace("</stylesheet>", "a { b: c </stylesheet>"),
            "non-ASCII": reference.replace("Text Style", "Text \u25b8 Style"),
            "order": reference.replace(macros, "", 1).replace("</templates>", "</templates>\n" + macros, 1),
            "wrapper tag": reference.replace("<% COPYRIGHT %>", ""),
        }
        for label, broken in cases.items():
            with self.subTest(case=label):
                self.assertTrue(jcink_skin.problems(broken))

    def test_non_ascii_is_written_the_way_each_context_reads_it(self):
        self.assertEqual(jcink_skin.ascii_css('content: "\u25b8";'), 'content: "\\0025b8";')
        self.assertEqual(
            jcink_skin.ascii_wrapper('<p title="\u2019">\u2014</p><script>a = "\u00b7\U0001f600";</script>'),
            '<p title="&#8217;">&#8212;</p><script>a = "\\u00b7\\ud83d\\ude00";</script>',
        )


if __name__ == "__main__":
    unittest.main()
