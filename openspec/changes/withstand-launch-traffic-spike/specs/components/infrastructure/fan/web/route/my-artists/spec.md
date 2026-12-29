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
