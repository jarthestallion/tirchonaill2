# Jcink Forum Row Template Reference

The following is a reference request for a future forum row template. It has not
been implemented.

```text
I'm building a custom "Forum Row" HTML template for a Jcink hosted forum
(Admin CP > Skins and Templates > HTML Templates). This template repeats once
for each forum listed inside a category.

Write the HTML and CSS for one forum row using the Jcink variables below.
Copy each variable exactly, including the <!-- |name| --> syntax. These are
server-side placeholders, not ordinary comments, so don't delete, rename or
invent any.

FORUM IDENTITY
<!-- |forum_id| -->              Forum ID number
<!-- |cat_id| -->                Parent category ID
<!-- |name| -->                  Forum name, already linked
<!-- |name_text| -->             Forum name, plain text
<!-- |forum_url| -->             Forum URL
<!-- |description| -->           Description with HTML
<!-- |description_clean| -->     Description without HTML

NEW POST STATUS
<!-- |img_new_post| -->          Forum marker image from the skin set
<!-- |class_new_post| -->        Outputs "forum-new-post" for use as a class
<!-- |last_unread| -->           ">>" go to last unread marker

STATISTICS
<!-- |topics| -->                Topic count
<!-- |replies| -->               Reply count
<!-- |total_posts| -->           Topics plus replies
<!-- |viewing| -->               "(x viewing)" text, if enabled

LAST TOPIC
<!-- |last_post| -->             Last post date
<!-- |last_topic| -->            Title linked to last unread post, if any
<!-- |last_topic_text| -->       Truncated title, no link
<!-- |last_topic_fulltext| -->   Full title, no link
<!-- |last_topic_url| -->        Topic URL
<!-- |last_topic_id| -->         Topic ID

LAST POSTER
<!-- |last_poster| -->           Name linked to profile (text for guests)
<!-- |last_poster_text| -->      Name, no link
<!-- |last_poster_url| -->       Profile URL
<!-- |last_poster_id| -->        Member ID
<!-- |last_poster_g_id| -->      Group ID
<!-- |last_poster_prefix| -->    Group name prefix
<!-- |last_poster_suffix| -->    Group name suffix
<!-- |last_poster_avatar| -->    Avatar as a complete img tag
<!-- |last_poster_avatar_url| --> Avatar URL only

SUBFORUMS AND STAFF
<!-- |subforums| -->             List with "Subforums:" prefix, if any
<!-- |subforums_list| -->        List without the prefix
<!-- |moderators| -->            Moderator members and groups

REQUIREMENTS
- Wrap the row in a div with class "forum-row <!-- |class_new_post| -->",
  id "f_<!-- |forum_id| -->" and data-cat="<!-- |cat_id| -->".
- Where variables duplicate each other (linked vs. plain, avatar tag vs. URL,
  subforums vs. subforums_list), display only one. Put the unused options in
  a reference list in your reply, not in the template.
- Handle empty values cleanly: no subforums, no moderators, no last post,
  no avatar, guest poster.
- Don't nest a link around variables that already contain links.
- Use flexbox or grid, make it work on mobile, and scope all CSS to .forum-row.
- No frameworks. Use JavaScript only if you explain why it's needed.
- Return the HTML template and CSS in separate code blocks.

DESIGN
Colors: [your colors]
Fonts: [your fonts]
Layout: [e.g. icon left, name and description middle, last post right]
```
