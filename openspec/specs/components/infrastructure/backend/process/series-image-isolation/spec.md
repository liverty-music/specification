# components/infrastructure/backend/process/series-image-isolation Specification

## Purpose
How the decoding of images that people upload is kept apart from everything else the platform holds: it runs in a process of its own, one image at a time, that can reach nothing.

## Requirements

### Requirement: The process that decodes uploaded images can reach nothing else

An image that a person uploaded SHALL be decoded only in the series image process. That process SHALL hold no credential of the platform: none for the database, the storage, the payment provider, the identity provider or any other service. It SHALL receive an image and return its variants, and SHALL store neither. It SHALL be able to open no connection except to deliver its telemetry. It SHALL accept requests only from the workflow worker.

#### Scenario: Image process taken over

- **WHEN** code that an uploaded image brought into the series image process tries to reach the database, the storage, another backend process or the internet
- **THEN** every attempt fails, and nothing outside the images sent to that process can be read or changed

#### Scenario: Request from another process

- **WHEN** a process other than the workflow worker sends a request to the series image process
- **THEN** the request does not reach it

### Requirement: One image is decoded at a time

The series image process SHALL decode at most one image at a time. An image that cannot be decoded because the process is busy or does not answer SHALL be processed again later, and SHALL NOT delay any other receiver. However many images wait, the workflow worker SHALL hold at most one original in memory.

#### Scenario: Two images at once

- **WHEN** two images arrive at the same time
- **THEN** the second is decoded after the first

#### Scenario: Image process stopped

- **WHEN** a SeriesImage is attached to a Series while the series image process is stopped, and the process runs again within 30 minutes
- **THEN** the image is processed and becomes the cover, and the other receivers handled their announcements in the meantime

#### Scenario: Image process stopped for more than an hour

- **WHEN** the series image process stays stopped for 1 hour after a SeriesImage was attached to a Series
- **THEN** the processing is reported for an admin within 5 minutes, and an admin can run it again
