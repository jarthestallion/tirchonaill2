# Expanded live JCink skin export

Upload `skin/export/tir-chonaill-full.xml` under **Admin CP > Skins and
Templates > Manage Skin Sets > Create new skin set**. It is named
**Tir Chonaill - All Pages**, so it can be tested separately from the existing
index skin. Do not make it the default until it has been checked on the board.

This is a live-page integration, not the static preview Webpage Maker bundle.
Its twelve HTML templates use JCink member/topic/post output. It keeps native
forms, pagination, announcements, permission-dependent moderation controls,
the post permalink anchor and the Quick Edit content boundary.

## Coverage and differences from the previews

| Area | Integration |
| --- | --- |
| Index | Existing custom index and native forum/statistics adapter, plus real group totals when enabled. Recent cards show the poster below the thread title; character and quest cards use visible native forum rows, fetching accessible parent forums when needed. |
| Statistics footer | Shows the newest member, native hosting credits and visible forum thread counts, including listed subforums. The latest-activity panel and recent-thread carousel use the first page of JCink's active-threads search for the past week. Counts depend on the visitor's forum permissions and visible subforum listings. |
| Forum/topic lists | Live forum and subforum rows use standalone rounded cards with red, italic Old Standard headers. Two-column grids center an unpaired final card; narrow screens use one column. Category headings share the forum title's O/P ornaments, with 25px additional space beneath them. The last-visit banner, duplicate native statistics and cookie/mark-all-read row are hidden. Native links, descriptions, counts, last posts and moderator controls are retained; advertising is not hidden. Sample preview forums and topics are not copied into the board. |
| Thread | Custom post cards and mini profiles, actual post content and native action buttons. |
| Main Profile | Custom profile layout, real character fields, writer details, talents, titles, photo, awards, contact links and native comment form. |
| Member directory | Actual member cards; native search/group/sort/page controls remain intact. Writer alias filtering is explicitly limited to the current page. |
| New topic/reply | Native editor and submission form, themed controls, optional warning/chapter metadata. |
| Search form | Uses the Search the Site design with keyword and member fields, two headed panels, forum selection and refinement fieldsets. Original JCink controls, values, selected forums, hidden fields, form action and submission handlers are retained. Unrecognized native controls remain visible under Additional search options; result pages keep their native layout. |
| Calendar, shop | Native page bodies/forms under the shared theme. These retain built-in structure rather than reproducing every element of the static previews. |
| Recent clicks, active threads, recent topics, top posters | Native Online/Search/Members routes, shared theme and activity navigation; no sample counts or rows. Recent Topics uses JCink's unread-post route (`getnew`), not an invented newest-topic API. |
| Guidebook | Existing guidebook content and interactions bundled in an accessible dialog opened by normal guidebook-link clicks. No Webpage Maker installation is needed for the dialog. |
| Relationship/claims post widgets | Existing stylesheet/scripts are bundled. Their actual post content still has to be posted on the board; a skin import cannot create topics or migrate post records. |

This is **not** yet a pixel-for-pixel conversion of every static preview.
The hamburger menu uses vertical lines beside submenu items, including both
columns on wide screens; standalone links have no line. Subheadings and
submenu items share the same small font size.
Index location activity overlays fit their contents up to their available width,
have a translucent background and a subtle inner outline open at the bottom,
and use the latest poster's personal photo, falling back to the default image.
They show the latest thread, poster and counts without a location pill.
Character and notice-board activity cards also use the latest poster's
personal photo when available. Photos are read from accessible member profiles;
unavailable or missing photos use the default. Wanted-ad category links are
enabled when their native forum rows are accessible. The Updates card shows
only the latest topic title.
Native utility pages such as the shop and account controls use dark-grey
content backgrounds and light-grey headers.
The Site Shop uses the guidebook's gold top bar, light sidebar, dark content
and a guidebook-style heading based on each page's native title, with a matching
Tir Chonaill / Site Shop sidebar brand, while retaining the native shop controls.
The brand name stays on one line as the sidebar changes width.
Category and subforum-only pages have reduced space before the footer.
Single forum cards are centered at the usual card width on wider screens.
Native New Poll links are hidden; poll creation must also be disabled in
JCink permissions to prevent access via a direct link.
The cookie/delete-and-mark-all-read row is hidden on all pages, together with
its trailing line break.
Forum-page New Topic links, search/jump controls, moderation tools and
read/subscribe actions use the browsing summary's light grey (`#c6c6c6`).
The archive-search submit button matches New Topic's appearance and hover.
Recent-thread carousel controls use the site's Font Awesome arrow icons.
The footer's latest-activity portrait uses the latest poster's personal photo,
falling back to the default image. Its dark-grey panels have inner outlines,
and the member, thread and post totals each have a distinct right-aligned icon.
Moderation controls have 8px gaps, double the search/jump controls' spacing.
Forums without a topic-list header, such as a subforum-only Wanted page, use
their native breadcrumb name for the same O/P ornamental heading as categories.
On forum pages only Topic Moderation Options stay visible, 8px below the topic
panel. The bottom New Topic link, forum search, forum jump, read/subscribe links
and cookie links are hidden there. The users-browsing summary is one line, 25%
smaller, with a ✦ before the member list. Sort controls appear in uppercase
inside a dark-grey pill without an inner outline; sort and moderation controls are flat.
Forum-card last-post details are uppercase without the last-unread arrow, with
the bold white latest-topic title above the date.
Subforum links are light-grey pills with a blue hover. An unpaired final card spans both
columns with its label aligned to the left column. Quick login is removed.
The profile tracker links to native member-post search rather than loading a
third-party automatic tracker. Native calendar/shop/search-results/activity structures
remain in use, and existing real forum records remain authoritative.

## Board configuration

The supplied field definitions are preserved at
`original/Tir Chonaill-pfields-01-01-2027.json`. The builder checks that every
custom field it references exists in that definition export.

- Enable **use of Custom Profile Field variables in templates**.
- Keep the field numbers from the supplied export. The skin does not create or
  renumber fields, and does not contain member-entered field values.
- For group counts, enable the Group Name Indicator and resynchronize totals
  once, as described in `jcink-member-legend.md`.
  - An em dash on a group tile means its count is unavailable, not zero. Check
    the legend settings, group visibility and group names if it persists.
- Calendar and shop still depend on the board's own feature settings and
  permissions.

Key field mappings:

| Fields | Meaning |
| --- | --- |
| 1, 2, 4, 5, 6, 7 | Full character name, birthdate, character age, kind, faith, role. |
| 8, 9, 10 | Village location, postal address, associations. |
| 11-16 | Expression, build, eyes, height, hair, appearance description. |
| 17-20 | Personality, relationship status, destiny, freeform profile content. |
| 22-26 | Plain-text writer alias, writer age, pronouns, timezone, content warnings. |
| 27-31 and 32-36 | Five talents and their corresponding ranks. |
| 37-41 | Five titles. |
| 42, 43, 44 | Face claim, banner image URL, mini profile image URL. |

Aliases are plain text, not separate member profiles. Image URLs are read from
the rendered fields, checked for HTTP/HTTPS protocols, and assigned through DOM
APIs rather than interpolated into executable JavaScript.

## Post content options

NSFW and trigger warning options are available when a unique native textarea
editor is found. A selected trigger warning requires specific text. New-topic
chapter input uses digits and supports up to three digits.

These values are saved as standard readable BBCode at the beginning of the
post, not as invented JCink database fields. The thread adapter renders the
warning icons and a chapter pill (for example, `1` becomes `Chapter One`).
Without JavaScript, the saved metadata remains readable in the post body.
Existing metadata can be edited in the native post editor. It is not
automatically mapped back to the option checkboxes on edit.

If the editor cannot be identified uniquely, the adapter logs a warning and
does not interfere with native posting.

## Regeneration

```
PYTHONDONTWRITEBYTECODE=1 python3 scripts/build-jcink-full.py skin/export/tir-chonaill-full.xml
PYTHONDONTWRITEBYTECODE=1 python3 scripts/jcink_skin.py skin/export/tir-chonaill-full.xml
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -p test_jcink_full.py
```

Assets are hosted from the public repository; publish them before installation.
The export is checked against native-page browser fixtures, not an actual
JCink Admin CP import. Posting, Quick Edit, permissions, media, guidebook links,
and each page must still be tested on the new skin before activating it.
The live board was unreachable while implementing the search layout, so its
exact search-form markup has not been verified against this adapter.
The builder uses a historical reference export, not the board's current
configuration. Back up the current skin and test imports as a separate skin;
do not overwrite the live skin or assume subsequent Admin CP edits are included.

Dedicated automated review, CodeQL and secret-scanning tools were unavailable
in this session. A local credential-pattern check is not a substitute for
those tools.
