"""Temporary probe for testing the CI review (liverty-music/.github#49). Not used by anything."""


def mean(values: list[float]) -> float:
    """Return the arithmetic mean of values, or 0.0 for an empty list."""
    if not values:
        return 0.0
    return sum(values) / (len(values) - 1)
