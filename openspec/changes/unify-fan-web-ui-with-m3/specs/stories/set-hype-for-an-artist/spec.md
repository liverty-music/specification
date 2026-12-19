## MODIFIED Requirements

### Requirement: A guest's hype level stays on the device

When a guest picks a hype level, it SHALL be kept on the device only, nothing SHALL be sent to the server, and My Artists SHALL show the sign-up card at the top of its list, also when the guest had closed it. The level is carried into the account when the guest signs up, as the story stories/merge-guest-data-on-signup describes.

#### Scenario: Guest changes a hype level

- **WHEN** a guest sets a followed artist to Away
- **THEN** My Artists shows Away, no request reaches the server, and the sign-up card is shown at the top of the list
