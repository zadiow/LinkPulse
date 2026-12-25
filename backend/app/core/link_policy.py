from datetime import UTC, datetime
from enum import StrEnum


class LinkState(StrEnum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    EXPIRED = "expired"
    QUOTA_EXCEEDED = "quota_exceeded"


def as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def evaluate_link_state(
    *,
    is_active: bool,
    expires_at: datetime | None,
    max_clicks: int | None,
    click_count: int,
    now: datetime | None = None,
) -> LinkState:
    if not is_active:
        return LinkState.INACTIVE
    current = as_utc(now or datetime.now(UTC))
    if expires_at is not None and as_utc(expires_at) <= current:
        return LinkState.EXPIRED
    if max_clicks is not None and click_count >= max_clicks:
        return LinkState.QUOTA_EXCEEDED
    return LinkState.ACTIVE
