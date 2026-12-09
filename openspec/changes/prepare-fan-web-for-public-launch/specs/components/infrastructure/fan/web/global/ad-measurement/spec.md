# Spec Delta

## Purpose

Ad measurement is how the fan app tells the ad platforms it advertises on (Google and X) that a visitor from their ads signed up, through each platform's own tag, so the platforms can steer ads to people likely to sign up and the two can be compared by cost per sign-up.

## ADDED Requirements

### Requirement: Ad tags follow the Analytics setting

The Google tag and the X Pixel SHALL load only while the Analytics setting is on, on the same terms as usage analytics: never before Discovery draws its first artist name when the app opens on Discovery (global/analytics "Analytics does not delay Discovery's first artist name"), and not at all while Analytics is off. Turning Analytics off SHALL stop both tags for the rest of the visit and keep them from loading on later visits; turning it on again SHALL let them load from the next screen on.

#### Scenario: Analytics off
- **WHEN** a fan has turned Analytics off and opens the app from an ad
- **THEN** neither the Google tag nor the X Pixel loads, and no request reaches Google's or X's ad servers

#### Scenario: Analytics on
- **WHEN** a visitor with Analytics on opens `/welcome?gclid=abc` from a Google ad
- **THEN** the Google tag and the X Pixel load after the first screen is drawn

### Requirement: A completed sign-up is reported as a conversion

When a sign-up completes and the account was created by it, the app SHALL report one sign-up conversion through each loaded tag, once per account, before or as the fan reaches the screen the sign-up returns to. A sign-in, a sign-up that found an existing account, and a reload of the screen afterwards SHALL report nothing. The report SHALL carry no name, email address, phone number or account id.

#### Scenario: New account from an X ad
- **WHEN** a visitor arrived from an X ad with Analytics on and signs up, creating an account
- **THEN** one sign-up conversion is reported through the X Pixel and one through the Google tag

#### Scenario: Sign-in
- **WHEN** a fan signs in to an existing account
- **THEN** no conversion is reported

#### Scenario: Reload after sign-up
- **WHEN** the fan reloads the screen the sign-up returned to
- **THEN** no second conversion is reported
