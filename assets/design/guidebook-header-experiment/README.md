# Guidebook header experiment

An isolated, single-file header mockup based on the provided `index (1).html` title styling/colors and the original `preview.html` feature set. It is not connected to the active skin.

Open `index.html` in a browser. The background and announcement images, web fonts, and icons are remote resources and require an internet connection. The background image uses the repository's public raw URL without the supplied `?token=...` query string; a token is unnecessary for a public image and should not be embedded in source.

The background uses `object-fit: contain` to avoid cropping the source artwork and obscuring faces. On different screen proportions, contain may leave background-colored space around the image rather than crop it.
