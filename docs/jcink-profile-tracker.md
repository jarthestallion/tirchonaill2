# JCink profile tracker

The profile Tracker tab integrates the auto-tracker by
[FizzyElf](https://fizzyelf.jcink.net). It loads the author's hosted script
when the tab is opened and keeps the attribution in `fizztrackercredits`.
The JCink `<!-- |name| -->` profile tag supplies the viewed character's name;
the static Rowan preview has no JCink data and displays a notice instead.

Install the profile template and its stylesheet on a test JCink skin before
using it on the live board. The tracker expects `trackerwrap`, `historywrap`,
and `fizztrackercredits` to be present once each. It searches all forums by
default; to restrict the search, set `window.trackerParams` in the tracker
loader, for example to `{ includeCategoryIds: ['1', '2'] }`, using the actual
category IDs and including archives and any alternate forums. Do not copy the
example IDs unchanged. Leave the options empty to search all forums.

According to the author's instructions, the tracker searches up to 125 threads,
respects the visitor's forum permissions, and treats locked threads or threads
in a forum named Archives as completed by default. The author's instructions
also describe alternate sections, status icons, archive settings and pop-out
profile integration. Consult them when customizing those features. This
integration loads third-party JavaScript on the JCink site; its availability and
behavior depend on the author and JCink.
