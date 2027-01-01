/* JCINK SECTION: Board Statistics - fill the custom footer from JCink's native statistics. */
function fillBoardFooter(boardStats, footer) {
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
