## 1. backend: record the find with the stored batch (components/usecase/concert/create-from-discovered, components/usecase/concert/search-new-concerts)

- [x] 1.1 Call `MarkFound` at the end of the `create` transaction step of `RunCreateFromDiscovered` (D1). Verify it with one test per scenario of "A completed batch records the find". "Batch completes", "Batch fails" and "The find cannot be recorded" run against PostgreSQL, because they are about what commits together; "Batch fails" and "The find cannot be recorded" read the stored events and the last find time afterwards
- [x] 1.2 Skip the step `hand-on` in new runs of `search-concerts`, under a patch (D2). Verify it with one test per scenario of "The background search records no find", and with a replay test in which a run that recorded the step before the release completes. "Productive search" and "The found concerts could not be stored" fail before the change and pass after it
- [x] 1.3 Correct the comments that describe the old moment: `ConcertSearch.LastFindTime`, `ConcertSearchRepository.MarkFound`, `SearchFreshness` and the column `concert_searches.last_find_time` (a migration that changes only the comment). Verify that the schema check of the migrations passes

## 2. backend: release and production check

- [ ] 2.1 Release the backend. Verify in production, after the next daily run, that an Artist with new concerts has a last find time no earlier than its `create-from-discovered` run and that no workflow is unfinished. Look for `create-from-discovered` runs that failed in the last 14 days and report them

## 3. specification: diagrams and the entity table

- [x] 3.1 When archiving, move ConcertSearch.MarkFound from the sequence diagram of `search-new-concerts` to the end of the one of `create-from-discovered`, and change the meaning of the last find time in the table and the Purpose of `concert-search`, the Purpose of `mark-found`, and the scenarios "Concert found recently" (`concert-search`) and "New concert found 3 days ago" (`search-new-concerts`). Verify with `openspec validate --specs --strict` and by rendering both diagrams
