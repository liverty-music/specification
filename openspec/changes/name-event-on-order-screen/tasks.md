# Tasks

## 1. frontend: fan web order screen (components/infrastructure/fan/web/route/order)

- [x] 1.1 Read the Event of the Order's tickets with ConcertService.Get after the order and tickets, and show it once above the payment card; remove the per-ticket Event id row, its translation key and the stale `TODO(tickets)` comments; add the ja and en texts. Verify with one test per scenario of "The order names the Event of its tickets" (the "Paid order" test fails on main)
- [x] 1.2 Add the Event's loading placeholder, the unavailable message and its retry. Verify with one test per scenario of "The order does not wait for its Event"
- [x] 1.3 Point the `order` entry of the route table's spec map at `route/order`; verify a test of the scenario "The screen's address" and the route table's spec pass
- [x] 1.4 Run the screen in a local production build with Playwright and mocked RPCs at a phone size: a Paid order, and one whose Event read fails; verify both show no id and keep the screenshots for the approval
- [x] 1.5 Release fan-web and verify read-only that production serves the released version
