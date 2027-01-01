## MODIFIED Requirements

### Requirement: The email for a Lost resale entry says why

For a Lost entry, except "listing cancelled", the message of ResaleEntry.SendEndedEmail SHALL name the concert's title, date, venue and seat type and say, by its lost reason, that no ticket was left at the last draw, the concert was cancelled, resale was stopped, it won but the card could not be charged so the win was cancelled, or that the entry won but the payment could not be completed before admission opened because of a problem at the payment provider, and that nothing was charged.

#### Scenario: Concert cancelled

- **WHEN** a fan's entry is Lost with the lost reason "concert cancelled"
- **THEN** the fan receives one email saying the concert was cancelled and nothing was charged, and one `resale_entry_lost` push saying the entry ended because the concert was cancelled

#### Scenario: Payment not completed before the show

- **WHEN** a fan's entry is Lost with the lost reason "payment not completed before the show"
- **THEN** the fan receives one email saying the entry won but the payment could not be completed before admission opened because of a problem at the payment provider, that nothing was charged, and that resale for the event has closed, and one `resale_entry_lost` push saying the win was cancelled because the payment could not be completed and that they were not charged

#### Scenario: Sale stopped

- **WHEN** a fan's entry is Lost with the lost reason "sale stopped"
- **THEN** the fan receives one email saying resale for the concert was stopped and nothing was charged, and one `resale_entry_lost` push saying the same
