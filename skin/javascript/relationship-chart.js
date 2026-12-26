/* CHARACTER CONNECTIONS: install once in the skin, not inside individual posts. */
(() => {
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
      chart.querySelectorAll(".relationship-chart__stats label").forEach((row) => {
        const meter = row.querySelector("meter");
        const value = row.querySelector(".relationship-chart__value");
        if (meter && value) value.textContent = `${meter.value}%`;
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize);
  else initialize();
})();
