## Why

`https://cdn.liverty-music.app/` answers anyone with the list of every object in the bucket that images are served from. Today that list holds only ArtistHero copies, which every fan sees anyway. But the cover an Organizer uploads for a Series is stored in the same bucket while the Series is still being authored, so the first such upload would show the public which Organizer is preparing something, and its image, before the Organizer publishes it.

## What Changes

- The image hostname stops listing what it holds. A request for a path outside `/cdn/` and `/assets/` is redirected to the fan app; a missing file under either is still a 404.
- Images keep their addresses and load as before.
- A new requirement says that the served images cannot be listed, with a test, so a later change of the load balancer cannot bring the list back unnoticed.

No screen and no fan action changes, so no analytics event is needed.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/image-delivery`: how the images a fan sees reach the browser, starting with the requirement that they cannot be listed.

### Modified Capabilities

None. The SeriesImage and ArtistHero entities, their attributes and their addresses stay as they are.

## Impact

- cloud-provisioning: the URL map in `src/gcp/components/object-storage.ts`, for prod and dev. A prod `pulumi up`, which the owner runs.
- No change in backend, frontend or the proto schema. The apps request images only under `/cdn/`, and the change `keep-every-release-loadable` requests files only under `/assets/`; both keep their route.
