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

test("thread total includes unique listed subforums", async () => {
  const { context, footer, target } = setup({ 1: [forum("2", "3"), forum("3", "7")] });
  const index = { querySelectorAll: () => [forum("1", "12", ["2", "3"]), forum("3", "7")] };
  await context.fillVisibleThreadTotal(index, footer);
  assert.equal(target.textContent, "22 visible threads");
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
  assert.equal(target.textContent, "12 visible threads");
});

test("signed-in header uses the member name and adds one control panel pill below it", () => {
  const { context } = setup();
  let controlPanel;
  const accountClasses = new Set();
  const heading = {
    classList: { add() {} },
    parentElement: { classList: { add: (name) => accountClasses.add(name) } },
    insertAdjacentElement(position, element) {
      assert.equal(position, "afterend");
      assert.equal(controlPanel, undefined);
      controlPanel = element;
    },
  };
  context.document = { createElement(tag) { assert.equal(tag, "a"); return {}; } };
  const actions = {};
  const note = {};
  const root = { querySelector: (selector) => ({
    "#login-heading": heading, ".login-panel__actions": actions, "#login-note": note,
    ".login-panel__control-panel": controlPanel,
  })[selector] };
  const userLinks = { querySelectorAll: () => [
    { href: "https://forum.example/index.php?showuser=5", textContent: " Maeve " },
  ] };
  context.showSignedInHeader(root, userLinks);
  assert.equal(heading.textContent, "Welcome, Maeve");
  assert.equal(actions.hidden, true);
  assert.ok(accountClasses.has("login-panel__account"));
  assert.equal(controlPanel.textContent, "User Control Panel");
  assert.equal(controlPanel.href, "index.php?act=UserCP&CODE=00");
  assert.equal(controlPanel.className, "login-panel__control-panel");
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
  const footer = { querySelector: (selector) => ({
    ".board-footer__latest p": panel,
    "[data-tc-recent-list]": list,
    "[data-tc-recent-prev]": previous,
    "[data-tc-recent-next]": next,
  })[selector] };
  const rows = Array.from({ length: 6 }, (_, index) => {
    const link = { getAttribute: () => `?showtopic=${index + 1}`, textContent: `Topic ${index + 1}` };
    const cells = Array.from({ length: 10 }, () => ({}));
    cells[2] = { querySelectorAll: () => [link] };
    cells[9] = { querySelectorAll: () => [{ textContent: "Maeve" }], childNodes: [{ nodeType: 3, textContent: "Today" }] };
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
  context.loadRecentFooterTopic(footer);
  await new Promise(setImmediate);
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
