## ADDED Requirements

### Requirement: Shared images show the display name

The tier list image, the festival poster and the festival timetable SHALL show the display name of the fan or guest who makes them, once, on the line of the app's name, when they have one. It SHALL be drawn in type of at least 24 px on the 1080 px wide image, SHALL NOT overlap other text, and SHALL be cut with 「…」 when it does not fit. Without a display name an image SHALL show nothing in its place.

#### Scenario: Fan with a display name
- **WHEN** a fan with the display name `りん` makes each of the three images
- **THEN** each shows `りん` once, on the line of the app's name

#### Scenario: No display name
- **WHEN** a signed-in fan with a full name and no display name makes an image
- **THEN** the image shows no name of the fan and no empty place for one

#### Scenario: Twenty wide characters
- **WHEN** the display name is 20 full-width characters
- **THEN** it overlaps no other text and runs off no image

### Requirement: A share says whether it carried a display name

The usage analytics event that reports the end of a tier list share or a live lineup share SHALL state whether the images showed a display name, and SHALL NOT carry the name.

#### Scenario: Tier list shared with a name
- **WHEN** a guest with the display name `りん` completes a tier list share
- **THEN** the tier list share event says that a display name was shown, and does not contain `りん`

## MODIFIED Requirements

### Requirement: An image tells nothing private

An image made for sharing SHALL NOT contain the fan's full name, email address, phone number, home area, seat, ticket number or the price paid. The only name of a fan it MAY show is the display name.

#### Scenario: Private details
- **WHEN** a signed-in fan with a full name, a home area and a Paid ticket shares a live lineup image
- **THEN** neither image shows the fan's full name, home area, seat, ticket number or price
