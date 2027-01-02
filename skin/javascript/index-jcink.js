/* JCINK SECTION: Board Wrapper - connect the index to the rendered board. */
(() => {
  const preview = document.getElementById("tc-index-preview");
  const board = document.getElementById("tc-index-board");
  const params = new URLSearchParams(location.search);
  const act = (params.get("act") || "").toLowerCase();
  const hasContentPage = [...params.keys()].some((key) => /^show/i.test(key) || key.toLowerCase() === "c");
  const isIndex = /\/(?:index\.php)?$/i.test(location.pathname)
    && !hasContentPage && (!act || act === "idx");
  if (!isIndex || !preview || !board) return;

  const boardStats = board.querySelector("#boardstats");
  if (!boardStats) {
    console.error("Custom index not shown: JCink board statistics were not found.");
    return;
  }
  if (!window.CSSScopeRule) {
    console.error("Custom index not shown: this browser does not support CSS @scope.");
    return;
  }

  const adSelector = [
    "iframe[src*='googlesyndication']", "iframe[src*='doubleclick']",
    "iframe[id*='google_ads']", "ins.adsbygoogle", "[id*='google_ads']",
    "script[src*='show_ads']", "script[src*='googlesyndication']",
  ].join(",");
  function suppressNative(element) {
    if (!element) return;
    if (element.querySelector(adSelector)
      || [...element.querySelectorAll("script")].some((script) => /google_ad_/.test(script.textContent))) {
      console.warn("Kept a native index section visible because it contains advertising.", element);
      return;
    }
    element.classList.add("tc-native-suppressed");
  }

  const rows = new Map();
  function collectForumRows(page) {
    page.querySelectorAll("tr.forum-row").forEach((row) => {
      const link = row.querySelector("a[href*='showforum=']");
      if (!link || row.cells.length < 5) return;
      const id = new URL(link.getAttribute("href"), location.href).searchParams.get("showforum");
      if (id) rows.set(id, row);
    });
  }
  collectForumRows(board);
  const visibleForums = new Set(
    [...board.querySelectorAll("a[href*='showforum=']")]
      .map((link) => new URL(link.href, location.href).searchParams.get("showforum"))
      .filter(Boolean)
  );
  const wantedLinks = new Map(
    [...preview.querySelectorAll('nav[aria-label="Wanted ad categories"] a[href*="showforum="]')]
      .map((link) => [new URL(link.href, location.href).searchParams.get("showforum"), link])
  );
  preview.querySelectorAll("a[href*='showforum=']").forEach((link) => {
    if (link.hasAttribute("data-tc-direct-link")) return;
    const id = new URL(link.href, location.href).searchParams.get("showforum");
    if (id && !visibleForums.has(id)) {
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.title = "This forum is not available to your account.";
    }
  });

  function fillRecent(card, id) {
    const row = rows.get(String(id));
    if (!card || !row) return;
    const last = row.cells[4];
    const links = [...last.querySelectorAll("a[href*='showtopic=']")];
    const topic = links.findLast((link) => link.textContent.trim());
    const poster = last.querySelector("a[href*='showuser=']");
    setActivityPersonalPhoto(card.querySelector(".recent-thread__avatar"), poster?.getAttribute("href"));
    const title = card.querySelector(".recent-thread__title");
    const meta = card.querySelector(".recent-thread__meta");
    const count = card.querySelector(".recent-thread__count");
    if (title && topic) title.replaceChildren(topic.cloneNode(true));
    if (title && !topic) title.textContent = "No recent thread yet";
    const posterName = poster ? poster.textContent.trim() : last.textContent.match(/By:\s*(.+)\s*$/i)?.[1]?.trim();
    if (meta) meta.textContent = posterName ? `By ${posterName}` : "No recent poster";
    const topics = Number(row.cells[2].textContent.trim().replace(/,/g, ""));
    const replies = Number(row.cells[3].textContent.trim().replace(/,/g, ""));
    if (count && Number.isFinite(topics) && Number.isFinite(replies)) {
      count.textContent = `${topics + replies} posts, ${topics} threads`;
    }
  }
  preview.querySelectorAll(".locations__panel").forEach((panel) => {
    const link = panel.querySelector("a.locations__subtitle[href*='showforum=']");
    if (link) fillRecent(panel.querySelector(".recent-thread"), new URL(link.href).searchParams.get("showforum"));
  });
  const characterCards = preview.querySelectorAll('[aria-label="Recent character threads"] .recent-thread');
  const questCards = preview.querySelectorAll('[aria-label="Recent notice board threads"] .recent-thread');
  function fillIndexCards() {
    fillRecent(preview.querySelector(".announcements .recent-thread"), 52);
    fillRecent(characterCards[0], 3);
    fillRecent(characterCards[1], 46);
    const journal = [...rows.entries()].find(([, row]) =>
      /^journals?$/i.test(row.cells[1].querySelector(".forum-row__name, b")?.textContent.trim() || ""));
    if (journal) fillRecent(characterCards[2], journal[0]);
    [19, 20, 21].forEach((id, i) => fillRecent(questCards[i], id));
  }
  let wantedCategoriesRequested = false;
  function loadWantedCategories() {
    if (wantedCategoriesRequested || (!visibleForums.has("46") && !rows.has("46"))) return;
    wantedCategoriesRequested = true;
    const url = new URL("index.php?showforum=46", location.href);
    fetch(url.href, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const page = new DOMParser().parseFromString(await response.text(), "text/html");
        for (const row of page.querySelectorAll("tr.forum-row")) {
          const nativeLink = row.cells[1]?.querySelector("a.tooltip[href]");
          if (!nativeLink) continue;
          const target = new URL(nativeLink.getAttribute("href"), url);
          const link = target.origin === location.origin && wantedLinks.get(target.searchParams.get("showforum"));
          if (!link) continue;
          link.href = target.href;
          link.removeAttribute("aria-disabled");
          link.removeAttribute("title");
        }
      })
      .catch((error) => console.warn("Could not load wanted ad categories:", error));
  }
  fillIndexCards();
  loadWantedCategories();
  if (visibleForums.has("52") && !rows.has("52")) {
    const url = new URL("index.php?showforum=52", location.href);
    fetch(url.href, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const page = new DOMParser().parseFromString(await response.text(), "text/html");
        const row = page.querySelector("#topic-list .topic-row");
        if (!row) return;
        const topic = row.querySelector(".tc-thread__main h3 a[href*='showtopic=']");
        const poster = row.querySelector(".tc-thread__latest a[href*='showuser=']");
        const card = preview.querySelector(".announcements .recent-thread");
        if (!card || !topic) throw new Error("Recent update topic was not found.");
        card.querySelector(".recent-thread__title").replaceChildren(topic.cloneNode(true));
        card.querySelector(".recent-thread__meta").textContent = poster?.textContent.trim()
          ? `By ${poster.textContent.trim()}` : "No recent poster";
        setActivityPersonalPhoto(card.querySelector(".recent-thread__avatar"), poster?.getAttribute("href"));
      })
      .catch((error) => console.warn("Could not load recent updates:", error));
  }
  for (const [parentId, missing] of [
    ["5", () => !rows.has("46") || ![...rows.values()].some((row) =>
      /^journals?$/i.test(row.cells[1].querySelector(".forum-row__name, b")?.textContent.trim() || ""))],
    ["18", () => [19, 20, 21].some((id) => !rows.has(String(id)))],
  ]) {
    if (!visibleForums.has(parentId) || !missing()) continue;
    const url = new URL(`index.php?showforum=${parentId}`, location.href);
    fetch(url.href, { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        collectForumRows(new DOMParser().parseFromString(await response.text(), "text/html"));
        fillIndexCards();
        loadWantedCategories();
      })
      .catch((error) => console.warn(`Could not load index forum cards from forum ${parentId}:`, error));
  }

  fillBoardFooter(boardStats, preview);
  fillVisibleThreadTotal(board, preview);
  moveBoardCopyright(preview);
  loadRecentFooterTopic(preview);

  const userLinks = document.getElementById("userlinks");
  function findNativeLink(container, act, code) {
    return [...(container?.querySelectorAll("a[href]") || [])].find((link) => {
      const url = new URL(link.href, location.href);
      const params = new URLSearchParams([...url.searchParams].map(([key, value]) => [key.toLowerCase(), value]));
      return (params.get("act") || "").toLowerCase() === act
        && (!code || (params.get("code") || "").toLowerCase() === code);
    });
  }
  function connectIndicator(selector, nativeLink, name, countPattern) {
    const indicator = preview.querySelector(selector);
    if (!indicator || !nativeLink) return;
    function updateIndicator() {
      const count = nativeLink.textContent.match(countPattern);
      const unread = count ? Number((count[1] || count[2]).replace(/,/g, "")) : null;
      const label = unread === null ? name : `${name}: ${unread} unread`;
      indicator.href = nativeLink.href;
      indicator.removeAttribute("aria-disabled");
      indicator.classList.toggle("has-alerts", unread > 0);
      indicator.setAttribute("aria-label", label);
      indicator.title = label;
    }
    updateIndicator();
    new MutationObserver(updateIndicator).observe(nativeLink, {
      childList: true, characterData: true, subtree: true, attributes: true,
      attributeFilter: ["href"],
    });
  }
  connectIndicator(
    "[data-tc-notifications]", findNativeLink(document.getElementById("submenu"), "usercp", "alerts"),
    "Notifications", /(?:\(\s*([\d,]+)\s*\)|([\d,]+)\s+(?:new\s+|unread\s+)?alerts?)/i,
  );
  connectIndicator(
    "[data-tc-messages]", findNativeLink(userLinks, "msg"),
    "Messages", /(?:\(\s*([\d,]+)\s*\)|([\d,]+)\s+(?:new|unread)\s+(?:private\s+)?messages?)/i,
  );

  const logout = userLinks && [...userLinks.querySelectorAll("a[href]")]
    .find((link) => /log\s*out/i.test(link.textContent));
  if (logout) {
    const navLogout = preview.querySelector("[data-tc-nav-logout]");
    if (navLogout) {
      navLogout.href = logout.href;
      navLogout.hidden = false;
    }
    preview.querySelectorAll(".site-menu a[data-tc-login]").forEach((link) => {
      link.href = logout.href;
      link.textContent = "Log out";
    });
    preview.querySelectorAll("a[data-tc-register]").forEach((link) => { link.hidden = true; });
    showSignedInHeader(preview, userLinks);
  }

  document.documentElement.classList.add("tc-index-active");
  preview.hidden = false;
  [
    document.getElementById("logo"), document.getElementById("logostrip"),
    document.getElementById("submenu"), userLinks, document.getElementById("navi"),
    document.getElementById("tc-shoutbox-output"),
    ...board.querySelectorAll(":scope > .category, :scope > .newstext, :scope > .cat-lb, :scope > #quick-login, :scope > .toplinks, :scope > #boardstats, :scope > #delcookiesrow, :scope > br"),
  ].forEach(suppressNative);
})();
