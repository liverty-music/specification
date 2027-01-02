## MODIFIED Requirements

### Requirement: Where a language change is saved depends on authentication

The persistence target of a language change SHALL depend on the authentication state: anonymous
changes are saved on this device only; authenticated changes are saved to the
account via `UserService.SetPreferredLanguage` and, once applied, also on this
device per "Language Kept Across Sign-in and Sign-out".

#### Scenario: Switching language mid-session as an authenticated user
- **WHEN** an authenticated user changes the language preference (e.g., from the Settings page)
- **THEN** the system SHALL call `UserService.SetPreferredLanguage` with the new locale
- **AND** on success, the system SHALL apply the new locale so all `t`-bound template strings update immediately
- **AND** the language saved on this device SHALL then hold the new locale
- **AND** date/number formatters SHALL use the new locale for subsequent renders

#### Scenario: Authenticated language switch RPC failure
- **WHEN** the `SetPreferredLanguage` RPC fails (network, server error)
- **THEN** the active locale SHALL end at the value it held before the change was attempted (the implementation MAY apply the new locale optimistically and revert on failure; the user-observable end-state SHALL be unchanged)
- **AND** the language saved on this device SHALL end at the value it held before the change was attempted
- **AND** the selection SHALL stay open and tell the failure beside the languages (`components/infrastructure/fan/web/global/error-messages`)

#### Scenario: Anonymous caller path
- **WHEN** any component calls the shared language-change utility while unauthenticated
- **THEN** the utility SHALL apply the new locale and save it on this device
- **AND** the utility SHALL NOT issue any backend RPC

#### Scenario: Authenticated caller path
- **WHEN** any component calls the shared language-change utility while authenticated
- **THEN** the utility SHALL call `UserService.SetPreferredLanguage` first
- **AND** on success, the utility SHALL apply the new locale
