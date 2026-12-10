## Why

The fan app's shell is exactly as tall as the screen and the document never scrolls, but the shell leaves scrolling to each page. A page that forgets to declare it cuts its content off with no way to reach it. This shipped on the Plan screen (fixed by hand), and the delete-account and sign-in-help pages have the same defect today on a short screen (landscape phone, split screen): 317 px and 245 px of content cannot be reached at 300 px height. The empty states of My Artists and the Timetable are cut off on such a screen too, inside the page's own layout.

## What Changes

- The shell makes every page scrollable by default. A page needs no declaration of its own, so a new page cannot forget it.
- The page-level scroll declarations that pages repeat today are removed.
- Pages with a fixed part and their own scrolling area (Timetable, Settings, My Artists, Discovery) keep their lists as they are; they need no opt-out.
- The empty and loading states of My Artists and the Timetable can be scrolled instead of being cut off.
- A test walks every page of the app on a short screen and checks that the end of its content can be reached, so a page that breaks this fails CI.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: adds the rule that every page's content can be reached by scrolling, whatever the screen's height, without the page declaring it. The Timetable's "only one scrollable element" scenario is reworded: the page host is now able to scroll too, but never has anything to.

## Impact

- Frontend (fan web app) only: the shell's shared stylesheet, the page stylesheets that declare their own page scroll, the My Artists and Timetable stylesheets for their empty and loading states, and one end-to-end test.
- No API, proto, backend or infrastructure change. The organizer console already scrolls from its shell; the admin console and reception app let the document scroll.
