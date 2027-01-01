# Spec Delta

## Purpose

A fan finds a quest ticket among their concerts, does what it offers and sees it torn off, so that the app serves them better without a task list.

```mermaid
eventmodeling
tf 01 ui Fan_Timetable
tf 02 ui Fan_QuestTicket
tf 03 ui Fan_MyArtists
tf 04 cmd FollowUseCase_SetHype
tf 05 evt Follow_HypeChanged
tf 06 rmo FollowUseCase_List
tf 07 ui Fan_QuestTicket
```

## ADDED Requirements

### Requirement: A Quest done from its ticket is torn off and the next one arrives
A fan who does a Quest from its quest ticket SHALL see that ticket stamped and torn when they are back on the Timetable, and then the next Quest's ticket. The Quest SHALL stay done in later sessions.

#### Scenario: Guest changes a hype level from the ticket
- **WHEN** a guest who follows 5 artists opens the hype ticket, presses 「Hype を決める」, moves an artist to Away and returns to the Timetable
- **THEN** the hype ticket is stamped and torn, the next ticket flutters in, and no hype ticket is shown after the app is opened again

#### Scenario: Signed-in fan turns push on from the ticket
- **WHEN** a signed-in fan opens the push ticket, presses 「通知をオンにする」 and allows
- **THEN** this browser is registered for push and the ticket is stamped and torn

### Requirement: A declined Quest comes back in the next session
A Quest the fan declines SHALL NOT interrupt them again in that session and SHALL be offered again in the next.

#### Scenario: あとで then reopen
- **WHEN** a fan declines a ticket and later opens the app again
- **THEN** the same Quest is offered on the Timetable
