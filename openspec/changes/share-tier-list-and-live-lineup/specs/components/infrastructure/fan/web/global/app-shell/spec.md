## ADDED Requirements

### Requirement: A guest's screen reads nothing that needs an account

A device that keeps no session SHALL call no operation that needs an account, on any screen it can open, including a screen opened by its address. Tickets SHALL show its invitation. A screen that is a signed-in fan's only SHALL send the guest away before it loads: the checkout and the lottery and resale entry screens of a concert to that concert's page, the resale entries and an order to Tickets, and the identity verification return to the Timetable. A fan whose session is kept on the device SHALL NOT be treated as a guest, also while an expired token cannot be renewed, as on an offline start.

#### Scenario: A guest's screen reads nothing that needs an account

- **WHEN** a guest opens any screen by its address
- **THEN** no operation that needs an account is called

#### Scenario: A guest opens a checkout address

- **WHEN** a guest opens the address of a concert's checkout
- **THEN** the concert's page is shown

#### Scenario: An offline fan with an expired token

- **WHEN** a fan whose stored token has expired opens Tickets without a connection
- **THEN** the tickets saved on the device are shown
