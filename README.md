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