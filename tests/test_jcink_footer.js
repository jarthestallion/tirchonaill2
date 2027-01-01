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

test("signed-in header uses the member name and hides its login buttons", () => {
  const { context } = setup();
  const heading = { classList: { add() {} } };
  const actions = {};
  const note = {};
  const root = { querySelector: (selector) => ({
    "#login-heading": heading, ".login-panel__actions": actions, "#login-note": note,
  })[selector] };
  const userLinks = { querySelectorAll: () => [
    { href: "https://forum.example/index.php?showuser=5", textContent: " Maeve " },
  ] };
  context.showSignedInHeader(root, userLinks);
  assert.equal(heading.textContent, "Welcome, Maeve");
  assert.equal(actions.hidden, true);
});
