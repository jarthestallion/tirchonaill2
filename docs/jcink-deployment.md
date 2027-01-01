# JCink deployment preparation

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

`skin/export/tir-chonaill-skin.xml` is a complete skin file (stylesheet, wrappers
and templates) built from the reference export with the redesigned home page.
In Admin CP, choose the skin XML upload to install it as a new skin, then
preview it before applying it to the board. Regenerate it with
`python3 scripts/build-jcink-index.py "original/Jcink Forum Hosting Purple-Full.xml" skin/export/tir-chonaill-skin.xml --name "Tir Chonaill"`.
A skin file cannot carry Webpage Maker pages, so the other previews still need
the pasted pages above.
