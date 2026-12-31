## ADDED Requirements

### Requirement: Each address states the release it serves

The fan web app SHALL state, in Settings and in its analytics events, the release of the address it was loaded from. While the owner holds a release, the preview address SHALL state the held release and the production address SHALL go on stating the release fans use. When no release is held, both SHALL state the same release.

#### Scenario: Held release on the preview address

- **WHEN** fans use v1.218.0, the owner holds v1.219.0, and the fan web app is loaded from `https://preview.liverty-music.app`
- **THEN** the release it states is v1.219.0

#### Scenario: Production address while a release is held

- **WHEN** fans use v1.218.0, the owner holds v1.219.0, and the fan web app is loaded from `https://liverty-music.app`
- **THEN** the release it states is v1.218.0
