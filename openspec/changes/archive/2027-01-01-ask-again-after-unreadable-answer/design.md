## Context

See proposal.md for the motivation. What was measured, from the LLM generations of the last 90 days in PostHog (2026-10-24 to 2026-12-31):

| Search | Answers read | Not valid JSON | No text |
|---|---|---|---|
| Concerts | 1,372 | 2 | 0 |
| Ticket sales | 42 | 0 | 0 |

- **A broken answer came only in several text parts.** An answer arrives as one or more text parts, which the backend joins. In December, 55 answers had several text parts and 2 of them were broken; 568 had one part and none was broken. This points to the places where the parts are joined, but does not prove it: the log keeps the first 1,000 characters, and both answers broke later.
- **Google does not describe this case.** The page on structured output says "While output is syntactically correct JSON, always validate values in your application" (ai.google.dev, read on 2026-12-31). The same page marks structured output together with Google Search and URL context, which both searches use, as Preview. No page read says what to do with an answer that is not JSON.
- **An answer can take minutes.** Concert searches use the cheaper service tier: half of the answers arrive within 32 seconds, 95% within 9 minutes, and a request is given up after 15 minutes.
- **A broken answer is billed, a refused request is not.** An answer costs about 0.02 USD in tokens, and the two broken ones cost the same. A request answered with an HTTP 4xx or 5xx, such as the 503 of a busy service, is "Not billed" (ai.google.dev, Billing, "Am I charged for failed, blocked, or canceled requests?", read on 2026-12-31).

Both searchers already send a second request in one case: when the service rejects the first one as invalid, they send it again without the report of the tool calls.

## Goals / Non-Goals

**Goals:**

- One broken answer does not fail a search and does not need an admin.
- The next broken answer shows where it breaks.
- A model that breaks every answer is noticed on the same day and costs at most twice as much.

**Non-Goals:**

- Removing the cause of the broken answers. It is not known yet; the new log is there to find it.
- Changing what happens when the service is busy, stops an answer early or sends no candidate.

## Decisions

### D1. The searcher sends the same request once more, at once

`ConcertSearcher` and `TicketSaleSearcher` read the answer, and when it cannot be read they send the same request a second time. The second answer decides how the search ends, like any answer: its concerts are returned, a busy service still ends as Unavailable (the background search then tries again later, as today), and a second broken answer fails with Internal.

"The same request" is the form the service accepted. When the service had rejected the report of the tool calls, the repeated request leaves it out too, so a search sends at most three requests.

The two cases do not depend on their order. When the service accepts the first request and rejects the repeated one as invalid, the searcher sends it without the report, as it would have done with a first one. This is possible because the model can read other pages the second time, and some pages break the report. One function, `sendUntilRead`, holds the rule for both searchers.

When the caller has given up by the time an unreadable answer arrives, no second request is sent and the search ends with the caller's cancellation or deadline.

There is no wait before the second request. A wait helps a busy service, and here the service has answered.

Alternatives considered:

- **Fail with Unavailable, so that the background search tries again after 1 minute.** This was the first idea and changes the fewest lines. But that retry is made for a busy service, whose refusals are not billed: it goes on for 20 hours, about 25 requests. A model that breaks every answer would be billed 25 times for each artist, and an admin would hear of it 20 hours later. The error kind of the search would also say "unavailable" for a service that answered.
- **A retry limit of its own in the background search.** It needs a new error code, a second count beside the 20 hours and the same again in the search for ticket sales. One repeated request inside the searcher gives the same result with one rule.
- **Repairing the JSON.** A repaired text can hold a wrong date or venue, and fans would see it.

### D2. No text and broken JSON are one case

An answer that ends normally without text is as unusable as one with broken JSON, and neither says that there are no concerts. Both are "cannot be read" and follow D1. An answer without text has not occurred in the 90 days; a rule that left it out would be an exception to explain.

An answer that was stopped (too many tool calls, the output limit) and an answer without a candidate are not repeated. The service itself says that something about the request went wrong.

### D3. The log shows the place of the break

For each answer that cannot be read, the searcher logs a warning with the response id, the length of the text, the length of each text part, the position where reading failed, and up to 500 characters before and after it. The lengths of the parts show whether the break is where two parts meet. The position comes from the error of `encoding/json` (`SyntaxError.Offset`, `UnmarshalTypeError.Offset`).

Lengths and the position count characters, not bytes, so that they match the logged text. The position counts from 1; for a text that ends too early it is the last character.

A warning raises no alert. The error of a search that fails after two such answers is logged as an error and raises one, as today. The first 1,000 characters are no longer logged, because the text around the break replaces them.

### D4. No other place reads an answer of Gemini

Task 1.5 searched the backend for calls of `GenerateContent` and for clients of the `genai` package. Only `ConcertSearcher` and `TicketSaleSearcher` have them.

## Risks / Trade-offs

- [A broken answer is paid twice] → 2 broken answers in 34 days make about 0.05 USD. If every answer were broken, a day's searches would cost twice as much and fail the same day.
- [A search can take twice as long, up to 30 minutes] → Nobody waits for it: it runs in the background, and a running search does not delay the start of others. When the worker stops during a search, the search starts again from its first request, as today.
- [The second answer is broken as well] → The search fails and an admin is alerted, as today, now with the place of the break in the log.

## Preview and approval

- **Preview:** none. The change has no screen; the searches run in the workflow worker and the daily jobs, which have no preview.
- **Approval before archive:** not needed. It stores nothing new, and the previous release takes it back.

## Migration Plan

A backend release. No migration and no change to the steps of a workflow, so searches that are running during the release go on. To go back, release the previous version.
