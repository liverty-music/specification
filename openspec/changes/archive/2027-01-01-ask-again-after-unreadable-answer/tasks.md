## 1. backend: repeat a request whose answer cannot be read (components/entity/concert/search, components/entity/ticket-sale/search-published-sales)

- [x] 1.1 Write the tests of `ConcertSearcher` for the scenarios of "A response that cannot be read is asked for once more", with a server that answers in the given order. Verify that they fail before 1.2 and pass after it
- [x] 1.2 Make `ConcertSearcher` send the accepted form of the request once more when the answer has no text or is not the JSON asked for (D1, D2). Report each request once, the broken one with its error kind. Correct the comments that say such an answer is not worth a repeat
- [x] 1.3 Do the same in `TicketSaleSearcher`, with the tests for "Unreadable result, then a readable one" and "Two unreadable results" failing before and passing after, and a test for "Result stopped at the output limit" that sees one request
- [x] 1.4 Log each answer that cannot be read as D3 says, in both searchers, with one function. Verify with a unit test (`@spec` "Broken in the middle") on a text of several parts with multi-byte characters around the break, and one for a text that ends too early
- [x] 1.5 Search the backend for other places that read an answer of Gemini and fail on broken JSON, and give them the same rule or say in design.md why not

## 2. backend: release and production check

- [x] 2.1 Release the backend, and verify that the workflow worker and the daily jobs run the new version (v1.214.1)
- [x] 2.2 After the next daily run (18:00 JST), verify read-only that concert searches completed and that no search failed with an error that this change introduced (2027-01-01, v1.214.5 and v1.214.6: all 15 concert searches and the one ticket sale search completed; 4 requests were refused with 503 or 504 and succeeded when the background search tried again; no answer was unreadable, so the repeated request has not run in production yet)
- [x] 2.3 File an issue in backend to find the cause of the broken answers from the new log when the next one occurs (liverty-music/backend#1229)
