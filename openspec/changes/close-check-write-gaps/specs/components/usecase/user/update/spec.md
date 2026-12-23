## ADDED Requirements

### Requirement: Updates at the same moment keep each other's value

Update SHALL keep the value that was not given as it is stored when the new value is stored, also when another Update of the same fan runs at the same moment.

#### Scenario: Name and phone number updated at once
- **WHEN** the fan updates only the full name on one device and only the phone number on another at the same moment
- **THEN** the User has the new full name and the new phone number
