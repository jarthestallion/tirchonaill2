/* JCINK SECTION: Board Wrapper - native page presentation and content options. */
(() => {
  function isNativeUtilityPage(params, act) {
    const pageKeys = [...params.keys()].map((key) => key.toLowerCase());
    return !pageKeys.some((key) => ["showuser", "showtopic", "showforum", "c"].includes(key))
      && !["post", "members", "online", "calendar", "search", "stats"].includes(act);
  }

  const board = document.getElementById("tc-index-board");
  const index = document.getElementById("tc-index-preview");
  if (!board || !index) {
    console.error("Tir Chonaill page shell could not find the native board output.");
    return;
  }
  const params = new URLSearchParams(location.search);
  const act = (params.get("act") || "").toLowerCase();
  const code = (params.get("CODE") || "").toLowerCase();
  const isIndex = /\/(?:index\.php)?$/i.test(location.pathname)
    && ![...params.keys()].some((key) => /^show/i.test(key) || key.toLowerCase() === "c")
    && (!act || act === "idx");
  suppressNativeVisitBanner();
  suppressCookieRows();

  if (!isIndex) {
    const searchForm = act === "search" && [...board.querySelectorAll("form")].find((form) =>
      [...form.elements].some((control) => control.name === "keywords")
      && [...form.elements].some((control) => control.tagName === "SELECT" && control.multiple));
    const shell = document.createElement("div");
    shell.id = "tc-live-shell";
    shell.className = "tc-preview";
    const scene = document.createElement("main");
    scene.className = "scene";
    for (const selector of [".image-filter-definitions", ".site-nav"]) {
      const node = index.querySelector(selector);
      if (node) shell.append(node);
    }
    for (const selector of [".header-background", ".scene-wordmark", ".login-panel", ".header-figure"]) {
      const node = index.querySelector(selector);
      if (node) scene.append(node);
    }
    const panel = document.createElement("section");
    panel.className = "forum-display tc-live-content";
    if (isNativeUtilityPage(params, act)) panel.classList.add("tc-native-utility");
    const inner = document.createElement("div");
    inner.className = "forum-display__inner";
    const pill = document.createElement("p");
    pill.className = "forum-display__pill";
    let title = "Tir Chonaill";
    if (params.has("showuser")) title = "Viewing Profile";
    else if (params.has("showtopic")) { title = "Viewing Thread"; panel.classList.add("thread-display"); }
    else if (act === "post") { title = "Writing a Post"; panel.classList.add("tc-native-posting"); }
    else if (params.has("showforum")) { title = "Viewing Forum"; panel.classList.add("tc-forum-page"); }
    else if ([...params.keys()].some((key) => key.toLowerCase() === "c")) { title = "Viewing Category"; panel.classList.add("tc-category-page"); }
    else if (act === "members") title = params.get("sort_key") === "posts" ? "Top Posters" : "Member List";
    else if (act === "online") title = "Recent Clicks";
    else if (act === "calendar") title = "Calendar";
    else if (act === "store") { title = "The Site Shop"; panel.classList.add("tc-shop-page"); }
    else if (act === "search") title = code === "getactive" ? "Active Threads" : code === "getnew" ? "Recent Topics" : "Search";
    else if (act === "stats") title = "Top Posters";
    pill.textContent = title;
    inner.append(pill);
    if (!searchForm && ["online", "members", "stats", "search"].includes(act)) {
      const nav = document.createElement("nav");
      nav.className = "tc-activity-nav";
      nav.setAttribute("aria-label", "Activity pages");
      for (const [label, url] of [
        ["Recent Clicks", "index.php?act=Online&CODE=listall&sort_key=click"],
        ["Active Threads", "index.php?act=Search&CODE=getactive"],
        ["Recent Topics", "index.php?act=Search&CODE=getnew"],
        ["Top Posters", "index.php?act=Members&max_results=10&sort_key=posts&sort_order=desc"],
      ]) {
        const link = document.createElement("a");
        link.href = url;
        link.textContent = label;
        nav.append(link);
      }
      inner.append(nav);
    }
    const navi = document.getElementById("navi");
    if (navi) {
      const list = document.createElement("ol");
      const walker = document.createTreeWalker(navi.querySelector("#navstrip") || navi, NodeFilter.SHOW_TEXT);
      const seen = new Set();
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.parentElement.closest("script,style")) continue;
        const link = node.parentElement.closest("a[href]");
        const text = (link || node).textContent.replace(/^[\s»›>→|:-]+|[\s»›>→|:-]+$/g, "");
        if (!text || (link && seen.has(link))) continue;
        const item = document.createElement("li");
        const label = document.createElement(link ? "a" : "span");
        if (link) { seen.add(link); label.href = link.href; }
        label.textContent = act === "store" && /^store$/i.test(text) ? "The Site Shop" : text;
        item.append(label);
        list.append(item);
      }
      if (list.children.length) {
        const crumbs = document.createElement("nav");
        crumbs.className = "forum-display__breadcrumbs";
        crumbs.setAttribute("aria-label", "Breadcrumb");
        crumbs.append(list);
        inner.append(crumbs);
        navi.classList.add("tc-native-suppressed");
      } else inner.append(navi);
    }
    board.classList.add("tc-native-content");
    if (act === "store") arrangeNativeShop();
    if (searchForm && arrangeNativeSearchForm(searchForm)) {
      panel.className = "search-display tc-native-search";
      inner.className = "search-display__inner";
      pill.className = "search-display__pill";
      pill.textContent = "Search form";
      inner.querySelector(".forum-display__breadcrumbs")?.classList.add("search-display__breadcrumbs");
    }
    arrangeNativeForumCards();
    arrangeSubforumPills();
    arrangeNativeCategoryHeadings();
    suppressNativeForumExtras();
    index.before(shell);
    inner.append(board);
    panel.append(inner);
    scene.append(panel);

    // JCink only prints board statistics on the index, so other pages read them from there.
    const footer = index.querySelector(".board-footer");
    if (footer) {
      moveBoardCopyright(footer);
      loadRecentFooterTopic(footer);
      const wrap = document.createElement("div");
      wrap.className = "page-continuation tc-page-footer";
      wrap.append(footer);
      scene.append(wrap);
      fetch(new URL("index.php?act=idx", location.href).href, { credentials: "same-origin" })
        .then(async (response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const indexPage = new DOMParser().parseFromString(await response.text(), "text/html");
          const stats = indexPage.querySelector("#boardstats");
          if (!stats) throw new Error("No board statistics on the index.");
          fillBoardFooter(stats, footer);
          fillVisibleThreadTotal(indexPage.querySelector("#tc-index-board") || indexPage, footer);
        })
        .catch((error) => console.warn("Could not load board statistics:", error));
    }
    shell.append(scene);
    index.remove();
    document.documentElement.classList.add("tc-pages-active");
    if (params.has("showforum")) {
      const topicList = board.querySelector("#topic-list");
      const nativeTitle = topicList?.querySelector(".maintitle");
      const forumId = params.get("showforum");
      const locationPanel = [...index.querySelectorAll(".locations__panel")].find((item) => {
        const link = item.querySelector(".locations__subtitle[href]");
        return link && new URL(link.href, location.href).searchParams.get("showforum") === forumId;
      });
      const breadcrumbLink = [...(navi?.querySelectorAll("a[href]") || [])].reverse().find((link) =>
        new URL(link.href, location.href).searchParams.get("showforum") === forumId);
      const name = locationPanel?.querySelector("h3")?.textContent.trim()
        || nativeTitle?.textContent.trim()
        || breadcrumbLink?.textContent.trim()
        || inner.querySelector(".forum-display__breadcrumbs li:last-child")?.textContent.trim();
      if (name) {
        const intro = document.createElement("header");
        intro.className = "forum-display__intro " + (nativeTitle ? "tc-forum-intro" : "tc-forum-category-intro");
        const heading = createForumHeading(name);
        const description = document.createElement("div");
        description.className = "tc-forum-description";
        intro.append(heading, description);
        inner.insertBefore(intro, board);

        // Forum descriptions are exposed on parent listing rows, not topic-list templates.
        const urls = [...(navi?.querySelectorAll("a[href]") || [])].reverse()
          .map((link) => new URL(link.href, location.href))
          .filter((url) => url.origin === location.origin
            && /\/(?:index\.php)?$/i.test(url.pathname)
            && ![...url.searchParams.keys()].some((key) => key.toLowerCase() === "act")
            && url.searchParams.get("showforum") !== forumId);
        urls.push(new URL("index.php", location.href));
        (async () => {
          for (const url of new Map(urls.map((item) => [item.href, item])).values()) {
            try {
              const response = await fetch(url.href, { credentials: "same-origin" });
              if (!response.ok) {
                console.warn("Could not load a forum listing:", response.status, url.href);
                continue;
              }
              const page = new DOMParser().parseFromString(await response.text(), "text/html");
              const row = [...page.querySelectorAll("tr.forum-row")].find((item) => {
                const link = item.querySelector("a.tooltip[href]");
                return link && new URL(link.getAttribute("href"), url).searchParams.get("showforum") === forumId;
              });
              const source = row?.querySelector(".forum-desc");
              if (source) {
                description.replaceChildren(...[...source.childNodes].map((node) => node.cloneNode(true)));
                return;
              }
            } catch (error) {
              console.warn("Could not read a forum listing:", url.href, error);
            }
          }
          console.warn("Forum description was not found in an accessible listing.", forumId);
        })();
      } else {
        console.warn("Could not find the native forum name for its heading.", forumId);
      }

      const newTopic = [...board.querySelectorAll("a[href]")].find((link) =>
        /new\s+topic/i.test(link.textContent + " " + (link.querySelector("img")?.alt || "") + " " + link.title));
      if (newTopic && nativeTitle) {
        newTopic.classList.add("forum-display__new-topic");
        newTopic.replaceChildren(document.createTextNode("New Topic"));
        nativeTitle.append(newTopic);
      }
    }
    const toggle = shell.querySelector(".site-nav__toggle");
    const menu = shell.querySelector(".site-menu");
    const close = shell.querySelector(".site-menu__close");
    function closeMenu() {
      if (menu && toggle) {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    }
    if (toggle && menu) toggle.addEventListener("click", () => {
      menu.hidden = !menu.hidden;
      toggle.setAttribute("aria-expanded", String(!menu.hidden));
    });
    if (close) close.addEventListener("click", closeMenu);
    if (menu) menu.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      if (link.getAttribute("aria-disabled") === "true") event.preventDefault();
      closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu && !menu.hidden) {
        closeMenu();
        toggle?.focus();
      }
    });
    const logout = [...document.querySelectorAll("#userlinks a[href]")]
      .find((link) => /log\s*out/i.test(link.textContent));
    if (logout) {
      shell.querySelectorAll(".site-menu [data-tc-login]").forEach((link) => {
        link.href = logout.href;
        link.textContent = "Log out";
      });
      shell.querySelectorAll("[data-tc-register]").forEach((link) => { link.hidden = true; });
      const navLogout = shell.querySelector("[data-tc-nav-logout]");
      if (navLogout) { navLogout.href = logout.href; navLogout.hidden = false; }
      showSignedInHeader(shell, document.getElementById("userlinks"));
    }

    // The native bars are hidden below, so keep their alert and message links reachable.
    for (const [selector, bar, wanted] of [
      ["[data-tc-notifications]", "#submenu", "usercp"],
      ["[data-tc-messages]", "#userlinks", "msg"],
    ]) {
      const native = [...document.querySelectorAll(bar + " a[href]")].find((link) => {
        const query = new URL(link.href).searchParams;
        return (query.get("act") || "").toLowerCase() === wanted
          && (wanted !== "usercp" || (query.get("CODE") || query.get("code") || "").toLowerCase() === "alerts");
      });
      const indicator = shell.querySelector(selector);
      if (!native || !indicator) continue;
      indicator.href = native.href;
      indicator.removeAttribute("aria-disabled");
      indicator.setAttribute("aria-label", native.textContent.trim());
      indicator.title = native.textContent.trim();
      indicator.classList.toggle("has-alerts", /[1-9]/.test(native.textContent));
    }

    for (const id of ["logostrip", "submenu", "userlinks", "tc-shoutbox-output"]) {
      const node = document.getElementById(id);
      // Hosting advertising must stay visible.
      if (node && !node.querySelector("ins.adsbygoogle,[id*='google_ads'],iframe[src*='googlesyndication'],iframe[src*='doubleclick']")) {
        node.classList.add("tc-native-suppressed");
      }
    }

    // JCink prints the topic icon legend itself, so find it by its labels.
    const legend = /No New Votes \/ Posts|New Votes \/ Posts|No New Posts|New Posts|(?:Open|Hot) Topic \((?:no )?new replies\)|Poll \((?:no )?new votes\)|Locked Topic|Moved Topic|Closed/g;
    const onlyLabels = (node, pattern) => !node.textContent.replace(pattern, "").replace(/[\s|\u00b7]/g, "")
      && !node.querySelector("form,input,select,textarea");
    const climb = (node, pattern) => {
      while (node.parentElement && node.parentElement !== board && onlyLabels(node.parentElement, pattern)) {
        node = node.parentElement;
      }
      return node;
    };
    const textWalker = document.createTreeWalker(board, NodeFilter.SHOW_TEXT);
    const labels = [];
    while (textWalker.nextNode()) {
      const parent = textWalker.currentNode.parentElement;
      if (/(?:Open|Hot) Topic \(|Poll \(|^\s*(?:Locked|Moved) Topic\s*$/.test(textWalker.currentNode.textContent)
        && !parent.closest("#topic-list,script,style,option")) labels.push(parent);
    }
    labels.forEach((label) => climb(label, legend).classList.add("tc-native-suppressed"));

    if (params.has("showforum")) {
      arrangeForumControls();
      joinForumActiveLine();
    }
  }

  // The stylesheet hides native line breaks, so mark where the member list starts.
  function joinForumActiveLine() {
    const line = board.querySelector(".tc-forum-active");
    if (!line) return;
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const guests = node.textContent.match(/Anonymous[^)]*\)/i);
      if (!guests) continue;
      if (!/\d\s*Members?\s*:/i.test(line.textContent)) return;
      const star = document.createElement("span");
      star.className = "tc-forum-active__star";
      star.textContent = "✦";
      node.splitText(guests.index + guests[0].length).before(star);
      return;
    }
  }

  function createForumHeading(name) {
    const heading = document.createElement("h1");
    for (const [text, ornamental] of [["O", true], [name, false], ["P", true]]) {
      const span = document.createElement("span");
      span.textContent = text;
      if (ornamental) {
        span.className = "forum-display__ornament";
        span.setAttribute("aria-hidden", "true");
      }
      heading.append(span, document.createTextNode(" "));
    }
    return heading;
  }

  function arrangeNativeShop() {
    const menu = board.querySelector("#ucpmenu");
    const content = board.querySelector("#ucpcontent");
    if (!menu || !content) {
      console.warn("The native shop menu or content was not found.");
      return;
    }
    menu.querySelectorAll(".maintitle,.pformstrip,.titlemedium").forEach((item) => {
      if (/^menu$/i.test(item.textContent.trim()) && !item.querySelector("a,button,input,select,textarea,form,img")) item.remove();
    });
    if (!menu.querySelector(".tc-shop-brand")) {
      const brand = document.createElement("div");
      brand.className = "tc-shop-brand";
      const name = document.createElement("span");
      name.className = "tc-shop-brand__name";
      name.textContent = "tir chonaill";
      const subtitle = document.createElement("span");
      subtitle.className = "tc-shop-brand__subtitle";
      subtitle.textContent = "site shop";
      brand.append(name, subtitle);
      menu.prepend(brand);
    }
    let layout = menu.parentElement;
    while (layout && layout !== board && !layout.contains(content)) layout = layout.parentElement;
    if (layout && layout !== board) {
      if (layout.matches("tr,tbody,thead,tfoot")) layout = layout.closest("table");
      if (layout) layout.classList.add("tc-shop-layout");
    } else {
      console.warn("The native shop layout was not found.");
    }
    const headings = [...content.querySelectorAll(".maintitle,.pformstrip,.titlemedium,h1,h2,h3")]
      .filter((item) => item.textContent.trim() && !item.querySelector("a,button,input,select,textarea,form,img"));
    headings.filter((item) => /^store$/i.test(item.textContent.trim()))
      .forEach((item) => item.classList.add("tc-shop-generic-title"));
    const title = headings.find((item) => !/^store$/i.test(item.textContent.trim()));
    if (title) {
      const text = title.textContent.replace(/\s+/g, " ").trim();
      const welcome = text.match(/^(welcome\s+to\s+the)\s+(.+?)[!.]*$/i);
      title.classList.add("tc-shop-title");
      const heading = document.createElement("h1");
      const eyebrow = document.createElement("span");
      eyebrow.className = "tc-shop-title__eyebrow";
      eyebrow.textContent = welcome ? welcome[1] : "";
      const name = document.createElement("span");
      name.className = "tc-shop-title__name";
      name.textContent = welcome ? welcome[2] : text;
      heading.append(eyebrow, name);
      title.replaceChildren(heading);
    } else {
      console.warn("The native shop title was not found.");
    }
  }

  function arrangeNativeForumCards() {
    for (const row of board.querySelectorAll("tr.forum-row")) {
      const table = row.closest("table");
      if (!table || row.cells.length !== 5) continue;
      row.classList.add("forum-row--card");
      table.classList.add("tc-forum-card-table");
      table.closest(".tableborder")?.classList.add("tc-forum-card-section");
    }
  }

  // Keep only the links, dropping JCink's "Subforums" label and separators.
  function arrangeSubforumPills() {
    for (const list of board.querySelectorAll(".tc-subforum-links")) {
      const links = [...list.querySelectorAll("a[href*='showforum=']")].filter((link) => link.textContent.trim());
      if (links.length) list.replaceChildren(...links);
    }
  }

  function arrangeNativeCategoryHeadings() {
    for (const category of board.querySelectorAll(".category")) {
      const nativeTitle = category.querySelector(".maintitle");
      const link = nativeTitle?.querySelector("a[href*='c=']");
      if (!link || !category.querySelector(".tc-forum-card-table")) continue;
      const intro = document.createElement("header");
      intro.className = "forum-display__intro tc-forum-category-intro";
      const heading = createForumHeading(link.textContent.trim());
      heading.children[1].replaceChildren(link);
      intro.append(heading);
      const toggle = nativeTitle.querySelector("span");
      if (toggle) {
        toggle.classList.add("tc-forum-category-toggle");
        intro.append(toggle);
      }
      nativeTitle.before(intro);
      nativeTitle.classList.add("tc-native-suppressed");
    }
  }

  function suppressCookieRows() {
    for (const row of document.querySelectorAll("#delcookiesrow")) {
      if (row.querySelector("ins.adsbygoogle,[id*='google_ads'],iframe[src*='googlesyndication'],iframe[src*='doubleclick'],script[src*='show_ads'],script[src*='googlesyndication'],script[src*='doubleclick']")
        || [...row.querySelectorAll("script")].some((script) => /google_ad_/.test(script.textContent))) {
        console.warn("Kept the native cookie row visible because it contains advertising.", row);
        continue;
      }
      row.classList.add("tc-native-suppressed");
      if (row.nextElementSibling?.tagName === "BR") row.nextElementSibling.classList.add("tc-native-suppressed");
    }
  }

  function suppressNativeForumExtras() {
    for (const node of board.querySelectorAll("#boardstats,.newstext,.toplinks")) {
      const text = node.textContent.replace(/\s+/g, " ");
      if (node.id !== "boardstats" && !/^welcome back\b.*last visit/i.test(text)
        && !/the moderating team|today's active topics|today's top 10 posters|overall top 10 posters/i.test(text)) continue;
      if (node.querySelector("ins.adsbygoogle,[id*='google_ads'],iframe[src*='googlesyndication'],iframe[src*='doubleclick']")
        || [...node.querySelectorAll("script")].some((script) => /google_ad_/.test(script.textContent))) {
        console.warn("Kept a native forum section visible because it contains advertising.", node);
        continue;
      }
      node.classList.add("tc-native-suppressed");
    }
    board.querySelector("#mark-as-read-subto")?.classList.add("tc-forum-actions");
  }

  function suppressNativeVisitBanner() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const matches = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest("script,style,textarea,template")) continue;
      if (/^welcome back;\s*your last visit was on\b/i.test(node.textContent.replace(/\s+/g, " ").trim())) matches.push(node);
    }
    for (const node of matches) {
      const parent = node.parentElement;
      const isBanner = /^welcome back;\s*your last visit was on\b/i.test(parent.textContent.replace(/\s+/g, " ").trim());
      node.textContent = "";
      if ((isBanner || !parent.textContent.trim()) && !parent.querySelector("a,form,input,img,iframe,ins,script")) {
        parent.classList.add("tc-native-suppressed");
      }
    }
    for (const banner of document.querySelectorAll(".newstext")) {
      const remaining = banner.cloneNode(true);
      remaining.querySelectorAll(".tc-native-suppressed").forEach((node) => node.remove());
      if (!remaining.textContent.trim() && !remaining.querySelector("a[href],form,input,select,textarea,button,img,iframe,ins,script")) {
        banner.classList.add("tc-native-suppressed");
      }
    }
  }

  // Rebuild the native controls under the topic list; only moderation tools stay visible.
  function arrangeForumControls() {
    const topicList = board.querySelector("#topic-list");
    const vacated = new Set();
    const moderation = document.createElement("div");
    moderation.className = "tc-forum-toolbar tc-forum-moderation-bar";
    const toolbar = document.createElement("div");
    toolbar.className = "tc-forum-toolbar";
    const actions = document.createElement("div");
    actions.className = "tc-forum-actions";
    const move = (node, target) => {
      vacated.add(node.parentElement);
      target.append(node);
    };

    const topicLinks = [...board.querySelectorAll("a[href]")].filter((link) => !link.closest("#topic-list")
      && /new\s+topic/i.test(link.textContent + " " + (link.querySelector("img")?.alt || "") + " " + link.title));
    if (topicLinks.length) {
      const link = topicLinks[topicLinks.length - 1];
      topicLinks.slice(0, -1).forEach((extra) => { vacated.add(extra.parentElement); extra.remove(); });
      link.classList.add("forum-display__new-topic");
      link.replaceChildren(document.createTextNode("New Topic"));
      move(link, toolbar);
    }

    const forms = [...board.querySelectorAll("form")];
    const search = forms.find((form) => !form.contains(topicList)
      && [...form.elements].some((item) => /search this forum/i.test(item.value + " " + item.placeholder)
        || item.name === "keywords"));
    const jumpSelect = [...board.querySelectorAll("select")].find((select) =>
      select.name === "f" || select.form?.getAttribute("name") === "jumpmenu");
    const modSelect = [...board.querySelectorAll("select")].find((select) =>
      [...select.options].some((option) => /Topic Moderation Options/i.test(option.textContent)));

    // A form wrapping the topic list stays put; its controls are linked back by id.
    const moveControls = (control) => {
      const form = control?.form;
      if (!control || (!form && control !== modSelect)) return;
      const group = document.createElement("div");
      group.className = "tc-forum-toolbar__group";
      if (control === modSelect) {
        group.classList.add("tc-forum-toolbar__group--moderation");
        if (!control.title) control.title = "Topic Moderation Options";
      }
      if (!form) {
        let region = control.parentElement;
        let related = [];
        while (region && region !== board && !region.contains(topicList)) {
          const candidates = [...region.querySelectorAll("input,button,a")].filter((item) => !item.form);
          const label = (item) => `${item.name || ""} ${item.id || ""} ${item.value || ""} ${item.textContent || ""}`;
          const submit = candidates.find((item) => /submit_modaction|mod_topics_submit|with\s+selected/i.test(label(item)));
          const selectAll = candidates.find((item) => /select_all_submit|select\s+all/i.test(label(item)));
          const found = [submit, selectAll].filter(Boolean);
          if (found.length > related.length) related = found;
          if (related.length >= 2) break;
          region = region.parentElement;
        }
        move(control, group);
        related.forEach((item) => move(item, group));
        if (related.length < 2) console.warn("Some native topic moderation controls were not found.");
      } else if (!form.contains(topicList)) {
        // The HTML parser can leave controls outside a form that starts inside a table.
        const detached = [...form.elements].filter((item) => !form.contains(item));
        detached.forEach((item) => vacated.add(item.parentElement));
        form.append(...detached);
        move(form, group);
      } else {
        if (!form.id) form.id = "tc-moderation-form";
        let region = control.parentElement;
        let related = null;
        while (control === modSelect && region && region !== form && region !== board
          && !region.contains(topicList)
          && !region.querySelector("form,iframe,ins,script,[id*='google_ads'],input[name=keywords],select[name=f],select[name=sort_key],select[name=sort_by],select[name=prune_day]")) {
          const labels = [...region.querySelectorAll("a,button,input,label,select")]
            .map((item) => `${item.textContent} ${item.value || ""} ${item.title || ""}`).join(" ");
          if (/with selected|select all/i.test(labels)) {
            if (!related || (/with selected/i.test(labels) && /select all/i.test(labels))) related = region;
          }
          region = region.parentElement;
        }
        if (related) {
          related.classList.add("tc-forum-moderation-controls");
          for (const item of related.querySelectorAll("input,select,textarea,button")) {
            if (item.form === form) item.setAttribute("form", form.id);
          }
          move(related, group);
        } else {
          const submit = [...form.elements].filter((item) => /^(submit|button|image)$/.test(item.type)
            && control.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING)[0];
          for (const item of [control, submit]) {
            if (!item) continue;
            item.setAttribute("form", form.id);
            move(item, group);
          }
        }
      }
      (control === modSelect ? moderation : toolbar).append(group);
    };
    const searchControl = search && [...search.elements].find((item) => item.type !== "hidden");
    [searchControl, modSelect, jumpSelect].forEach(moveControls);

    const wanted = /Mark this forum as read|Subscribe to this forum|Unsubscribe from this forum/i;
    const links = [...board.querySelectorAll("a[href]")].filter((link) => wanted.test(link.textContent));
    links.forEach((link, position) => {
      if (position) actions.append(document.createTextNode(" | "));
      move(link, actions);
    });

    // Hide the native boxes left behind, which only held separators and spacing.
    const isEmpty = (node) => !node.textContent.replace(/[\s|\u00b7\u00bb\u00ab\[\]-]/g, "")
      && !node.querySelector("a[href],img,select,textarea,button,iframe,ins,input:not([type=hidden])");
    for (let node of vacated) {
      let hide = null;
      while (node && node !== board && board.contains(node) && isEmpty(node)) {
        hide = node;
        node = node.parentElement;
      }
      hide?.classList.add("tc-native-suppressed");
    }
    for (let node = topicList; node && node !== board; node = node.parentElement) {
      for (let before = node.previousElementSibling; before; before = before.previousElementSibling) {
        if (isEmpty(before)) before.classList.add("tc-native-suppressed");
      }
    }
    if (moderation.children.length) {
      if (topicList) topicList.after(moderation);
      else board.append(moderation);
    }
    const hidden = document.createElement("div");
    hidden.className = "tc-native-suppressed";
    if (toolbar.children.length) hidden.append(toolbar);
    if (links.length) hidden.append(actions);
    board.append(hidden);
  }

  const groupColors = {
    canol: "#84966D", dwyrainol: "#C4774F", gorllewinol: "#817184",
    merventel: "#91BBD2", deheuol: "#648782",
  };
  board.querySelectorAll("[data-tc-group]").forEach((label) => {
    const host = label.closest(".tc-native-profile,.memberlist-card,.thread-post");
    if (!host) return;
    const color = groupColors[label.textContent.trim().toLowerCase()] || "#797b78";
    host.style.setProperty("--profile-group", color);
    host.style.setProperty("--member-group", color);
    host.style.setProperty("--thread-group", color);
  });
  board.querySelectorAll("[data-tc-image-host]").forEach((host) => {
    const source = host.querySelector("[data-tc-image-url]");
    const value = source?.textContent.trim();
    if (!value) return;
    let url;
    try {
      url = new URL(value, location.href);
    } catch {
      console.error("Character image URL is invalid.", host);
      return;
    }
    if (!["https:", "http:"].includes(url.protocol)) {
      console.error("Character image URL must use HTTP or HTTPS.", host);
      return;
    }
    const image = host.querySelector("img") || document.createElement("img");
    image.src = url.href;
    image.alt = "";
    if (!image.parentNode) host.prepend(image);
    host.classList.add("tc-custom-image");
  });
  const aliasFilter = board.querySelector("[data-tc-alias-filter]");
  if (aliasFilter) aliasFilter.addEventListener("input", () => {
    const value = aliasFilter.value.trim().toLocaleLowerCase();
    board.querySelectorAll(".tc-member-card").forEach((card) => {
      card.hidden = !card.querySelector("[data-tc-alias]")?.textContent.toLocaleLowerCase().includes(value);
    });
  });
  const icons = {
    "Sorcery": "sorcery", "Succor Arts": "succor-arts", "Bardship": "bardship",
    "Close Combat": "close-ranged-combat", "Ranged Combat": "ranged-combat",
    "Shielding": "shielding", "Harvesting": "harvesting", "Fishing": "fishing",
    "Mining": "mining", "Forestry": "forestry", "Husbandry": "husbandry",
    "Glyphwright": "glyphwright", "Glymphwright": "glyphwright", "Medicine": "medicine",
    "Culinary Arts": "culinary-arts", "Smithing": "smithing", "Ornamenting": "ornamenting",
    "Construction": "construction", "Tailoring": "tailoring",
  };
  board.querySelectorAll("[data-tc-talent]").forEach((row) => {
    const name = row.querySelector("span")?.textContent.trim();
    if (!name) { row.hidden = true; return; }
    if (icons[name]) {
      const image = document.createElement("img");
      image.src = "https://raw.githubusercontent.com/jarthestallion/tirchonaill2/main/assets/images/icons/" + icons[name] + ".png";
      image.alt = "";
      row.prepend(image);
    }
  });
  const groupSource = board.querySelector("#tc-member-groups");
  if (isIndex) {
    let groups = {};
    if (groupSource) {
      try {
        const parsed = JSON.parse(groupSource.textContent);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) groups = parsed;
        else console.error("JCink returned an invalid member legend.");
      } catch {
        console.error("JCink returned invalid member legend JSON.");
      }
    } else {
      console.error("JCink member legend data was not found.");
    }
    document.querySelectorAll(".purple-membergroups[data-group]").forEach((tile) => {
      const group = Object.values(groups).find((item) =>
        item && typeof item.title === "string"
        && item.title.trim().toLowerCase() === tile.dataset.group.toLowerCase());
      const count = tile.querySelector("span");
      const total = group && String(group.total);
      if (group && /^\d+$/.test(total)) {
        if (count) count.textContent = total;
        tile.setAttribute("aria-label", group.title + ": " + total + " members");
        if (typeof group.url !== "string") {
          console.warn("Member legend did not provide a group URL for " + group.title + ".");
          return;
        }
        let destination;
        try {
          destination = new URL(group.url, location.href);
        } catch {
          console.error("Member legend returned an invalid group URL.");
        }
        if (destination && destination.origin === location.origin) {
          tile.href = destination.href;
          return;
        }
        if (destination) console.error("Member legend returned a group URL outside this forum.");
        return;
      }
      if (count) count.textContent = "—";
      tile.setAttribute("aria-label", tile.dataset.group + ": member count unavailable");
      console.warn("Member legend data is not available for " + tile.dataset.group + ".");
    });
  }

  // Standard BBCode carries this metadata with the post, including without JS.
  if (act === "post") {
    const editors = [...board.querySelectorAll("form textarea")];
    if (editors.length !== 1) {
      console.warn("Content options were not added: a unique native post editor was not found.");
    } else {
      const editor = editors[0];
      const form = editor.form;
      const options = document.createElement("fieldset");
      options.className = "tc-post-options";
      options.innerHTML = '<legend>Post content options</legend>'
        + '<label><input type="checkbox" data-nsfw> NSFW</label>'
        + '<label><input type="checkbox" data-trigger> Trigger warning</label>'
        + '<label data-warning-label hidden>What is the warning? <input data-warning type="text" maxlength="200"></label>'
        + '<label data-chapter-label>Chapter number <input data-chapter type="text" inputmode="numeric" pattern="[0-9]+" maxlength="3"></label>'
        + '<p>Enter a specific warning when selected. Use digits for chapters: 1 displays Chapter One. Options are saved as readable text at the start of your post; edit that text to change existing options.</p>';
      editor.after(options);
      const trigger = options.querySelector("[data-trigger]");
      const warning = options.querySelector("[data-warning]");
      trigger.addEventListener("change", () => {
        options.querySelector("[data-warning-label]").hidden = !trigger.checked;
        warning.required = trigger.checked;
        if (!trigger.checked) warning.value = "";
      });
      const chapter = options.querySelector("[data-chapter]");
      if (params.has("t") || code.includes("reply") || code.includes("edit")) {
        options.querySelector("[data-chapter-label]").hidden = true;
        chapter.disabled = true;
      }
      form.addEventListener("submit", (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          form.reportValidity();
          return;
        }
        const lines = [];
        if (chapter.value && !chapter.disabled) lines.push(`[b]Chapter ${chapter.value}[/b]`);
        if (options.querySelector("[data-nsfw]").checked) lines.push("[b]NSFW[/b]");
        if (trigger.checked) {
          const text = warning.value.trim();
          if (!text || /[\r\n\[\]]/.test(text)) {
            event.preventDefault();
            warning.setCustomValidity("Enter a warning without line breaks or BBCode brackets.");
            warning.reportValidity();
            return;
          }
          lines.push(`[b]Trigger warning: ${text}[/b]`);
        }
        if (lines.length) {
          editor.value = lines.join("\n") + "\n\n" + editor.value;
          editor.dispatchEvent(new Event("input", { bubbles: true }));
          options.querySelectorAll("input").forEach((input) => {
            if (input.type === "checkbox") input.checked = false;
            else input.value = "";
          });
          warning.required = false;
          options.querySelector("[data-warning-label]").hidden = true;
        }
      });
      warning.addEventListener("input", () => warning.setCustomValidity(""));
    }
  }

  const numbers = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  function chapterName(number) {
    if (number < 20) return numbers[number];
    if (number < 100) return ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"][Math.floor(number / 10)]
      + (number % 10 ? "-" + numbers[number % 10] : "");
    return numbers[Math.floor(number / 100)] + " Hundred" + (number % 100 ? " " + chapterName(number % 100) : "");
  }
  board.querySelectorAll(".thread-post").forEach((post, index) => {
    const content = post.querySelector(".postcolor");
    const warnings = post.querySelector(".thread-post__content-warnings");
    if (!content || !warnings) return;
    const metadata = [];
    for (const line of content.innerText.split("\n").slice(0, 5)) {
      const text = line.trim();
      if (/^NSFW$|^Trigger warning: .+/i.test(text)) {
        const flag = document.createElement("span");
        const icon = document.createElement("i");
        icon.className = /^NSFW$/i.test(text) ? "fa-solid fa-triangle-exclamation" : "fa-solid fa-circle-exclamation";
        icon.setAttribute("aria-hidden", "true");
        flag.append(icon, document.createTextNode(" " + text));
        warnings.append(flag);
        warnings.hidden = false;
        metadata.push(text);
      } else if (index === 0 && /^Chapter [0-9]{1,3}$/.test(text)) {
        const pill = document.querySelector(".tc-live-content .forum-display__pill");
        if (pill) pill.textContent = "Chapter " + chapterName(Number(text.split(" ")[1]));
        metadata.push(text);
      } else if (text) break;
    }
    if (metadata.length) {
      for (const node of content.children) {
        if (["B", "STRONG"].includes(node.tagName) && metadata.includes(node.textContent.trim())) {
          node.setAttribute("data-tc-meta", "");
          if (node.nextElementSibling?.tagName === "BR") node.nextElementSibling.setAttribute("data-tc-meta", "");
        } else if (node.tagName !== "BR") break;
      }
    }
  });

  const source = document.getElementById("tc-guidebook-source");
  let dialog;
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || !source || !link.href.includes("act=Pages") || !/[?&]pid=1(?:[&#]|$)/.test(link.href)) return;
    if (new URL(link.href).origin !== location.origin) return;
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = "tc-guidebook-dialog";
      dialog.setAttribute("aria-label", "Guidebook");
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = "Close guidebook";
      close.addEventListener("click", () => dialog.close());
      dialog.append(close, source.content.cloneNode(true));
      document.body.append(dialog);
      dialog.querySelectorAll("script").forEach((script) => {
        const executable = document.createElement("script");
        executable.textContent = script.textContent;
        script.replaceWith(executable);
      });
    }
    dialog.showModal();
    const hash = new URL(link.href).hash;
    if (hash) {
      const target = dialog.querySelector('[id="' + CSS.escape(hash.slice(1)) + '"]');
      const article = target?.closest(".guidebook-page__article");
      if (article) dialog.querySelector('a[href="#' + CSS.escape(article.id) + '"]')?.click();
      target?.scrollIntoView();
    }
  });
})();
