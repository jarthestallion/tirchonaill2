# Uladh guidebook map

The Map of Uladh guidebook tab uses the supplied map with percentage-positioned
location buttons. Each button opens a native dialog, closed with Close or Escape.
The sidebar toggle expands the map without changing the selected tab.

Edit `mapLocations` in `skin/webpages/guidebook.html` to update descriptions,
coordinates, and associated forum links. The optional fifth value is a forum
URL; omit it when no verified forum exists. Tir Chonaill currently links to the
design-only forum preview. Live JCink forum URLs have not been supplied and are
not guessed.

Run `python3 scripts/build-guidebook-preview.py` after editing the guidebook.
