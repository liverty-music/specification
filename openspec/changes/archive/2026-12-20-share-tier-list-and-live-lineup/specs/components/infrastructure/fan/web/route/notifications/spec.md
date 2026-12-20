## MODIFIED Requirements

### Requirement: Only a signed-in fan can open the center

Only a signed-in fan SHALL see the center: a guest who opens `/notifications` SHALL be shown a notice and sent to `/welcome`, and the center SHALL NOT be shown. The guest then sees the Welcome page with the notice (route/welcome "The screen's address").

#### Scenario: Guest
- **WHEN** a guest opens `/notifications`
- **THEN** a notice is shown, the guest is sent to `/welcome`, and the center is not shown
