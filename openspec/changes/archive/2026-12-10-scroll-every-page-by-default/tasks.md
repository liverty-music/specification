## 1. Fan web: scrolling from the shell (frontend)

- [x] 1.1 Record the layout of every page on `main` with `LAYOUT_DIR` (frontend AGENTS.md "Layout record"); verify the record exists for the functional project
- [x] 1.2 Add the end-to-end test of design D4, covering the app-shell scenarios "A page taller than the screen", "Every page on a short screen", "An empty page on a short screen", "The shell stays in place" and "A newly opened page starts at its top"; verify it fails on `main` for the delete-account and sign-in-help pages and the empty My Artists and Timetable, and quote the failures
- [x] 1.3 Add the composition rule of design D1 and let the states of My Artists and the Timetable scroll (design D3); verify the test of 1.2 passes
- [x] 1.4 Remove the page-scroll declarations from route stylesheets (design D2); verify the test of 1.2 and `e2e/functional/plan-scroll.spec.ts` still pass, and that `grep` finds no route host declaring `overflow-y: auto`
- [x] 1.5 Compare the layout record with 1.1 and explain every difference; verify Timetable, Settings, My Artists, Discovery and Welcome in a phone-sized browser (fixed parts stay, Welcome still snaps)

## 2. Release and check

- [x] 2.1 Release the frontend and verify on prod, on a 390 × 300 window, that the delete-account page scrolls to its last control
