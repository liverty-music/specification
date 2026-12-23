# Spec Delta

## ADDED Requirements

### Requirement: A virtual ticket keeps its typefaces without a connection

On a device that has finished installing the app's offline files, a virtual ticket SHALL be drawn in the typefaces of its design without a connection, also in a design the device has never shown.

#### Scenario: A design never shown, without a connection
- **WHEN** a fan without a connection picks a design below a virtual ticket that the device has never shown
- **THEN** the ticket is drawn in that design's typefaces, not in the device's system font
