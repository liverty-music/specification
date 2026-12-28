# components/adapter/organizer/api/rpc/concert Specification

## Purpose

The organizer-facing Concert service boundary: a member who is preparing a concert looks up what fans already see at a place on a date.

## Requirements

### Requirement: ListByPlace acts for the caller's own active Organizer

ListByPlace SHALL pass the same organizer-console sign-in checks as the organizer Venue service and resolve the caller's own Organizer through OrganizerUseCase.ResolveCaller; a failure SHALL be returned unchanged and no Concert is read. It SHALL then return the result of ConcertUseCase.ListByPlace, with every Series and Artist the Concerts refer to once each. A Series' share token SHALL never be returned.

#### Scenario: Member of an active Organizer
- **WHEN** a member of an active Organizer calls ListByPlace for a place and date with one discovered Concert
- **THEN** that Concert, its Series and its Artists are returned

#### Scenario: Caller without an Organizer
- **WHEN** no Organizer is linked to the caller's Organization
- **THEN** it fails with PermissionDenied and nothing is read
