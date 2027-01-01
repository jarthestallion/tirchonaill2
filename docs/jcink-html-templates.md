# JCink HTML template reference

Source: the user-supplied **Jcink Forum Hosting: HTML Templates** documentation.
The supplied default template set is preserved at
`original/Jcink Forum Hosting Default 1.0.1-templates.xml`.

## Installation and scope

Open **Admin CP > Skins and Templates > HTML Templates**. Create a template
set, then allocate it to the intended skin under **Manage Skin Sets**.
A newly created, unallocated template set is not automatically used by a skin.

HTML templates provide control over the layout of their particular section.
They do not require the default styling or decorative class names. Preserve
required engine output, form fields, moderation controls and script-dependent
anchors and IDs when redesigning them.

A full skin export with an empty `<templates>` section uses built-in defaults;
it does not provide those default template bodies. Obtain the separate template
export rather than repeatedly exporting the same skin. The supplied template
set contains `cat_head`, `forum_row`, `subf_head`, `redirect_row`, `topic_row`,
`topic_list_head`, `board_stats`, `mini_profile` and `post_row`. It does **not**
contain Main Profile or Member List Header/Row template bodies.

The subsequently supplied Member List Header/Row bodies are preserved
separately in `original/Jcink Member List-default-templates.xml`, including
their native form fields and pagination. The original nine-section template
export remains unchanged. An individual blank template editor falls back to
JCink's built-in template for that section; selecting **System Default**
under **Manage Skin Sets > Edit** selects the built-in template set.

Variables are section-specific. Use the documented token exactly as shown.
Where the supplied default template uses a different token from this
documentation, preserve it until the alias is verified; do not silently rename
it. Examples include `description` versus `topic_desc`, `post_icon` versus
`posticon`, and `attachment` versus `attachments`.

## Category Headers

| Variable | Output |
| --- | --- |
| `<!-- |cat_id| -->` | Category ID. |
| `<!-- |cat_name| -->` | Category name. |
| `<!-- |collapsed_class| -->` | Collapsed/expanded category class. |
| `<!-- |collapse_img| -->` | Collapse/expand image macro. |
| `<!-- |collapsed_style| -->` | `display: none;` or an empty style. |
| `<% FORUM_ROWS %>` | **Required** forum rows for this category. |

## Subforum Headers

| Variable | Output |
| --- | --- |
| `<!-- |forum_id| -->` | Current forum ID. |
| `<% FORUM_ROWS %>` | **Required** subforum rows. |

## Forum Rows

| Variable | Output |
| --- | --- |
| `<!-- |img_new_post| -->` | Forum marker image macro. |
| `<!-- |class_new_post| -->` | `forum-new-post` class when applicable. |
| `<!-- |name| -->` | Forum name with a link. |
| `<!-- |name_text| -->` | Forum name without a link. |
| `<!-- |forum_url| -->` | Full forum URL. |
| `<!-- |forum_id| -->` | Forum ID. |
| `<!-- |cat_id| -->` | Category ID. |
| `<!-- |description| -->` | Forum description, including HTML. |
| `<!-- |description_clean| -->` | Description without HTML. |
| `<!-- |topics| -->` | Topic count. |
| `<!-- |replies| -->` | Reply count. |
| `<!-- |total_posts| -->` | Combined topic and reply count. |
| `<!-- |last_post| -->` | Last post date. |
| `<!-- |last_topic| -->` | Last topic title linked to the last unread post, if any. |
| `<!-- |last_topic_text| -->` | Truncated last topic title without a link. |
| `<!-- |last_topic_fulltext| -->` | Full last topic title without a link. |
| `<!-- |last_topic_url| -->` | Full last topic URL. |
| `<!-- |last_topic_id| -->` | Last topic ID. |
| `<!-- |last_poster| -->` | Last author linked to their profile, or guest text. |
| `<!-- |last_poster_avatar| -->` | Last author's avatar image tag. |
| `<!-- |last_poster_avatar_url| -->` | Last author's avatar URL. |
| `<!-- |last_poster_text| -->` | Last author's name without a link. |
| `<!-- |last_poster_prefix| -->` | Last author's group prefix. |
| `<!-- |last_poster_suffix| -->` | Last author's group suffix. |
| `<!-- |last_poster_url| -->` | Last author's profile URL. |
| `<!-- |last_poster_id| -->` | Last author's member ID. |
| `<!-- |last_poster_g_id| -->` | Last author's group ID. |
| `<!-- |last_unread| -->` | Go-to-last-unread marker macro. |
| `<!-- |subforums| -->` | Subforum list with its label. |
| `<!-- |subforums_list| -->` | Subforum list without the label. |
| `<!-- |moderators| -->` | Forum moderator members and groups. |
| `<!-- |viewing| -->` | Viewing count, if enabled. |

## Redirect Rows

Applicable Forum Row variables also work here. Use `<{BR_REDIRECT}>` for the
redirect marker. Do not use `redirect_url` as the destination when redirect
hits must be counted: it bypasses the counting route.

| Variable | Output |
| --- | --- |
| `<!-- |redirect_on| -->` | Redirect on/off value. |
| `<!-- |redirect_url| -->` | Destination URL, supplied for convenience. |
| `<!-- |redirect_hits| -->` | Redirect hit count. |

## Topic List Headers

| Variable | Output |
| --- | --- |
| `<!-- |forum_id| -->` | Forum ID. |
| `<!-- |forum_name| -->` | Forum name. |
| `<!-- |mod_form_end| -->` | **Required** moderation form ending. |
| `<!-- |forum_active| -->` | Users browsing the forum. |
| `<!-- |sort_options| -->` | Sort controls. |
| `<% TOPIC_ROWS %>` | **Required** topic rows. |
| `<% ANNOUNCEMENTS %>` | Announcements; omitting it removes their display. |

## Topic Rows

| Variable | Output |
| --- | --- |
| `<!-- |tid| -->` | Topic ID. |
| `<!-- |macro_img| -->` | Topic marker macro. |
| `<!-- |posticon| -->` | Topic post icon. |
| `<!-- |topic| -->` | Topic title with a link. |
| `<!-- |topic_text| -->` | Topic title without a link. |
| `<!-- |topic_url| -->` | Full topic URL. |
| `<!-- |pages| -->` | Topic pagination links. |
| `<!-- |topic_desc| -->` | Topic description. |
| `<!-- |starter| -->` | Starter's name linked to their profile. |
| `<!-- |starter_name| -->` | Starter's name without a link. |
| `<!-- |starter_id| -->` | Starter's member ID. |
| `<!-- |starter_g_id| -->` | Starter's group ID. |
| `<!-- |starter_avatar| -->` | Starter's avatar image tag. |
| `<!-- |starter_avatar_url| -->` | Starter's avatar URL. |
| `<!-- |start_date| -->` | Topic start date. |
| `<!-- |replies| -->` | Reply count with a who-posted link. |
| `<!-- |replies_int| -->` | Integer reply count. |
| `<!-- |views| -->` | View count. |
| `<!-- |last_post| -->` | Most recent post date. |
| `<!-- |last_poster| -->` | Last author's name with a profile link. |
| `<!-- |last_poster_text| -->` | Last author's name; verify actual rendering because the supplied description is ambiguous about links. |
| `<!-- |last_poster_avatar| -->` | Last author's avatar image tag. |
| `<!-- |last_poster_avatar_url| -->` | Last author's avatar URL. |
| `<!-- |last_post_url| -->` | Last post URL. |
| `<!-- |last_poster_id| -->` | Last author's member ID. |
| `<!-- |last_poster_g_id| -->` | Last author's group ID. |
| `<!-- |prefix| -->` | Topic prefix, such as pinned. |
| `<!-- |go_new_post| -->` | Newest-post link and marker, only when there is a new post. |
| `<!-- |class_new_post| -->` | `topic-new-post` class when applicable. |
| `<!-- |mod_checkbox| -->` | Moderation checkbox; empty for non-moderators. |
| `<!-- |type| -->` | `announcement`, `pinned` or `regular`. |

Topic-list macros:

| Macro | Replacement |
| --- | --- |
| `T_ANNO_SUBHEAD` | `<div class='topic-title-row'>Announcements</div>` |
| `T_PIN_SUBHEAD` | `<div class='topic-title-row'>Important Topics</div>` |
| `T_REG_SUBHEAD` | `<div class='topic-title-row'>Forum Topics</div>` |
| `NO_TOPICS` | `<div class='no-topics-row'>No topics were found. This is either because there are no topics in this forum, or the topics are older than the current age cut-off.</div>` |

## Board Statistics

| Variable | Output |
| --- | --- |
| `<!-- |total_users| -->` | Total online users, including guests and anonymous users. |
| `<!-- |total_guests| -->` | Online guests. |
| `<!-- |total_anons| -->` | Online anonymous users. |
| `<!-- |total_mems| -->` | Online members. |
| `<!-- |online_list| -->` | Comma-separated online member profile links. |
| `<!-- |online_legend| -->` | Group legend links, if enabled. |
| `<!-- |list_links| -->` | Detailed Last Click / Member Name links. |
| `<!-- |events| -->` | Events being observed. |
| `<!-- |events_limit| -->` | Forthcoming-events interval in days. |
| `<!-- |birthdays| -->` | Today's birthday count. |
| `<!-- |birthdays_list| -->` | Birthday members and ages. |
| `<!-- |total_posts| -->` | Forum-wide post count. |
| `<!-- |total_mem_reg| -->` | Registered member count. |
| `<!-- |newest_member| -->` | Newest member profile link. |
| `<!-- |most_online| -->` | Record concurrent user count, including guests and members. |
| `<!-- |most_online_date| -->` | Date of the concurrent-user record. |
| `<!-- |online_today| -->` | Members online today. |
| `<!-- |online_today_list| -->` | Comma-separated profile links for members online today. |
| `<!-- |most_online_oneday| -->` | Record one-day member count. |
| `<!-- |most_online_oneday_date| -->` | Date of the one-day record. |
| `<!-- |store_products| -->` | Store item count. |
| `<!-- |store_value| -->` | Total store item value. |
| `<!-- |points_total| -->` | Total forum currency. |
| `<!-- |points_banked| -->` | Currency in the forum bank. |
| `<!-- |points_circulated| -->` | Currency outside the bank. |
| `<!-- |richest_member| -->` | Richest member profile link. |
| `<!-- |richest_member_total| -->` | Richest member's worth. |
| `<!-- |quick_login| -->` | Quick-login form, only when logged out. |
| `<!-- |toplinks| -->` | Top-member/activity links above board statistics. |
| `<!-- |member_groups| -->` | **JSON**, permissible group legend data. |

## Main Profiles

The Main Profile template replaces the entire profile area.

JCink does not publish a default Main Profile template body. Leave that editor
blank to use the built-in profile; entering custom markup replaces the whole
profile area. The absence of a default body is not a blocker to creating a
custom layout from the documented variables below.

The supplied starter skeleton uses only documented profile variables:

```html
<div class="main-profile-wrapper">
  <div class="profile-header">
    <h1><!-- |name| --></h1>
    <div class="profile-avatar"><!-- |avatar| --></div>
  </div>
  <div class="profile-details">
    <p><strong>Group:</strong> <!-- |group| --></p>
    <p><strong>Posts:</strong> <!-- |posts| --></p>
    <p><strong>Joined:</strong> <!-- |joined| --></p>
  </div>
</div>
```

This skeleton is a reference, not the finished Tir Chonaill profile design.

| Variable | Output |
| --- | --- |
| `<!-- |id| -->` | Profile member ID. |
| `<!-- |parent_id| -->` | Parent account ID. |
| `<!-- |parent_name| -->` | Parent account name. |
| `<!-- |g_id| -->` | Group ID. |
| `<!-- |avatar| -->` | Avatar image tag. |
| `<!-- |avatar_url| -->` | Avatar URL. |
| `<!-- |name| -->` | Username. |
| `<!-- |group| -->` | Group name. |
| `<!-- |photo| -->` | Personal photo image tag. |
| `<!-- |photo_url| -->` | Personal photo URL. |
| `<!-- |reputation| -->` | Reputation information. |
| `<!-- |title| -->` | Custom title. |
| `<!-- |location| -->` | Location. |
| `<!-- |birthday| -->` | Birthday. |
| `<!-- |age| -->` | Age calculated from birthday. |
| `<!-- |website| -->` | Website link tag. |
| `<!-- |website_url| -->` | Website URL. |
| `<!-- |interests| -->` | Interests. |
| `<!-- |joined| -->` | Join date. |
| `<!-- |local_time| -->` | Local time. |
| `<!-- |posts_day| -->` | Posts per day. |
| `<!-- |status| -->` | Online/offline status. |
| `<!-- |activity| -->` | Current activity. |
| `<!-- |last_activity| -->` | Last activity date. |
| `<!-- |last_post| -->` | Last post date. |
| `<!-- |awards| -->` | Award images/badges. |
| `<!-- |awards_total| -->` | Award count. |
| `<!-- |posts| -->` | Post count. |
| `<!-- |points| -->` | Store points. |
| `<!-- |pm| -->` | Full send-PM URL. |
| `<!-- |email| -->` | Full send-email URL. |
| `<!-- |signature| -->` | Signature. |
| `<!-- |visitors| -->` | **JSON**, recent visitors. |
| `<!-- |comments| -->` | **JSON**, recent comments. |
| `<!-- |comment_form| -->` | Profile comment form HTML. |
| `<!-- |friends| -->` | **JSON**, recent friends. |
| `<!-- |subaccounts| -->` | Subaccount dropdown. |

## Member List Headers

| Variable | Output |
| --- | --- |
| `<!-- |search_input| -->` | Name search input. |
| `<!-- |group_dropdown| -->` | Group selector. |
| `<!-- |sortby_dropdown| -->` | Sort-key selector. |
| `<!-- |order_dropdown| -->` | Sort-order selector. |
| `<!-- |max_dropdown| -->` | Members-per-page selector. |
| `<!-- |pages| -->` | Pagination links. |
| `<!-- |photoonly_checkbox| -->` | Photo-only filter checkbox. |
| `<!-- |member_groups| -->` | **JSON**, permissible group legend data. |
| `<% MEMBERLIST_ROWS %>` | **Required** member rows. |

## Member List Rows

| Variable | Output |
| --- | --- |
| `<!-- |id| -->` | Member ID. |
| `<!-- |parent_id| -->` | Parent account ID. |
| `<!-- |g_id| -->` | Group ID. |
| `<!-- |avatar| -->` | Avatar image tag. |
| `<!-- |avatar_url| -->` | Avatar URL. |
| `<!-- |name| -->` | Linked name with group prefix/suffix. |
| `<!-- |member_name| -->` | Username without a link. |
| `<!-- |prefix| -->` | Group prefix. |
| `<!-- |suffix| -->` | Group suffix. |
| `<!-- |group| -->` | Group name; `g_title` also works. |
| `<!-- |pips| -->` | Rank. |
| `<!-- |photo_macro| -->` | Photo image macro. |
| `<!-- |email_macro| -->` | Email image macro. |
| `<!-- |title| -->` | Custom or rank-based title. |
| `<!-- |location| -->` | Location. |
| `<!-- |birthday| -->` | Birthday. |
| `<!-- |age| -->` | Age. |
| `<!-- |website| -->` | Website link. |
| `<!-- |interests| -->` | Interests. |
| `<!-- |joined| -->` | Join date. |
| `<!-- |last_activity| -->` | Last activity date. |
| `<!-- |last_post| -->` | Last post date. |
| `<!-- |posts| -->` | Post count. |
| `<!-- |points| -->` | Points count. |
| `<!-- |pm| -->` | Full send-PM URL. |
| `<!-- |email| -->` | Full send-email URL. |
| `<!-- |website_url| -->` | Full website URL. |

## Mini Profiles

| Variable | Output |
| --- | --- |
| `<!-- |author_name| -->` | Author name without a link. |
| `<!-- |name| -->` | Linked author name with group prefix/suffix. |
| `<!-- |avatar| -->` | Avatar image tag. |
| `<!-- |avatar_url| -->` | Avatar URL. |
| `<!-- |id| -->` | Author member ID. |
| `<!-- |topic_id| -->` | Topic ID. |
| `<!-- |forum_id| -->` | Forum ID. |
| `<!-- |parent_id| -->` | Parent account ID. |
| `<!-- |posts| -->` | Post count. |
| `<!-- |points| -->` | Points count. |
| `<!-- |title| -->` | Title. |
| `<!-- |signature| -->` | Signature. |
| `<!-- |age| -->` | Age, if available. |
| `<!-- |member_joined| -->` | Join date. |
| `<!-- |website| -->` | Website link. |
| `<!-- |email| -->` | Email. |
| `<!-- |name_prefix| -->` | Store-purchased name prefix HTML. |
| `<!-- |name_suffix| -->` | Store-purchased name suffix HTML. |
| `<!-- |g_id| -->` | Group ID. |
| `<!-- |prefix| -->` | Group prefix. |
| `<!-- |suffix| -->` | Group suffix. |
| `<!-- |g_title| -->` | Group name. |
| `<!-- |g_icon| -->` | Group icon URL. |
| `<!-- |member_rank_img| -->` | Group icon image tag or pips. |
| `<!-- |icon_id| -->` | Icon ID. |
| `<!-- |warn_text| -->` | Warning text. |
| `<!-- |warn_minus| -->` | Subtract-warning control. |
| `<!-- |warn_img| -->` | Warning bar image. |
| `<!-- |warn_add| -->` | Add-warning control. |
| `<!-- |member_inventory| -->` | Inventory, if enabled. |
| `<!-- |status| -->` | Online/offline status. |
| `<!-- |rep| -->` | Reputation status. |
| `<!-- |awards_total| -->` | Award count with a link. |
| `<!-- |awards| -->` | Award images/badges. |

## Post Rows

| Variable | Output |
| --- | --- |
| `<!-- |pid| -->` | Post ID. |
| `<!-- |topic_id| -->` | Topic ID. |
| `<!-- |forum_id| -->` | Forum ID. |
| `<!-- |poster_id| -->` | Author member ID. |
| `<!-- |g_id| -->` | Author group ID. |
| `<!-- |name_prefix| -->` | Author group prefix. |
| `<!-- |author_name| -->` | Author name without a link. |
| `<!-- |name| -->` | Linked author name with group prefix/suffix. |
| `<!-- |avatar| -->` | Avatar image tag. |
| `<!-- |avatar_url| -->` | Avatar URL. |
| `<!-- |name_suffix| -->` | Author group suffix. |
| `<!-- |post_css| -->` | `post1` or `post2` class. |
| `<!-- |posticon| -->` | Post icon. |
| `<!-- |permalink| -->` | Full post URL. |
| `<!-- |post_date| -->` | Post date. |
| `<!-- |mod_checkbox| -->` | Moderation checkbox, only for moderators. |
| `<!-- |mini_profile| -->` | Mini Profile template output. |
| `<!-- |signature| -->` | Author signature. |
| `<!-- |attachments| -->` | Attachments, if any. |
| `<!-- |post| -->` | Actual post content. |
| `<!-- |ip_address| -->` | Post IP address, only for staff. |
| `<!-- |report_link| -->` | Report button. |
| `<!-- |delete_button| -->` | Delete button, if enabled. |
| `<!-- |edit_button| -->` | Edit button, if permitted. |
| `<!-- |quote_button| -->` | Quote button. |
| `<!-- |pm| -->` | Author PM button. |
| `<!-- |email| -->` | Author email button. |
| `<!-- |rep_options| -->` | Post reputation controls. |
| `<!-- |posts| -->` | Author post count. |
| `<!-- |points| -->` | Author points. |
| `<!-- |g_title| -->` | Author group title. |
| `<!-- |awards| -->` | Author awards. |

### Required permalink and quick-edit structure

Keep the permalink anchor:

```html
<a name='entry<!-- |pid| -->'></a>
```

Copy the quick-edit structure exactly:

```html
<div id="pid_<!-- |pid| -->"><!-- THE POST <!-- |pid| --> --><div class='postcolor'><!-- |post| --></div><!-- |signature| --><!-- THE POST --></div>
```

Use `id="pid_<!-- |pid| -->"` **only once per post**. Duplicating it breaks
Quick Edit. Mini Profile output is optional in Post Rows, but provides access
to author variables not available directly in Post Rows.

## Custom fields and JSON

Main Profiles, Member List Rows, Mini Profiles and Post Rows can read custom
profile fields using `<!-- |field_#| -->`, for example `<!-- |field_1| -->`.
Resolve each field number against **this board's Admin CP** before using it;
the documentation does not define which field stores a writer alias,
character information or another project-specific value.

JSON variables are not ordinary text or Boolean output. Treat `member_groups`,
`visitors`, `comments` and `friends` according to their documented JSON shapes;
do not assume they are HTML or invent a schema.

For the supplied `member_groups` shape, enablement, count resynchronization
and legend examples, see `jcink-member-legend.md`.

For the supplied Mini Profile tutorial, custom-field enablement, example
layouts and conditional-display cautions, see `jcink-mini-profile.md`.
