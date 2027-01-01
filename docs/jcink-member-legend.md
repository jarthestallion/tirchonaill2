# JCink user group indicator / member legend

Source: the user-supplied JCink **User Group Indicator / Member Legend**
documentation. This supplements `jcink-html-templates.md`; it is not a
Member List Header/Row or Main Profile template export.

## Enable the data

1. Open **Admin CP > System Settings > General Configuration > Board
   Statistics Set-up**. Set **Show the Group Name Indicator?** to **Yes**.
   The default templates then show the group legend without further styling.
2. Open **Admin CP > Users & Groups > Manage User Groups** and click
   **Resynchronize User Group Member Totals** once.

If the indicator is disabled, `<!-- |member_groups| -->` returns `{}`.
Without the initial resynchronization, group totals can show zero. After
resynchronization the board maintains the counts; it does not need to be
repeated regularly. Do not treat disabled data as real zero member counts.

## Order and visibility

- Set **Admin CP > Users & Groups > Legend Display Order?** to choose each
  group's ascending display position. The documentation states that this
  order also applies to the variable data.
- To hide a group, open **Manage User Groups > Edit** for that group and set
  **Hide this group from the Group Name Indicator legend?** to **Yes**.
  Do not add hidden groups back into a custom legend.

## Variable scope and shape

`<!-- |member_groups| -->` is a JSON string available **only in Board
Statistics and Member List Header templates**, not Board Wrappers.

The supplied documentation embeds it in its supported template like this:

```html
<script>const groups = <!-- |member_groups| -->;</script>
```

| Property | Meaning |
| --- | --- |
| `groups[g_id].id` | Group ID. |
| `groups[g_id].title` | Group title/name. |
| `groups[g_id].prefix` | Group prefix. |
| `groups[g_id].suffix` | Group suffix. |
| `groups[g_id].total` | Numeric member total. |
| `groups[g_id].url` | Relative member-list URL, such as `index.php?act=Members&filter=id`. |

The source's attribute table accidentally lists `prefix` twice. Its
prefix/suffix example explicitly uses `.suffix` for the suffix.

Keep the supplied member-list URLs rather than guessing group-filter routes.
If the wrapper needs this data, emit it from a supported template first;
placing the JCink token directly in the wrapper does not make it available.
Avoid global `const groups` collisions when combining scripts.

## Supplied display examples

The documentation provides variants of the same legend:

- Basic rows: a linked group title followed by its member total.
- Prefix/suffix rows: the group prefix and suffix surround the title.
- Styled flex rows: centered `.group-info` boxes.
- Styled flex columns: `.group-data` boxes inside a titled panel.
- Shape layouts: `.group-data.group-circle` or `.group-data.group-square`,
  with totals inside `.group-total`.

Each variant needs a `<div id="legend"></div>` destination. One styled-row
snippet in the source omits that destination; do not copy it without adding
the element. The source examples build an HTML string in a `for (g_id in
groups)` loop and call `$('#legend').html(legend)`, so they depend on jQuery.

For integration, prefer the repository's vanilla JavaScript conventions:
declare loop variables, guard DOM queries, render group titles as text, and
preserve server-defined group visibility. Prefix/suffix values are intentional
group-formatting HTML, not plain text. Do not use raw HTML insertion for
unrelated member-controlled content. Use the skin's existing palette and
design rather than copying the examples' demonstration colors.
