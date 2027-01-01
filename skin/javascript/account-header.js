function showSignedInHeader(root, userLinks) {
  const heading = root.querySelector("#login-heading");
  const actions = root.querySelector(".login-panel__actions");
  const member = [...userLinks.querySelectorAll("a[href]")].find((link) => {
    const url = new URL(link.href, location.href);
    return url.origin === location.origin && [...url.searchParams.keys()]
      .some((key) => key.toLowerCase() === "showuser") && link.textContent.trim();
  });
  if (heading) {
    heading.textContent = member ? `Welcome, ${member.textContent.trim()}` : "Welcome back";
    heading.title = heading.textContent;
    heading.classList.add("login-panel__welcome");
    heading.parentElement.classList.add("login-panel__account");
    if (!root.querySelector(".login-panel__control-panel")) {
      const controlPanel = document.createElement("a");
      controlPanel.className = "login-panel__control-panel";
      controlPanel.href = "index.php?act=UserCP&CODE=00";
      controlPanel.textContent = "User Control Panel";
      heading.insertAdjacentElement("afterend", controlPanel);
    }
  }
  if (actions) actions.hidden = true;
  const note = root.querySelector("#login-note");
  if (note) note.textContent = "You are signed in.";
  if (!member) console.warn("Could not find the signed-in member's profile link.");
}
