# JCink custom mini profile reference

Source: the user-supplied **Custom Mini Profile Templates** tutorial.
This supplements the variable list in `jcink-html-templates.md` and the
supplied default template XML under `original/`.

## Where to edit

Open **Admin CP > Skins & Templates > HTML Templates**, create or edit the
template set allocated to the skin, then choose **Edit > Mini Profile**.

The Mini Profile controls the author information beside each forum post:
avatar, title, group, post count, join date and related details. Its content
can be rearranged and styled with HTML and CSS. This is distinct from the
Main Profile page template.

## Basic example

The tutorial's initial example is:

```html
<!-- |avatar| --> <br />
<!-- |title| --> <br />
<!-- |member_rank_img| --> <br />
<!-- |g_icon| --> <br />
Group: <!-- |member_group| --> <br />
Posts: <!-- |member_posts| --> <br />
Member No.: <!-- |id| --> <br />
Joined: <!-- |member_joined| --> <br />

<!-- |warn_text| --> <!-- |warn_minus| --><!-- |warn_img| --><!-- |warn_add| -->
```

The expanded example adds credits, age and a custom field:

```html
<!-- |avatar| --> <br />
<!-- |title| --> <br />
<!-- |member_rank_img| --> <br />
<!-- |g_icon| --> <br />
Group: <!-- |member_group| --> <br />
Credits: <!-- |points| --> <br />
Posts: <!-- |posts| --> <br />
Member No.: <!-- |id| --> <br />
Joined: <!-- |member_joined| --> <br />
Age: <!-- |age| --> <br /><br />

Mood: <!-- |field_1| --> <br />

<!-- |warn_text| --> <!-- |warn_minus| --><!-- |warn_img| --><!-- |warn_add| -->
```

These are supplied reference examples, not installed project templates.
The tutorial uses both `member_posts` and `posts`; the supplied default
template uses `posts`. Preserve the verified default token rather than
assuming every historical alias works.

The newer variable reference describes `g_icon` as a **URL**, despite its
bare use in this tutorial. Use `member_rank_img` when image-tag output is
needed, or handle the documented URL appropriately.

## Custom fields and store points

- `<!-- |points| -->` displays store currency when that feature is enabled.
  The tutorial calls it "Credits"; use the board's actual currency label.
- `<!-- |age| -->` displays age for users who supplied birthday information.
- Custom profile fields use their Admin CP field number, such as
  `<!-- |field_1| -->` or `<!-- |field_2| -->`.
- Set **Enable use of Custom Profile Field variables in templates?** to
  **Yes** before relying on those fields.
- "Mood", "Age" and "Gender" are tutorial examples, not this board's field
  mappings. Confirm actual field IDs and labels before integrating them.

## Box styling

The supplied tutorial wraps individual information lines in `.postbit` divs,
and puts the avatar/title in a centered box. Its demonstration stylesheet is:

```css
.postbit {
  border-top: solid 1px #C0C0C0;
  border-left: solid 1px #C0C0C0;
  border-right: solid 1px #C0C0C0;
  border-bottom: solid 1px #C0C0C0;
  color: black;
  padding: 3px;
  background: #EFEFEF;
  font-size: 10px;
}
```

Use the existing Tir Chonaill palette, typography and portrait design when
integrating this pattern. The tutorial's old support-forum HTTP image URLs
are examples, not project assets.

## Conditional display

The tutorial demonstrates JavaScript conditions that display `field_1` only
when it is non-empty, optionally also checking `g_id` against a specific
group. Its group `4` is an example, not a verified group mapping for this
board.

Do **not** copy the tutorial's direct field interpolation into JavaScript
strings or `document.write` links. Member-entered quotes, markup or URLs can
break the script or create unsafe output. For implementation, read values
from appropriately escaped markup, guard DOM queries, create links with DOM
APIs, validate URL protocols and use text output where HTML is not intended.

A client-side group condition only affects presentation. It must not be
used to enforce permissions or conceal sensitive information already sent
to the browser.

Retain the warning controls supplied by JCink so moderation functionality
continues to work.
