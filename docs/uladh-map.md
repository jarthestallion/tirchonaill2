# Uladh guidebook map

The Map of Uladh guidebook tab uses the supplied map with percentage-positioned
location buttons. Each button opens a native dialog, closed with Close or Escape.

Edit `mapLocations` in `skin/webpages/guidebook.html` to update descriptions,
coordinates, and associated forum links. The optional fifth value is a forum
URL; omit it when no verified forum exists. Tir Chonaill links to the Inside
Tir Chonaill category and uses the Canol image from the homepage.

The eye button switches to the detailed map, hides the sidebar, and
provides zoom, scrolling, keyboard panning, and drag controls. Double-click to
zoom in or right-click to zoom out; the toolbar buttons also control zoom,
up to 500%.
Labels mark places identifiable on the detailed map. Select the eye again to return
to the location map and navigation.

`uladhForums` groups the location dots under the five planned Uladh forums.
Northern and Southern Marches locations use blue dots on both Uladh maps.
Ports use light grey dots.
Their forum buttons use the JCink URLs in `outsideForumSettings`. `uladhArtwork`
maps locations to their chosen images. Some locations share area artwork;
Abb Neagh, Dugald Castle, Sen Mag Castle, and the Cuilin, Dugald, and Sen Mag marketplaces have
dedicated images.

The Map of Erinn has navigation controls over Uladh, Iria, and Belvast. The
Uladh marker opens its map tab; the distinct Iria and Belvast eye buttons show
their detailed maps, which can be zoomed and panned. The supplied region maps
are `iria-world-map.png` and `belvast-world-map.png`.

The Outside of Tir Chonaill homepage section uses six tabs and reuses the
Inside section's layout. Each panel's `--location-art` selects its image.

The hamburger menu lists these six forums by heading, with places shown as
plain text, and its `data-outside-forum` headings link to the corresponding forums.

Run `python3 scripts/build-jcink-guidebook.py` and
`python3 scripts/build-guidebook-preview.py` after editing the guidebook.
