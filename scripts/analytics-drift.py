#!/usr/bin/env python3
"""Compare the events production PostHog received with the event catalogue.

Prints the body of the `analytics-drift` issue to stdout: events received but
not catalogued, active catalogued events never received, and sign-ups whose
person was never identified. The lists are for a person to judge, so a drift
never fails the run; only a failed read does.

Environment:
    POSTHOG_PERSONAL_API_KEY  personal API key with the `query:read` scope
"""

import json
import os
import pathlib
import re
import sys
import urllib.error
import urllib.request

POSTHOG_HOST = "https://eu.posthog.com"
PROJECT_ID = 190464  # liverty-music-prod
CATALOGUE = pathlib.Path(__file__).resolve().parent.parent / "docs/analytics/event-catalog.md"

UNCATALOGUED_DAYS = 7
NEVER_RECEIVED_DAYS = 30
# Anyone holding the public project token can send an event with any name, so
# names are cleaned before they go into an issue, and the lists are capped to
# keep the body within GitHub's 65,536-character limit.
MAX_NAME_LENGTH = 100
MAX_LIST_LENGTH = 50


def read_catalogue(text: str) -> dict[str, str]:
    """Return {event name: collection status} from the "Event catalogue" table."""
    match = re.search(r"^## Event catalogue$(.*?)^### Removed events$", text, re.M | re.S)
    if not match:
        sys.exit(f"{CATALOGUE.name}: no 'Event catalogue' section before 'Removed events'")
    events = {}
    for line in match.group(1).splitlines():
        row = re.match(r"\| `([^`]+)` \|[^|]*\|[^|]*\| (\w+) \|", line)
        if row:
            events[row.group(1)] = row.group(2)
    if not events:
        sys.exit(f"{CATALOGUE.name}: the 'Event catalogue' table lists no event")
    return events


def hogql(query: str) -> list[list]:
    key = os.environ.get("POSTHOG_PERSONAL_API_KEY")
    if not key:
        sys.exit("POSTHOG_PERSONAL_API_KEY is not set")
    request = urllib.request.Request(
        f"{POSTHOG_HOST}/api/projects/{PROJECT_ID}/query/",
        data=json.dumps({"query": {"kind": "HogQLQuery", "query": query}}).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            return json.load(response)["results"]
    except urllib.error.HTTPError as err:
        sys.exit(f"PostHog query failed: HTTP {err.code}: {err.read().decode()[:500]}")


def received(days: int) -> dict[str, int]:
    rows = hogql(
        f"SELECT event, count() FROM events WHERE timestamp > now() - INTERVAL {days} DAY "
        "GROUP BY event ORDER BY event LIMIT 1000"
    )
    return {event: count for event, count in rows}


def code_name(name: str) -> str:
    """Render an event name as inline code that it cannot break out of."""
    cleaned = "".join(c for c in name if c.isprintable() and c not in "`@")
    if len(cleaned) > MAX_NAME_LENGTH:
        cleaned = cleaned[:MAX_NAME_LENGTH] + "…"
    return f"`{cleaned}`"


def bullet_list(lines: list[str]) -> str:
    if not lines:
        return "None."
    shown = [f"- {line}" for line in lines[:MAX_LIST_LENGTH]]
    if len(lines) > MAX_LIST_LENGTH:
        shown.append(f"- and {len(lines) - MAX_LIST_LENGTH} more")
    return "\n".join(shown)


def report(catalogue: dict[str, str], recent: dict[str, int], month: dict[str, int],
           signups: int, unidentified: int) -> str:
    # `$` events are the SDK's own, unless the catalogue lists one.
    uncatalogued = [
        f"{code_name(name)} ({count})"
        # Most frequent first, so the cap drops the rarest.
        for name, count in sorted(recent.items(), key=lambda item: (-item[1], item[0]))
        if name not in catalogue and not name.startswith("$")
    ]
    never = [
        code_name(name) for name, status in sorted(catalogue.items())
        if status == "active" and name not in month
    ]
    return f"""The weekly comparison of the events production PostHog received with
[the event catalogue](../blob/main/docs/analytics/event-catalog.md).
These are for a person to judge: a rare event can be missing without being broken.

## Received but not catalogued (last {UNCATALOGUED_DAYS} days)

{bullet_list(uncatalogued)}

## Active in the catalogue but never received (last {NEVER_RECEIVED_DAYS} days)

{bullet_list(never)}

## Sign-ups without an identified person (last {UNCATALOGUED_DAYS} days)

{unidentified} of {signups} `user.created` events belong to a person who was never identified.
A fan with Analytics off is never identified, by design, so compare this with the share of fans who turned Analytics off.
"""


def main() -> None:
    catalogue = read_catalogue(CATALOGUE.read_text(encoding="utf-8"))
    signups, unidentified = hogql(
        "SELECT count(), countIf(p.is_identified = 0) FROM events AS e "
        "LEFT JOIN persons AS p ON e.person_id = p.id "
        f"WHERE e.event = 'user.created' AND e.timestamp > now() - INTERVAL {UNCATALOGUED_DAYS} DAY"
    )[0]
    print(report(catalogue, received(UNCATALOGUED_DAYS), received(NEVER_RECEIVED_DAYS), signups, unidentified))


if __name__ == "__main__":
    main()
