Custom templates, stylesheets, and scripts for the JCink skin belong in this folder. Keep the original export under `original/` unchanged.

The guidebook source is `webpages/guidebook.html`. Run
`python3 scripts/build-guidebook-preview.py` to regenerate the standalone
preview, and `python3 scripts/build-jcink-guidebook.py` to generate
`webpages/guidebook-jcink.html` for the JCink Webpage Maker. The latter uses
public repository URLs for artwork, including the generated
`assets/images/backgrounds/guidebook-arch.jpg`; publish the assets before
installing it. Use the existing board wrapper and test on a test page first.
The guidebook still contains explicitly marked placeholder content.

The calendar stylesheet is `css/calendar.css`; see `../docs/calendar-preview.md` for the preview and JCink installation notes.