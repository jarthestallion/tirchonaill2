# JCink deployment preparation

For the expanded live export `skin/export/tir-chonaill-full.xml`, see
`jcink-live-skin.md`. The original `tir-chonaill-skin.xml` described below is
the index-only export; it must not be presented as the all-page integration.

The GitHub Pages previews are design examples, not live JCink templates. Do
not paste a complete preview page into the active skin or expose its sample
members, posts, counts, or controls as real data.

## Existing starting points

- `original/Jcink Forum Hosting Purple-Full.xml` is the reference export; leave
  it unchanged. Obtain a current full export and back it up before integration.
- `scripts/build-jcink-index.py` builds an index-only test skin from a supplied
  full export. It does not integrate the other previews.
- `scripts/build-jcink-guidebook.py` builds the guidebook Webpage Maker files;
  see the generated files under `skin/webpages/`.
- `docs/forum-preview.md` and `docs/memberlist-preview.md` describe the existing
  forum-row and member-list integration boundaries.

## Installing the preview pages

`python3 scripts/build-jcink-previews.py` (run after the preview builders) writes
one self-contained page per preview to `skin/webpages/jcink-previews/`. These
are static sample pages: nothing on them posts, searches or reads forum data.

1. In Admin CP, open Webpage Maker and create one page per file.
2. Paste the whole file. Turn the board wrapper off if offered, because each
   page already has its own header and footer.
3. Save and open the page. Publish it only where sample content is acceptable.
4. Page links point to the GitHub Pages previews until you add each JCink page
   URL to `skin/webpages/jcink-preview-links.json`, run the builder again and
   paste the updated files.

## Before deploying to the live skin

1. Work on a duplicate test skin. Confirm each target Admin CP template and
   its real JCink markup, tags, form fields, routes, permissions, and pagination
   against the current export; retain required fields, engine tags, and credits.
2. Integrate the forum and thread views, profiles, member list, search, posting,
   calendar, shop, and activity pages individually. Connect real forum data and
   native functionality rather than copying the sample preview entries.
3. Confirm a supported storage and rendering mechanism for per-post trigger
   warning text and chapter numbers before implementing them. The static
   composer previews do not save or publish these values.
4. Verify hosted asset paths and test each page as a guest, member, and staff
   member, including mobile layout and existing posting and moderation flows.
   Keep the active skin unchanged until the test skin has been checked.

## Installing the skin XML

`skin/export/tir-chonaill-skin.xml` is a full JCink skin file with all four
sections JCink exports (stylesheet, wrappers, macros, templates), in the layout
of the reference export. Compared with that export it adds only the redesigned
home page: its CSS, the board wrapper markup and script. Macros and templates
are unchanged, so the forum, thread, profile and other views keep JCink's
default templates, and the other previews still need the pasted pages above.

1. Download the raw file from GitHub. Do not open the GitHub Pages URL; a
   browser tries to parse `.xml` files and reports an error, because the file
   is a raw dump like JCink's own exports, not well-formed XML.
2. In Admin CP, open Skins and Templates, then Manage Skin Sets, and upload the
   file under "Create new skin set". It installs as a new skin set named
   "Tir Chonaill"; the current skin is not changed.
3. Check the new set as a guest and as a member before making it the default.

Regenerate it after changing `index.html` or `skin/javascript/index-jcink.js`
(a test fails while the download is out of date):

```
python3 scripts/build-jcink-index.py "original/Jcink Forum Hosting Purple-Full.xml" skin/export/tir-chonaill-skin.xml --name "Tir Chonaill"
python3 scripts/jcink_skin.py skin/export/tir-chonaill-skin.xml
```

The builder refuses to write a file that fails `scripts/jcink_skin.py`. Its
checks follow JCink's own export and the upload notes: one section of each
kind in JCink's order, a `.post1` rule for the upload validation, every wrapper
tag present once, balanced CSS, and ASCII-only text (the home page's symbols
are written as HTML references, or as CSS and JavaScript escapes). The
stylesheet is also kept free of characters that break XML parsing.

The file has not been uploaded to a JCink board, so the importer itself is
unverified. If JCink rejects it, note the exact message shown. JCink's wiki
also describes upload boxes under Board Wrappers and Stylesheets that extract
just that section from a skin file, which is a way to install the same file in
pieces.
