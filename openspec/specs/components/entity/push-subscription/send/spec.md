# PushSubscription.Send

## Purpose

Hands one message to the push service of one PushSubscription, encrypted for that browser.

## Requirements

### Requirement: Send reports acceptance, a gone browser, or failure

Send SHALL deliver the message to the push service of the PushSubscription and succeed when the push service accepts it. When the push service reports that the subscription no longer exists, Send SHALL fail with NotFound. When the push service limits the rate, answers with a server error or cannot be reached, Send SHALL fail with Unavailable, and with DeadlineExceeded when it does not answer in time. Any other rejection SHALL fail with Internal.

#### Scenario: Accepted

- **WHEN** the push service accepts the message
- **THEN** Send succeeds

#### Scenario: Browser unsubscribed

- **WHEN** the push service reports that the subscription is gone
- **THEN** Send fails with NotFound

#### Scenario: Push service error

- **WHEN** the push service rejects the message for another reason
- **THEN** Send fails with Internal

#### Scenario: Push service limits the rate
- **WHEN** the push service answers 429
- **THEN** Send fails with Unavailable

#### Scenario: Push service does not answer in time
- **WHEN** the push service does not answer in time
- **THEN** Send fails with DeadlineExceeded

#### Scenario: Push service unavailable
- **WHEN** the push service answers 503 or cannot be reached
- **THEN** Send fails with Unavailable

### Requirement: The push service keeps a message for an offline browser

The push service SHALL be asked to keep the message for up to 24 hours when the browser is offline.

#### Scenario: Keep time for an offline browser

- **WHEN** Send hands a message to the push service
- **THEN** the push service is asked to keep it for 24 hours while the browser is offline

### Requirement: The grouping tag becomes the topic of the message

Send SHALL also take the message's grouping tag and ask the push service to keep only the latest undelivered message of the topic derived from that tag.

#### Scenario: Same tag, same topic
- **WHEN** Send runs twice with the same grouping tag
- **THEN** both requests carry the same topic

#### Scenario: Different tags, different topics
- **WHEN** Send runs with the grouping tags of two artists
- **THEN** the two requests carry different topics
