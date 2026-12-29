## 1. Frontend: remove what no screen does

- [x] 1.1 Remove `isReadonly` from the Timetable Grid (the `home-spot` attribute and the home-area prompt condition become unconditional) and `readonly` from the concert card, with the `ReadonlyIgnoresTaps` story, their unit and composition tests and every `readonly.bind` in stories; verify `git grep -nE "isReadonly|is-readonly|readonly\.bind" -- src test` prints nothing
- [x] 1.2 Remove the concert card's unused `formattedDate` getter and its tests; verify `git grep -n formattedDate -- src test` prints nothing
- [x] 1.3 Set `show-beams.bind="false"` on the Welcome demo, and correct the comments that call the demo's cards "not read-only" and the beam overlay viewport-fixed; verify the Welcome stories still pass, a card opening the concert sheet

## 2. Frontend: cover the new scenarios (`@spec` paths under components/infrastructure/fan/web)

- [x] 2.1 In `timetable-grid.stories.ts`, rename the annotations to "A date's concerts are in their stages' lanes", "A lane without a concert shows a dash" and "Matched cards on screen are lit", and remove the annotation of "Interactive mode dispatches event selection" (the story stays) and the fixed-child probe; verify the three stories pass and the beam story still finds one beam per matched card
- [x] 2.2 Add a story play that reads the dates and each date's lanes by the `list` and `listitem` roles and each separator as a `time` with its date, annotated global/timetable-grid "A screen reader reads dates and lanes as lists"; verify it passes
- [x] 2.3 Add a test that the Concerts view turns the beam effect off, annotated global/timetable-grid "The Concerts view shows no laser beam"; verify it fails with `show-beams.bind="true"` and passes as is
- [x] 2.4 Add a test that loads the Welcome demo with the real `ConcertStore.toDateGroups` and finds every concert unmatched, annotated route/welcome "A visitor sees unmatched cards only"; verify it fails with the demo's hype level at Away and passes as is
- [x] 2.5 Give the Timetable Grid's date list and lane lists `role="list"`, which Safari needs to read them as lists (design.md); verify the story of 2.2 fails without it and passes with it

## 3. Frontend: release

- [ ] 3.1 Release fan web and check production in a browser with Playwright: on the Welcome demo no card is lit and a tapped card opens the concert sheet; on the Timetable of a guest without a home area the HOME lane stays lit with its three empty cards while the home-area prompt is open; a tapped card opens its concert
