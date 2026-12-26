# Uladh guidebook map

The Map of Uladh guidebook tab uses the supplied map with percentage-positioned
location buttons. Each button opens a native dialog, closed with Close or Escape.

Edit `mapLocations` in `skin/webpages/guidebook.html` to update descriptions,
coordinates, and associated forum links. The optional fifth value is a forum
URL; omit it when no verified forum exists. Tir Chonaill currently links to the
design-only forum preview. Live JCink forum URLs have not been supplied and are
not guessed.

`uladhForums` groups the location dots under the five planned Uladh forums.
Their map buttons are disabled until real forum URLs are added as `url` values
in `outsideForumSettings`. `uladhArtwork`
maps locations to their chosen images. Castle and marketplace dots use their
parent area's image.

The sixth planned forum is Eastern Lands, covering the Continent of Iria and
the Island of Belfast. Its dots appear on the existing Map of Erinn with their
chosen images.

The Outside of Tir Chonaill homepage section uses six tabs and reuses the
Inside section's layout. Each panel's `--location-art` selects its image.

The hamburger menu lists these six forums by heading, with places shown as
plain text. Its `data-outside-forum` headings need real forum URLs before they
can become links; remove `aria-disabled` and the placeholder title when adding
each `href`.

Run `python3 scripts/build-guidebook-preview.py` after editing the guidebook.
