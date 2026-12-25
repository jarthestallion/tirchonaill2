/* POST CODE: install once in the skin; charts keep their own state. */
(() => {
  const stats = ["affection", "trust", "admiration", "attraction", "loath"];
  for (const chart of document.querySelectorAll(".relationship-chart")) {
    const faces = [...chart.querySelectorAll(".relationship-chart__face")];
    const scores = new Map();
    try {
      for (const face of faces) {
        const values = stats.map((stat) => {
          const raw = face.dataset[stat];
          const value = Number(raw);
          if (!raw?.trim() || !Number.isInteger(value) || value < 0 || value > 10) {
            throw new Error(`${face.dataset.name}: ${stat} must be an integer from 0 to 10`);
          }
          return value;
        });
        scores.set(face, values);
      }
    } catch (error) {
      console.error("Invalid relationship chart:", error);
      const notice = document.createElement("p");
      notice.className = "relationship-chart__error";
      notice.textContent = `Cannot display relationship chart: ${error.message}`;
      chart.append(notice);
      faces.forEach((face) => { face.disabled = true; });
      continue;
    }

    const total = (face) => scores.get(face).reduce((sum, value) => sum + value, 0);
    for (const group of chart.querySelectorAll(".relationship-chart__faces")) {
      [...group.children].sort((a, b) => total(b) - total(a) ||
        a.dataset.name.localeCompare(b.dataset.name)).forEach((face) => group.append(face));
    }

    function select(face) {
      faces.forEach((button) => button.setAttribute("aria-pressed", String(button === face)));
      const group = face.closest(".relationship-chart__group");
      chart.querySelector(".relationship-chart__selected-group").textContent = group.dataset.group;
      chart.querySelector(".relationship-chart__selected-name").textContent = face.dataset.name;
      chart.querySelector(".relationship-chart__total").textContent = `${total(face)} relationship points`;
      const avatar = face.querySelector(".relationship-chart__avatar").cloneNode();
      avatar.classList.add("relationship-chart__selected-face");
      chart.querySelector(".relationship-chart__selected-face").replaceWith(avatar);
      const list = chart.querySelector(".relationship-chart__stats");
      list.replaceChildren();
      stats.forEach((stat, index) => {
        const row = document.createElement("div");
        row.className = "relationship-chart__stat";
        const label = document.createElement("dt");
        label.textContent = stat[0].toUpperCase() + stat.slice(1);
        const value = scores.get(face)[index];
        const score = document.createElement("dd");
        score.textContent = `${value} / 10`;
        const meter = document.createElement("meter");
        meter.min = 0;
        meter.max = 10;
        meter.value = value;
        meter.setAttribute("aria-label", label.textContent);
        meter.textContent = `${value} out of 10`;
        row.append(label, score, meter);
        list.append(row);
      });
    }
    faces.forEach((face) => face.addEventListener("click", () => select(face)));
    if (faces.length) select([...faces].sort((a, b) => total(b) - total(a) ||
      a.dataset.name.localeCompare(b.dataset.name))[0]);
  }
})();
