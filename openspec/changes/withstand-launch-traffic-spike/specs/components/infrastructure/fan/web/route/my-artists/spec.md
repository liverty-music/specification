# Spec Delta

## ADDED Requirements

### Requirement: A failed unfollow is tried once more

When a signed-in fan unfollows an artist on My Artists and `FollowService.Unfollow` fails, the app SHALL send it once more, after the random wait of a repeated read (`components/infrastructure/fan/web/global/app-shell`). When that fails too, the artist SHALL be listed again at its place and a message SHALL say that the unfollow failed.

#### Scenario: Second attempt succeeds

- **WHEN** a signed-in fan unfollows an artist, the call fails and the second one succeeds
- **THEN** the artist stays off the list and no message is shown

#### Scenario: Both attempts fail

- **WHEN** a signed-in fan unfollows the third artist of the list and both calls fail
- **THEN** the app sends no third call, the artist is listed third again and a message says that the unfollow failed

### Requirement: A later choice replaces a waiting second attempt

While the second attempt of an unfollow or of a hype level waits, and the fan follows that artist again or picks another hype level for it, the app SHALL drop the waiting attempt and send only the later choice. A dropped attempt SHALL change nothing on the screen and show no message.

#### Scenario: Another hype level during the wait

- **WHEN** a signed-in fan picks Away for an artist, saving fails, and the fan picks Nearby before the second attempt is sent
- **THEN** Away is not sent again, Nearby is saved and the artist shows Nearby

#### Scenario: Artist followed again during the wait

- **WHEN** an unfollow fails and the fan follows the artist again in Discovery before the second attempt is sent
- **THEN** the second unfollow is not sent and the artist stays followed
