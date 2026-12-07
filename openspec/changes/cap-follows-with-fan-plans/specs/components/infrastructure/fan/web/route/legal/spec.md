## ADDED Requirements

### Requirement: The 特商法 表記 has its own route

The 特商法 表記 (Specified Commercial Transactions Act disclosure) of Liverty Music as the seller of the follow plans SHALL be served at `/legal/commercial-transactions`, reachable without signing in, localized like the other legal documents, and linked in-app from the About section of Settings and from the plan list.

#### Scenario: Guest opens the disclosure

- **WHEN** an unauthenticated user opens `/legal/commercial-transactions`
- **THEN** the disclosure is shown and no sign-in is asked for
