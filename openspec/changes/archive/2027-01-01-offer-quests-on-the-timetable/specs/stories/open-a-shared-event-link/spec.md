# Spec Delta

## MODIFIED Requirements

### Requirement: Following from a shared link

A guest SHALL be able to follow a performer on the Concert page, and after signing up from that page SHALL find the performer followed on their account and be back on the same Concert page.

#### Scenario: Guest follows, then signs up

- **WHEN** a guest follows the performer on `/concerts/<id>`, starts sign-up there and completes it
- **THEN** the app shows `/concerts/<id>` signed in, the performer is among the fan's followed Artists, and no celebration overlay is shown
