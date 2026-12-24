# Member list design preview

Open `memberlist-preview.html` or select **Members** in the site navigation.
The directory filters sample characters by member group or writer and searches
character names or writer aliases, including writers with multiple characters.
The preview includes 20 sample writers. A URL such
as `memberlist-preview.html?Group=Canol` opens with that group selected. The
names, aliases, images and profile links are examples; they are not connected
to JCink accounts.

The preview uses `skin/templates/memberlist-preview-content.html`,
`skin/css/memberlist-preview.css`, and `skin/javascript/memberlist-preview.js`.
Run `python3 scripts/build-memberlist-preview.py` after changing those files or
the index header and footer.

This is not a paste-ready JCink template. The live Member List Header and Rows
templates, member group values, writer alias field, profile URLs, and any pagination must be
confirmed before integration. The supplied
`docs/jcink-memberlist-filters.txt` is a separate reference; the preview uses
its own local filtering and does not load the external script.
