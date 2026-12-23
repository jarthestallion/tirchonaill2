# Forum design preview

Open `forum-preview.html` on GitHub Pages to view the test design. It shares the
index header and footer, with breadcrumbs below the Mabinogi emblem and pill,
a two-column subforum grid, and full-width forum rows underneath. All displayed
names, counts, dates, and links inside the sample rows are demonstration data.
Sample forum links stay within the preview rather than claiming real board IDs.
The four foreground marker icons are Font Awesome design experiments: the live
row continues to display JCink's configured new-post marker over the Mabinogi
emblem. The gold border indicates the sample new-post state.

## Reusable JCink pieces

- `skin/templates/forum-row.html`: repeated Forum Row HTML using only the supplied
  placeholders. Paste into the matching Forum Row template editor.
- `skin/css/forum-row.css`: paste into the skin stylesheet. All rules are scoped
  to `.forum-row`. Add `forum-row--card` to the row's outer class for the card
  presentation and put repeated cards in a grid container. The emblem uses a
  public image URL; replace it if the image is hosted elsewhere. Load Old
  Standard TT in regular and bold italic in the board wrapper for the titles.
  Full-width row variants are centered at 92% of their container, or 100% on
  small screens.
- `skin/templates/forum-preview-content.html` and
  `skin/css/forum-display-preview.css`: design-only page scaffolding. They are
  **not** a drop-in Forum Display template: the actual forum-display/subforum
  container template and its insertion placeholders must be supplied before
  integration. Use JCink's existing navigation output for live breadcrumbs;
  never hard-code the preview's Village Center trail site-wide.

The row uses linked forum/topic/poster output without nesting links. The avatar
is a neutral blue circle when absent; guests remain unlinked text. An empty
last-post date displays "No posts yet". Empty descriptions, viewing counts,
subforum lists, and moderator output are hidden. Keep the variable-only wrappers
on one line, without adding whitespace inside them, so `:empty` works after
server substitution. CSS `:has()` requires a modern browser.

Unused alternatives remain in `docs/forum-row-reference.md`: `name_text`,
`forum_url`, `description_clean`, `total_posts`, `last_topic_text`,
`last_topic_fulltext`, `last_topic_url`, `last_topic_id`, `last_poster_text`,
`last_poster_url`, `last_poster_id`, `last_poster_g_id`, `last_poster_prefix`,
`last_poster_suffix`, `last_poster_avatar_url`, and `subforums`.

## Updating the preview

Run `python3 scripts/build-forum-preview.py` from the repository root after
changing the index, row template, preview scaffolding, or linked preview CSS.
This generates a static page and versioned stylesheet links; no runtime fetching
or JavaScript rendering is needed for forum content.
The existing index script still handles the hamburger menu.
