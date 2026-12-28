## MODIFIED Requirements

### Requirement: The fan can stop the decorative motion

Display and controls (表示と操作) SHALL offer an Animation (アニメーション) switch that turns the app's continuous decorative motion on and off: the action menu's equalizer, the Tickets screen's stage, and the drifting bubbles and water of Discovery. While the fan has not chosen, the switch SHALL follow the device's reduce-motion setting: off when the device asks to reduce motion, on otherwise. The fan's choice SHALL be kept on the device and apply at once, to a guest as to a signed-in fan.

#### Scenario: Turned off
- **WHEN** the fan turns Animation off
- **THEN** the equalizer, the Tickets stage and Discovery's bubbles and water stand still at once, and still do after the app is opened again

#### Scenario: Device asks to reduce motion
- **WHEN** a fan who never touched the switch uses a device that asks to reduce motion
- **THEN** the switch is off, and the equalizer and Discovery's bubbles and water stand still

#### Scenario: Chosen over the device setting
- **WHEN** a fan on a device that asks to reduce motion turns Animation on
- **THEN** the equalizer, the Tickets stage and Discovery's bubbles and water move
