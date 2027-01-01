## ADDED Requirements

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

## MODIFIED Requirements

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
