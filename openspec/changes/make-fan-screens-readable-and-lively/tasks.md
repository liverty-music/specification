## 1. Proto (specification)

- [ ] 1.1 Replace `Notification.message` with `title`, `body` (`NotificationBody`) and `link` as design.md shows, delete `NotificationMessage`, and merge the PR with the breaking-change skip label; verify `buf lint` passes in CI
- [ ] 1.2 Publish the GitHub Release and verify the BSR generation run succeeds

## 2. Backend: notification content (components/entity/notification, adapter notification)

- [ ] 2.1 Split the copy table into headline and detail and render title, body parts and link; verify one unit test per scenario of the entity delta, and that every pushed body equals today's for each copy case
- [ ] 2.2 Map the new fields in the notification RPC handler and verify the adapter scenario "Fan lists their notifications"
- [ ] 2.3 Merge the backend PR without releasing it (the release goes out with the frontend in 8.1); verify the PR is merged with CI green

## 3. Frontend: rows and CSS rules (settings, ui-primitives, bottom-nav-bar, design-tokens)

- [ ] 3.1 Add the `list-row` composition, move `list-item` and the switch, consent, status, volume and sign-out rows to it, and delete the card grid and `settings-row.css`; verify the "One list item" scenarios
- [ ] 3.2 Add a signed-in Settings story with every row kind that asserts label positions and vertical centres numerically, covering "Every Settings row shares one row layout" and the toggle deltas
- [ ] 3.3 Make rows and tab labels hold at 130% text; verify with Playwright on a local build at 360 px for "Settings stays readable with larger text" and "Tab labels do not overlap at larger text"
- [ ] 3.4 Set long text by the new rule (consent descriptions, resale listing terms as a list, entry device notices); verify the "Long text is set to be read" scenarios in stories
- [ ] 3.5 Add the named-area lint rule with its plugin tests, document it in `AGENTS.md`, convert every stylesheet that places by number, and verify with the layout record comparison that no box moved
- [ ] 3.6 Retake the affected visual baselines (`visual-baselines` skill) and look at each changed image

## 4. Frontend: animation setting and action menu

- [ ] 4.1 Add the Animation preference and its Settings row; verify the "The fan can stop the decorative motion" scenarios and the section order scenarios
- [ ] 4.2 Make the idle equalizer sway as in the mockup; verify the action-menu motion scenarios

## 5. Frontend: Tickets screen

- [ ] 5.1 Build the stage card (cover, lights, crowd, countdown, stamp, large date) and verify the "Each event is shown as its stage" scenarios in stories
- [ ] 5.2 Add the motion and confetti and verify the "The stage moves for the nearest event" scenarios
- [ ] 5.3 Change the entry button, row lines and empty state, in Japanese and English; verify their scenarios
- [ ] 5.4 Run the screen with Playwright on a local build: before the day, on the day, after entry, no tickets, offline without a cover image

## 6. Frontend: notification center (upgrade to the released proto first)

- [ ] 6.1 Upgrade the generated types, map the new fields, and build the cards by kind; verify the notifications screen scenarios in stories
- [ ] 6.2 Run the center with Playwright on a local build: unread and read, each kind, tapping opens its link

## 7. Frontend: startup error screen

- [ ] 7.1 Add the shared screen, use it in the four apps and report a configuration timeout as a timeout; verify per app a test that renders it and checks contrast and the reload button, covering the four startup scenarios

## 8. Release and tooling

- [ ] 8.1 Release the backend and the frontend one after the other, and verify read-only in production that both rollouts are healthy, the backend logs show no notification rendering error, and with Playwright that the fan app starts, Settings renders for a guest and the action menu moves
- [ ] 8.2 Add the rule "a block does not place another block's parts" to the `cube-css` skill in `pannpers/claude-plugins` and merge it
- [ ] 8.3 Enable `web-frontend`, `go`, `protobuf`, `postgres` and `github-workflow` from `pannpers-plugins` at user scope, record them in `pannpers/dotfiles` `.claude/settings.json`, and verify `claude plugin list` shows them enabled
