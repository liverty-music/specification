# Tasks

## 1. cloud-provisioning: the URL map (components/infrastructure/fan/web/global/image-delivery)

- [ ] 1.1 Replace both defaults of the URL map in `ObjectStorageComponent` with the redirect of design.md D2, in prod and dev, and correct the comments that say every path is served from the image bucket, and the one about `list` and 404 (D1). Verify with unit tests, annotated with the four scenarios: the tests of the three whose answer names no image fail on `main` and pass with the change, and that of "Request for an image" passes on both. Quote both results. Merge once the prod preview shows an in-place update of the URL map and nothing unexpected
- [ ] 1.2 Owner step: run the prod `pulumi up`
- [ ] 1.3 Verify read-only in production: `/`, `/?prefix=cdn/`, `/?list-type=2` and a request with another `Host` header return no list, an existing image under `/cdn/` answers 200, and `/cdn/none.webp` and `/assets/none.js` answer 404
