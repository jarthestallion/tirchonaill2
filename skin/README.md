Custom templates, stylesheets, and scripts for the JCink skin belong in this folder. Keep the original export under `original/` unchanged.

The guidebook source is `webpages/guidebook.html`. Run
`python3 scripts/build-guidebook-preview.py` to regenerate the standalone
preview, and `python3 scripts/build-jcink-guidebook.py` to generate
`webpages/guidebook-jcink.html` for the JCink Webpage Maker. The latter uses
public repository URLs for artwork, including the generated
`assets/images/backgrounds/guidebook-arch.jpg`; publish the assets before
installing it. Use the existing board wrapper and test on a test page first.
The guidebook still contains explicitly marked placeholder content.

For a separate stylesheet, the same generator also creates
`css/guidebook-jcink.css` and `webpages/guidebook-jcink-split.html`. On a
test skin, append the CSS to the skin stylesheet and paste the split HTML into
a Webpage Maker page. The page retains its scripts for navigation and the
interactive map, plus font and icon stylesheet links. Do not remove the styles
from an existing page until its selected skin has the separate CSS installed.
The original `guidebook-jcink.html` remains self-contained.

The calendar stylesheet is `css/calendar.css`; see `../docs/calendar-preview.md` for the preview and JCink installation notes.