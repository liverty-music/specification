# Tasks

## 1. frontend: lists

- [x] 1.1 Add `scripts/template-accessibility.spec.ts` with the list rule of design D2, covering `@spec components/infrastructure/fan/web/global/app-shell` "A list that shows no bullets" and "Filter sheet choices", `organizer/web/global/organizer-shell` "A console list that shows no bullets" and "Steps in the guide", `organizer/web/route/scanner` "Reasons of a refused admission" and "Steps in the reception guide", `admin/web/global/app-shell` "A list that shows no bullets"; verify it fails on `main` naming the 71 lists
- [x] 1.2 Add `role="list"` to every list the test names, in all four apps and both guides; verify the test passes

## 2. frontend: text and accessible names

- [x] 2.1 Extend the test with the literal rule of design D3 and the two entry documents' start-up indicators, covering `@spec components/infrastructure/fan/web/global/i18n` "Timetable lanes", "Japanese artist bubble field", "My Artists edit bar", "English filter sheet", "Language choice on Welcome" and "Returning from sign-in", and `organizer/web/global/i18n` "Console still starting"; verify it fails before the fixes
- [x] 2.2 Fix each string as design D4 says, with the `ja` and `en` keys; verify the test passes and a Storybook or component test shows the filter sheet in English
- [x] 2.3 Remove the English default of the loading placeholder's `label`, covering "Loading placeholder"; verify its component test fails before and passes after
- [x] 2.4 Make the order screen return translation keys for its status labels and load error, covering "English order screen"; verify the order route's unit test fails before and passes after

## 3. frontend: ship

- [x] 3.1 Merge the pull request and publish the fan web release; verify on `https://liverty-music.app/welcome?lang=en` that the served `index.html` names the indicator 「読み込み中」, and in the browser that a guest's filter sheet is in English with its artist list carrying `role="list"`
- [x] 3.2 Verify on the organizer and reception origins that the served pages carry the change (organizer start-up text 「読み込み中…」, reception guide lists with `role="list"`)
