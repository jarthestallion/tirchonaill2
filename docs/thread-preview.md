# Thread design preview

Open `thread-preview.html` to view the sample posts, or follow the
“A little room for another story” link in the forum preview. The page shares
the site header, footer, Mabinogi emblem, and breadcrumb styling. Post actions
are examples and are not connected to JCink.
The first post demonstrates a staff claims layout for Aton Cimeni, without a
mini profile. Select a colored member-group tab to view its locations and
example characters. Edit the group panels in `skin/templates/thread-preview-content.html`;
the tabs use `skin/javascript/claims-tabs.js` and show all groups without JavaScript.
The entries and staff label are preview content, not live claims or permission checks.
The next staff post previews canon-family claims, with a tab for each guidebook
family, an Outlander tab, and example household, Laureled, and Telluric entries. Edit its markup in
`skin/templates/canon-families-post.html`; set each entry's
`thread-post__claims--...` class to the character's member group. Family
assignments and claims are examples, not live data.
The neighborhood and affiliation posts use the same tabs and editable,
member-colored example claims. Their templates are
`skin/templates/neighborhood-claims-post.html` and
`skin/templates/affiliation-claims-post.html`.
The thread tag options are also examples: open and closed are alternative
states, not simultaneous statuses for the sample thread.
Hover over a portrait or activate its Character details button to view sample
kind, age, height, talents, and titles. The layouts accommodate up to five
talents and five titles; the sample values are not connected to JCink.
The journal icons currently link to the example thread list, and the inventory
and badge icons open panels containing sample data. Badge panels have Bonus
Cards and Fate Cards sections. The journal destination and collection contents
must be connected to the appropriate JCink fields when the live templates are
integrated.
The inventory displays Rowan's example Ability Points; the other characters'
point totals are not set in the preview.
At screen widths of 700px or less, the mini-profile portrait and its journal,
inventory, and badge icons are hidden; post content and writer details remain.

Thread/post counts overlay the role on hover or keyboard focus; the location
stays visible and the panel does not move.

The preview uses `skin/templates/thread-preview-content.html`,
`skin/css/thread-preview.css`, and the shared forum preview shell. Run
`python3 scripts/build-thread-preview.py` after changing those files or the
index header and footer.

The third post previews an editable five-tab Character Connections journal.
`skin/templates/relationship-chart.html` is the example post HTML; the scoped
stylesheet and script are `skin/css/relationship-chart.css` and
`skin/javascript/relationship-chart.js`. Install the stylesheet and script once
in the skin, then use the HTML in posts where DoHTML is permitted or adapt it to
approved custom BBCode. The tab script supports multiple independent journals;
without JavaScript, all sections remain readable.

Edit names, text, sample portrait URLs and placeholder links in the post HTML.
For an ordinary overview portrait, remove the sample `--portrait-size` and
`--portrait-position` overrides to use a centered cover crop.
In the Relationships tab, copy a face button into a member group and edit its
name, accessible label, portrait class, `data-blurb`, `data-relationship`,
and five `data-*` scores. Set `data-relationship` to a comma-separated list
of `Romance`, `Friendship`, `Rival`, `Enemy`, and/or `Family`; leave it empty
for an untagged character. The pills display the author's preset tags and are
not interactive.
Scores are integers from 0 to 10 for Affection, Trust, Admiration, Attraction,
and Loath. Update the group count when adding or removing faces. Faces sort by
total score, with names breaking ties; the highest is initially selected.
Zero-value stats are hidden. The original relationship description and sample
requirements in the Gift Guide are editable text, not live profile data.
Copy list items for gifts, optionally adding an image. The Plot Hooks tab has
separate panels for open plot ideas and linked wanted ads; copy either as needed.
Replace a wanted card's silhouette icon with an image inside its silhouette
container. In Character Arc, edit or copy aspiration list items and Fate Card
entries, replacing each card's thread link and description. Replace wanted-ad
placeholder links with real URLs.

Checkboxes are interactive only in the current page view: they do not save.
To record an aspiration, edit the post HTML and add `checked` to its input.
No information is loaded from an account or stored by the journal. In the
preview, the journal inherits the enclosing post's member-group color;
standalone posts can set `--connections-group` and
`--connections-group-text` on the journal section.

This is not a paste-ready JCink template. The
[JCink HTML template documentation](https://jcink.com/wiki/jfh-html-templates)
requires specific post anchors and post-content markup for permalinks and
quick-edit; the live Post Row and Mini Profile templates must be confirmed and
preserved when integrating the design.
