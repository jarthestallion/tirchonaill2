/* CHARACTER CONNECTIONS: install once in the skin, not inside individual posts. */
(() => {
  function initializeRelationships(chart) {
    const stats = ["affection", "trust", "admiration", "attraction", "loath"];
    const faces = [...chart.querySelectorAll(".relationship-chart__face")];
    const scores = new Map();
    const typeButtons = [...chart.querySelectorAll("[data-relationship-type]")];
    const availableTypes = new Set(typeButtons.map((button) => button.dataset.relationshipType));
    const tags = new Map();
    let selectedFace = null;
    for (const face of faces) {
      const values = stats.map((stat) => Number(face.dataset[stat]));
      const invalid = stats.find((stat, index) => !face.dataset[stat]?.trim() ||
        !Number.isInteger(values[index]) || values[index] < 0 || values[index] > 10);
      const faceTags = (face.dataset.relationship || "").split(",").map((tag) => tag.trim()).filter(Boolean);
      const invalidTag = faceTags.find((tag) => !availableTypes.has(tag));
      if (invalid || invalidTag) {
        const message = invalid
          ? `${face.dataset.name}: ${invalid} must be an integer from 0 to 10`
          : `${face.dataset.name}: invalid relationship tag "${invalidTag}"`;
        console.error("Invalid relationship chart:", message);
        const notice = document.createElement("p");
        notice.className = "relationship-chart__error";
        notice.textContent = `Cannot display relationship chart: ${message}`;
        chart.querySelector(".relationship-chart__groups").prepend(notice);
        faces.forEach((button) => { button.disabled = true; });
        return;
      }
      scores.set(face, values);
      tags.set(face, new Set(faceTags));
    }

    const total = (face) => scores.get(face).reduce((sum, value) => sum + value, 0);
    for (const group of chart.querySelectorAll(".relationship-chart__faces")) {
      [...group.children].sort((a, b) => total(b) - total(a) ||
        a.dataset.name.localeCompare(b.dataset.name)).forEach((face) => group.append(face));
    }

    function selectFace(face) {
      selectedFace = face;
      faces.forEach((button) => button.setAttribute("aria-pressed", String(button === face)));
      const group = face.closest(".relationship-chart__group");
      chart.querySelector(".relationship-chart__selected-group").textContent = group.dataset.group;
      chart.querySelector(".relationship-chart__selected-name").textContent = face.dataset.name;
      typeButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(tags.get(face).has(button.dataset.relationshipType)));
      });
      chart.querySelector(".relationship-chart__blurb").textContent = face.dataset.blurb || "";
      const avatar = face.querySelector(".relationship-chart__avatar").cloneNode();
      avatar.classList.add("relationship-chart__selected-face");
      chart.querySelector(".relationship-chart__selected-face").replaceWith(avatar);
      const list = chart.querySelector(".relationship-chart__stats");
      list.replaceChildren();
      chart.querySelector(".relationship-chart__empty").hidden = scores.get(face).some((value) => value !== 0);
      stats.forEach((stat, index) => {
        const value = scores.get(face)[index];
        if (value === 0) return;
        const row = document.createElement("div");
        row.className = "relationship-chart__stat";
        const label = document.createElement("dt");
        const symbol = document.createElement("span");
        symbol.className = `relationship-chart__symbol relationship-chart__symbol--${stat}`;
        symbol.setAttribute("aria-hidden", "true");
        const labelText = stat[0].toUpperCase() + stat.slice(1);
        label.append(symbol, document.createTextNode(labelText));
        const score = document.createElement("dd");
        const meter = document.createElement("meter");
        meter.min = 0;
        meter.max = 10;
        meter.value = value;
        meter.setAttribute("aria-label", labelText);
        meter.textContent = `${value} out of 10`;
        score.append(meter);
        row.append(label, score);
        list.append(row);
      });
    }
    typeButtons.forEach((button) => {
      button.addEventListener("click", () => {
        if (!selectedFace) return;
        const selected = tags.get(selectedFace);
        const type = button.dataset.relationshipType;
        if (selected.has(type)) selected.delete(type);
        else selected.add(type);
        button.setAttribute("aria-pressed", String(selected.has(type)));
      });
    });
    faces.forEach((face) => face.addEventListener("click", () => selectFace(face)));
    if (faces.length) {
      const first = [...faces].sort((a, b) => total(b) - total(a) ||
        a.dataset.name.localeCompare(b.dataset.name))[0];
      first.closest(".relationship-chart__group").open = true;
      selectFace(first);
    }
  }

  function initialize() {
    document.querySelectorAll(".relationship-chart").forEach((chart, index) => {
      if (chart.dataset.connectionsReady) return;
      const tabs = [...chart.querySelectorAll('.relationship-chart__tabs [role="tab"]')];
      const panels = [...chart.querySelectorAll(".relationship-chart__panel")];
      if (!tabs.length || tabs.length !== panels.length ||
          tabs.some((tab) => panels.filter((panel) => panel.dataset.panel === tab.dataset.tab).length !== 1)) {
        console.error("Character connections: tabs and panels do not match.", chart);
        return;
      }

      chart.dataset.connectionsReady = "true";
      const prefix = `connections-${index}`;
      tabs.forEach((tab, tabIndex) => {
        const panel = panels.find((item) => item.dataset.panel === tab.dataset.tab);
        tab.id = `${prefix}-tab-${tabIndex}`;
        panel.id = `${prefix}-panel-${tabIndex}`;
        tab.setAttribute("aria-controls", panel.id);
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tab.id);
        panel.tabIndex = 0;
      });

      function select(selected, focus) {
        tabs.forEach((tab) => {
          const active = tab === selected;
          tab.setAttribute("aria-selected", String(active));
          tab.tabIndex = active ? 0 : -1;
          panels.find((panel) => panel.dataset.panel === tab.dataset.tab).hidden = !active;
        });
        if (focus) selected.focus();
      }

      tabs.forEach((tab, tabIndex) => {
        tab.addEventListener("click", () => select(tab, false));
        tab.addEventListener("keydown", (event) => {
          let next;
          if (event.key === "ArrowRight") next = (tabIndex + 1) % tabs.length;
          else if (event.key === "ArrowLeft") next = (tabIndex + tabs.length - 1) % tabs.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = tabs.length - 1;
          else return;
          event.preventDefault();
          select(tabs[next], true);
        });
      });
      select(tabs[0], false);
      initializeRelationships(chart);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize);
  else initialize();
})();
