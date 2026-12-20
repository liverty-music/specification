# Spec Delta

## Purpose

A fan tells a friend about Liverty Music by sharing the app, their live lineup images, their tier list image or a Concert page, and when the friend opens the shared address, the friend's visit, and their sign-up if they sign up, is counted under that kind of share.

## ADDED Requirements

### Requirement: The friend's visit and sign-up are counted under the share

When a friend opens a shared address, the friend's analytics events of that visit SHALL carry the share's campaign values (global/analytics "Campaign values travel as their own properties"), and when the friend signs up, the sign-up SHALL be recorded with the friend's first campaign values, so the number of visits and sign-ups that came from each kind of share can be counted.

#### Scenario: Friend signs up from a shared concert
- **WHEN** a friend opens a Concert page address shared by a fan, follows the performer as a guest and signs up
- **THEN** the friend's events of that visit carry `utm_source=share` and `utm_campaign=concert`, and the friend's sign-up is recorded with first campaign `utm_campaign=concert`
