## MODIFIED Requirements

### Requirement: Supported browsers

The screen, including making the QR code without a connection, opening a virtual ticket, its admission stamp and sharing its image, SHALL work in the latest release of Safari on iOS and Chrome on Android.

#### Scenario: iPhone

- **WHEN** a fan opens the screen in Safari on an iPhone with the current iOS
- **THEN** the QR code can be shown

#### Scenario: Virtual ticket on an iPhone

- **WHEN** a fan opens a virtual ticket that is 入場済み in Safari on an iPhone with the current iOS and shares its image
- **THEN** the virtual ticket shows the stamp and the share sheet receives the image of its front with the cover image

#### Scenario: Virtual ticket on an Android phone

- **WHEN** a fan opens a virtual ticket that is 入場済み in Chrome on an Android phone with the current Android and shares its image
- **THEN** the virtual ticket shows the stamp and the share sheet receives the image of its front with the cover image
