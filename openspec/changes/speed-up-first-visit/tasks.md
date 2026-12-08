# Tasks

## 1. frontend

- [ ] 1.1 Send the Content Security Policy as a response header from the Caddyfiles, and from Vite's dev and preview servers
- [ ] 1.2 Serve precompressed brotli assets, and compress the admin, organizer and reception apps
- [ ] 1.3 Keep admin and organizer code out of the fan service worker's precache and fail the build when it would get in
- [ ] 1.4 Load analytics after the first artist name on Discovery
- [ ] 1.5 Fail CI when the start-up JavaScript exceeds its budget
- [ ] 1.6 Release, and confirm in production: the policy header, brotli on the assets of the four apps, no admin or organizer chunk in `sw.js`, and Lighthouse before and after on Discovery
