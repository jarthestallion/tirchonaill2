const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const source = fs.readFileSync(path.join(__dirname, "../skin/javascript/board-footer.js"), "utf8");
const headerSource = fs.readFileSync(path.join(__dirname, "../skin/javascript/account-header.js"), "utf8");

function forum(id, count, children = []) {
  const link = (id) => ({ getAttribute: () => `index.php?showforum=${id}` });
  return {
    cells: [
      {},
      {
        querySelector: () => link(id),
        querySelectorAll: () => [link(id), ...children.map(link)],
      },
      { textContent: count },
      {}, {},
    ],
  };
}

function setup(pages = {}) {
  const target = { textContent: "" };
  const footer = { querySelector: (selector) => selector === "[data-tc-total-threads]" ? target : null };
  const context = {
    URL,
    location: new URL("https://forum.example/index.php"),
    console: { warn() {} },
    fetch: async (url) => ({ ok: true, text: async () => url }),
    DOMParser: class {
      parseFromString(url) {
        return { querySelectorAll: () => pages[new URL(url).searchParams.get("showforum")] || [] };
      }
    },
  };
  vm.createContext(context);
  vm.runInContext(source + "\n" + headerSource, context);
  return { context, footer, target };
}

test("activity portraits use the poster's current personal photo and reuse profile requests", async () => {
  let requests = 0;
  const context = {
    URL, location: new URL("https://forum.example/index.php"),
    fetch: async (url, options) => {
      requests++;
      assert.equal(url, "https://forum.example/index.php?showuser=5");
      assert.equal(options.cache, "no-store");
      return { ok: true, url, text: async () => "" };
    },
    DOMParser: class {
      parseFromString() {
        return { querySelector: () => ({ querySelector: () => ({ getAttribute: () => "/photos/five.jpg" }) }) };
      }
    },
    document: { createElement: () => ({ addEventListener() {} }) },
    console: { warn() {} },
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  const avatar = () => ({ dataset: {}, replaceChildren(...children) { this.children = children; } });
  const first = avatar(), second = avatar();
  context.setActivityPersonalPhoto(first, "?showuser=5");
  context.setActivityPersonalPhoto(second, "?showuser=5");
  await new Promise(setImmediate);
  assert.equal(requests, 1);
  assert.equal(first.children[0].src, "https://forum.example/photos/five.jpg");
  assert.equal(second.children[0].src, "https://forum.example/photos/five.jpg");
  context.setActivityPersonalPhoto(first, "https://other.example/index.php?showuser=9");
  assert.equal(first.children.length, 0);
  assert.equal(requests, 1);
});

test("activity portraits do not show a stale poster when the card changes", async () => {
  let resolveFirst;
  const context = {
    URL, location: new URL("https://forum.example/index.php"),
    fetch: (url) => new URL(url).searchParams.get("showuser") === "1"
      ? new Promise((resolve) => { resolveFirst = resolve; })
      : Promise.resolve({ ok: true, url, text: async () => "2" }),
    DOMParser: class {
      parseFromString(id) {
        return { querySelector: () => ({ querySelector: () => ({ getAttribute: () => `/photo-${id}.jpg` }) }) };
      }
    },
    document: { createElement: () => ({ addEventListener() {} }) },
    console: { warn() {} },
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  const avatar = { dataset: {}, replaceChildren(...children) { this.children = children; } };
  context.setActivityPersonalPhoto(avatar, "?showuser=1");
  context.setActivityPersonalPhoto(avatar, "?showuser=2");
  await new Promise(setImmediate);
  resolveFirst({ ok: true, url: "https://forum.example/index.php?showuser=1", text: async () => "1" });
  await new Promise(setImmediate);
  assert.equal(avatar.children[0].src, "https://forum.example/photo-2.jpg");
});

test("thread total includes unique listed subforums", async () => {
  const { context, footer, target } = setup({ 1: [forum("2", "3"), forum("3", "7")] });
  const index = { querySelectorAll: () => [forum("1", "12", ["2", "3"]), forum("3", "7")] };
  await context.fillVisibleThreadTotal(index, footer);
  assert.equal(target.textContent, "22 threads");
});

test("missing listed subforum counts do not produce a partial total", async () => {
  const { context, footer, target } = setup();
  await context.fillVisibleThreadTotal({ querySelectorAll: () => [forum("1", "12", ["2"])] }, footer);
  assert.equal(target.textContent, "Thread total unavailable");
});

test("redirect rows are not counted as forums or treated as missing counts", async () => {
  const redirect = forum("2", "-");
  redirect.cells[4] = { textContent: "Redirected Hits: 3" };
  const { context, footer, target } = setup({ 1: [redirect] });
  await context.fillVisibleThreadTotal({ querySelectorAll: () => [forum("1", "12", ["2"]), redirect] }, footer);
  assert.equal(target.textContent, "12 threads");
});

test("signed-in header reveals navigation UCP and links both photos to the member profile", () => {
  const { context } = setup();
  const controlPanel = { hidden: true };
  const accountClasses = new Set();
  const heading = {
    classList: { add() {} },
    parentElement: { classList: { add: (name) => accountClasses.add(name) } },
    replaceChildren(...children) { this.children = children; },
  };
  context.document = {
    createElement: (tag) => ({ tag }),
    createTextNode: (textContent) => ({ textContent }),
  };
  const actions = {};
  const note = {};
  const photos = Array.from({ length: 2 }, () => ({
    attributes: { "aria-disabled": "true" },
    removeAttribute(name) { delete this.attributes[name]; },
    setAttribute(name, value) { this.attributes[name] = value; },
  }));
  const root = { querySelector: (selector) => ({
    "#login-heading": heading, ".login-panel__actions": actions, "#login-note": note,
    "[data-tc-nav-ucp]": controlPanel,
  })[selector], querySelectorAll(selector) {
    assert.equal(selector, ".login-panel__portrait, .site-menu__profile");
    return photos;
  } };
  const userLinks = { querySelectorAll: () => [
    { href: "https://forum.example/index.php?showuser=5", textContent: " Maeve " },
  ] };
  context.showSignedInHeader(root, userLinks);
  assert.equal(heading.children[0].textContent, "Welcome,");
  assert.equal(heading.children[1].tag, "br");
  assert.equal(heading.children[2].textContent, "Maeve");
  assert.equal(heading.children[2].tag, "a");
  assert.equal(heading.children[2].href, "https://forum.example/index.php?showuser=5");
  assert.equal(heading.title, "Welcome, Maeve");
  assert.equal(actions.hidden, true);
  assert.ok(accountClasses.has("login-panel__account"));
  assert.equal(controlPanel.hidden, false);
  for (const photo of photos) {
    assert.equal(photo.href, "https://forum.example/index.php?showuser=5");
    assert.equal(photo.attributes["aria-label"], "View Maeve's profile");
    assert.equal(photo.attributes["aria-disabled"], undefined);
  }
  context.showSignedInHeader(root, userLinks);
});

test("recent threads show four results and the arrows navigate without wrapping", async () => {
  function element() {
    return {
      children: [], disabled: true, listeners: {},
      append(...nodes) { this.children.push(...nodes); },
      replaceChildren(...nodes) { this.children = nodes; },
      addEventListener(type, handler) { this.listeners[type] = handler; },
    };
  }
  const panel = element();
  const list = element();
  const previous = element();
  const next = element();
  const avatar = element();
  const footer = { querySelector: (selector) => ({
    ".board-footer__latest p": panel,
    ".board-footer__latest .recent-thread__avatar": avatar,
    "[data-tc-recent-list]": list,
    "[data-tc-recent-prev]": previous,
    "[data-tc-recent-next]": next,
  })[selector] };
  const rows = Array.from({ length: 6 }, (_, index) => {
    const link = { getAttribute: () => `?showtopic=${index + 1}`, textContent: `Topic ${index + 1}` };
    const cells = Array.from({ length: index % 2 ? 10 : 8 }, () => ({}));
    cells[2] = { querySelectorAll: () => [link] };
    cells[cells.length - 1] = {
      querySelectorAll: () => [{ textContent: "Maeve" }],
      querySelector: () => ({ getAttribute: () => "?showuser=5" }),
      childNodes: [{ nodeType: 3, textContent: "Today" }],
    };
    return { cells };
  });
  let request;
  const context = {
    URL, URLSearchParams,
    location: new URL("https://forum.example/index.php"),
    Node: { TEXT_NODE: 3 },
    document: { createElement: element, createTextNode: (text) => ({ textContent: text }) },
    DOMParser: class { parseFromString() { return { querySelectorAll: () => rows }; } },
    fetch: async (url, options) => {
      request = { url, options };
      return { ok: true, text: async () => "" };
    },
    console: { warn() {} },
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  let photo;
  context.setActivityPersonalPhoto = (...args) => { photo = args; };
  context.loadRecentFooterTopic(footer);
  await new Promise(setImmediate);
  assert.deepEqual(photo, [avatar, "?showuser=5"]);
  assert.equal(request.options.method, "POST");
  assert.equal(request.options.body.get("st_day"), "s7");
  assert.equal(request.options.body.get("end_day"), "e0");
  const titles = () => Array.from(list.children, (card) => card.children[0].children[0].children[0].textContent);
  assert.deepEqual(titles(), ["Topic 1", "Topic 2", "Topic 3", "Topic 4"]);
  assert.equal(previous.disabled, true);
  assert.equal(next.disabled, false);
  next.listeners.click();
  next.listeners.click();
  assert.deepEqual(titles(), ["Topic 3", "Topic 4", "Topic 5", "Topic 6"]);
  assert.equal(next.disabled, true);
  previous.listeners.click();
  assert.deepEqual(titles(), ["Topic 2", "Topic 3", "Topic 4", "Topic 5"]);
});

for (const empty of [true, false]) {
  test(`recent activity ${empty ? "recognizes a native empty result" : "does not mistake script text for an empty result"}`, async () => {
    const panel = {};
    const list = {};
    const footer = { querySelector: (selector) => ({
      ".board-footer__latest p": panel,
      "[data-tc-recent-list]": list,
      "[data-tc-recent-prev]": {},
      "[data-tc-recent-next]": {},
    })[selector] };
    const message = "There were no active topics during those date ranges";
    const results = {
      textContent: empty ? message : `Unrecognized results; script contains ${message}`,
      querySelectorAll(selector) {
        assert.equal(selector, "script,style");
        return [{ remove() { results.textContent = empty ? message : "Unrecognized results"; } }];
      },
    };
    const context = {
      URL, URLSearchParams, location: new URL("https://forum.example/index.php"),
      fetch: async () => ({ ok: true, text: async () => "" }),
      DOMParser: class {
        parseFromString() {
          return { querySelectorAll: () => [], querySelector: () => ({ cloneNode: () => results }) };
        }
      },
      console: { warn() {} },
    };
    vm.createContext(context);
    vm.runInContext(source, context);
    context.loadRecentFooterTopic(footer);
    await new Promise(setImmediate);
    const expected = empty ? "No active threads in the last week" : "Recent thread activity unavailable";
    assert.equal(panel.textContent, expected);
    assert.equal(list.textContent, expected);
  });
}
