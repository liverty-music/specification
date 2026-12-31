# Spec Delta

## ADDED Requirements

### Requirement: A follow list never takes back the fan's choice

When a signed-in fan follows or unfollows an artist, every screen that shows the fan's follows SHALL show the choice at once and keep showing it while it is being saved, second attempt included. A follow list that arrives meanwhile, or that was asked for before the choice was saved, SHALL NOT take the choice back. When two lists were asked for, the later one SHALL stay, whichever arrives last.

#### Scenario: List arrives while a follow is being saved

- **WHEN** a signed-in fan follows ヨルシカ, a follow list without ヨルシカ arrives, and then the follow is saved
- **THEN** ヨルシカ is shown as followed throughout and afterwards

#### Scenario: List from before an unfollow arrives after it

- **WHEN** a follow list is asked for, the fan unfollows Vaundy and the unfollow is saved, and then the list arrives with Vaundy in it
- **THEN** Vaundy stays off the fan's follows, and the other artists of the list are shown

#### Scenario: List arrives between the two attempts of an unfollow

- **WHEN** the fan removes Vaundy on My Artists, the first attempt fails, a follow list with Vaundy arrives, and the second attempt succeeds
- **THEN** Vaundy is not shown at any point after the removal

#### Scenario: An earlier list arrives last

- **WHEN** two follow lists are asked for and the first one arrives after the second
- **THEN** the fan's follows are those of the second list

### Requirement: A refused choice takes back only itself

When a signed-in fan's follow or unfollow is refused, the app SHALL take back that choice and no other: every other artist the fan followed or unfollowed meanwhile SHALL stay as the fan left it.

#### Scenario: First of two follows fails

- **WHEN** the fan follows Ado and then YOASOBI before the first is saved, Ado is refused and YOASOBI is saved
- **THEN** YOASOBI is shown as followed and Ado is not

### Requirement: Choices about one artist are saved in the fan's order

When a signed-in fan makes several choices about one artist, the app SHALL send each only after the one before it was answered, so that the account ends as the fan's last choice says. Once the fan has followed or unfollowed the artist again, the app SHALL NOT send a failed earlier choice a second time and SHALL show no message about it.

#### Scenario: Unfollow right after a follow

- **WHEN** the fan follows Ado and unfollows Ado before the follow is saved
- **THEN** the unfollow is sent after the follow was answered, and the account does not follow Ado

#### Scenario: Followed again before the second attempt

- **WHEN** an unfollow of Vaundy fails after the fan has already followed Vaundy again
- **THEN** the unfollow is not sent a second time, no failure message is shown and the account follows Vaundy

### Requirement: A level picked on a follow goes with it

When a signed-in fan picks a hype level for an artist whose follow is still being saved and the follow is refused, the app SHALL say that the follow failed, as it does without the level, and SHALL NOT send the level.

#### Scenario: Follow refused after a level was picked

- **WHEN** the fan follows Ado, sets Ado to Away before the follow is saved, and the follow is refused at the plan's limit
- **THEN** the app says that the limit is reached, Away is not sent and Ado is not shown as followed

### Requirement: A follow list that arrives after sign-out is dropped

When a follow list, or the answer to a follow, an unfollow or a hype level, arrives after the fan signed out, no screen SHALL show it and the device SHALL keep nothing of it.

#### Scenario: List arrives after sign-out

- **WHEN** a fan signs out while a follow list is being read and the list arrives afterwards
- **THEN** no artist is shown as followed and the device holds no follow list
