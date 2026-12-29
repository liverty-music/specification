# Spec Delta

## MODIFIED Requirements

### Requirement: A paid tier is charged only at its price in the tier table

The prices set up at the payment provider for Hall and Arena SHALL each charge the tier's monthly price in JPY, every month, tax included. The service SHALL NOT start when one of them is missing, unknown to the provider or different, or when the provider refuses to show it to the service's key. When the provider cannot be reached at startup, the service SHALL start and check the prices before the first charge, which SHALL fail with Unavailable while the provider stays unreachable.

#### Scenario: A price differs from the table

- **WHEN** the provider's price for Hall charges 330 JPY and the service starts
- **THEN** the service does not start

#### Scenario: Provider unreachable at startup

- **WHEN** the provider cannot be reached at startup and a fan then starts paying while it is still unreachable
- **THEN** the payment fails with Unavailable and nothing is charged

#### Scenario: The key may not read the prices

- **WHEN** the service starts with a key that the provider does not allow to read prices
- **THEN** the service does not start

## ADDED Requirements

### Requirement: Nothing is charged before the prices are checked

While the service runs without having checked the prices at startup, nothing SHALL be charged or scheduled until the check passes: the attempt SHALL fail with Unavailable while the provider cannot be reached, and with Internal when a price differs or the provider refuses to show it to the service's key.

#### Scenario: The refusal shows only after the start

- **WHEN** the provider cannot be reached at startup, and answers the check before the first charge by refusing to show the prices to the key
- **THEN** the payment fails with Internal, nothing is charged, and the service keeps running

### Requirement: The billing page stays available after the paid plan ends

A FollowPlan's billing page SHALL be available exactly when the FollowPlan has a provider customer id, whatever its tier: a fan who returned to LiveHouse can still read the receipts of the paid months.

#### Scenario: Fan at Hall

- **WHEN** a fan pays for Hall
- **THEN** the billing page is available

#### Scenario: Back on LiveHouse

- **WHEN** a paid plan has ended and the fan is at LiveHouse
- **THEN** the billing page is still available

#### Scenario: Fan who has no FollowPlan

- **WHEN** a fan never started paying and has no FollowPlan
- **THEN** the billing page is not available

#### Scenario: Fan who left before the first payment completed

- **WHEN** a fan at LiveHouse has a provider customer id because the fan started paying, and the first payment was never completed
- **THEN** the billing page is available, and it holds no receipt
