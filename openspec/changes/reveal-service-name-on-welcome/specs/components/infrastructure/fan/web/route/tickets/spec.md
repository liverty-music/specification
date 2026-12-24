# Spec Delta

## ADDED Requirements

### Requirement: A virtual ticket keeps its typefaces without a connection

On a device that has finished installing the app's offline files, a virtual ticket SHALL be drawn without a connection in the typefaces its design adds to the app's own (every design but the standard one), also in a design the device has never shown.

#### Scenario: A design never shown, without a connection
- **WHEN** a fan without a connection picks a design below a virtual ticket that the device has never shown
- **THEN** the ticket is drawn in the typefaces that design adds, not in the device's system font
