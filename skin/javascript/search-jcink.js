function arrangeNativeSearchForm(form) {
  const source = document.getElementById("tc-search-form-source");
  const controls = [...form.elements].filter((control) => /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(control.tagName));
  const keywords = controls.find((control) => control.name === "keywords");
  const forums = controls.find((control) => control.tagName === "SELECT" && control.multiple);
  const submit = controls.find((control) => control.type === "submit");
  if (!source || !keywords || !forums || !submit) {
    console.error("Could not find the native JCink search form or its layout template.");
    return false;
  }

  const layout = source.content.cloneNode(true);
  const slots = Object.fromEntries([...layout.querySelectorAll("[data-tc-search-slot]")]
    .map((slot) => [slot.dataset.tcSearchSlot, slot]));
  const labels = Object.fromEntries([...layout.querySelectorAll("[data-tc-search-label]")]
    .map((label) => [label.dataset.tcSearchLabel, label]));
  const used = new Set();
  const original = document.createElement("div");
  original.hidden = true;
  original.append(...form.childNodes);

  function field(key, control, placeholder) {
    if (!control) {
      slots[key].hidden = true;
      labels[key].hidden = true;
      return;
    }
    if (!control.id) control.id = "tc-search-" + key;
    if (key === "keywords" || key === "member") control.classList.add("tc-search-text-input");
    if (placeholder) control.placeholder = placeholder;
    labels[key].htmlFor = control.id;
    slots[key].replaceWith(control);
    used.add(control);
  }

  function choiceText(control, fallback) {
    const label = control.labels?.[0];
    if (label) return label.textContent.trim();
    let next = control.nextSibling;
    while (next && next.nodeType === Node.TEXT_NODE) {
      if (next.textContent.trim()) return next.textContent.trim();
      next = next.nextSibling;
    }
    return control.title || fallback || control.value;
  }

  function choices(key, inputs, fallback) {
    for (const control of inputs) {
      const label = document.createElement("label");
      label.className = control.type === "checkbox" ? "search-display__check" : "";
      const text = choiceText(control, fallback);
      label.append(control, document.createTextNode(" " + text));
      slots[key].append(label);
      used.add(control);
    }
    if (!inputs.length) slots[key].hidden = true;
  }

  const named = (name) => controls.filter((control) => control.name === name);
  field("keywords", keywords, "What are you looking for?");
  field("member", controls.find((control) => control !== keywords && /^(text|search)$/.test(control.type)),
    "Search posts by a member");
  field("forums", forums);
  forums.size = 7;
  field("date", named("prune").find((control) => control.tagName === "SELECT"));
  field("sort", named("sort_key").find((control) => control.tagName === "SELECT"));
  choices("dateOrder", named("prune_type"));
  choices("sortOrder", named("sort_order"));
  choices("match", named("search_in"));
  choices("results", named("result_type"));
  const checkboxes = controls.filter((control) => control.type === "checkbox");
  const subforums = checkboxes.filter((control) => control.name === "searchsubs"
    || /sub.?forums/i.test(choiceText(control)));
  choices("subforums", subforums, "Include subforums");
  choices("memberOnly", checkboxes.filter((control) => !subforums.includes(control)
    && (control.name === "only_search" || /topics started|started by this member/i.test(choiceText(control)))),
  "Only search topics started by this member");
  slots.submit.replaceWith(submit);
  if (!submit.name) {
    if (submit.tagName === "INPUT") submit.value = "Search the Archives";
    else submit.textContent = "Search the Archives";
  }
  used.add(submit);

  const extra = controls.filter((control) => !used.has(control) && control.type !== "hidden");
  if (extra.length) {
    slots.extra.hidden = false;
    const heading = document.createElement("p");
    heading.textContent = "Additional search options";
    slots.extra.append(heading);
    for (const control of extra) {
      const label = document.createElement("label");
      label.append(document.createTextNode(choiceText(control) + " "), control);
      slots.extra.append(label);
    }
    console.warn("Preserved additional native search fields:", extra.map((control) => control.name));
  }

  const intro = layout.querySelector(".search-display__intro");
  for (const fieldset of layout.querySelectorAll(".search-display__fieldset")) {
    if (!fieldset.querySelector("input,select,button,textarea")) fieldset.hidden = true;
  }
  form.before(intro);
  form.classList.add("search-display__form");
  form.append(layout, original);
  for (let parent = form.parentElement; parent && parent.id !== "tc-index-board"; parent = parent.parentElement) {
    parent.classList.add("tc-search-native-shell");
  }
  return true;
}
