## MODIFIED Requirements

### Requirement: Terms of Service state the official resale rules

The Terms of Service SHALL include an official resale (公式リセール) article stating:
- that resale through the platform at face value is the only resale the Organizer consents to;
- that resale opens for a seat type of an event only when it sells out, and that otherwise a fan who cannot attend has no resale and no refund except when the event is 中止 (cancelled);
- that a resale ticket is allocated by a draw, not first come, every day at 12:00 at the venue's local time (会場の現地時間) up to the day before the event, and a last time at the resale deadline, 4 hours before the start time; that a group's tickets are allocated together or not at all; and that the total is held on the fan's card from the application, charged only when the fan wins, and given back when the entry lapses, loses or is withdrawn;
- that an application can be withdrawn while it waits for a draw, that one whose card authorization would expire before it could be charged ends and can be made again, and that a win whose card cannot be charged before admission opens, 3 hours before the start time, is cancelled;
- that listing closes at the resale deadline, that an unsold ticket stays the fan's and remains valid, that a sale is not guaranteed, and that a listed ticket can be withdrawn until a draw allocates it and from then on cannot be used for entry unless the sale ends without a charge;
- that when the ticket is allocated and the winning fan is charged, it becomes invalid, a new ticket is issued to the winning fan, and the listing fan is refunded the face value minus a resale fee of 10% to the card they paid with;
- that when a concert is cancelled after a resale, the resold ticket's fee is not returned.

#### Scenario: Resale article present

- **WHEN** the Terms of Service is displayed
- **THEN** it states when resale opens, that tickets are allocated by a daily draw and charged only on a win, the resale deadline, that a seat type that does not sell out has no resale, the 10% resale fee, and how the refund is made

#### Scenario: Draw time at the venue

- **WHEN** the Terms of Service is displayed
- **THEN** the resale article says the daily draw is at 12:00 at the venue's local time, not at 12:00 Japan time
