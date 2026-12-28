# stories/enter-a-venue-with-a-ticket Specification

## Purpose
A fan holding tickets enters the venue with their companions by showing one QR code their phone makes even without a connection, and venue staff without an account admit them through a Scanner the Organizer created; each ticket admits once, and a copied or stale code admits no one.

```mermaid
eventmodeling
tf 01 ui Member_Event
tf 02 cmd ScannerUseCase_Create
rf 03 ui VenueStaff_Scanner
tf 04 cmd ScannerUseCase_Open
rf 05 ui Fan_Tickets
tf 06 cmd WalletPublicKeyUseCase_Register
rf 07 ui VenueStaff_Scanner
tf 08 cmd TicketUseCase_Admit
tf 09 evt Ticket_Admitted
tf 10 rmo TicketUseCase_List
tf 11 ui Fan_Tickets
```

## Requirements

### Requirement: Fan and companions enter together

After an Organizer creates a Scanner with ScannerUseCase.Create and venue staff open its link on a device with ScannerUseCase.Open, a fan whose phone registered its key with WalletPublicKeyUseCase.Register and who holds Issued tickets for the event SHALL be able to show the QR code their phone makes and be admitted with TicketUseCase.Admit during the admission window; their tickets SHALL then be shown as entered in TicketUseCase.List.

#### Scenario: Group of three enters

- **WHEN** a fan holding 3 tickets shows their QR code to `受付1` at 18:32 inside the window
- **THEN** staff see OK and 3名 without any name, and the fan's 3 tickets show as entered at 18:32

#### Scenario: No signal in the venue

- **WHEN** the fan's phone has no connection in the venue but registered its key earlier
- **THEN** the fan still shows the QR code and is admitted

### Requirement: A ticket admits only once

A ticket that has been admitted SHALL be refused at every later scan, through any Scanner, and staff SHALL see when and through which Scanner it was admitted.

#### Scenario: Same code at two entrances

- **WHEN** the same QR code is scanned at `受付1` and `受付2` at the same moment
- **THEN** its tickets are admitted once in total, and the other entrance sees NG, already used, with the time and Scanner label

### Requirement: Copied or stale codes admit no one

A QR code scanned more than 30 seconds after the phone made it, one made on a phone the fan has since replaced, or one not made by a fan's registered phone, SHALL admit no one.

#### Scenario: Screenshot sent to a friend

- **WHEN** a screenshot of a fan's QR code is scanned a minute later
- **THEN** staff see NG, QR code expired, and no ticket is admitted

### Requirement: Only the bound device, only during the window

A Scanner SHALL admit only from the device that first opened its link, only during the event's admission window, and not at all once the Organizer has revoked it.

#### Scenario: Link forwarded

- **WHEN** staff forward the link of `受付1` to another phone and scan there
- **THEN** that phone is refused and the fan is not admitted

#### Scenario: Lost phone revoked

- **WHEN** the Organizer revokes and reissues `受付1` after the phone is lost
- **THEN** the lost phone can no longer admit, and the reissued Scanner works on the replacement phone

### Requirement: A ticket being resold waits for the sale

A ticket that another fan won in official resale (公式リセール) SHALL be refused while that fan's payment is being completed. Staff SHALL see that the ticket is being resold and scan it again after a while: it is admitted when the sale ended without a charge, and refused as no longer valid when the sale was completed.

#### Scenario: Sale ends without a charge
- **WHEN** a ticket was refused as being resold and the winning fan could not be charged
- **THEN** the next scan admits the ticket

#### Scenario: Sale completed
- **WHEN** a ticket was refused as being resold and the winning fan was charged
- **THEN** the next scan shows NG, ticket no longer valid
