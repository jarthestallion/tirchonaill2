function showSignedInHeader(root, userLinks) {
  const heading = root.querySelector("#login-heading");
  const actions = root.querySelector(".login-panel__actions");
  const member = [...userLinks.querySelectorAll("a[href]")].find((link) => {
    const url = new URL(link.href, location.href);
    return url.origin === location.origin && [...url.searchParams.keys()]
      .some((key) => key.toLowerCase() === "showuser") && link.textContent.trim();
  });
  if (heading) {
    if (member) {
      const name = document.createElement("a");
      name.className = "login-panel__member-name";
      name.href = member.href;
      name.textContent = member.textContent.trim();
      heading.replaceChildren(document.createTextNode("Welcome,"), document.createElement("br"), name);
      heading.title = `Welcome, ${member.textContent.trim()}`;
    } else {
      heading.textContent = "Welcome back";
      heading.title = heading.textContent;
    }
    heading.classList.add("login-panel__welcome");
    heading.parentElement.classList.add("login-panel__account");
  }
  const controlPanel = root.querySelector("[data-tc-nav-ucp]");
  if (controlPanel) controlPanel.hidden = false;
  if (member) {
    for (const photo of root.querySelectorAll(".login-panel__portrait, .site-menu__profile")) {
      photo.href = member.href;
      photo.removeAttribute("aria-disabled");
      photo.setAttribute("aria-label", `View ${member.textContent.trim()}'s profile`);
    }
  }
  if (actions) actions.hidden = true;
  const note = root.querySelector("#login-note");
  if (note) note.textContent = "You are signed in.";
  if (!member) console.warn("Could not find the signed-in member's profile link.");
}
