const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const source = fs.readFileSync(path.join(__dirname, "../skin/javascript/index-jcink.js"), "utf8");
const start = source.indexOf("  function fillRecent(card, id) {");
const end = source.indexOf("\n  preview.querySelectorAll", start);

test("category URLs are not treated as the board index", () => {
  const pageSource = fs.readFileSync(path.join(__dirname, "../skin/javascript/pages-jcink.js"), "utf8");
  const indexGuard = source.slice(source.indexOf("  const params ="), source.indexOf("\n  if (!isIndex"));
  const pageGuard = pageSource.slice(pageSource.indexOf("  const params ="), pageSource.indexOf("\n  suppressNativeVisitBanner()"));
  for (const search of ["?c=1", "?C=1", "?act=idx&c=1", "?showforum=5"]) {
    for (const guard of [indexGuard, pageGuard]) {
      assert.equal(vm.runInNewContext(guard + "\nisIndex", {
        URLSearchParams, location: { pathname: "/index.php", search },
      }), false, search);
    }
  }
  for (const guard of [indexGuard, pageGuard]) {
    assert.equal(vm.runInNewContext(guard + "\nisIndex", {
      URLSearchParams, location: { pathname: "/index.php", search: "?act=idx" },
    }), true);
  }
});

test("index cards keep the native latest-topic link, author, and counts", () => {
  const topic = { textContent: "affiliations", cloneNode: () => ({ href: "?showtopic=7", textContent: "affiliations" }) };
  const poster = { textContent: "jar", getAttribute: () => "?showuser=5" };
  const row = { cells: [
    {}, {}, { textContent: "3" }, { textContent: "2" },
    { querySelectorAll: () => [topic], querySelector: () => poster, textContent: "By: jar" },
  ] };
  const title = { replaceChildren(node) { this.link = node; } };
  const meta = {};
  const count = {};
  const avatar = {};
  let photo;
  const card = { querySelector: (selector) => ({
    ".recent-thread__title": title, ".recent-thread__meta": meta, ".recent-thread__count": count,
    ".recent-thread__avatar": avatar,
  })[selector] };
  vm.runInNewContext(source.slice(start, end) + "\nfillRecent(card, 3);", {
    rows: new Map([["3", row]]), card, setActivityPersonalPhoto: (...args) => { photo = args; },
  });
  assert.equal(title.link.textContent, "affiliations");
  assert.equal(title.link.href, "?showtopic=7");
  assert.equal(meta.textContent, "By jar");
  assert.equal(count.textContent, "5 posts, 3 threads");
  assert.deepEqual(photo, [avatar, "?showuser=5"]);
});

test("wanted category links are enabled only for accessible native forum rows", async () => {
  const start = source.indexOf("  let wantedCategoriesRequested = false;");
  const end = source.indexOf("\n  fillIndexCards();", start);
  const link = { href: "", removed: [], removeAttribute(name) { this.removed.push(name); } };
  let requests = 0;
  const row = { cells: [{}, { querySelector: () => ({ getAttribute: () => "?showforum=47" }) }] };
  const context = {
    URL, location: new URL("https://forum.example/index.php"),
    visibleForums: new Set(["46"]), rows: new Map(),
    wantedLinks: new Map([["47", link], ["48", {}]]),
    fetch: async () => { requests++; return { ok: true, text: async () => "" }; },
    DOMParser: class { parseFromString() { return { querySelectorAll: () => [row] }; } },
    console: { warn() {} },
  };
  vm.runInNewContext(source.slice(start, end) + "\nloadWantedCategories(); loadWantedCategories();", context);
  await new Promise(setImmediate);
  assert.equal(requests, 1);
  assert.equal(link.href, "https://forum.example/index.php?showforum=47");
  assert.deepEqual(link.removed, ["aria-disabled", "title"]);
  assert.deepEqual(context.wantedLinks.get("48"), {});
});

test("updates show the native topic title without loading a personal photo", () => {
  const topic = { textContent: "Update", cloneNode: () => ({ textContent: "Update", href: "?showtopic=7" }) };
  const row = { cells: [
    {}, {}, { textContent: "1" }, { textContent: "0" },
    { querySelectorAll: () => [topic], querySelector: () => null, textContent: "" },
  ] };
  const title = { replaceChildren(node) { this.node = node; } };
  const card = { querySelector: (selector) => selector === ".recent-thread__title" ? title : null };
  vm.runInNewContext(source.slice(start, end) + "\nfillRecent(card, 52);", {
    rows: new Map([["52", row]]), card,
    setActivityPersonalPhoto: () => assert.fail("Updates should not load a photo"),
  });
  assert.equal(title.node.href, "?showtopic=7");
});

test("recent updates show the native topic title when absent from the index", async () => {
  const start = source.indexOf('  if (visibleForums.has("52") && !rows.has("52")) {');
  const end = source.indexOf("\n  for (const [parentId, missing]", start);
  const topic = { cloneNode: () => ({ textContent: "Updates" }) };
  const row = { querySelector: () => topic };
  const title = { replaceChildren(node) { this.node = node; } };
  const card = { querySelector: (selector) => selector === ".recent-thread__title" ? title : null };
  const context = {
    URL, location: new URL("https://forum.example/index.php"),
    visibleForums: new Set(["52"]), rows: new Map(),
    fetch: async () => ({ ok: true, text: async () => "" }),
    DOMParser: class { parseFromString() { return { querySelector: () => row }; } },
    preview: { querySelector: () => card },
    setActivityPersonalPhoto: () => assert.fail("Updates should not load a photo"),
    console: { warn() {} },
  };
  vm.runInNewContext(source.slice(start, end), context);
  await new Promise(setImmediate);
  assert.equal(title.node.textContent, "Updates");
});
