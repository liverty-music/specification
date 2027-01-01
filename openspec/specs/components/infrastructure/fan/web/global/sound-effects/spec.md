# components/infrastructure/fan/web/global/sound-effects Specification

## Purpose

The fan app plays short sounds on several screens. Before the first one, the browser has to open the device's audio output, and the page stands still while it does. This surface states when the fan app does that preparation, on every screen.

## Requirements

### Requirement: Sound is prepared in the fan's first tap

With Sound Effects on, the fan app SHALL prepare sound in the fan's first tap, on whatever screen it is, so that no later sound has to wait for the preparation. Where a surface keeps sound from being prepared for a time, the preparation SHALL happen right after that time.

#### Scenario: First tap on a screen without sounds
- **WHEN** a fan with Sound Effects on taps a button that plays no sound, as the first tap on the app
- **THEN** sound is prepared in that tap
- **AND** the next sound plays without any further preparation

### Requirement: No sound is prepared while Sound Effects are off

While Sound Effects are off, the fan app SHALL NOT prepare sound, by a tap or otherwise.

#### Scenario: A fan with Sound Effects off uses the app
- **WHEN** a fan with Sound Effects off opens Discovery, follows an artist and reads a tutorial line
- **THEN** no sound is prepared during the whole visit

#### Scenario: Sound Effects turned on again
- **WHEN** that fan turns Sound Effects on and then taps a bubble
- **THEN** the tap's sound plays
