# Spec Delta

## ADDED Requirements

### Requirement: A follow list never takes back a picked level

When a signed-in fan picks a hype level, every screen that shows the artist's level SHALL show the picked one until it is saved or refused, second attempt included. A follow list that arrives meanwhile, or that was asked for before the level was saved, SHALL NOT bring the old level back.

#### Scenario: My Artists reopened while a level is being saved

- **WHEN** a signed-in fan sets ヨルシカ from Home to Away, the first attempt fails, the fan leaves My Artists and opens it again, and the second attempt succeeds
- **THEN** the reopened My Artists shows ヨルシカ at Away, before and after the second attempt

#### Scenario: Timetable opened while a level is being saved

- **WHEN** a signed-in fan sets ヨルシカ from Home to Away and opens the Timetable before the level is saved
- **THEN** the Timetable highlights ヨルシカ's concerts for Away

#### Scenario: List from before the save arrives after it

- **WHEN** a follow list is asked for, the fan sets ヨルシカ from Home to Away and the level is saved, and then the list arrives with ヨルシカ at Home
- **THEN** ヨルシカ stays at Away

### Requirement: Levels picked in a row are saved in that order

When a signed-in fan picks another hype level for an artist while an earlier one is being saved, the app SHALL send the later level only after the earlier one was answered. Once a later level is picked, the app SHALL NOT send a failed earlier one a second time and SHALL show no message about it. When the later level is refused, the last saved level SHALL show again.

#### Scenario: Another level while the first is being saved

- **WHEN** the fan sets an artist to Away and then to Nearby before Away is saved
- **THEN** Nearby is sent after Away was answered, and the account holds Nearby

#### Scenario: Another level before the second attempt

- **WHEN** the fan sets an artist to Away and then to Nearby, and saving Away fails
- **THEN** Away is not sent a second time, Nearby is saved and no failure message is shown

#### Scenario: Another level during the second attempt

- **WHEN** the fan sets an artist to Away, the first attempt fails, the fan sets it to Nearby while the second attempt is under way, and the second attempt fails
- **THEN** no failure message is shown and Nearby is sent

#### Scenario: Both levels refused

- **WHEN** an artist is at Home, the fan sets it to Away and then to Nearby, and neither can be saved
- **THEN** the artist shows Home again and one message says the change failed
