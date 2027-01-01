# JCink Skin Development Guide for GitHub Copilot

> Place this file at `.github/copilot-instructions.md` in the repository root. Copilot reads it automatically as repository-wide instructions.

---

## 1. Project Overview

- **Project:** A custom skin for a **JCink** forum, **"Tir Chonaill"**, a village-life roleplay community.
- **Style:** Image-heavy, atmospheric design. Visual reference screenshots are in `/design/` (if present). Match them as closely as possible.
- **Themes:** The skin must ship with **both a dark palette and a light palette**, switchable by the user (see Section 8).
- **Starting point:** The default JCink skin. All work is a modification of the default markup, never a rewrite from scratch.
- **Deliverable:** Code that is pasted by hand into the JCink Admin CP. There is no build step, no server, no deploy pipeline.

---

## 2. What JCink Is (Critical Context)

JCink is a free, hosted forum service built on a heavily modified **Invision Power Board 1.3** codebase.

Consequences you must respect:

1. **Only front-end code exists.** HTML, CSS, and JavaScript. There is no PHP, no server-side code, no database access, no build tools, no npm, no Sass, no bundlers.
2. **All dynamic content comes from JCink template tags and variables** inserted by the forum engine before the page reaches the browser. You cannot create new data sources.
3. **Markup is table-heavy and legacy.** Much of the default HTML uses `<table>`. Do not convert tables to divs unless explicitly asked, because the forum's own scripts and tags may depend on the structure.
4. **Class names and IDs are mostly inherited from IPB 1.3.** Keep them.
5. **Code is edited as plain text in a browser textarea.** Keep files simple, readable, and paste-ready.

---

## 3. Golden Rules (Never Break These)

1. **Never invent JCink template tags, variables, macros, or conditionals.** If a tag is not already present in the repository files or listed in Section 5, do not use it. Ask the user instead.
2. **Preserve every existing template tag exactly as written.** This includes `<% ... %>` tags, `{...}` variables, `<{...}>` macros, `<if="...">` / `<else>` / `</if>` blocks, and `$...` variables. Do not rename, reformat, reorder inside, add spaces to, or "clean up" these.
3. **Never remove or alter `<% BOARD %>`, `<% CSS %>`, `<% JAVASCRIPT %>`, `<% NAVIGATION %>`, or the copyright/credit output** in the wrapper. Removing them breaks the forum or violates JCink's terms.
4. **Do not rename, delete, or restructure existing form fields, `name=` attributes, `action=` URLs, hidden inputs, or `id=` attributes** inside forms (login, post, search, PM, profile edit). Style them only.
5. **Do not use frameworks that need a build step** (React, Vue, Tailwind CLI, Sass, TypeScript). Plain HTML/CSS/vanilla JS only. A CDN `<link>` or `<script>` is acceptable if justified (e.g. a Google Font, Font Awesome).
6. **Prefer CSS over HTML changes.** Re-skin with the stylesheet first. Edit templates only when CSS cannot achieve the result.
7. **When unsure, say so.** Add a short comment or ask the user. A wrong guess breaks a live forum.

---

## 4. Repository Structure

Mirror JCink's skin sections as separate files so each can be pasted into its own Admin CP box.

```
/.github/
  copilot-instructions.md      <- this file
/design/                       <- reference screenshots, moodboards, palette notes (read-only reference)
/skin/
  stylesheet.css               <- main CSS (pasted into Stylesheet editor)
  wrapper.html                 <- Board Wrapper (header, footer, outer layout)
  macros.txt                   <- image macro list (name -> image URL)
  /templates/
    board-index.html           <- forum/category listing (homepage)
    forum-display.html         <- topic list inside a forum
    topic-view.html            <- posts in a topic
    post-screen.html           <- new topic / reply editor
    profile.html               <- member profile
    messenger.html             <- private messages
    login-register.html
    global-elements.html       <- shared bits (member bar, pagination, etc.)
    ...
  /js/
    theme-toggle.js
    extras.js
/docs/
  tag-reference.md             <- tags confirmed from the user's own skin
  changelog.md
```

**File header convention:** every file starts with a comment stating which Admin CP section it belongs to.

```html
<!-- JCINK SECTION: Board Wrapper -->
```
```css
/* JCINK SECTION: Stylesheet */
```

If the user adds a file whose name differs from the above, follow the user's naming.

---

## 5. Template Tags: What Is and Isn't Safe

### 5.1 The golden source of truth

The **default JCink skin and template sets exported into this repo**, together with the user-supplied documentation in `docs/jcink-html-templates.md`, are the authority. Read that reference and the applicable exported template before writing template code. Variables are section-specific; preserve existing tokens when the documentation and an export differ until the alias is verified. Do not assume an empty `<templates>` section contains the built-in default templates.

### 5.2 Tag families you will encounter

| Pattern | What it is | Handling |
|---|---|---|
| `<% TAG_NAME %>` | Wrapper-level placeholder replaced by the engine (CSS, board content, navigation, etc.) | Keep verbatim, keep inside the wrapper |
| `{variable}` / `{$variable}` / `$data['x']` style variables | Dynamic data in section templates (usernames, post bodies, counts) | Keep verbatim, move only as whole units |
| `<{MACRO_NAME}>` | Image macro, replaced by an `<img>` defined in the Macros editor | Keep verbatim; define new ones in `macros.txt` |
| `<if="...">` ... `<else>` ... `</if>` | Conditional blocks | Keep the condition text exactly; never nest differently from the original |

Tag names vary by section. Do not assume a tag from one section works in another.

### 5.3 Wrapper tags commonly present

These typically appear in the Board Wrapper. Confirm each against the user's actual `wrapper.html` before using:

- `<% CSS %>`: injects the stylesheet. Required, in `<head>`.
- `<% JAVASCRIPT %>`: injects JCink's core scripts. Required.
- `<% TITLE %>`: page title output.
- `<% BOARD %>`: the main page content (all the section templates render here). Required, exactly once.
- `<% NAVIGATION %>`: breadcrumb trail.
- `<% COPYRIGHT %>` or the JCink credit: leave in place and visible.

If the wrapper contains other `<% ... %>` tags, treat them as required engine tags.

### 5.4 Adding a new tag

If a design needs data you do not see a tag for (for example, a "latest topic" widget on the homepage), **do not guess a tag.** Write a clearly marked placeholder and ask the user:

```html
<!-- TODO: confirm JCink tag for latest-topic title with the user -->
```

---

## 6. Where Each Kind of Change Belongs

| Goal | Where |
|---|---|
| Colors, fonts, spacing, borders, backgrounds, hover states | `stylesheet.css` |
| Outer page layout, header banner, footer, site-wide nav | `wrapper.html` |
| Rearranging forum rows, adding decorative elements to the homepage | `templates/board-index.html` |
| Post layout (avatar, name, info panel, signature) | `templates/topic-view.html` |
| Replacing buttons like Reply / New Topic with images | `macros.txt` (image macros) plus CSS |
| Theme switching, small interactions | `js/theme-toggle.js` and `js/extras.js` |

Rule of thumb: **CSS first, wrapper second, section template last.**

---

## 7. CSS Guidance

### 7.1 Inherited IPB 1.3 class names (use these to restyle default markup)

Verify each against the exported default skin before relying on it. These are the classes the default markup is built around:

- Page and containers: `#content`, `.borderwrap`, `.tableborder`, `.tablefill`, `.tablepad`, `.tablebasic`
- Titles and headers: `.maintitle`, `.titlemedium`, `.category`, `.formsubtitle`, `.subtitle`, `.pformstrip`, `.catend`
- Table rows: `.row1`, `.row2`, `.row3`, `.row4` (alternating cell backgrounds)
- Posts: `.post1`, `.post2`, `.postcolor`, `.postdetails`, `.signature`, `.edit`
- Quotes and code: `.quotetop`, `.quotemain`, `.codetop`, `.codemain`
- Forms: `.forminput`, `.textinput`, `.formbuttonrow`, `.formbutton`, `.codebuttons`
- Links and text: `.desc`, `.lastaction`, `.smalltext`

### 7.2 Structure and style

- Use **CSS custom properties** for every color, font, and spacing value that repeats (see Section 8).
- Organize the stylesheet in labeled sections:

```css
/* ==========================================================
   1. VARIABLES / THEMES
   2. RESET & BASE
   3. WRAPPER / LAYOUT
   4. HEADER & NAVIGATION
   5. BOARD INDEX (categories, forum rows)
   6. FORUM DISPLAY (topic lists)
   7. TOPIC VIEW (posts)
   8. POST / EDITOR SCREEN
   9. PROFILE
  10. MESSENGER
  11. FORMS & BUTTONS
  12. UTILITY & RESPONSIVE
   ========================================================== */
```

- **Do not use `!important`** unless you need to beat inline styles or forum-generated styles, and add a comment when you do.
- Because the legacy markup is nested tables, expect to need selectors like `.borderwrap .maintitle` and `.tableborder td.row1`. Keep specificity low and consistent.
- Keep selectors scoped to the forum's own classes. Do not use broad tag selectors (`td { ... }`, `a { ... }`) without a parent container, since they will leak into editors, popups, and the admin-adjacent UI.
- Support modern browsers. Flexbox and grid are fine on **wrapper-level layout and new elements you add**. Be cautious applying `display: flex` or `grid` directly to `<table>` / `<td>` elements because it can break layouts.
- **Responsive:** add `@media` rules for tablet (≤ 900px) and phone (≤ 600px). Legacy tables need `overflow-x: auto` wrappers or stacking rules so they do not break on mobile.
- Include `<meta name="viewport" content="width=device-width, initial-scale=1">` in the wrapper `<head>` if it is missing.

---

## 8. Dark and Light Palettes

Implement both themes with CSS variables and a `data-theme` attribute on `<html>`.

```css
:root,
[data-theme="dark"] {
  --bg-page:        /* fill from /design palette */;
  --bg-surface:     ;
  --bg-surface-alt: ;
  --text-main:      ;
  --text-muted:     ;
  --accent:         ;
  --accent-hover:   ;
  --border:         ;
  --link:           ;
  --link-hover:     ;
}

[data-theme="light"] {
  --bg-page:        ;
  --bg-surface:     ;
  --bg-surface-alt: ;
  --text-main:      ;
  --text-muted:     ;
  --accent:         ;
  --accent-hover:   ;
  --border:         ;
  --link:           ;
  --link-hover:     ;
}
```

Rules:

- **Never hardcode a color** anywhere outside the variable blocks. Everything else uses `var(--...)`.
- Palette values come from the files in `/design/` or from the user. If no value is given, **ask**; do not invent a palette.
- Maintain readable contrast in both themes (WCAG AA: 4.5:1 for body text).
- Images that must change per theme (header banners, textures, ornaments) should use theme-specific variables, for example `--header-image: url("...")`, defined in each theme block.

Theme toggle (`js/theme-toggle.js`), plain JavaScript:

```js
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  var prefersLight = window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: light)").matches;
  root.setAttribute("data-theme", saved || (prefersLight ? "light" : "dark"));

  window.toggleTheme = function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  };
})();
```

Load it in the wrapper `<head>` so the theme applies before the page paints (avoids a flash). Add a toggle button in the header that calls `toggleTheme()`.

---

## 9. Images (This Skin Is Image-Heavy)

- JCink does **not** provide generous file hosting for skin assets. Images are normally hosted externally and referenced by absolute `https://` URLs.
- **Never use relative image paths** (`images/banner.png`). They will not resolve on the live forum.
- Keep all image URLs in **one place** so they are easy to swap:
  - CSS images: define as variables at the top of the stylesheet:
    ```css
    :root {
      --img-header-dark:  url("https://example.com/header-dark.png");
      --img-header-light: url("https://example.com/header-light.png");
    }
    ```
  - HTML images: use image macros (`<{MACRO_NAME}>`) where a replaceable image is needed, defined in `macros.txt`.
- Use placeholder URLs (`https://example.com/...`) when real URLs are not available, and mark each with `/* TODO: replace with hosted image */`.
- Always set `background-size`, `background-position`, and `background-repeat` explicitly.
- Provide `alt` text for meaningful images; use `alt=""` for decorative ones.
- Keep file weight in mind: compress images, prefer WebP or optimized PNG/JPG, and use `loading="lazy"` on `<img>` elements that are below the fold.
- Prefer CSS backgrounds for decoration (`::before` / `::after`) so the markup stays clean.

---

## 10. Fonts and Icons

- Google Fonts via `<link>` in the wrapper `<head>` (or `@import` at the very top of the stylesheet) is fine.
- Always provide fallbacks: `font-family: "Name", Georgia, serif;`
- Icon libraries (e.g. Font Awesome via CDN) are allowed. Pin a version in the URL.
- Choose a small number of font families (one heading face, one body face) to keep load time down.

---

## 11. JavaScript Guidance

- **Vanilla JS only** unless the user says otherwise. Do not assume jQuery is loaded; some JCink skins include it and some do not. If jQuery is required, load it explicitly by CDN with a pinned version, and say so.
- Wrap code in an IIFE or `DOMContentLoaded` handler. Do not pollute the global scope except for functions called from inline `onclick` (like `toggleTheme`).
- **Never break JCink's own scripts.** Do not override or redefine globals the forum defines. Do not remove `<% JAVASCRIPT %>`.
- Guard every DOM query (`if (el) { ... }`), since the same wrapper renders on every page and elements will not always exist.
- `localStorage` access must be wrapped in `try/catch`.
- Keep scripts small and well commented. Do not add large libraries for minor effects; CSS transitions are preferred.

---

## 12. Accessibility and Quality

- Visible focus styles on links, buttons, and inputs.
- Do not rely on color alone to convey state.
- Keep logical heading order in new markup you add.
- Do not hide the forum's required UI (login, post buttons, moderation links) behind decorative elements.
- Test mentally against: a guest, a logged-in member, an admin/moderator, a very long username, a very long topic title, a post with a wide image or table, and a mobile viewport.

---

## 13. Workflow Copilot Should Follow

1. **Read first.** Open the relevant file(s) and `/docs/tag-reference.md` and `/design/` before writing code.
2. **Make the smallest change that works.** Modify existing markup rather than replacing whole files.
3. **Keep every template tag intact.** Re-check after editing that no `<% %>`, `{ }`, `<{ }>`, or `<if>` token was altered or lost.
4. **Output paste-ready code.** Complete, working blocks with a header comment naming the Admin CP section. No ellipses (`...`) standing in for real code in the final file.
5. **Explain where to paste it.** After a change, state the Admin CP section it goes into.
6. **Log changes** in `/docs/changelog.md` with date, file, and one-line description.
7. **Ask when blocked.** Missing palette values, image URLs, unknown tags, or ambiguous design details are questions for the user, not guesses.

### Pasting into JCink (for reference)

In the forum's **Admin CP** use the **Skin Manager** area. Each file in `/skin/` is pasted into the matching editor:

- Board Wrapper → `wrapper.html`
- Stylesheet (CSS) → `stylesheet.css`
- Macros / image replacements → `macros.txt`
- Skin template sections (Board Index, Topic View, etc.) → files in `/skin/templates/`

Always work on a **duplicate/test skin** first, never directly on the live default skin, and keep a backup copy of the previous version before replacing anything.

---

## 14. Things Copilot Must Not Do

- Do not use PHP, Node, Python, or any server-side logic in the skin.
- Do not output code that depends on a build step or package installation.
- Do not use relative asset paths.
- Do not hardcode colors outside the theme variable blocks.
- Do not delete or rename form fields, IDs used by forum scripts, or required template tags.
- Do not invent JCink tags, macros, or conditionals.
- Do not remove JCink credits/copyright output.
- Do not replace entire templates with newly generated markup when a targeted edit would do.
- Do not add tracking scripts, ads, or external dependencies the user did not request.

---

## 15. Quick Reference: Common Requests

**"Restyle the forum list on the homepage."**
Edit `stylesheet.css` targeting `.borderwrap`, `.maintitle`, `.category`, `.row1`/`.row2` inside the board index. Only touch `board-index.html` if new decorative elements are needed, and keep all forum tags intact.

**"Make the header a banner image."**
Add the image variables to `:root` per theme, apply to a header container in `wrapper.html` via CSS background, keep `<% NAVIGATION %>` and any member-bar tags in place.

**"Replace Reply / New Topic buttons with images."**
Define the image macros in `macros.txt`, then size and position with CSS. Do not remove the surrounding links.

**"Add a dark/light toggle."**
Use Section 8. Variables in the stylesheet, `theme-toggle.js` in the wrapper `<head>`, a button in the header.

**"Make it mobile friendly."**
Add the viewport meta, then `@media` rules. Wrap wide tables in a scroll container or stack cells; do not change the table's underlying structure.

---

## 16. Project-Specific Notes (fill in / keep updated)

- JCink HTML Templates: read `docs/jcink-html-templates.md` before integrating previews. It records the supplied variables, required row outputs, permalink anchor and exact Quick Edit structure. The supplied default template set is preserved at `original/Jcink Forum Hosting Default 1.0.1-templates.xml`; it does not include Main Profile or Member List Header/Row bodies. Create template sets under Admin CP > Skins and Templates > HTML Templates, then allocate them under Manage Skin Sets. Custom fields must be mapped to actual Admin CP field numbers, never guessed.
- Member legend: read `docs/jcink-member-legend.md`. `<!-- |member_groups| -->` is available only in Board Statistics and Member List Headers, not Board Wrappers. Enable the Group Name Indicator and resynchronize group totals once before relying on counts; disabled data is `{}`, not confirmed zero totals. Respect configured group visibility, legend order and supplied member-list URLs.
- Mini profiles: read `docs/jcink-mini-profile.md` for the supplied tutorial. Enable custom profile field variables before relying on them, confirm field/group IDs against this board, and preserve moderation warning controls. Do not interpolate member fields into JavaScript strings or `document.write`; client-side conditions are presentation only, not permissions.
- Main Profile: JCink does not publish a default template body. A blank editor uses the built-in profile; custom markup replaces the entire profile area. Build the custom design with documented variables rather than requesting a nonexistent default template.
- The subsequently supplied Member List Header/Row default bodies are in `original/Jcink Member List-default-templates.xml`. Use them to preserve native search/filter form fields, pagination and member-row output; no further default member-list export is needed.
- Writer aliases are plain written text, not separate JCink member profiles. Do not create writer accounts or profile links, or assume parent-account data represents the writer alias. Confirm where each character's alias text is stored before wiring it to the member directory or profile.
- The supplied custom field definitions are in `original/Tir Chonaill-pfields-01-01-2027.json`. Writer alias is `field_22`; see `docs/jcink-live-skin.md` for the remaining mappings. The expanded export is built by `scripts/build-jcink-full.py`; keep its documented native-layout differences explicit and never label the old index-only export complete.
- Posting: when Trigger warning is selected on a topic or reply, let the writer enter the specific warning and display it with that post's warning icon. A new topic accepts a chapter number in digits rather than a fixed chapter list; map it to the thread's top pill using words (for example, `1` displays `Chapter One`). The current posting and thread pages are visual previews only: confirm a supported JCink storage and rendering mechanism before implementing persistence, without inventing template tags.
- Forum name: Tir Chonaill
- Reference design: see `/design/` (homepage/index screenshot)
- Dark palette: _to be filled in from design_
- Light palette: _to be filled in from design_
- Heading font: _TBD_
- Body font: _TBD_
- Hosted image base URL: _TBD_
- Confirmed template tags for this skin: see `/docs/tag-reference.md`
