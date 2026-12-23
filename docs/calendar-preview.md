# Calendar design

Open `calendar-preview.html` to view the design. Its month navigation and dates
are a preview only; it does not display or edit live Jcink events.

`skin/css/calendar.css` is intended for the Jcink skin stylesheet. It scopes
the design to Jcink's `#calendar` page and existing calendar styles without
replacing native controls or event links, and includes styles for the event
page. See `docs/jcink-calendar-guide.md` for the supplied reference. The live
calendar's HTML was not available during development, so test it on a
duplicate skin and adjust for the board's actual markup before applying it to
the live skin.

Regenerate the preview after changing the index, calendar preview markup, or
calendar styles with `python3 scripts/build-calendar-preview.py`.
