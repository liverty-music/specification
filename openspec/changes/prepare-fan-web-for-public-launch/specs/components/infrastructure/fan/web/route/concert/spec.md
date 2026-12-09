# Spec Delta

## ADDED Requirements

### Requirement: The shared address names the share

The address the Concert page's share control shares or copies SHALL be the Event's `/concerts/:id` address with the campaign values of a concert share (stories/recommend-liverty-music-to-a-friend "Shared addresses name the share"). The address the add-to-calendar control writes into the calendar entry SHALL stay the Event's address without a query string.

#### Scenario: Share carries the campaign values
- **WHEN** a fan shares a Concert page
- **THEN** the shared address is `/concerts/<id>?utm_source=share&utm_medium=fan&utm_campaign=concert` on the app's origin

#### Scenario: Calendar entry stays plain
- **WHEN** a fan adds the Event to their calendar
- **THEN** the calendar entry's address is `/concerts/<id>` with no query string
