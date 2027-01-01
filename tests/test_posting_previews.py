import subprocess
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent


class PostingPreviewTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        subprocess.run([sys.executable, "scripts/build-posting-preview.py"], cwd=ROOT, check=True)
        cls.reply = (ROOT / "posting-preview.html").read_text(encoding="utf-8")
        cls.topic = (ROOT / "new-topic-preview.html").read_text(encoding="utf-8")

    def test_reply_shows_conversation_without_topic_fields(self):
        self.assertIn("<h1>Write Your Reply</h1>", self.reply)
        self.assertIn('<p class="posting-display__pill">Replying to Canon Families</p>', self.reply)
        self.assertIn("> Add Reply</button>", self.reply)
        self.assertIn('id="recent-posts-title"', self.reply)
        self.assertNotIn('name="topic_title"', self.reply)
        self.assertNotIn('name="topic_description"', self.reply)
        self.assertIn('type="checkbox" name="post_icon" value="nsfw"', self.reply)
        self.assertIn('id="posting-trigger-warning" type="checkbox" name="post_icon" value="trigger-warning"', self.reply)
        self.assertIn('name="trigger_warning" type="text"', self.reply)
        self.assertNotIn('name="chapter"', self.reply)
        for icon in ("open", "closed", "chapter-1", "chapter-2", "chapter-3"):
            self.assertNotIn(f'value="{icon}"', self.reply)

    def test_new_topic_has_topic_fields_without_reply_history(self):
        self.assertIn("<h1>Start a New Topic</h1>", self.topic)
        self.assertIn('<p class="posting-display__pill">Post a new topic in Claims</p>', self.topic)
        self.assertIn("> Post Topic</button>", self.topic)
        self.assertIn('name="topic_title"', self.topic)
        self.assertIn('name="topic_description"', self.topic)
        self.assertNotIn('id="recent-posts-title"', self.topic)
        self.assertIn("Select any that apply.", self.topic)
        self.assertIn("<span>Required</span>", self.topic)
        for icon in ("nsfw", "trigger-warning", "open", "closed"):
            self.assertIn(f'type="checkbox" name="post_icon" value="{icon}"', self.topic)
        self.assertIn('name="trigger_warning" type="text"', self.topic)
        self.assertIn('name="chapter" type="text" inputmode="numeric" pattern="[0-9]+"', self.topic)
        self.assertIn("enter 1 for the thread's Chapter One pill", self.topic)
        for icon in ("chapter-1", "chapter-2", "chapter-3"):
            self.assertNotIn(f'value="{icon}"', self.topic)
        self.assertNotIn('value="none"', self.topic)

    def test_both_keep_shared_posting_design(self):
        for page in (self.reply, self.topic):
            with self.subTest(page=page[page.index("<title>"):page.index("</title>")]):
                self.assertIn('class="posting-display__breadcrumbs forum-display__breadcrumbs"', page)
                self.assertIn('id="posting-body"', page)
                self.assertNotIn("Story mode", page)


if __name__ == "__main__":
    unittest.main()
