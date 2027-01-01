## ADDED Requirements

### Requirement: The saved list stays in place while the live list is read

When the fan opens the screen on a device that has a saved list, the screen SHALL show that list at once, together with the notice for the result of the device's last entry-device check, if that result has one. While the live list is being read, the screen SHALL NOT say that there is no connection; it SHALL say so only after the read has failed. The live list and the result of the new entry-device check SHALL be shown together, so a list and a device state that did not change leave every event where it is on screen.

#### Scenario: Back on the Tickets tab with a connection
- **WHEN** a fan with a ticket opens the Tickets tab again on their entry device and the live list takes half a second to arrive
- **THEN** the event shows from the first frame where it stays, and no notice about the connection shows at any time

#### Scenario: Back on the Tickets tab on another device
- **WHEN** a fan whose entry device is another phone opens the Tickets tab again
- **THEN** the notice that the QR code is set to another device shows together with the event, and the event does not move when the live list arrives

#### Scenario: The read fails
- **WHEN** a fan opens the screen again without a connection
- **THEN** the saved list shows, and once the read has failed the screen says that it shows the list loaded earlier
