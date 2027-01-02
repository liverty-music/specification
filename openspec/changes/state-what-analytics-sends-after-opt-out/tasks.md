# Tasks

## 1. Owner: the agreement with PostHog

- [ ] 1.1 (owner) Generate PostHog's Data Processing Agreement at `app.posthog.com/legal`, with the individual's name and the trade name pannpers.dev as the company name, and sign it. Done when PostHog's signed copy has arrived by email
- [ ] 1.2 (owner) In PostHog's organization settings, opt out of the use of our data for PostHog's own product and model development. Done when the setting shows off

## 2. specification: analytics documents

- [ ] 2.1 Correct the company, the country and the basis of the transfer in `docs/analytics/posthog-project-setup.md` and `docs/analytics/consent-architecture-survey.html`, and record there that the agreement is signed, its date, the opt-out of 1.2 and that the company signs its own after incorporation, without a name or an address. Done when `git grep -iE "klant|adequacy|十分性" -- docs` finds only text that says why it does not apply
- [ ] 2.2 File an issue for the yearly check of 第28条第3項, with what to check and the first date

## 3. backend: the service's own records (components/infrastructure/backend/process/product-analytics)

- [ ] 3.1 Annotate a test that a follow is recorded in product analytics from the announcement alone, with no input from the app's setting, as the scenario "Follow with the setting off"

## 4. frontend: the words (global/legal-document, route/settings)

- [ ] 4.1 Change the Settings toggle, the consent notice and sections 2, 4, 6 and 7 of the Privacy Policy, with its revision date, in Japanese and English as design.md "The words" gives them. Verify with one component test per changed scenario in both languages
- [ ] 4.2 Correct the comments that give the company and the basis (`consent-service.ts`, `consent-route.ts`, `analytics-service.ts`, `sensitive-property-filter.ts`). Done when `git grep -iE "klant|adequacy"` finds only the test that forbids them
- [ ] 4.3 Look at Settings, the consent notice and the Privacy Policy at 360 px and at a PC width in both languages
- [ ] 4.4 After 1.1 and 1.2, release the frontend. Verify the new words on the production hostname

## 5. Owner: tell the fans

- [ ] 5.1 (owner) Tell the two registered fans that the Privacy Policy changed and what the Analytics setting does not stop
