/* DESIGN PREVIEW ONLY: group counts and portraits come from sample members. */
(() => {
  const tiles = document.querySelectorAll(".character-purple [data-group]");

  async function updateGroups() {
    try {
      const response = await fetch("memberlist-preview.html");
      if (!response.ok) throw new Error(`Member directory returned ${response.status}`);
      const directory = new DOMParser().parseFromString(await response.text(), "text/html");
      const results = directory.querySelector("#memberlist-results");
      if (!results) throw new Error("Member directory results not found");

      const members = [...results.querySelectorAll(".memberlist-card[data-group]")];
      for (const tile of tiles) {
        const group = tile.dataset.group;
        const matches = members.filter((member) => member.dataset.group === group);
        tile.querySelector("span").textContent = matches.length;
        tile.setAttribute("aria-label", `${group} group, ${matches.length} sample ${matches.length === 1 ? "member" : "members"}`);

        const withPortraits = matches.filter((member) => member.querySelector('[class*="memberlist-card__art--"]'));
        if (withPortraits.length) {
          const member = withPortraits[Math.floor(Math.random() * withPortraits.length)];
          const portrait = member.querySelector('[class*="memberlist-card__art--"]');
          const portraitClass = [...portrait.classList].find((name) => name.startsWith("memberlist-card__art--"));
          tile.querySelector(".membergroup-art").classList.add(portraitClass);
        }
      }
    } catch (error) {
      console.error("Could not load sample member groups:", error);
      for (const tile of tiles) {
        tile.setAttribute("aria-label", `${tile.dataset.group} group, sample count unavailable`);
      }
    }
  }

  updateGroups();
})();
