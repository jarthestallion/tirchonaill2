/* DESIGN PREVIEW ONLY: sample member-list filtering. */
(() => {
  const search = document.getElementById("memberlist-search");
  const buttons = [...document.querySelectorAll("[data-filter-group]")];
  const members = [...document.querySelectorAll(".memberlist-card")];
  const writerButtons = document.getElementById("memberlist-writers");
  const count = document.getElementById("memberlist-count");
  const empty = document.getElementById("memberlist-empty");
  const initialGroup = new URLSearchParams(location.search).get("Group") || "";
  let group = buttons.find((button) => button.dataset.filterGroup.toLowerCase() === initialGroup.toLowerCase())?.dataset.filterGroup || "";
  let writer = "";

  const aliases = [...new Set(members.map((member) => member.dataset.alias))]
    .sort((a, b) => a.localeCompare(b));
  for (const alias of aliases) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.filterWriter = alias;
    button.setAttribute("aria-pressed", "false");
    button.textContent = alias;
    writerButtons.append(button);
  }

  function update() {
    const query = search.value.trim().normalize("NFC").toLocaleLowerCase();
    let visible = 0;
    for (const member of members) {
      const matchesGroup = !group || member.dataset.group === group;
      const matchesWriter = !writer || member.dataset.alias === writer;
      const matchesSearch = [member.dataset.name, member.dataset.alias]
        .some((value) => value.normalize("NFC").toLocaleLowerCase().includes(query));
      member.hidden = !(matchesGroup && matchesWriter && matchesSearch);
      if (!member.hidden) visible += 1;
    }
    for (const button of buttons) {
      const selected = button.dataset.filterGroup === group;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    for (const button of writerButtons.querySelectorAll("button")) {
      const selected = button.dataset.filterWriter === writer;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    count.textContent = `Showing ${visible} ${visible === 1 ? "member" : "members"}`;
    empty.hidden = visible !== 0;
  }

  search.addEventListener("input", update);
  writerButtons.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter-writer]");
    if (!button || !writerButtons.contains(button)) return;
    writer = button.dataset.filterWriter;
    update();
  });
  for (const button of buttons) {
    button.addEventListener("click", () => {
      group = button.dataset.filterGroup;
      const url = new URL(location.href);
      if (group) url.searchParams.set("Group", group);
      else url.searchParams.delete("Group");
      history.replaceState(null, "", url);
      update();
    });
  }
  update();
})();
