# components/usecase/resale-entry/confirm Specification

## Purpose
ResaleEntryUseCase.Confirm makes a fan's ResaleEntry from their authorized card authorization, whether the fan's screen or the payment provider's authorization notice calls it first.

## Requirements

### Requirement: Confirm checks the card authorization before deciding it

Confirm SHALL take a CardAuthorization that carries a TicketStock and, when the fan calls it, the calling fan. It SHALL read it with CardAuthorization.Get and fail with PermissionDenied, without revealing whether it exists, when it does not exist, is not for a resale entry, or is not the calling fan's. It SHALL return the existing entry when one was made from the card authorization, and fail with FailedPrecondition, changing and deciding nothing, when the card authorization is not Authorized.

#### Scenario: Card authentication not finished
- **WHEN** the card authorization is still waiting for card authentication
- **THEN** Confirm fails with FailedPrecondition and nothing is stored

### Requirement: Confirm decides a card authorization once

When a card authorization passes the checks of "Confirm checks the card authorization before deciding it" and no entry was made from it yet, Confirm SHALL then decide it once, as LotteryEntryUseCase.Confirm does: every Confirm that gets this far for one card authorization shares one decision and gets its outcome, and a Confirm that begins after the decision ended is answered by those checks.

#### Scenario: Fan and notice both confirm
- **WHEN** the fan's screen and the authorization notice confirm the same card authorization
- **THEN** one entry exists and both calls return it

### Requirement: An entry is made from an authorized card authorization

Confirm's decision on a card authorization SHALL check that the card authorization is authorized for the seat type's amount for its count and store the entry with ResaleEntry.Create.

#### Scenario: Entry made
- **WHEN** the fan confirms with a card authorization authorized for 10000 yen for 2 tickets
- **THEN** an Entered entry for 2 tickets is returned

### Requirement: Confirm releases the card authorization of a refused entry

When Confirm's decision finds the card authorization not authorized for the seat type's amount for its count, or ResaleEntry.Create refuses the entry (resale no longer open, the application no longer fits, or another Entered entry for the event exists), it SHALL release the card authorization with CardAuthorization.Release and Confirm SHALL fail with the refusal's error. A card authorization that an Order holds SHALL never be released by Confirm.

#### Scenario: Stock no longer sold out
- **WHEN** a commit was reverted and the stock is no longer sold out when the fan confirms
- **THEN** Confirm releases the card authorization and fails with FailedPrecondition

### Requirement: A Confirm decision runs to its end after the caller stops waiting

A decision on a card authorization that Confirm started SHALL run to its end when the caller is gone, and a step that fails temporarily SHALL be tried again. When the decision has not ended 8 seconds after a fan's Confirm began to wait for it, that Confirm SHALL fail with Unavailable while the decision goes on; a Confirm called again joins it or, after its end, gets the answer of the checks of the card authorization made before a decision.

#### Scenario: Decision still running
- **WHEN** the payment provider does not answer the release of a refused card authorization for 20 seconds
- **THEN** the fan's Confirm fails with Unavailable after 8 seconds, and a Confirm after the release fails with FailedPrecondition
