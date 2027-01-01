## 1. frontend: report a picked date whose concerts cannot be read (components/infrastructure/fan/web/route/timetable)

- [x] 1.1 Write a unit test of `TimetableRoute` for each scenario of "A picked date whose concerts cannot be read is reported"; the one that goes back to the previous date lets every read fail, as offline. Verify that the tests for the failed date and for the return to the foreground fail before 1.3 and that all pass after it
- [x] 1.2 Move the `@spec` test of "A reload fails" from the cold load to the background refresh, which is the path that reads the concerts on screen again. Verify that it passes before and after 1.3
- [x] 1.3 Make a failed cold load empty the list and set the error (D1), and a successful background refresh clear it (D2). Correct the comments that describe the old rule
- [x] 1.4 Add a Playwright test to `e2e/functional` in which a signed-in fan picks a past date in the filter sheet while the read fails, sees the error and the address with the picked date, retries and sees the concerts. Verify that it fails without 1.3 and passes with it

## 2. frontend: release and production check

- [ ] 2.1 Release fan-web. Verify that production serves the released version, and, in a browser as a guest with a followed artist, that picking a past date still shows the concerts from that date. A guest cannot reproduce the failure, because the guest's list is not read again for another date, so 1.4 is the check of the failure
