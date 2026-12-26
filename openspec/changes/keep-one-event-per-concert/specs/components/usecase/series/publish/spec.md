## ADDED Requirements

### Requirement: Publish makes drafts live

Publish SHALL take a Series and, optionally, some of its Events; when no Event is named it SHALL publish every DRAFT Event of the Series. It SHALL publish them with Series.PublishEvents. A named Event that is not DRAFT, or a Series with no DRAFT Event when none is named, SHALL fail with FailedPrecondition.

#### Scenario: Discovered event goes live
- **WHEN** a DRAFT Event with TicketStocks was found by discovery and fans track it
- **THEN** it is PUBLISHED in the Series with its id, TicketStocks and TicketJourneys kept, and its followers are not told again

#### Scenario: Already published
- **WHEN** the owner publishes a Series that has no DRAFT Event
- **THEN** Publish fails with FailedPrecondition

#### Scenario: Additional date on a published tour
- **WHEN** the owner publishes the one DRAFT Event of a Series whose other Events are PUBLISHED
- **THEN** that Event becomes PUBLISHED and the other Events are unchanged

#### Scenario: Only the named date
- **WHEN** a Series has two DRAFT Events and the owner names one of them
- **THEN** only the named Event is published and the other stays DRAFT

## REMOVED Requirements

### Requirement: Drafts become live

**Reason**: A slot conflict can no longer appear at publish; the save of the date refuses it.

**Migration**: See "Publish makes drafts live".
