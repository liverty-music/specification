# Spec Delta

## MODIFIED Requirements

### Requirement: The fan never sees provider ids

Responses SHALL carry the FollowPlan's tier, status, next tier, period end time and kept artist ids, and whether its billing page is available, and SHALL NOT carry its provider customer id or provider subscription id. Subscribe SHALL return only the payment secret, SetTier the FollowPlan and the payment secret of an upgrade the fan still has to pay, and OpenBillingPage only the billing page link.

#### Scenario: Paying fan reads the plan

- **WHEN** a fan at Hall calls Get
- **THEN** the response has tier Hall, its period end time and an available billing page, and no provider id

#### Scenario: Fan back on LiveHouse reads the plan

- **WHEN** a fan whose paid plan has ended calls Get
- **THEN** the response has tier LiveHouse and an available billing page, and no provider id

#### Scenario: Upgrade the fan still has to pay

- **WHEN** SetTier returns a payment secret
- **THEN** the response has the FollowPlan at the tier before the change, the payment secret, and no provider id
