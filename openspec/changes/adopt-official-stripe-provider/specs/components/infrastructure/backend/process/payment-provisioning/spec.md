# Spec Delta

## Purpose

Keeps a change to the infrastructure program from taking a payment object away from a running backend. The backend names the payment provider's objects by id (the plan Prices, the billing page configuration) and depends on others (the notification endpoint, the wallet settings) without naming them.

## ADDED Requirements

### Requirement: Provisioning leaves replaced and removed payment objects in place

When an apply replaces a payment provider object, or stops managing one, the old object SHALL stay at the provider as it was: not deleted, not archived and not deactivated. Retiring an old object is a separate, deliberate step.

#### Scenario: Plan price changes

- **WHEN** an apply changes the amount of a plan price and creates a new price
- **THEN** the old price is still on sale at the provider, so a backend that still names it keeps working until its setting is switched

#### Scenario: Resource removed from the program

- **WHEN** an apply runs a program that no longer declares a payment provider object
- **THEN** the object still exists and works at the provider

### Requirement: Switching the payment mode creates the objects in the new mode

When the key an environment applies with changes between test mode and live mode, the apply SHALL create or adopt every managed payment object in the new mode and SHALL NOT address an object of the old mode with the new key. A key rotated within one mode SHALL replace nothing.

#### Scenario: Test key replaced by a live key

- **WHEN** an environment's payment keys change from test mode to live mode and an apply is previewed
- **THEN** the preview shows every payment object replaced by one in live mode, and no old object deleted at the provider

#### Scenario: Key rotated within one mode

- **WHEN** an environment's test key is replaced by another test key of the same account and an apply is previewed
- **THEN** the preview replaces no payment object
