# User RPC

## Purpose

The fan-facing user service boundary: how it resolves the signed-in caller, which requests it rejects before any usecase runs, and which usecase or operation each call reaches.

## Requirements

### Requirement: Every user call requires a signed-in caller

Every call to the user service except RequestPasskeyRecovery SHALL fail with Unauthenticated when the caller presents no valid sign-in token or the token names no identity, before the request is looked at further. RequestPasskeyRecovery SHALL be accepted without a sign-in token, because it serves people who cannot sign in.

#### Scenario: Not signed in

- **WHEN** a caller without a valid sign-in token calls any user service call other than RequestPasskeyRecovery
- **THEN** it fails with Unauthenticated and nothing is read or changed

#### Scenario: Recovery request without sign-in

- **WHEN** a caller without a sign-in token calls RequestPasskeyRecovery
- **THEN** the call is handled and does not fail with Unauthenticated

#### Scenario: Email verification without sign-in

- **WHEN** a caller without a sign-in token wants to verify an email address
- **THEN** no user service call does it, and EmailVerificationService.Confirm fails with Unauthenticated

### Requirement: Per-user calls act only on the caller's own account

Get, Update, SetPreferredLanguage, SetHome, ListDeletionBlockers and Delete SHALL name no User: the request carries no User id, and each call acts on the signed-in caller's own User. They SHALL resolve the caller's User from the caller's sign-in identity through UserUseCase.ResolveCaller and return its failure unchanged, NotFound when the caller has no User, before any other read or any change.

#### Scenario: Own account

- **WHEN** a signed-in caller calls Get, SetPreferredLanguage or SetHome
- **THEN** the call proceeds for the caller's User

#### Scenario: Another user's account

- **WHEN** a signed-in caller wants to read or change another User's account
- **THEN** no user service call accepts that User, and every call reads or changes only the caller's own User

#### Scenario: Missing user id

- **WHEN** a signed-in caller calls Get, SetPreferredLanguage or SetHome, whose requests carry no User id
- **THEN** the call acts on the caller's own User and does not fail for a missing User id

#### Scenario: Caller has no account

- **WHEN** the signed-in caller's identity has no User
- **THEN** the call fails with NotFound

#### Scenario: Deleting only oneself

- **WHEN** a signed-in caller calls Delete
- **THEN** only the caller's own User can be deleted, and no request names another User

### Requirement: Get returns the caller's profile

Get SHALL return the caller's User as resolved by the per-user check, so the same profile is restored on every device.

#### Scenario: Caller reads their profile

- **WHEN** a signed-in caller calls Get
- **THEN** the caller's User is returned with their home and preferred language

### Requirement: Create registers the signed-in identity

Create SHALL name no User id. It SHALL take the provider user ID and email from the caller's sign-in identity and never from the request; the request SHALL still carry a well-formed email, which is ignored. It SHALL take the preferred language and the optional Home from the request, fail with InvalidArgument when the preferred language is missing or not exactly two lowercase letters or a Home in the request is malformed, and otherwise call UserUseCase.Create and return the User it returns.

#### Scenario: First sign-in

- **WHEN** a signed-in caller whose identity has no User calls Create with preferred language `ja`
- **THEN** a User is registered with the email of the sign-in identity and preferred language `ja`, and returned

#### Scenario: Request email differs from the identity

- **WHEN** the request carries an email different from the sign-in identity's email
- **THEN** the User is registered with the sign-in identity's email

#### Scenario: Returning identity

- **WHEN** a signed-in caller whose identity already has a User calls Create
- **THEN** that existing User is returned

#### Scenario: Missing email in the request

- **WHEN** the request carries no email
- **THEN** Create fails with InvalidArgument

#### Scenario: Missing preferred language

- **WHEN** the request carries no preferred language
- **THEN** Create fails with InvalidArgument

### Requirement: SetPreferredLanguage checks the language first

SetPreferredLanguage SHALL fail with InvalidArgument when the language is not exactly two lowercase letters, before the caller is resolved, so a malformed request fails the same way for every caller. It SHALL then apply the per-user check and call UserUseCase.SetPreferredLanguage for the caller's User.

#### Scenario: Language changed

- **WHEN** a signed-in caller calls SetPreferredLanguage with `en`
- **THEN** the returned User has preferred language `en`

#### Scenario: Malformed language from a caller without an account

- **WHEN** a signed-in caller whose identity has no User sends `ja-JP`
- **THEN** it fails with InvalidArgument, not NotFound

### Requirement: SetHome requires a well-formed home

SetHome SHALL fail with InvalidArgument when the request carries no Home, or a Home whose country code is not two uppercase letters or whose level 1 is not in the form of a first-level Area code (two uppercase letters, optionally followed by a hyphen and 1 to 3 uppercase letters or digits). It SHALL then apply the per-user check and call UserUseCase.SetHome for the caller's User, whose failures, InvalidArgument for a level 1 that is no first-level Area included, SHALL be returned unchanged.

#### Scenario: Home set

- **WHEN** a signed-in caller calls SetHome with country code `JP` and level 1 `JP-13`
- **THEN** the returned User has that home

#### Scenario: Missing home

- **WHEN** the request carries no Home
- **THEN** SetHome fails with InvalidArgument and nothing changes

#### Scenario: Well-formed code that is no first-level Area

- **WHEN** a signed-in caller calls SetHome with country code `JP` and level 1 `JP-99`
- **THEN** UserUseCase.SetHome fails with InvalidArgument, SetHome returns it, and the caller's home is unchanged

#### Scenario: Another user's account

- **WHEN** a signed-in caller calls SetHome with a well-formed Home
- **THEN** only the caller's own home is changed, and no other User's home can be named or changed

### Requirement: Update changes the caller's full name and phone number

Update SHALL take a new full name, a new phone number or both, and fail with InvalidArgument, before any usecase runs, when neither is given or a given value breaks the User's personal details rule, including a phone number not in E.164 form; a value not given keeps the current one. It SHALL then run UserUseCase.Update for the caller's User and return the User.

#### Scenario: Fan corrects their phone number
- **WHEN** a signed-in fan calls Update with only the phone number `+819098765432`
- **THEN** the caller's User carries the new phone number and the other fields are unchanged

#### Scenario: Nothing to update
- **WHEN** Update is called with neither a full name nor a phone number
- **THEN** it fails with InvalidArgument and nothing changes

#### Scenario: Domestic-format phone number on update
- **WHEN** Update is called with the phone number `090-9876-5432`
- **THEN** it fails with InvalidArgument and nothing changes

### Requirement: A returned User carries its profile fields

Every user service call that returns a User SHALL return its id, email, provider user ID, preferred language, home as country code and level 1, and, when set, its display name and its full name and phone number, which the lottery entry and checkout screens prefill. It SHALL NOT return the home's reference point or a verification level.

#### Scenario: User with home and language

- **WHEN** a call returns a User with preferred language `ja` and home `JP-13`
- **THEN** the response carries preferred language `ja` and home country code `JP`, level 1 `JP-13`, without a reference point

#### Scenario: User without optional values

- **WHEN** a call returns a User with preferred language `en` and no home, no full name and no phone number
- **THEN** the response carries preferred language `en` and none of the others

#### Scenario: Returning fan

- **WHEN** Get returns a User who gave the full name `山田 花子` and the phone number `+819012345678` in an earlier lottery entry or checkout
- **THEN** the response carries that full name and phone number

#### Scenario: Display name on another device

- **WHEN** a fan who chose the display name `りん` on one device calls Get on another
- **THEN** the response carries the display name `りん`

### Requirement: RequestPasskeyRecovery checks the address and hands it to the usecase

RequestPasskeyRecovery SHALL fail with InvalidArgument when the request carries no email address or one that is not a well-formed address of at most 165 characters. Otherwise it SHALL call UserUseCase.RequestPasskeyRecovery with the address and answer with the same empty success whatever the address. It SHALL use no sign-in identity even when the caller presents one.

#### Scenario: Well-formed address

- **WHEN** a caller requests recovery for `fan@example.com`
- **THEN** UserUseCase.RequestPasskeyRecovery runs for that address and the caller receives an empty success

#### Scenario: Malformed address

- **WHEN** a caller requests recovery for `not-an-address`
- **THEN** the call fails with InvalidArgument and nothing is announced

### Requirement: RequestPasskeyRecovery is limited per client

Requests to RequestPasskeyRecovery are limited per client, identified by its network address, before the usecase is called: a client that made 10 requests in the last 60 minutes SHALL be refused with ResourceExhausted without the usecase running.

#### Scenario: Client over its limit

- **WHEN** a client that made 10 requests in the last 60 minutes requests recovery again
- **THEN** RequestPasskeyRecovery fails with ResourceExhausted and UserUseCase.RequestPasskeyRecovery does not run

### Requirement: ListDeletionBlockers returns what stops the caller's deletion

ListDeletionBlockers SHALL run UserUseCase.ListDeletionBlockers for the caller's User and return each blocker's kind and count, or no blocker; errors from the usecase SHALL be returned unchanged.

#### Scenario: Caller holds an upcoming ticket

- **WHEN** a signed-in caller holding an Issued Ticket for an Event next week calls ListDeletionBlockers
- **THEN** the response carries one Upcoming ticket blocker with count 1

#### Scenario: Nothing in progress

- **WHEN** a signed-in caller with no blocker calls ListDeletionBlockers
- **THEN** the response carries no blocker

### Requirement: Delete requires a sign-in within the last 5 minutes

Delete SHALL carry a proof of sign-in issued by the platform's sign-in service to the fan app. It SHALL fail with InvalidArgument, before any usecase runs, when the proof is missing. It SHALL fail with PermissionDenied, removing nothing, when the proof is not validly signed, was issued to another app, names an identity other than the caller's, or shows a sign-in older than 5 minutes.

#### Scenario: Old sign-in

- **WHEN** a caller calls Delete with a proof showing a sign-in 3 days ago
- **THEN** Delete fails with PermissionDenied and the User remains

#### Scenario: Proof of another identity

- **WHEN** a caller calls Delete with a fresh proof that names a different identity
- **THEN** Delete fails with PermissionDenied and the User remains

#### Scenario: No proof

- **WHEN** a caller calls Delete without a proof of sign-in
- **THEN** Delete fails with InvalidArgument and no usecase runs

### Requirement: Delete with an accepted proof runs the usecase

Delete whose proof of sign-in is not refused ("Delete requires a sign-in within the last 5 minutes") SHALL run UserUseCase.Delete for the caller's User and return an empty response; errors from the usecase SHALL be returned unchanged, so a caller with a blocker fails with FailedPrecondition.

#### Scenario: Fresh sign-in

- **WHEN** a caller with no blocker calls Delete with a proof of their own sign-in 2 minutes ago
- **THEN** UserUseCase.Delete runs for the caller's User and the call succeeds

#### Scenario: Caller with an upcoming ticket

- **WHEN** a caller holding an Issued Ticket for an Event next week calls Delete with a proof of their own sign-in 2 minutes ago
- **THEN** Delete fails with FailedPrecondition and the User remains

### Requirement: A returned User says whether its email is verified

Every user service call that returns a User SHALL also return whether the User's email is verified, so the fan app knows it before a payment without another call.

#### Scenario: Email not verified

- **WHEN** Get returns a User whose email is not verified
- **THEN** the response says that the email is not verified

### Requirement: Create takes the verified state from the sign-in token

Create SHALL tell UserUseCase.Create whether the email is verified as the caller's sign-in token states it (`email_verified`), and never from the request. A token that does not state it SHALL count as not verified.

#### Scenario: Token says verified

- **WHEN** a caller whose token carries `email_verified` with true calls Create
- **THEN** UserUseCase.Create is given the email as verified

#### Scenario: Token does not say

- **WHEN** a caller whose token carries no `email_verified` calls Create
- **THEN** UserUseCase.Create is given the email as not verified

### Requirement: SetDisplayName changes the caller's display name

SetDisplayName SHALL take an optional display name and no User id. It SHALL fail with InvalidArgument, before the caller is resolved, when the display name breaks the User's display name rule. It SHALL then resolve the caller's User as the other per-user calls do, with the same failures, call UserUseCase.SetDisplayName for that User and return it. A request without a display name removes the stored one.

#### Scenario: Fan chooses a display name
- **WHEN** a signed-in fan calls SetDisplayName with `りん`
- **THEN** the returned User has the display name `りん`

#### Scenario: Fan removes it
- **WHEN** a signed-in fan with a display name calls SetDisplayName without one
- **THEN** the returned User has no display name

#### Scenario: Malformed display name
- **WHEN** a signed-in caller whose identity has no User sends a display name of 21 characters
- **THEN** it fails with InvalidArgument, not NotFound

#### Scenario: Not signed in
- **WHEN** a caller without a valid sign-in token calls SetDisplayName
- **THEN** it fails with Unauthenticated and nothing changes

### Requirement: Create takes the display name from the request

Create SHALL accept an optional display name in the request, fail with InvalidArgument when it breaks the User's display name rule, and hand it to UserUseCase.Create. It SHALL NOT take a name from the sign-in identity.

#### Scenario: Guest had chosen one
- **WHEN** a signed-in caller whose identity has no User calls Create with the display name `りん`
- **THEN** the returned User has the display name `りん`

#### Scenario: Sign-in identity that carries a name
- **WHEN** the caller's sign-in identity carries the name `Fan` and the request has no display name
- **THEN** the returned User has no display name
