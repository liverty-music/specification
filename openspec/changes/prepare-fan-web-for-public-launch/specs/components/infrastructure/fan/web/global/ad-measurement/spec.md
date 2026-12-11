# Spec Delta

## Purpose

Ad measurement is how the fan app tells Google Ads, where it advertises, that a visitor from its ads signed up, through the Google tag, so Google can steer ads to people likely to sign up and the cost per sign-up can be known.

## ADDED Requirements

### Requirement: The ad tag follows the Analytics setting

The Google tag SHALL load only while the Analytics setting is on, on the same terms as usage analytics: never before Discovery draws its first artist name when the app opens on Discovery (global/analytics "Analytics does not delay Discovery's first artist name"), and not at all while Analytics is off. Turning Analytics off SHALL stop the tag for the rest of the visit and keep it from loading on later visits; turning it on again SHALL let it load from the next screen on.

#### Scenario: Analytics off
- **WHEN** a fan has turned Analytics off and opens the app from an ad
- **THEN** the Google tag does not load, and no request reaches Google's ad servers

#### Scenario: Analytics on
- **WHEN** a visitor with Analytics on opens `/welcome?gclid=abc` from a Google ad
- **THEN** the Google tag loads after the first screen is drawn

### Requirement: A completed sign-up is reported as a conversion

When a sign-up completes and the account was created by it, the app SHALL report one sign-up conversion through the Google tag, once per account, before or as the fan reaches the screen the sign-up returns to. A sign-in, a sign-up that found an existing account, and a reload of the screen afterwards SHALL report nothing. The report SHALL carry no name, email address, phone number or account id.

#### Scenario: New account from a Google ad
- **WHEN** a visitor arrived from a Google ad with Analytics on and signs up, creating an account
- **THEN** one sign-up conversion is reported through the Google tag

#### Scenario: Sign-in
- **WHEN** a fan signs in to an existing account
- **THEN** no conversion is reported

#### Scenario: Reload after sign-up
- **WHEN** the fan reloads the screen the sign-up returned to
- **THEN** no second conversion is reported
