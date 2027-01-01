# components/usecase/user/apply-email-change Specification

## Purpose

UserUseCase.ApplyEmailChange brings the identity provider and the payment provider to a User's current email after it changed.

## Requirements

### Requirement: Both providers get the User's current email

ApplyEmailChange SHALL run for each User.EmailChanged. It SHALL read the User (User.Get) and give its current email to the identity (User.SetIdentityEmail), then, when the User's FollowPlan (FollowPlan.GetByUserID) has a provider customer id, to that customer (FollowPlan.SetCustomerEmail). Runs for one User SHALL NOT overlap. Because each reads the current email, a repeated or late run leaves the latest one in place.

#### Scenario: Fan on a paid plan

- **WHEN** the email of a HALL fan changes to `new@example.com`
- **THEN** the fan's sign-in name and the payment provider's customer record have `new@example.com`

#### Scenario: Fan who never paid

- **WHEN** the User has no FollowPlan or one without a provider customer id
- **THEN** only the identity gets the new email

#### Scenario: Two changes in a row

- **WHEN** the email changes to `b@example.com` and then to `c@example.com` before the first run starts
- **THEN** both runs set `c@example.com`

### Requirement: An unreachable provider is tried again

ApplyEmailChange SHALL try a step that fails with Unavailable again until 24 hours have passed. It SHALL finish without an error when the User or the identity no longer exists. Any other failure SHALL be reported for an admin.

#### Scenario: Identity provider down

- **WHEN** User.SetIdentityEmail fails with Unavailable and later succeeds
- **THEN** the identity has the new email and no admin is alerted

#### Scenario: Account deleted since

- **WHEN** User.Get fails with NotFound
- **THEN** ApplyEmailChange is finished without a change

### Requirement: A taken sign-in name is left to an admin

When User.SetIdentityEmail fails with AlreadyExists, because an identity without a User has the sign-in name, ApplyEmailChange SHALL still give the email to the payment provider and then end with the failure, reported for an admin. The User keeps the new email and signs in with the old name until then.

#### Scenario: Identity without a User holds the name

- **WHEN** User.SetIdentityEmail fails with AlreadyExists for a HALL fan
- **THEN** the customer record has the new email and an admin is alerted
