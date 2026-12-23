# Forum design preview

Open `forum-preview.html` on GitHub Pages to view the test design. It shares the
index header and footer, with breadcrumbs below the Mabinogi emblem and pill,
a two-column subforum grid, and user-created thread examples underneath.
The “A little room for another story” example links to the thread design preview.

## Reusable JCink pieces

- `skin/templates/forum-row.html`: repeated Forum Row HTML using only supplied
  JCink placeholders. Paste it into the matching Forum Row template editor.
- `skin/css/forum-row.css`: paste into the skin stylesheet. All rules are scoped
  to `.forum-row`.
- `skin/templates/forum-preview-content.html` and
  `skin/css/forum-display-preview.css`: design-only page scaffolding, not a
  drop-in Forum Display template.

Run `python3 scripts/build-forum-preview.py` after changing the index, row
template, or preview scaffolding.

The preview marks sample new posts with text instead of a gold border.
