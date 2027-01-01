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
  }
  if (actions) actions.hidden = true;
  const note = root.querySelector("#login-note");
  if (note) note.textContent = "You are signed in.";
  if (!member) console.warn("Could not find the signed-in member's profile link.");
}
