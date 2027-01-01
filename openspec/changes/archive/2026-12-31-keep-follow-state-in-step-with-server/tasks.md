## 1. frontend: the state (design.md decisions 1, 2, 3, 5, 6)

- [x] 1.1 Write one test for each of the six cases of liverty-music/frontend#1448, for the guest level that overwrites a newer one, and for the receipt written after sign-out, each annotated with its scenario of this change. Run them on the code before the fix, and quote in the pull request which fail and how.
- [x] 1.2 Add `ServerBackedMap` with unit tests of its four operations, and a test with a fixed seed that plays random orders of reads, choices, refusals and sign-outs against a simulated server and compares both once every call is answered. Verify that the test fails when the accepted choices are not applied again to a read's answer.
- [x] 1.3 Move `FollowStore` onto it: the queue per artist, the second attempt, the guest data rules and the new session at sign-out. Verify that the tests of 1.1 pass, and quote the result.

## 2. frontend: the screens (design.md decisions 1, 4, 7)

- [x] 2.1 Build the rows of My Artists from the store, and remove what design.md decision 4 names. Verify with route tests annotated with "List arrives between the two attempts of an unfollow", "Another level before the second attempt", "Another level during the second attempt" and "Both levels refused", with a test that an artist moved from 「画像に載せない」 to AWAY and then to HOME is kept off the image again when both are refused, and that the existing stories and E2E tests of My Artists pass unchanged.
- [x] 2.2 Draw Timetable, its ticket picker and Plan from the derived value (design.md decisions 1 and 4). Verify with a Timetable test annotated with "Timetable opened while a level is being saved", with one where the level is picked while the concerts are still loading, and with a Plan test that the count excludes an artist whose unfollow is being saved.
- [x] 2.3 Move `TicketJourneyStore` onto `ServerBackedMap`. Verify with tests annotated with its two scenarios; quote that "Status saved during the first load" fails without the change.
- [x] 2.4 Add an E2E test annotated with "My Artists reopened while a level is being saved" that fails the first SetHype, holds back the second one and opens the screen again in between.

## 3. frontend: release

- [x] 3.1 Merge and release. With the production test user, hold back the answer of `FollowService.List` in the browser, unfollow an artist meanwhile, and verify on `https://liverty-music.app` that the artist stays off the list after the answer arrives. Follow the artist again afterwards. Done on 2026-12-31 with fan-web v1.219.1. The test user followed nobody, so the test Artist was followed for the check and the user follows nobody again: both answers of `List` held back still named the Artist, `Unfollow` was saved, and after they arrived the list and the list kept on the device were empty.
