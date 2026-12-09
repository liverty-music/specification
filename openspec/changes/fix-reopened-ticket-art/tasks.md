## 1. frontend: a fresh canvas per renderer start

- [ ] 1.1 In `virtual-ticket.ts`, start each renderer on a canvas that has not held a WebGL context: replace a used canvas with an identical new element before `TicketRenderer.create` (design D1); verify the Playwright test with software WebGL for components/infrastructure/fan/web/route/tickets "Opened again after it was closed" (three rounds of opening, drawn, closing)
- [ ] 1.2 After the release, open and close a ticket three times in production with a headless Chromium (software WebGL) as the prod test user and confirm every opening is drawn (`data-drawn="true"`) and the page answers each time
