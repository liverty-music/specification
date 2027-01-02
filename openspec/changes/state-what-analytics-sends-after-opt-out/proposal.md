## Why

What the app tells fans about analytics is wrong in two places. It names a company that does not run PostHog and a legal basis that does not hold for the one that does. And it says that turning the Analytics setting off stops the sending of usage information, although the backend goes on sending what it records (creating an account, follows, purchases). The owner decided to keep sending those events, so the words have to say so, before the public launch brings the first fans.

## What Changes

- **Recipient**: the Privacy Policy and the onboarding consent notice name PostHog, Inc. (United States), data stored in the EU (Germany), in place of "Klant Solutions B.V., Netherlands". No document of PostHog names that company.
- **Basis of the transfer**: a contract with PostHog, Inc. (its Data Processing Agreement) in place of the EU's adequacy designation, which covers a recipient in the EU and not one in the United States. **The owner signs that contract before the new words are released.**
- **What the Analytics setting stops**: Settings, the consent notice and the Privacy Policy say that turning it off stops the records of the screens seen and of what the fan does on them, and that the records the service keeps are used for analytics all the same. The toggle is renamed 「画面の利用状況を共有する」.
- **Screens never recorded**: the Privacy Policy lists the resale entry screen too, which the app already leaves out.
- No event, no default and no behavior of the toggle changes.

No analytics event is added: the change has no new screen or fan action.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/legal-document`: names the recipient, the country, the basis and the data of the transfer to PostHog, and what the Analytics setting does not stop.
- `components/infrastructure/fan/web/route/settings`: the Analytics toggle's label and description, and what the consent notice says can be turned off.
- `components/infrastructure/backend/process/product-analytics`: states that the backend's events do not follow the app's Analytics setting, as is the case today.

## Impact

- frontend: `src/locales/{ja,en}/translation.json`, comments in the consent and analytics code, and the specs, stories and tests that quote the words.
- backend: one test; no code.
- specification: `docs/analytics/posthog-project-setup.md` and `docs/analytics/consent-architecture-survey.html`, which give the same wrong company and basis.
- Owner: signs PostHog's Data Processing Agreement and turns off PostHog's use of our data for its own product and model development.
