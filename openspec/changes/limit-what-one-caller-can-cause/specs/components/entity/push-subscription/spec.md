## MODIFIED Requirements

### Requirement: Device family of a push address

A PushSubscription's device family SHALL be derived from the push service its endpoint points to, as one of android, apple, firefox or windows. The device family is the only information about a browser that may be reported outside the subscription; the endpoint itself SHALL NOT be.

#### Scenario: Recognised push service

- **WHEN** the endpoint points to the push service of Apple browsers
- **THEN** the device family is apple

#### Scenario: Unrecognised push service

- **WHEN** the endpoint points to a push service that is not recognised
- **THEN** the subscription is invalid, so it has no device family

## ADDED Requirements

### Requirement: A push address belongs to a known push service

A PushSubscription's endpoint SHALL be an https address whose host is the push service of a browser the product sends to: that of Chrome and Android, of Apple, of Firefox or of Windows. Any other value SHALL be invalid. The host alone SHALL decide, here and for the device family.

#### Scenario: Push service of a browser

- **WHEN** the endpoint is the https address a Chrome browser got from its push service
- **THEN** the subscription is valid and its device family is android

#### Scenario: Another host

- **WHEN** the host of the endpoint is no browser's push service
- **THEN** the subscription is invalid, whatever the rest of the address says

#### Scenario: Not encrypted

- **WHEN** the endpoint has the host of a push service and is an http address
- **THEN** the subscription is invalid
