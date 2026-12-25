# Thread design preview

Open `thread-preview.html` to view the three sample posts, or follow the
“A little room for another story” link in the forum preview. The page shares
the site header, footer, Mabinogi emblem, and breadcrumb styling. Post actions
are examples and are not connected to JCink.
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

Thread/post counts appear when the role panel is hovered or keyboard-focused;
the role and location remain visible.

The preview uses `skin/templates/thread-preview-content.html`,
`skin/css/thread-preview.css`, and the shared forum preview shell. Run
`python3 scripts/build-thread-preview.py` after changing those files or the
index header and footer.

The third post previews Aisling's relationship chart, inspired by the supplied
reference with compact face icons instead of full figures. Characters are
grouped by member group, then sorted by the sum of Affection, Trust, Admiration,
Attraction and Loath (descending; alphabetical names break ties). All scores
are integers from 0 to 10; zero is neutral, and Loath contributes to the total
just like the other stats. The highest total is selected initially.

`skin/templates/relationship-chart.html` is the editable player HTML example:
add or copy a face button within its group and change its name, portrait class
and five `data-*` scores. The scoped CSS and JavaScript are in
`skin/css/relationship-chart.css` and `skin/javascript/relationship-chart.js`.
Install those assets once in the skin rather than including scripts in player
posts. Multiple charts are independent. Invalid scores display an error.
For JCink deployment, confirm whether player HTML is enabled or map this
structure to approved custom BBCode; no JCink tags or automatic account data
are assumed. Use absolute hosted image URLs for the deployed skin.

This is not a paste-ready JCink template. The
[JCink HTML template documentation](https://jcink.com/wiki/jfh-html-templates)
requires specific post anchors and post-content markup for permalinks and
quick-edit; the live Post Row and Mini Profile templates must be confirmed and
preserved when integrating the design.
