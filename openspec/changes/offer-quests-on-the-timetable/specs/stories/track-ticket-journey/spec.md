# Spec Delta

## MODIFIED Requirements

### Requirement: Leaving sign-up sets no journey

When a guest who pressed the ticket sale notification button on a concert's detail sheet leaves sign-up without finishing it, nothing SHALL be set, and a later sign-up started elsewhere SHALL NOT track the event.

#### Scenario: Sign-up abandoned

- **WHEN** a guest presses the button, chooses 「Sign Up」, leaves hosted login without signing up, and later signs up from the sign-up quest ticket
- **THEN** the fan has no journey for that event

#### Scenario: Guest chooses later
- **WHEN** a guest presses the button and chooses 「あとで」
- **THEN** no sign-up starts and, after a later sign-up from the sign-up quest ticket, the fan has no journey for that event
