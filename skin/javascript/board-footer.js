/* JCINK SECTION: Board Statistics - fill the custom footer from JCink's native statistics. */
const tcPersonalPhotos = new Map();

function setActivityPersonalPhoto(avatar, profileHref) {
  if (!avatar) return;
  avatar.replaceChildren();
  avatar.dataset.tcPhotoProfile = "";
  if (!profileHref) return;
  let url;
  try {
    url = new URL(profileHref, location.href);
  } catch (error) {
    console.warn("Could not read the activity poster's profile URL:", error);
    return;
  }
  const memberId = url.searchParams.get("showuser");
  if (url.origin !== location.origin || !/\/(?:index\.php)?$/i.test(url.pathname) || !/^\d+$/.test(memberId || "")) {
    console.warn("Ignored an invalid activity poster profile URL:", url.href);
    return;
  }
  const profile = new URL(`index.php?showuser=${memberId}`, location.href);
  avatar.dataset.tcPhotoProfile = profile.href;
  if (!tcPersonalPhotos.has(profile.href)) {
    const request = fetch(profile.href, { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const page = new DOMParser().parseFromString(await response.text(), "text/html");
        const photo = page.querySelector("#tc-index-board .tc-personal-photo");
        if (!photo) throw new Error("Personal photo section was not found.");
        const source = photo.querySelector("img[src]")?.getAttribute("src");
        if (!source) return null;
        const image = new URL(source, response.url || profile.href);
        if (!["http:", "https:"].includes(image.protocol)) throw new Error("Invalid personal photo URL.");
        return image.href;
      })
      .catch((error) => {
        console.warn("Could not load an activity poster's personal photo:", profile.href, error);
        return null;
      });
    tcPersonalPhotos.set(profile.href, request);
  }
  tcPersonalPhotos.get(profile.href).then((source) => {
    if (!source || avatar.dataset.tcPhotoProfile !== profile.href) return;
    const image = document.createElement("img");
    image.alt = "";
    image.addEventListener("error", () => {
      image.remove();
      console.warn("Could not display an activity poster's personal photo:", source);
    }, { once: true });
    image.src = source;
    avatar.replaceChildren(image);
  });
}

function moveBoardCopyright(footer) {
  const credits = footer.querySelector(".board-footer__credits");
  const copyright = document.getElementById("tc-copyright");
  if (credits && copyright) credits.replaceChildren(copyright);
}

async function fillVisibleThreadTotal(indexPage, footer) {
  const target = footer.querySelector("[data-tc-total-threads]");
  if (!target) return;
  const counts = new Map();
  const redirects = new Set();
  const expected = new Set();
  const queued = new Set();
  const pending = [];
  function collect(page) {
    for (const row of page.querySelectorAll("tr.forum-row")) {
      if (row.cells.length < 5) continue;
      const link = row.cells[1].querySelector("a.tooltip[href]");
      if (!link) continue;
      const url = new URL(link.getAttribute("href"), location.href);
      const id = url.searchParams.get("showforum");
      if (url.origin !== location.origin || !id) continue;
      const rawCount = row.cells[2].textContent.trim();
      if (rawCount === "-" && /redirected hits/i.test(row.cells[4].textContent)) {
        redirects.add(id);
        continue;
      }
      if (!/^[\d,]+$/.test(rawCount)) throw new Error(`Invalid topic count for forum ${id}`);
      counts.set(id, Number(rawCount.replace(/,/g, "")));
      const childSelector = row.cells[1].querySelector(".tc-subforum-links")
        ? ".tc-subforum-links a[href]" : "a[href]";
      const children = [...row.cells[1].querySelectorAll(childSelector)].map((child) => {
        const childUrl = new URL(child.getAttribute("href"), location.href);
        const childId = childUrl.searchParams.get("showforum");
        return childUrl.origin === location.origin && childId !== id ? childId : null;
      }).filter(Boolean);
      children.forEach((childId) => expected.add(childId));
      if (children.length && !queued.has(id)) {
        queued.add(id);
        pending.push(url.href);
      }
    }
  }
  try {
    collect(indexPage);
    if (!counts.size) throw new Error("No forum topic counts on the index.");
    while (pending.length) {
      const urls = pending.splice(0, 4);
      const pages = await Promise.all(urls.map(async (url) => {
        const response = await fetch(url, { credentials: "same-origin" });
        if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
        return new DOMParser().parseFromString(await response.text(), "text/html");
      }));
      pages.forEach(collect);
    }
    if ([...expected].some((id) => !counts.has(id) && !redirects.has(id))) throw new Error("Some listed subforum counts could not be found.");
    target.textContent = `${[...counts.values()].reduce((sum, count) => sum + count, 0).toLocaleString()} threads`;
  } catch (error) {
    target.textContent = "Thread total unavailable";
    console.warn("Could not calculate visible thread total:", error);
  }
}

function loadRecentFooterTopic(footer) {
  const panel = footer.querySelector(".board-footer__latest p");
  const list = footer.querySelector("[data-tc-recent-list]");
  const previous = footer.querySelector("[data-tc-recent-prev]");
  const next = footer.querySelector("[data-tc-recent-next]");
  if (!panel || !list || !previous || !next) return;
  const indexUrl = new URL("index.php?act=Search&CODE=getactive", location.href);
  fetch(indexUrl.href, {
    method: "POST",
    credentials: "same-origin",
    body: new URLSearchParams({ st_day: "s7", end_day: "e0" }),
  })
    .then(async (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      const rows = page.querySelectorAll("#tc-index-board tr");
      const topics = [];
      const seen = new Set();
      for (const row of rows) {
        if (row.cells.length < 8) continue;
        const title = [...row.cells[2].querySelectorAll("a[href]")].find((link) => {
          const url = new URL(link.getAttribute("href"), indexUrl);
          return url.origin === location.origin && url.searchParams.has("showtopic")
            && url.searchParams.get("view") !== "getnewpost" && link.textContent.trim();
        });
        if (!title) continue;
        const url = new URL(title.getAttribute("href"), indexUrl);
        const id = url.searchParams.get("showtopic");
        if (seen.has(id)) continue;
        seen.add(id);
        const last = row.cells[row.cells.length - 1];
        const author = [...last.querySelectorAll("b")].pop()?.textContent.trim();
        const date = [...last.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim())?.textContent.trim();
        const poster = last.querySelector?.("a[href*='showuser=']");
        topics.push({ href: url.href, title: title.textContent.trim(), author, date,
          profileHref: poster?.getAttribute("href") });
      }
      if (!topics.length) {
        const results = (page.querySelector("#tc-index-board") || page.body).cloneNode(true);
        results.querySelectorAll("script,style").forEach((node) => node.remove());
        if (!/there were no active topics during those date ranges/i.test(results.textContent)) {
          throw new Error("Active-topic results were not recognized.");
        }
        panel.textContent = "No active threads in the last week";
        list.textContent = "No active threads in the last week";
        return;
      }

      function content(topic) {
        const heading = document.createElement("strong");
        const link = document.createElement("a");
        link.href = topic.href;
        link.textContent = topic.title;
        heading.append(link);
        return [heading, document.createElement("br"),
          document.createTextNode([topic.author && `By ${topic.author}`, topic.date].filter(Boolean).join(" · "))];
      }
      panel.replaceChildren(...content(topics[0]));
      setActivityPersonalPhoto(footer.querySelector(".board-footer__latest .recent-thread__avatar"), topics[0].profileHref);
      let offset = 0;
      function render() {
        const cards = topics.slice(offset, offset + 4).map((topic) => {
          const article = document.createElement("article");
          article.className = "board-footer__thread";
          const text = document.createElement("p");
          text.append(...content(topic));
          article.append(text);
          return article;
        });
        list.replaceChildren(...cards);
        previous.disabled = offset === 0;
        next.disabled = offset + 4 >= topics.length;
      }
      previous.addEventListener("click", () => { if (offset > 0) { offset--; render(); } });
      next.addEventListener("click", () => { if (offset + 4 < topics.length) { offset++; render(); } });
      render();
    })
    .catch((error) => {
      panel.textContent = "Recent thread activity unavailable";
      list.textContent = "Recent thread activity unavailable";
      console.warn("Could not load recent thread activity:", error);
    });
}

function fillBoardFooter(boardStats, footer) {
  const newest = boardStats.querySelector("#tc-newest-member");
  const welcome = footer.querySelector(".board-footer__caption--welcome");
  if (newest && welcome && newest.textContent.trim()) {
    welcome.replaceChildren(document.createTextNode("welcome to the village, "),
      ...[...newest.childNodes].map((node) => node.cloneNode(true)));
  }
  const onlineCounts = boardStats.querySelectorAll("#activeusers-stats b");
  const caption = footer.querySelector(".board-footer__caption");
  if (caption && onlineCounts.length >= 3) {
    const guests = onlineCounts[0].textContent.trim();
    const members = onlineCounts[1].textContent.trim();
    const anonymous = onlineCounts[2].textContent.trim();
    caption.textContent = `${members} members · ${guests} guests · ${anonymous} anonymous`;
  }
  const online = boardStats.querySelector(".thin");
  const onlineAvatars = footer.querySelector("[data-tc-online-avatars]");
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
  const todayTarget = footer.querySelector("[data-tc-online-today]");
  const todayLinks = boardStats.querySelectorAll("#mot a[href*='showuser=']");
  if (todayTarget && todayLinks.length) {
    todayTarget.replaceChildren(...[...todayLinks].flatMap((link, index) =>
      index ? [document.createTextNode(", "), link.cloneNode(true)] : [link.cloneNode(true)]));
  }
  const statsText = boardStats.textContent.replace(/\s+/g, " ");
  const posts = statsText.match(/made a total of\s*([\d,]+)\s*posts/i);
  const members = statsText.match(/we have\s*([\d,]+)\s*registered members/i);
  const postsTarget = footer.querySelector("[data-tc-total-posts]");
  const membersTarget = footer.querySelector("[data-tc-total-members]");
  if (posts && postsTarget) postsTarget.textContent = `${posts[1]} posts`;
  if (members && membersTarget) membersTarget.textContent = `${members[1]} members`;
}
