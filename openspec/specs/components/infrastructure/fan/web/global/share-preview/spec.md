# components/infrastructure/fan/web/global/share-preview Specification

## Purpose
The share preview is the bottom sheet that shows a fan the two live lineup images from Timetable before they post one or both, because there is a choice to make. The screen that opens it states what the images show. The tier list image has no preview: My Artists hands it to the device directly (route/my-artists "My Artists offers the tier list image"). The rule that an image tells nothing private holds for every shared image, the tier list included.

## Requirements

### Requirement: The fan sees an image before posting it

The share preview SHALL show each image exactly as it will be posted, with a text alternative that names what the image is. Opening or closing the preview SHALL send no image anywhere.

#### Scenario: Look before posting
- **WHEN** a fan opens the preview from Timetable
- **THEN** the sheet shows the two live lineup images, and pressing share hands over the same images as shown

### Requirement: The share preview says when the images are not ready or cannot be made

While the images are being made the share preview SHALL show a placeholder of the same shape, and its share button SHALL be disabled. Until it has read that there are images, it SHALL show one low placeholder, no image's shape and no share button, so that a sheet with nothing to show never rises and drops back. When an image cannot be made, it SHALL say so and offer to try again.

#### Scenario: Nothing to show yet
- **WHEN** a fan opens the preview and what it shows has not been read yet
- **THEN** the sheet shows no image placeholder and no share button, and it is no taller than what it says when there is nothing to show

#### Scenario: The image cannot be made
- **WHEN** making the image fails
- **THEN** the sheet says the image could not be made and offers to try again, and its share button stays disabled

### Requirement: The fan chooses which images to post

Each of the two images SHALL be selectable on its own, the first SHALL be selected when the preview opens, and the share button SHALL read "Share" for one image and "Share 2 images" for both. With none selected the button SHALL be disabled. The button SHALL show the share icon before its label, and the label SHALL be English in every language.

#### Scenario: Post both
- **WHEN** a fan opens the live lineup preview, selects the festival timetable as well and presses "Share 2 images"
- **THEN** the device's share sheet receives both images in one share

#### Scenario: Nothing selected
- **WHEN** the fan clears the selection of both images
- **THEN** the share button is disabled

### Requirement: The chosen images are handed to the device

The share button SHALL hand the chosen images, the share's hashtag as text (`#2027年参戦予定` with the year in question; the images themselves carry no hashtag), and the Welcome address carrying the share's campaign values (stories/recommend-liverty-music-to-a-friend) to the device's share sheet in one share. Where the browser cannot share files, every chosen image SHALL be downloaded instead.

#### Scenario: Browser that cannot share files
- **WHEN** a fan with both live lineup images selected presses share in a desktop browser that cannot share files
- **THEN** both images are downloaded and the preview closes

### Requirement: The share preview closes after a share or download and stays open otherwise

The share preview SHALL close after a share completes or the images are downloaded, and SHALL stay open with its selection when the fan cancels. When the share fails, the app SHALL show an error snack and the preview SHALL stay open.

#### Scenario: Cancelled
- **WHEN** the fan closes the device's share sheet without posting
- **THEN** the preview is still open with the same selection

### Requirement: An image tells nothing private

An image made for sharing SHALL NOT contain the fan's full name, email address, phone number, home area, seat, ticket number or the price paid. The only name of a fan it MAY show is the display name.

#### Scenario: Private details
- **WHEN** a signed-in fan with a full name, a home area and a Paid ticket shares a live lineup image
- **THEN** neither image shows the fan's full name, home area, seat, ticket number or price

### Requirement: Previews and shares are reported

The app SHALL send one usage analytics event each time a preview opens, stating which kind it is and how many concerts its images show, and one when the fan's share ends, stating whether it completed, was cancelled or was downloaded.

#### Scenario: Opened and shared
- **WHEN** a signed-in fan opens the live lineup preview with 5 concerts and completes the share
- **THEN** one preview event for the Timetable with 5 is sent, then one Timetable share event with the outcome completed and 5 concerts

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
