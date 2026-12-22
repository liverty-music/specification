# components/entity/follow-plan/preview-subscription-change Specification

## Purpose
Prices moving a paid subscription to a bigger tier at the payment provider, without changing anything, so the fan can be shown the amounts before confirming.

## Requirements

### Requirement: PreviewSubscriptionChange quotes an upgrade

Given a provider subscription id, a bigger tier and a quote time, PreviewSubscriptionChange SHALL return a quote and change nothing: the charge amount, which is what the upgrade made as of the quote time charges the saved card at once; the next charge amount, which is what the renewal at the end of the current period charges; and the next charge time, which is when that period ends. Both amounts are in JPY including tax. The next charge time SHALL be the one the payment provider holds at the moment of the quote, not a stored FollowPlan's period end time, which lags a renewal until the provider's notice arrives. The upgrade costs the monthly price difference for the part of the current period after the quote time; when that is below the payment provider's minimum charge (50 JPY), the charge amount is 0 and the next charge amount is the bigger tier's price plus the difference, and otherwise the next charge amount is the bigger tier's price.

It SHALL fail with NotFound when the subscription does not exist or has ended, and with Unavailable when the payment provider cannot be reached.

#### Scenario: Halfway through the period

- **WHEN** a Hall subscription with 15 of 30 days left is priced for Arena
- **THEN** the charge amount is about 200, the next charge amount is 700, the next charge time is the end of the current period, and the subscription stays at Hall with nothing charged

#### Scenario: Renewal not yet synced

- **WHEN** a Hall subscription has renewed at the payment provider, the stored FollowPlan still holds the earlier period end time, and it is priced for Arena
- **THEN** the next charge time is the end of the new period

#### Scenario: A day before the renewal

- **WHEN** a Hall subscription with 1 of 30 days left is priced for Arena
- **THEN** the charge amount is 0 and the next charge amount is 700 plus about 13

#### Scenario: After a scheduled move

- **WHEN** a Hall subscription that reached Hall through a scheduled move from Arena is priced for Arena
- **THEN** a quote is returned and the subscription is unchanged
