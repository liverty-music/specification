## Purpose

The share preview is the bottom sheet that shows a fan the images made from their own choices before they post them: the tier list from My Artists, or the two live lineup images from Timetable. The screen that opens it states what its images show; this surface states what every preview shares.

## ADDED Requirements

### Requirement: The fan sees an image before posting it

The share preview SHALL show each image exactly as it will be posted, with a text alternative that names what the image is. While the images are being made it SHALL show a placeholder of the same shape, and its share button SHALL be disabled. When an image cannot be made, it SHALL say so and offer to try again. Opening or closing the preview SHALL send no image anywhere.

#### Scenario: Look before posting
- **WHEN** a fan opens the preview from My Artists
- **THEN** the sheet shows the tier list image, and pressing share hands over that same image

#### Scenario: The image cannot be made
- **WHEN** making the image fails
- **THEN** the sheet says the image could not be made and offers to try again, and its share button stays disabled

### Requirement: The fan chooses which images to post

When a preview has two images, each SHALL be selectable on its own, the first SHALL be selected when the preview opens, and the share button SHALL read "Share" for one image and "Share 2 images" for both. With none selected the button SHALL be disabled. A preview of one image SHALL offer no selection and its button SHALL read "Share". The button SHALL show the share icon before its label, and the label SHALL be English in every language.

#### Scenario: Post both
- **WHEN** a fan opens the live lineup preview, selects the festival timetable as well and presses "Share 2 images"
- **THEN** the device's share sheet receives both images in one share

#### Scenario: Nothing selected
- **WHEN** the fan clears the selection of both images
- **THEN** the share button is disabled

#### Scenario: One image
- **WHEN** a fan opens the tier list preview
- **THEN** the image has no selection control and the button reads "Share"

### Requirement: The chosen images are handed to the device

The share button SHALL hand the chosen images, the share's hashtag as text (`#遠征Tier表` for the tier list, `#2027年参戦予定` with the year in question for the live lineup; the images themselves carry no hashtag), and the Welcome address carrying the share's campaign values (stories/recommend-liverty-music-to-a-friend) to the device's share sheet in one share. Where the browser cannot share files, every chosen image SHALL be downloaded instead. The preview SHALL close after a share completes or the images are downloaded, and SHALL stay open with its selection when the fan cancels. When the share fails, the app SHALL show an error snack and the preview SHALL stay open.

#### Scenario: Cancelled
- **WHEN** the fan closes the device's share sheet without posting
- **THEN** the preview is still open with the same selection

#### Scenario: Browser that cannot share files
- **WHEN** a fan with both live lineup images selected presses share in a desktop browser that cannot share files
- **THEN** both images are downloaded and the preview closes

### Requirement: An image tells nothing private

An image made for sharing SHALL NOT contain the fan's name, email address, home area, seat, ticket number or the price paid.

#### Scenario: Private details
- **WHEN** a signed-in fan with a home area and a Paid ticket shares a live lineup image
- **THEN** neither image shows the fan's name, home area, seat, ticket number or price

### Requirement: Previews and shares are reported

The app SHALL send one usage analytics event each time a preview opens, stating which kind it is and how many artists or concerts its images show, and one when the fan's share ends, stating whether it completed, was cancelled or was downloaded.

#### Scenario: Opened and shared
- **WHEN** a guest opens a tier list preview with 8 artists and completes the share
- **THEN** one preview event for the tier list with 8 is sent, then one tier list share event with the outcome completed and 8 artists
