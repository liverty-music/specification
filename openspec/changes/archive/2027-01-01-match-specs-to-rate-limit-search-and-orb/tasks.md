## 1. backend: cite the corrected scenarios (components/infrastructure/fan/api/server/rate-limiting, components/usecase/concert/search-new-concerts)

- [x] 1.1 Search the living specs, backend and frontend for the two old requirement names and correct every reference
- [x] 1.2 Write a test of the server with a rate limit of one request that sends several health checks and gets an answer to each ("Health check endpoints are exempt")
- [x] 1.3 Annotate the test of a read that fails until 20 hours after the search time with "Read fails for a whole day"

## 2. frontend: cite the corrected scenarios (components/infrastructure/fan/web/global/artist-bubbles, components/infrastructure/fan/web/global/email-verification-sheet)

- [x] 2.1 Write a test of the orb with a second follow half a second after the first: both colors are in it, the added speed is 2x again and not more, and the number of particles is the same ("Multiple rapid follows")
- [x] 2.2 Write a test of `celebrate()` for "Bubble tap triggers orb pulse", and annotate the test of the orb with reduced motion with "Pulse during reduced motion preference"
- [x] 2.3 Annotate the component test of the first code with "Verified on another device before the first code"
