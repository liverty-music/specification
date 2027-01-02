## Why

Welcome's opening now catches a first visitor, but the two screens after it do not keep up: Screen 1 is four lines of text that visitors scroll past without reading, and Screen 2 shows a small timetable that makes no impression. A visitor should reach `[Get Started]` knowing what Liverty Music does for them, and wanting it.

The owner settled the whole design on a moving prototype in seven rounds (`prototype/welcome-screens.html` in this change; open it in a browser). It is the reference for look, motion and pace; the specs state what must hold.

## What Changes

- **Screen 1 becomes a 12-second story.** Cards of the places a fan patrols (artist sites, SNS, ticket sites) fill the screen, one pen stroke strikes them out, 「パトロールはもう終わり」 and the hero title are written by hand, and 「Liverty Music が」 pushes 「あなたが」 out of 「あなたが 追う」. Its button comes last.
- **Screen 2 becomes an 8-second story on a full-screen timetable.** Three new-concert notifications spin into their cards, and a silver and a gold tape carry 「あなただけのタイムテーブルに！」 across it. The actions come last. The timetable no longer scrolls; a card still opens its concert.
- **A tap winds forward to the next message**, never to the end, so that an impatient visitor still gets every message.
- **The opening gets actions for people who have been here before**: 「タイムテーブルを開く」 for a guest with a timetable, `[Log In]` for a fan who signed out. A first visitor sees no change there.
- **Every visitor sees the same Welcome.** The line for a friend from a shared tier list moves from Welcome to Discovery's first guide.
- **Removed:** the guide that pointed to a concert card 5 seconds after the demo timetable appeared.
- **Three analytics events** measure the result: `welcome.story.finished`, `welcome.demo.viewed` and `welcome.opening.continued` (design.md, decision 9).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/welcome`: the stories of Screen 1 and Screen 2, taps, when the actions come, the opening's actions, the events; the demo sequence, its guide and the tier list line are removed.
- `components/infrastructure/fan/web/route/discovery`: the first guide's line for a fan on the tier list story.
- `components/infrastructure/fan/web/global/guide-moment`: Welcome no longer has a guide.
- `components/infrastructure/fan/web/global/design-tokens`: the texts of Welcome's stories are sized to the screen, and which of them use the brand typeface.

## Impact

- **frontend**: `src/routes/welcome/` except the opening's films, the Discovery guide's line, the Japanese and English catalogs, the analytics event names, and the E2E helpers that walk through Welcome, the production checks included. No new package.
- **specification**: three rows in `docs/analytics/event-catalog.md`, and the Welcome part of `docs/fan-story-map.md`.
- **No** proto, backend or cloud-provisioning change: the demo reads the same `ConcertService.ListByArtists` response as today.
- The release goes straight to production, without a preview (design.md, "Migration Plan").
