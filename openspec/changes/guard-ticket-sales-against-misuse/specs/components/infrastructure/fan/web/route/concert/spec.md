## ADDED Requirements

### Requirement: The ticket section follows the sale while the page is open

When the shown sale's start or end time passes while the Concert page is open, the ticket section SHALL read the event's sales and seat types again within 5 seconds and show the state they have then. When the page comes back to the front, it SHALL do the same if such a time passed meanwhile. The read after a start time SHALL be spread over 3 seconds, so that the waiting fans' pages do not ask in the same instant.

#### Scenario: Sale opens while a fan waits

- **WHEN** a fan opens the page at 9:58 and the first-come sale starts at 10:00
- **THEN** the action to buy is shown by 10:00:05 without a reload

#### Scenario: Phone locked while the sale opens

- **WHEN** a fan locks the phone at 9:55 and unlocks it at 10:10 with the page in front
- **THEN** the section shows the sale as open

#### Scenario: Sale ends

- **WHEN** the page is open when the sale ends
- **THEN** the section shows that the sale has ended and no action to buy

#### Scenario: Read fails

- **WHEN** reading the sales again fails with Unavailable
- **THEN** the section keeps what it showed and offers to try again
