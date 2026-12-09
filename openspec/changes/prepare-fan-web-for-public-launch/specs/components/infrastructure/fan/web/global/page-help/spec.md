# Spec Delta

## ADDED Requirements

### Requirement: Help covers what fans ask about each page

Each help sheet SHALL explain the page's features as they work today, written in the friend voice, in short sections a fan can scan. At minimum:
- Discovery: how to find and follow artists, that a fan can follow up to their plan's limit (30 artists on the free plan) and where to see bigger plans, and how to unfollow;
- Timetable: how to read the stage lanes, how to open a concert's details, and how to share the timetable;
- My Artists: the Hype levels and what each one notifies, the follow count against the plan's limit, and how to unfollow.

#### Scenario: Discovery help mentions the follow limit
- **WHEN** a fan opens the Discovery help
- **THEN** it says that the free plan follows up to 30 artists and where to see bigger plans

#### Scenario: Timetable help mentions sharing
- **WHEN** a fan opens the Timetable help
- **THEN** it has a section on sharing the timetable

### Requirement: Help ends with how to reach support

Every help sheet SHALL end with a section, titled 困ったときは (If you're stuck), that offers to write to `support@liverty-music.app` and opens the device's mail app when tapped.

#### Scenario: Contact from help
- **WHEN** a fan taps the contact entry at the end of the My Artists help
- **THEN** the device's mail app opens a new message to `support@liverty-music.app`
