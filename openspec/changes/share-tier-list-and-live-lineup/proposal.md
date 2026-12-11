## Why

A visitor who follows artists, sees their Timetable and even signs up has no reason to open the app again until a push notification arrives, and nothing they do in the app reaches anyone else. Two images that a fan wants to post, a tier list of how far they would travel for each artist and a festival-style picture of the concerts they plan to attend, give the fan something to come back and update, and bring the people who see the post to Welcome. Both must be live by the public launch at the end of December 2026, when people post their plans for 2027.

## What Changes

- **Tier list image (遠征 Tier 表).** My Artists gains a Share button in its header. It makes an image that lists the fan's artists under AWAY, NEARBY and HOME, the hype levels the fan chose. A guest can make it without an account.
- **Live lineup images (参戦予定).** Timetable's existing share action now makes a festival poster and a festival timetable of the concerts the fan marked in their Ticket Journey. They replace the list of the next 6 concerts, which looks like a copy of a calendar. A fan who has marked no concert sees how to mark one; for a guest, that path leads to sign-up.
- **Share preview.** A new bottom sheet, used by both, shows the images before they are posted. With two images the fan posts either one or both at once.
- **Onboarding leads to the tier list.** The steps up to the Timetable stay as they are. After the celebration, a guide moment on the My Artists tab says what comes next, and the guide moment on the hype dots invites the fan to make a tier list.
- **Welcome greets a friend.** A visitor who arrives from a shared tier list or live lineup reads that they can make their own.
- **Clean-up.** Two My Artists requirements describe a grid view that no longer exists and contradict the list-only requirement; they are removed.

Out of scope: profiles, friends and comments; a public page per tier list; a record of past concerts; a weekly email; replacing the hype dots with dragging; a separate link preview for shared tier lists (design.md decision 7).

**Measurement** (`docs/analytics/event-catalog.md`): new `share.preview.opened` and `tier.shared`; `timetable.shared` gains the property `images`; the guide events gain the moment `timetable.myArtists`. Friends are counted by the existing campaign values on their visit and sign-up.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/share-preview`: the sheet that shows the images, lets the fan choose among them, and hands them to the device's share sheet.

### Modified Capabilities

- `components/infrastructure/fan/web/route/my-artists`: the share control and the tier list image; the new line of the hype dots' guide moment; the two grid-view requirements are removed. (Purpose) also drops the grid view.
- `components/infrastructure/fan/web/route/timetable`: the share action makes the live lineup images; a guide moment points to the My Artists tab.
- `components/infrastructure/fan/web/route/welcome`: the line for a visitor from a shared image.
- `components/infrastructure/fan/web/global/page-help`: Timetable and My Artists help describe the images.
- `components/infrastructure/fan/web/global/analytics`: the filter of sensitive properties, found to drop `timetable.shared`'s `images` while implementing, becomes a requirement that matches property names by their words.
- `stories/recommend-liverty-music-to-a-friend`: the tier list is one more thing a fan shares.

`route/timetable`, `route/welcome`, `global/page-help` and the story are also changed by `prepare-fan-web-for-public-launch`, which is still open; design.md "Migration Plan" states the archive order.

## Impact

- **frontend**: all of the code (My Artists, Timetable, Welcome, page help, the share library, analytics events).
- **specification**: the event catalogue and the specs.
- **backend, cloud-provisioning**: no change. Every value the images show is already returned by an existing RPC.
