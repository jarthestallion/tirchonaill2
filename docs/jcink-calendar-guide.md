# JCink Calendar: HTML and CSS Guide

JCink builds the calendar page itself, so you mostly **restyle it with CSS** rather than rewrite its HTML. The calendar isn't listed in the HTML Templates documentation.

## Where the calendar appears

| Where | What it is | What you can change |
|---|---|---|
| `index.php?act=calendar` | Month view | CSS, plus JavaScript if needed |
| Event page | A single event | CSS |
| Board statistics on the index | Upcoming events and birthdays | HTML and CSS |

## Palette variables

Add these to the bottom of the stylesheet first. The rest of the CSS uses them.

```css
/* Change these to switch palettes */
:root {
  --cal-bg: #1f2420;
  --cal-cell: #2a312b;
  --cal-line: #48534a;
  --cal-text: #e8e3d5;
  --cal-accent: #b89b5e;
}
```

## 1. Month view

### Classes and IDs

These come from a copy of the JCink stylesheet in an older public skin. The descriptions are inferred from their names and rules.

| Selector | Likely purpose |
|---|---|
| `.caldate` | Date number in a day box |
| `#calendarname` | Large calendar or month title |
| `#padandcenter` | Centered, padded strip |

The page probably also uses general classes such as `.tableborder`, `.maintitle`, `.titlemedium`, `.row2` and `.row4`. These are shared with other pages, so limit rules to the calendar.

### CSS

```css
/* :has(.caldate) limits these to pages with calendar dates */
body:has(.caldate) .tableborder {
  background: var(--cal-bg);
  border: 1px solid var(--cal-line);
}

body:has(.caldate) #calendarname {
  color: var(--cal-accent);
  font: 28px Georgia, serif;
}

/* A day box */
body:has(.caldate) td:has(> .caldate) {
  background: var(--cal-cell);
  color: var(--cal-text);
  border: 1px solid var(--cal-line);
  vertical-align: top;
}

td:has(> .caldate):hover {
  outline: 2px solid var(--cal-accent);
}

/* The date number */
.caldate {
  background: transparent;
  color: var(--cal-accent);
  text-align: right;
  padding: 4px;
}
```

**Check before relying on it:** right-click a date and choose **Inspect**. `td:has(> .caldate)` only works if `.caldate` sits directly inside the day's table cell.

## 2. Event page

Events open at `index.php?act=calendar&code=showevent&eventid=#`. The main div has the ID `#calendar-events`.

```css
#calendar-events {
  max-width: 700px;
  margin: 0 auto;
}

#calendar-events .postcolor {
  color: var(--cal-text);
  background: var(--cal-cell);
  padding: 16px;
  line-height: 1.6;
}
```

**HTML in event descriptions:** forum answers disagree on whether `dohtml` works here, so test your settings. A JavaScript workaround exists, but it lets anyone who can create events use HTML, which is a security risk.

## 3. Upcoming events on the index

Turn it on under **Admin CP → System Settings → General Configuration → Calendar/Birthday** (show forthcoming events, and the number of days).

In a custom Board Statistics template, use these variables:

```html
<div class="village-calendar">
  <h3>Coming up (next <!-- |events_limit| --> days)</h3>
  <div><!-- |events| --></div>

  <h3>Birthdays today</h3>
  <div><!-- |birthdays_list| --></div>
</div>
```

```css
.village-calendar {
  background: var(--cal-cell, #2a312b);
  color: var(--cal-text, #e8e3d5);
  border-left: 4px solid var(--cal-accent, #b89b5e);
  padding: 12px 16px;
}
```

This is only the calendar section. Add it into the full statistics template so the online list and other stats aren't lost.

## Rules for editing

- Don't invent calendar class names. Inspect the live page and use what is there.
- Scope shared classes to the calendar.
- Keep the JCink variables (`<!-- |name| -->`) exactly as written.
- The month-view CSS hasn't been tested against a live calendar.

## Sources

- [JCink HTML Templates documentation](https://jcink.com/wiki/jfh-html-templates)
- [Public skin with the calendar stylesheet section](https://codepen.io/jessikuh/pen/yVNdyJ)
- [Forum thread: customizing the event page](https://forum.jcink.com/index.php?showtopic=34560)
- [Forum thread: HTML in calendar events](https://forum.jcink.com/index.php?showtopic=35362)
- [Forum thread: forthcoming events settings](https://forum.jcink.com/index.php?showtopic=28225)
