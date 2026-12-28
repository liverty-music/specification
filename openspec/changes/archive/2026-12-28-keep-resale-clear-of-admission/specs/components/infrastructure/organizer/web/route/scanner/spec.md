## MODIFIED Requirements

### Requirement: The verdict without personal data

After each scan the screen SHALL show the verdict in large type with both colour and text: OK with the number of people to let in, or NG with the reason and what to do next. The reasons SHALL read: already used, with the time and Scanner label of the earlier admission; QR code expired, asking the fan to reopen the code; not a valid entry QR code, asking the fan to show it from the tickets screen on their registered phone; ticket for another event; and ticket no longer valid (refunded or resold). When a group is partly admitted, the screen SHALL show how many to let in and the reason for the rest. For 20 seconds after an OK, the screen SHALL not send another AdmissionCode of the same fan, so a fan whose phone renews the code while still in view is not shown NG for the people just let in. The screen SHALL never show a user's name, phone number or any other personal data.

#### Scenario: Group admitted

- **WHEN** a QR code for 3 people is scanned and all 3 are admitted
- **THEN** the screen shows OK and 3名 and no name

#### Scenario: Ticket used earlier

- **WHEN** a ticket admitted at 18:32 through `受付1` is scanned again
- **THEN** the screen shows NG, already used, 18:32 and `受付1`

#### Scenario: Code still in view after OK

- **WHEN** a fan's group was admitted and their phone stays in front of the camera while the code renews
- **THEN** the screen keeps showing OK and sends no further scan of that fan for 20 seconds

#### Scenario: Screenshot

- **WHEN** an expired QR code is scanned
- **THEN** the screen shows NG and asks the fan to reopen the code

## ADDED Requirements

### Requirement: The verdict for a ticket being resold

For a ticket whose listing is being sold the verdict SHALL be NG, saying that another fan won the ticket in official resale (公式リセール) and that payment is being completed, and asking staff to scan it again after a while.

#### Scenario: Ticket being resold

- **WHEN** a ticket whose listing is being sold is scanned
- **THEN** the screen shows NG, says the ticket is being resold and asks staff to scan it again after a while
