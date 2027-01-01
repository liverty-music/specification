## 1. frontend: the words of each screen's area choices (components/infrastructure/fan/web/route/discovery, components/infrastructure/fan/web/global/home-area-selector)

- [ ] 1.1 Make `HomeAreaSheet` take the translation keys of its title and line from the screen that opens it, pass them from Settings and from the Concerts view, and add the Concerts view's line to both languages (D1). Write a test for "The words in Japanese" and "The words in English", and make the test of "The words over the choices" cover what Settings passes. Verify that the tests of the Concerts view fail without the change and pass with it
- [ ] 1.2 Separate the line from the label below it in the sheet (D2). Verify it in a browser test that fails without the change, and look at the sheet in both screens on a 390 px wide screen in both languages

## 2. frontend: release and production check

- [ ] 2.1 Release fan-web. Verify that production serves the released version, that the sheet in Settings keeps its words with the space under them, and that the served files hold the Concerts view's words. The Concerts view needs a signed-in fan, so 1.1 is the check of what it shows
