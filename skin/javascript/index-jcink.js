/* JCINK SECTION: Board Wrapper - connect the index to the rendered board. */
(() => {
  const preview = document.getElementById("tc-index-preview");
  const board = document.getElementById("tc-index-board");
  const params = new URLSearchParams(location.search);
  const act = (params.get("act") || "").toLowerCase();
  const hasContentPage = [...params.keys()].some((key) => /^show/i.test(key));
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
  board.querySelectorAll("tr.forum-row").forEach((row) => {
    const link = row.querySelector("a[href*='showforum=']");
    if (!link || row.cells.length < 5) return;
    const id = new URL(link.href, location.href).searchParams.get("showforum");
    if (id) rows.set(id, row);
  });
  const visibleForums = new Set(
    [...board.querySelectorAll("a[href*='showforum=']")]
      .map((link) => new URL(link.href, location.href).searchParams.get("showforum"))
      .filter(Boolean)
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
  fillRecent(preview.querySelector(".recent-threads .recent-thread"), 3);

  const onlineCounts = boardStats.querySelectorAll("#activeusers-stats b");
  const caption = preview.querySelector(".board-footer__caption");
  if (caption && onlineCounts.length >= 3) {
    const guests = onlineCounts[0].textContent.trim();
    const members = onlineCounts[1].textContent.trim();
    const anonymous = onlineCounts[2].textContent.trim();
    caption.textContent = `${members} members · ${guests} guests · ${anonymous} anonymous`;
  }
  const online = boardStats.querySelector(".thin");
  const onlineAvatars = preview.querySelector("[data-tc-online-avatars]");
  if (online && onlineAvatars) {
    const placeholder = onlineAvatars.querySelector("img")?.src;
    const avatars = [...online.querySelectorAll("a[href*='showuser=']")].flatMap((member) => {
      const nameContent = member.cloneNode(true);
      nameContent.querySelectorAll("img").forEach((image) => image.remove());
      const name = nameContent.textContent.trim();
      if (!name) return [];
      const avatar = document.createElement("a");
      avatar.href = member.href;
      avatar.title = name;
      avatar.setAttribute("aria-label", name);
      const photo = document.createElement("img");
      const memberPhoto = member.querySelector("img[src]");
      photo.src = memberPhoto?.getAttribute("src") ? memberPhoto.src : placeholder;
      photo.alt = "";
      avatar.append(photo);
      return [avatar];
    });
    onlineAvatars.replaceChildren(...avatars);
  }
  const todayTarget = preview.querySelector("[data-tc-online-today]");
  const todayLinks = boardStats.querySelectorAll("#mot a[href*='showuser=']");
  if (todayTarget && todayLinks.length) {
    todayTarget.replaceChildren(...[...todayLinks].flatMap((link, index) =>
      index ? [document.createTextNode(", "), link.cloneNode(true)] : [link.cloneNode(true)]));
  }
  const statsText = boardStats.textContent.replace(/\s+/g, " ");
  const posts = statsText.match(/made a total of\s*([\d,]+)\s*posts/i);
  const members = statsText.match(/we have\s*([\d,]+)\s*registered members/i);
  const postsTarget = preview.querySelector("[data-tc-total-posts]");
  const membersTarget = preview.querySelector("[data-tc-total-members]");
  if (posts && postsTarget) postsTarget.textContent = `${posts[1]} posts`;
  if (members && membersTarget) membersTarget.textContent = `${members[1]} members`;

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
    preview.querySelectorAll("a[data-tc-login]").forEach((link) => {
      link.href = logout.href;
      link.textContent = "Log out";
    });
    preview.querySelectorAll("a[data-tc-register]").forEach((link) => { link.hidden = true; });
    preview.querySelector("#login-heading").textContent = "Welcome back";
    preview.querySelector("#login-note").textContent = "You are signed in.";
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
