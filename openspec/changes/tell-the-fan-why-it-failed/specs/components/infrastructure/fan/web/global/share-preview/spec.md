## MODIFIED Requirements

### Requirement: The share preview closes after a share or download and stays open otherwise

The share preview SHALL close after a share completes or the images are downloaded, and SHALL stay open with its selection when the fan cancels. When the share fails, the preview SHALL stay open and tell the failure beside its share button.

#### Scenario: Cancelled
- **WHEN** the fan closes the device's share sheet without posting
- **THEN** the preview is still open with the same selection

#### Scenario: The share fails
- **WHEN** the device's share sheet cannot be opened
- **THEN** the preview stays open, says beside the share button that the image could not be shared, and no snack is shown
