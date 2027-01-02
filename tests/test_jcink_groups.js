const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const script = fs.readFileSync(path.join(__dirname, "../skin/javascript/pages-jcink.js"), "utf8");

function renderGroups(source) {
  const count = { textContent: "loading" };
  const tile = {
    dataset: { group: "Canol" },
    href: "https://forum.example/index.php?act=Members",
    querySelector: () => count,
    setAttribute(name, value) { this[name] = value; },
  };
  const board = {
    querySelector: (selector) => selector === "#tc-member-groups" && source !== null
      ? { textContent: source } : null,
    querySelectorAll: () => [],
  };
  const document = {
    body: {},
    createTreeWalker: () => ({ nextNode: () => false }),
    getElementById: (id) => id === "tc-index-board" ? board : id === "tc-index-preview" ? {} : null,
    querySelectorAll: (selector) => selector === ".newstext" ? [] : [tile],
    addEventListener() {},
  };
  const location = new URL("https://forum.example/index.php");
  vm.runInNewContext(script, {
    document, location, URL, URLSearchParams, NodeFilter: { SHOW_TEXT: 4 }, console: { error() {}, warn() {} },
  });
  return { tile, count };
}

test("legend counts accept numbers and digit strings with a local group link", () => {
  for (const total of [5, "5", 0]) {
    const data = JSON.stringify({ 4: { title: " CANOL ", total, url: "index.php?act=Members&filter=4" } });
    const { tile, count } = renderGroups(data);
    assert.equal(count.textContent, String(total));
    assert.equal(tile.href, "https://forum.example/index.php?act=Members&filter=4");
    assert.match(tile["aria-label"], /members$/);
  }
});

test("valid counts remain visible even if the group URL is missing or unsafe", () => {
  for (const url of [undefined, "https://other.example/", "http://["]) {
    const data = JSON.stringify({ 4: { title: "Canol", total: 5, url } });
    const { tile, count } = renderGroups(data);
    assert.equal(count.textContent, "5");
    assert.equal(tile.href, "https://forum.example/index.php?act=Members");
    assert.equal(tile["aria-label"], "Canol: 5 members");
  }
});

test("missing or malformed data stays visibly unavailable", () => {
  for (const data of [
    null, "{}", "{", "null", "[]",
    JSON.stringify({ 4: { title: "Canol", total: "unknown", url: "index.php" } }),
  ]) {
    const { tile, count } = renderGroups(data);
    assert.equal(count.textContent, "—");
    assert.equal(tile.href, "https://forum.example/index.php?act=Members");
    assert.equal(tile["aria-label"], "Canol: member count unavailable");
  }
});
