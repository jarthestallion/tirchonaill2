# Thread design preview

Open `thread-preview.html` to view the two sample posts, or follow the
“A little room for another story” link in the forum preview. The page shares
the site header, footer, Mabinogi emblem, and breadcrumb styling. Post actions
and battle details are examples and are not connected to JCink.
The thread tag options are also examples: open and closed are alternative
states, not simultaneous statuses for the sample thread.

The preview uses `skin/templates/thread-preview-content.html`,
`skin/css/thread-preview.css`, and the shared forum preview shell. Run
`python3 scripts/build-thread-preview.py` after changing those files or the
index header and footer.

This is not a paste-ready JCink template. The
[JCink HTML template documentation](https://jcink.com/wiki/jfh-html-templates)
requires specific post anchors and post-content markup for permalinks and
quick-edit; the live Post Row and Mini Profile templates must be confirmed and
preserved when integrating the design.
