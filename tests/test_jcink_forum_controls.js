const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const source = fs.readFileSync(path.join(__dirname, "../skin/javascript/pages-jcink.js"), "utf8");
const start = source.indexOf("  function arrangeForumControls() {");
const end = source.indexOf("\n  const groupColors", start);
const arrange = source.slice(start, end);

test("native utility styling excludes custom forum and activity pages", () => {
  const start = source.indexOf("  function isNativeUtilityPage(params, act) {");
  const end = source.indexOf("\n\n", start);
  assert.notEqual(start, -1);
  const classify = vm.runInNewContext(source.slice(start, end) + "\nisNativeUtilityPage");
  for (const query of ["act=store", "act=UserCP&CODE=01", "act=Msg&CODE=01"]) {
    const params = new URLSearchParams(query);
    assert.equal(classify(params, params.get("act").toLowerCase()), true, query);
  }
  for (const query of ["showforum=2", "showtopic=5", "showuser=1", "c=3", "act=Post",
    "act=Members", "act=Online", "act=Calendar", "act=Search", "act=Stats"]) {
    const params = new URLSearchParams(query);
    assert.equal(classify(params, (params.get("act") || "").toLowerCase()), false, query);
  }
});

test("shop styling uses the native page title and removes the generic labels", () => {
  const start = source.indexOf("  function arrangeNativeShop() {");
  const end = source.indexOf("\n  function arrangeNativeForumCards()", start);
  const classNames = [];
  const generic = {
    textContent: "Store",
    querySelector: () => null,
    classList: { add: (value) => classNames.push(value) },
  };
  const title = {
    textContent: "Welcome To the Bank!",
    querySelector: () => null,
    classList: { add: (value) => classNames.push(value) },
    replaceChildren(node) { this.heading = node; },
  };
  const content = { querySelectorAll: () => [generic, title] };
  const table = { classList: { add: (value) => classNames.push(value) } };
  const row = { contains: (node) => node === content, matches: () => true, closest: () => table };
  const menuHeader = { textContent: "Menu", querySelector: () => null, remove() { this.removed = true; } };
  const menu = {
    parentElement: row,
    querySelector: () => null,
    querySelectorAll: () => [menuHeader],
    prepend(node) { this.brand = node; },
  };
  const board = { querySelector: (selector) => selector === "#ucpmenu" ? menu : content };
  const document = {
    createElement: () => ({ children: [], append(...nodes) { this.children.push(...nodes); } }),
    createTextNode: (textContent) => ({ textContent }),
  };
  vm.runInNewContext(source.slice(start, end) + "\narrangeNativeShop();", {
    board, document, console,
  });
  assert.deepEqual(classNames, ["tc-shop-layout", "tc-shop-generic-title", "tc-shop-title"]);
  assert.equal(title.heading.children[0].textContent, "Welcome To the");
  assert.equal(title.heading.children[1].textContent, "Bank");
  assert.equal(menuHeader.removed, true);
  assert.equal(menu.parentElement, row);
  assert.equal(menu.brand.className, "tc-shop-brand");
  assert.equal(menu.brand.children[0].textContent, "tir chonaill");
  assert.equal(menu.brand.children[1].textContent, "site shop");
});

test("subforum pills retain links and remove empty labels", () => {
  const start = source.indexOf("  function arrangeSubforumPills() {");
  const end = source.indexOf("\n  function arrangeNativeCategoryHeadings()", start);
  const links = ["Journals", "Wanted Ads", "Party", " "].map((textContent) => ({ textContent }));
  let retained;
  const list = {
    querySelectorAll: () => links,
    replaceChildren(...children) { retained = children; },
  };
  vm.runInNewContext(source.slice(start, end) + "\narrangeSubforumPills();", {
    board: { querySelectorAll: () => [list] },
  });
  assert.deepEqual(retained, links.slice(0, 3));
});

test("forum browsing summary uses the requested star before the member list", () => {
  const start = source.indexOf("  function joinForumActiveLine() {");
  const end = source.indexOf("\n  function createForumHeading", start);
  const node = {
    textContent: "1 User(s) are browsing this forum (0 Guests and 0 Anonymous Users)",
    splitText(offset) {
      assert.equal(offset, this.textContent.length);
      return { before(star) { inserted = star; } };
    },
  };
  let inserted;
  const board = {
    querySelector: () => ({ textContent: node.textContent + "1 Members: jar" }),
  };
  const document = {
    createTreeWalker: () => ({
      currentNode: node,
      nextNode() { if (this.done) return false; this.done = true; return true; },
    }),
    createElement: () => ({}),
  };
  vm.runInNewContext(source.slice(start, end) + "\njoinForumActiveLine();", {
    board, document, NodeFilter: { SHOW_TEXT: 4 },
  });
  assert.equal(inserted.textContent, "✦");
  assert.equal(inserted.className, "tc-forum-active__star");
});

test("subforum-only forums get an ornate heading from linked or plain native breadcrumbs", () => {
  const headingStart = source.indexOf("  function createForumHeading(name) {");
  const headingEnd = source.indexOf("\n  function arrangeNativeForumCards()", headingStart);
  const introStart = source.indexOf('    if (params.has("showforum")) {');
  const introEnd = source.indexOf("        // Forum descriptions", introStart);
  const code = source.slice(headingStart, headingEnd) + source.slice(introStart, introEnd) + "\n}\n}";
  for (const linked of [true, false]) {
    let intro;
    const board = { querySelector: () => null };
    const element = (tagName) => ({
      tagName, children: [], attributes: {},
      append(...nodes) { this.children.push(...nodes); },
      setAttribute(name, value) { this.attributes[name] = value; },
    });
    vm.runInNewContext(code, {
      board,
      params: new URLSearchParams("showforum=46"),
      index: { querySelectorAll: () => [] },
      navi: { querySelectorAll: () => linked
        ? [{ href: "https://example.com/index.php?showforum=46", textContent: "Wanted Ads" }] : [] },
      inner: {
        querySelector: () => ({ textContent: "Wanted Ads" }),
        insertBefore(node, target) { assert.equal(target, board); intro = node; },
      },
      document: { createElement: element, createTextNode: (textContent) => ({ textContent }) },
      location: { href: "https://example.com/index.php?showforum=46" },
      URL,
    });
    assert.equal(intro.className, "forum-display__intro tc-forum-category-intro");
    const spans = intro.children[0].children.filter((node) => node.tagName === "span");
    assert.deepEqual(Array.from(spans, (node) => node.textContent), ["O", "Wanted Ads", "P"]);
    assert.equal(spans[0].className, "forum-display__ornament");
    assert.equal(spans[2].attributes["aria-hidden"], "true");
  }
});

test("native forum cards preserve the five cells used for live counts and links", () => {
  const tableClasses = new Set();
  const table = { classList: { add: (name) => tableClasses.add(name) }, closest: () => null };
  const classes = new Set();
  const cells = [{}, {}, { textContent: "12" }, { textContent: "25" }, {}];
  const row = {
    cells,
    closest: () => table,
    classList: { add: (name) => classes.add(name) },
  };
  const unsupported = {
    cells: [{}],
    closest: () => table,
    classList: { add() { assert.fail("Non-forum rows must not become cards"); } },
  };
  const board = { querySelectorAll: () => [row, unsupported] };
  const cardStart = source.indexOf("  function arrangeNativeForumCards() {");
  const cardEnd = source.indexOf("\n  // Rebuild the native controls", cardStart);
  vm.runInNewContext(source.slice(cardStart, cardEnd) + "\narrangeNativeForumCards();", { board });
  assert.ok(classes.has("forum-row--card"));
  assert.ok(tableClasses.has("tc-forum-card-table"));
  assert.equal(row.cells, cells);
  assert.equal(row.cells[2].textContent, "12");
  assert.equal(row.cells[3].textContent, "25");
});

test("cookie rows and their trailing break are hidden without hiding advertising", () => {
  function row(advertising) {
    const classes = new Set();
    const breakClasses = new Set();
    return {
      classes, breakClasses,
      classList: { add: (value) => classes.add(value) },
      nextElementSibling: { tagName: "BR", classList: { add: (value) => breakClasses.add(value) } },
      querySelector: () => advertising ? {} : null,
      querySelectorAll: () => [],
    };
  }
  const normal = row(false);
  const ad = row(true);
  const cookieStart = source.indexOf("  function suppressCookieRows() {");
  const cookieEnd = source.indexOf("\n  function suppressNativeForumExtras()", cookieStart);
  vm.runInNewContext(source.slice(cookieStart, cookieEnd) + "\nsuppressCookieRows();", {
    document: { querySelectorAll: () => [normal, ad] }, console: { warn() {} },
  });
  assert.ok(normal.classes.has("tc-native-suppressed"));
  assert.ok(normal.breakClasses.has("tc-native-suppressed"));
  assert.equal(ad.classes.size, 0);
  assert.equal(ad.breakClasses.size, 0);
});

test("duplicate forum extras are suppressed without hiding announcements or advertising", () => {
  function section(id, textContent, advertising = false) {
    const classes = new Set();
    return {
      id, textContent, classes,
      classList: { add: (name) => classes.add(name) },
      querySelector: () => advertising ? {} : null,
      querySelectorAll: () => [],
    };
  }
  const stats = section("boardstats", "Board Statistics");
  const visit = section("", "Welcome back; your last visit was on Today at 07:18 pm");
  const news = section("", "Welcome to our new village event");
  const links = section("", "The moderating team | Today's active topics | Today's top 10 posters | Overall top 10 posters");
  const ad = section("boardstats", "Board Statistics", true);
  const readSubscribe = section("mark-as-read-subto", "Mark this forum as read | Subscribe to this forum");
  const board = {
    querySelectorAll: () => [stats, visit, news, links, ad],
    querySelector: () => readSubscribe,
  };
  const extraStart = source.indexOf("  function suppressNativeForumExtras() {");
  const extraEnd = source.indexOf("\n  // Rebuild the native controls", extraStart);
  vm.runInNewContext(source.slice(extraStart, extraEnd) + "\nsuppressNativeForumExtras();", {
    board, console: { warn() {} },
  });
  assert.ok(stats.classes.has("tc-native-suppressed"));
  assert.ok(visit.classes.has("tc-native-suppressed"));
  assert.equal(news.classes.size, 0);
  assert.ok(links.classes.has("tc-native-suppressed"));
  assert.equal(ad.classes.size, 0);
  assert.ok(readSubscribe.classes.has("tc-forum-actions"));
});

test("last-visit text outside the board is removed without changing script text", () => {
  function textNode(textContent, inScript = false) {
    const node = { textContent };
    const classes = new Set();
    node.parentElement = {
      get textContent() { return node.textContent; },
      closest: () => inScript ? {} : null,
      querySelector: () => null,
      classList: { add: (name) => classes.add(name) },
    };
    node.classes = classes;
    return node;
  }
  const visit = textNode("\nWelcome back; your last visit was on Today at 07:18 pm\n");
  const script = textNode("Welcome back; your last visit was on Today at 07:18 pm", true);
  const unrelated = textNode("Welcome, jar");
  const nodes = [visit, script, unrelated];
  const walker = { nextNode() { this.currentNode = nodes.shift(); return !!this.currentNode; } };
  const document = { body: {}, createTreeWalker: () => walker, querySelectorAll: () => [] };
  const bannerStart = source.indexOf("  function suppressNativeVisitBanner() {");
  const bannerEnd = source.indexOf("\n  // Rebuild the native controls", bannerStart);
  vm.runInNewContext(source.slice(bannerStart, bannerEnd) + "\nsuppressNativeVisitBanner();", {
    document, NodeFilter: { SHOW_TEXT: 4 },
  });
  assert.equal(visit.textContent, "");
  assert.ok(visit.classes.has("tc-native-suppressed"));
  assert.equal(script.textContent, "Welcome back; your last visit was on Today at 07:18 pm");
  assert.equal(unrelated.textContent, "Welcome, jar");
});

test("empty native banner containers are hidden but news and advertising remain", () => {
  function banner(text, protectedContent = false, hiddenVisit = false) {
    const classes = new Set();
    const remaining = {
      textContent: hiddenVisit ? "Today at 07:18 pm" : text,
      querySelector: () => protectedContent ? {} : null,
      querySelectorAll: () => hiddenVisit ? [{ remove() { remaining.textContent = text; } }] : [],
    };
    return {
      classes, cloneNode: () => remaining,
      classList: { add: (name) => classes.add(name) },
    };
  }
  const empty = banner(" \n ");
  const removedVisit = banner("", false, true);
  const news = banner("Village gathering this weekend");
  const ad = banner("", true);
  const document = {
    body: {}, createTreeWalker: () => ({ nextNode: () => false }),
    querySelectorAll: () => [empty, removedVisit, news, ad],
  };
  const start = source.indexOf("  function suppressNativeVisitBanner() {");
  const end = source.indexOf("\n  // Rebuild the native controls", start);
  vm.runInNewContext(source.slice(start, end) + "\nsuppressNativeVisitBanner();", {
    document, NodeFilter: { SHOW_TEXT: 4 },
  });
  assert.ok(empty.classes.has("tc-native-suppressed"));
  assert.ok(removedVisit.classes.has("tc-native-suppressed"));
  assert.equal(news.classes.size, 0);
  assert.equal(ad.classes.size, 0);
});

test("moderation controls move together and remain associated with their original form", () => {
  const form = { id: "modform", getAttribute: () => null };
  const topicList = { previousElementSibling: null };
  form.contains = (node) => node === topicList;
  const field = (text) => ({
    textContent: text, value: "", title: "", form, attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
  });
  const select = field("Topic Moderation Options");
  select.options = [{ textContent: "Topic Moderation Options" }];
  const selected = field("With selected (1)");
  const selectAll = field("Select all");
  const submit = field("Go");
  const classes = new Set();
  const region = {
    parentElement: form,
    contains: () => false,
    querySelector: () => null,
    querySelectorAll: (selector) => selector === "input,select,textarea,button"
      ? [select, selected, submit] : [select, selected, selectAll, submit],
    classList: { add: (value) => classes.add(value) },
  };
  select.parentElement = region;
  let toolbar;
  topicList.after = (node) => { toolbar = node; };
  const board = {
    querySelector: (selector) => selector === "#topic-list" ? topicList : null,
    querySelectorAll(selector) {
      if (selector === "form") return [form];
      if (selector === "select") return [select];
      return [];
    },
    contains: () => false,
    append() {},
  };
  topicList.parentElement = board;
  const document = {
    createElement() {
      return {
        children: [],
        classList: { add() {} },
        append(node) { this.children.push(node); node.parentElement = this; },
      };
    },
  };
  vm.runInNewContext(arrange + "\narrangeForumControls();", { board, document });
  const group = toolbar.children[0];
  assert.equal(group.className, "tc-forum-toolbar__group");
  assert.equal(group.children[0], region);
  assert.ok(classes.has("tc-forum-moderation-controls"));
  for (const item of [select, selected, submit]) assert.equal(item.attributes.form, "modform");
});

test("standalone JCink moderation controls move without changing their actions", () => {
  const topicList = { previousElementSibling: null };
  const submitAction = () => "submit selected";
  const selectAction = () => "select all";
  const select = {
    form: null, name: "mod_options", title: "",
    options: [{ textContent: "Topic Moderation Options" }],
  };
  const submit = {
    form: null, name: "submit_modaction", value: "With Selected (0)", onclick: submitAction,
  };
  const selectAll = {
    form: null, name: "select_all_submit", value: "Select All", onclick: selectAction,
  };
  const region = {
    contains: () => false,
    querySelectorAll: () => [submit, selectAll],
  };
  select.parentElement = region;
  submit.parentElement = region;
  selectAll.parentElement = region;
  let toolbar;
  let hidden;
  topicList.after = (node) => { toolbar = node; };
  const readLink = { textContent: "Mark this forum as read", parentElement: null };
  const board = {
    querySelector: (selector) => selector === "#topic-list" ? topicList : null,
    querySelectorAll(selector) {
      if (selector === "select") return [select];
      if (selector === "a[href]") return [{ ...readLink, closest: () => null, querySelector: () => null, title: "" }];
      return [];
    },
    contains: () => false,
    append(node) { hidden = node; },
  };
  region.parentElement = board;
  topicList.parentElement = board;
  const document = {
    createElement() {
      return {
        children: [],
        classList: { add() {} },
        append(node) { this.children.push(node); node.parentElement = this; },
      };
    },
  };
  vm.runInNewContext(arrange + "\narrangeForumControls();", { board, document, console });
  const group = toolbar.children[0];
  assert.deepEqual(group.children, [select, submit, selectAll]);
  assert.equal(submit.onclick, submitAction);
  assert.equal(selectAll.onclick, selectAction);
  assert.equal(select.form, null);
  assert.equal(toolbar.className, "tc-forum-toolbar tc-forum-moderation-bar");
  assert.equal(hidden.className, "tc-native-suppressed");
  assert.equal(hidden.children[0].children[0].textContent, "Mark this forum as read");
});
