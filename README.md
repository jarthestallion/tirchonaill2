# Tir Chonaill 2 — JCink Skin

A working project for designing and testing a custom JCink forum skin.

## Folders

- `original/` — untouched JCink export for reference and fallback. Do not edit it.
- `skin/` — custom working files.
  - `templates/` — custom JCink templates.
  - `css/` — custom stylesheets.
  - `javascript/` — custom scripts, if needed.
- `assets/` — images, icons, and fonts used by the custom skin.
- `docs/` — JCink references, setup notes, and design decisions.

Make changes in `skin/`, keep the export in `original/` unchanged, and test changes on a separate/test JCink skin before using them on a live board.

The profile and thread previews show example talent ranks. Edit the `Rank A` text beside each talent in `skin/templates/profile-preview-content.html` and `skin/templates/thread-preview-content.html` (D, C, B, A, or S), then rebuild both previews with their `scripts/build-*-preview.py` scripts. These are static preview values, not saved profile fields.

The store, search, reply (`posting-preview.html`), and new-topic (`new-topic-preview.html`) previews reuse the Tir Chonaill header and navigation shown in the thread preview. The shop also reuses the guidebook layout and styles. Rebuild them with `python3 scripts/build-store-preview.py`, `python3 scripts/build-search-preview.py`, and `python3 scripts/build-posting-preview.py` (which generates both posting previews); their sample categories, search form, and post editors are visual examples and are not connected to JCink. The shop menu includes the IBStore sections shown in the reference, including sample staff controls; it does not implement permissions or transactions.

The recent clicks, active threads, recent topics, and top posters previews share the search page design and use sample data. Rebuild all four with `python3 scripts/build-activity-previews.py`; they are not connected to JCink.

## JCink index test skin

Generated skins show a plain dark screen while loading, so the default JCink
layout does not flash before the custom one is applied.

Create an index-only test skin from a full JCink skin export with
`python3 scripts/build-jcink-index.py base.xml index-test.xml`. Import the result
as a **new** skin set under Admin CP → Skins & Templates → Manage Skin Sets; do
not overwrite the active skin. The original board header, advertising, engine
tags, and copyright remain in the export. Other pages retain the base skin.
The builder expects the default JCink link rules in the supplied base export
and stops if they are missing, rather than producing a skin with conflicting
link styles.

The index uses the forums and statistics rendered for the current visitor.
Unconnected activity and group counts remain placeholders, and links to forums
not present in the rendered index are disabled. Log out uses JCink's own link
when available and appears after Recent Clicks for signed-in members. The
explicit Site Codes link remains available even when that forum is not listed
on the index; JCink still enforces forum permissions. The custom
index requires a browser supporting CSS `@scope` and
the standard JCink board statistics markup; otherwise the base index remains
visible. Check the imported test skin while logged in and logged out before
making it active.

The menu's notification and message icons use the links and unread counts
rendered by JCink's board header. Enable the Alert System in Admin CP → System
Settings → General Configuration for alerts. Icons are unavailable when their
native links are absent, and the static preview has no live account data.

On forum pages, the title uses the matching index location name when available,
otherwise the JCink forum name. The description is read from the visitor's
accessible parent or index forum listing; if no listing is available, the title
remains visible and no description is invented. New Topic uses JCink's own
permission-dependent link.