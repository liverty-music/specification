# Spec Delta

## ADDED Requirements

### Requirement: Share an image of upcoming concerts

Timetable SHALL offer a share action, to guests and signed-in fans alike, whenever it shows at least one upcoming concert. The action SHALL make an image of the next concerts Timetable shows, at most 6, each with its date, the performing artists' names and the venue's name, together with the app's name and its Welcome address, and SHALL hand the image and the Welcome address carrying the campaign values of a timetable share (stories/recommend-liverty-music-to-a-friend) to the device's share sheet. The image SHALL contain no name, email address or other detail of the fan's account. Where the browser cannot share files, the image SHALL be downloaded instead. The action SHALL send one usage analytics event stating whether the share completed, was cancelled or the image was downloaded, and how many concerts the image shows.

#### Scenario: Share the timetable
- **WHEN** a fan whose Timetable shows 9 upcoming concerts uses the share action and completes the share
- **THEN** the share sheet receives an image of the first 6 concerts with the app's name and the Welcome address with `utm_campaign=timetable`, and one share event with the outcome completed and 6 concerts is sent

#### Scenario: Nothing to share
- **WHEN** Timetable shows no upcoming concert
- **THEN** the share action is not offered

#### Scenario: Browser that cannot share files
- **WHEN** a fan uses the share action in a desktop browser that cannot share files
- **THEN** the image is downloaded and one share event with the outcome downloaded is sent

### Requirement: The first Timetable with concerts is recorded

The first time Timetable shows at least one concert to a visitor's device, the app SHALL send one usage analytics event stating how many concerts it shows and whether the visitor is a guest. A later visit SHALL NOT send it again from the same device.

#### Scenario: First Timetable with concerts
- **WHEN** a guest finishes onboarding and Timetable shows 12 concerts for the first time
- **THEN** one first-timetable event with 12 concerts and guest true is sent, and reopening Timetable sends no second one
