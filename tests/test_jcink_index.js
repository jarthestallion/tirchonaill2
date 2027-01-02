const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const source = fs.readFileSync(path.join(__dirname, "../skin/javascript/index-jcink.js"), "utf8");
const start = source.indexOf("  function fillRecent(card, id) {");
const end = source.indexOf("\n  preview.querySelectorAll", start);

test("index cards keep the native latest-topic link, author, and counts", () => {
  const topic = { textContent: "affiliations", cloneNode: () => ({ href: "?showtopic=7", textContent: "affiliations" }) };
  const poster = { textContent: "jar" };
  const row = { cells: [
    {}, {}, { textContent: "3" }, { textContent: "2" },
    { querySelectorAll: () => [topic], querySelector: () => poster, textContent: "By: jar" },
  ] };
  const title = { replaceChildren(node) { this.link = node; } };
  const meta = {};
  const count = {};
  const card = { querySelector: (selector) => ({
    ".recent-thread__title": title, ".recent-thread__meta": meta, ".recent-thread__count": count,
  })[selector] };
  vm.runInNewContext(source.slice(start, end) + "\nfillRecent(card, 3);", {
    rows: new Map([["3", row]]), card,
  });
  assert.equal(title.link.textContent, "affiliations");
  assert.equal(title.link.href, "?showtopic=7");
  assert.equal(meta.textContent, "By jar");
  assert.equal(count.textContent, "5 posts, 3 threads");
});
