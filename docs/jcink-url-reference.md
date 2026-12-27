# JCink URL Reference for Copilot

Save as `/docs/jcink-url-reference.md` in the repo.

## How Copilot should use this file

- JCink is built on Invision Power Board 1.3, so every page is reached through `index.php` with query parameters such as `act=`, `CODE=`, `showforum=`, `showtopic=` and `showuser=`.
- **Only use links from this file** or links that already exist in the exported skin templates. Do not invent `act=` or `CODE=` values.
- Use **relative URLs** (`index.php?act=Members`) so the skin works on any board address.
- Replace `{ID}` placeholders with real IDs from `/docs/board-data.md`.
- In HTML, write `&` as `&amp;` inside `href` attributes if the file is validated; plain `&` works in the browser.
- **Confidence column:**
  - **User-supplied**: provided by the board owner from their own board.
  - **Confirmed**: seen in real JCink or IPB 1.3 markup or documentation during research.
  - **Check**: standard IPB 1.3 behavior but not confirmed for JCink. Test on the board before using.

---

## 1. Board-wide pages

| Link Name | JCink Relative URL | Notes | Confidence |
|---|---|---|---|
| Board index | `index.php` | Forum home page. | Confirmed |
| Last click (online users) | `index.php?act=Online&CODE=listall&sort_key=click` | Online users list sorted by most recent activity. Extra parameters seen on IPB 1.3: `&sort_order=desc&show_mem=all`. | User-supplied, Confirmed |
| Member list | `index.php?act=Members` | Full registered member directory. | User-supplied, Confirmed |
| Member list (custom size/sort) | `index.php?act=Members&max_results=10&filter=ALL&sort_order=asc&sort_key=name` | Parameters: `max_results` (rows per page), `filter` (`ALL` or a letter), `sort_key` (`name`, `posts`, ...), `sort_order` (`asc` / `desc`). | Confirmed |
| Active threads | `index.php?act=Search&CODE=getactive` | Topics with replies in the last 24 hours. | User-supplied |
| New posts since last visit | `index.php?act=Search&CODE=getnew` | Unread topics since the member's last visit. | User-supplied, Confirmed |
| Search | `index.php?act=Search` | Main forum search page. | User-supplied, Confirmed |
| Top posters (Today) | `index.php?act=Stats` | Top 10 posters for the current day. | User-supplied, Confirmed |
| Top posters (Overall) | `index.php?act=Members&max_results=10&sort_key=posts&sort_order=desc` | Member list sorted to show the top 10 all-time posters. | User-supplied, Confirmed |
| Staff / moderating team | `index.php?act=Stats&CODE=leaders` | Lists administrators and moderators. | Check |
| Board help / FAQ | `index.php?act=Help` | Built-in help pages. | Check |
| Calendar | `index.php?act=calendar` | Only works if the calendar is enabled in the Admin CP. | Check |

---

## 2. Account and authentication

| Link Name | JCink Relative URL | Notes | Confidence |
|---|---|---|---|
| Log in | `index.php?act=Login&CODE=00` | Login form. | Confirmed |
| Log out | `index.php?act=Login&CODE=03` | Logs the member out. On a live board this may require a session key (`k=...`) supplied by the skin's own logout tag. Prefer the logout link tag already in the wrapper. | Confirmed (see note) |
| Register | `index.php?act=Reg&CODE=00` | Registration start page. | Confirmed |

---

## 3. Member profiles

| Link Name | JCink Relative URL | Notes | Confidence |
|---|---|---|---|
| View a profile | `index.php?showuser={ID}` | `{ID}` is the member ID. In templates use the engine's member ID variable rather than hardcoding. | Confirmed |
| Friends / contacts popup | `index.php?showuser={ID}&CODE=friends` | Opened in a small popup window by JCink's own UCP markup. | Confirmed |
| Find member's posts | `index.php?act=Search&CODE=getalluser&mid={ID}` | All posts by one member. | Check |

---

## 4. Forums and topics

| Link Name | JCink Relative URL | Notes | Confidence |
|---|---|---|---|
| View a forum | `index.php?showforum={ID}` | `{ID}` from `/docs/board-data.md`. | Confirmed |
| View a topic | `index.php?showtopic={ID}` | Add `&st=N` to jump N posts in (pagination offset). | Confirmed |
| Jump to a specific post | `index.php?showtopic={TOPIC_ID}&view=findpost&p={POST_ID}` | | Check |
| Newest post in a topic | `index.php?showtopic={ID}&view=getnewpost` | | Check |
| Last post in a topic | `index.php?showtopic={ID}&view=getlastpost` | | Check |

---

## 5. Private messages (Messenger)

| Link Name | JCink Relative URL | Notes | Confidence |
|---|---|---|---|
| Compose new message | `index.php?act=Msg&CODE=04` | | Confirmed |
| Inbox | `index.php?act=Msg&CODE=01` | | Confirmed |
| Sent items | `index.php?act=Msg&CODE=01&VID=sent` | | Confirmed |
| Empty PM folders | `index.php?act=Msg&CODE=delete` | Destructive. Do not place near everyday links. | Confirmed |
| Edit storage folders | `index.php?act=Msg&CODE=07` | | Confirmed |
| Archive messages | `index.php?act=Msg&CODE=14` | | Confirmed |
| Saved (unsent) PMs | `index.php?act=Msg&CODE=20` | | Confirmed |
| Message tracker | `index.php?act=Msg&CODE=30` | | Confirmed |

---

## 6. User Control Panel (UCP)

| Link Name | JCink Relative URL | Notes | Confidence |
|---|---|---|---|
| UCP home | `index.php?act=UserCP&CODE=00` | | Confirmed |
| Subscribed topics | `index.php?act=UserCP&CODE=26` | | Confirmed |
| Subscribed forums | `index.php?act=UserCP&CODE=50` | | Confirmed |
| Edit profile info | `index.php?act=UserCP&CODE=01` | | Confirmed |
| Edit signature | `index.php?act=UserCP&CODE=22` | | Confirmed |
| Edit sub-accounts | `index.php?act=UserCP&CODE=54` | | Confirmed |
| Edit avatar settings | `index.php?act=UserCP&CODE=24` | | Confirmed |
| Change username | `index.php?act=UserCP&CODE=52` | | Confirmed |
| Change personal photo | `index.php?act=UserCP&CODE=photo` | | Confirmed |
| Alert settings | `index.php?act=UserCP&CODE=alerts_settings` | | Confirmed |
| Email settings | `index.php?act=UserCP&CODE=02` | | Confirmed |
| Board settings | `index.php?act=UserCP&CODE=04` | | Confirmed |
| Shoutbox settings | `index.php?act=UserCP&CODE=40` | | Confirmed |
| Skin and languages | `index.php?act=UserCP&CODE=06` | Where members switch skins. | Confirmed |
| Change email address | `index.php?act=UserCP&CODE=08` | | Confirmed |
| Change password | `index.php?act=UserCP&CODE=28` | | Confirmed |

---

## 7. Other `act=` values seen on IPB 1.3 boards

These exist as page handlers, but the exact `CODE` values for JCink were not confirmed. Check on the board before linking.

| `act=` value | Purpose |
|---|---|
| `act=Mail` | Email-a-member form |
| `act=SR` | Search results page (session-specific; never hardcode) |
| `act=Search&CODE=show` | Search results (needs a `searchid`; never hardcode) |

---

## 8. Do-not-hardcode list

- **Search result URLs** carry a per-search ID and expire.
- **Logout and "mark read" style actions** can require a session key. Use the link variables from the skin templates.
- **Admin CP URLs** are not part of the public skin and should not be linked in the skin.
- **Board address**: never hardcode `https://yourboard.jcink.net`; stay relative.

---

## 9. How to find links not listed here

1. Open the board in the default skin, log in, and hover over each link. Read the address in the browser status bar.
2. View Page Source and search (Ctrl/Cmd+F) for `act=`.
3. Open the exported `wrapper.html` and templates in `/skin/`; JCink often outputs links through tags rather than raw URLs. Keep those tags.
4. Add anything new to the table above with the `Confirmed` label once it has been tested.

---

## 10. Board-specific links (fill in)

| Link Name | JCink Relative URL | Notes |
|---|---|---|
| Rules | `index.php?showtopic={ID}` | |
| Character application forum | `index.php?showforum={ID}` | |
| Quest board | `index.php?showforum={ID}` | |
| Mechanics guide | `index.php?showtopic={ID}` | |
| Custom pages (if any) | | |
