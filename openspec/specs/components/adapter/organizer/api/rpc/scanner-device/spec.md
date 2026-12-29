# components/adapter/organizer/api/rpc/scanner-device Specification

## Purpose
The boundary a scanner device calls: the caller is identified by a Scanner's link token and a signature made with the private key of the device the Scanner is bound to, not by a sign-in, so venue staff need no account.

## Requirements

### Requirement: The link token and the device's signature are the caller

Open and Admit SHALL accept a call that carries no sign-in. The boundary SHALL pass what the call carries (the link token, the sign time, the signature, for Open the device's public key and for Admit the scanned text), with the current time, to ScannerUseCase.Open or TicketUseCase.Admit, which decide whether the Scanner and the device are allowed.

#### Scenario: Staff device without an account

- **WHEN** a device with no sign-in calls Open with a valid link token, its public key and a signature
- **THEN** the call reaches ScannerUseCase.Open

### Requirement: Every scanner device call carries a link token, a sign time and a signature

Every call SHALL carry a link token, a sign time and a signature over the link token, the call's content and the sign time; Open SHALL also carry the device's public key. A call missing any of them SHALL fail with InvalidArgument before any usecase runs, as SHALL an Admit call without scanned text.

#### Scenario: Missing signature

- **WHEN** Admit is called without a signature
- **THEN** it fails with InvalidArgument and nothing is admitted

### Requirement: Guessing link tokens is throttled

Once a client has made 10 calls with unknown link tokens within 10 minutes, the boundary SHALL refuse every further call from that client with ResourceExhausted until 10 minutes have passed since the first of those calls.

#### Scenario: Token guessing

- **WHEN** a client calls Open with 11 different unknown link tokens within 10 minutes
- **THEN** the 11th call fails with ResourceExhausted
