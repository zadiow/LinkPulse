from datetime import UTC, datetime, timedelta

import pytest

from app.core.link_policy import LinkState, evaluate_link_state

NOW = datetime(2026, 1, 1, tzinfo=UTC)


@pytest.mark.parametrize(
    ("is_active", "expires_at", "max_clicks", "click_count", "expected"),
    [
        (True, None, None, 0, LinkState.ACTIVE),
        (True, NOW + timedelta(days=1), None, 5, LinkState.ACTIVE),
        (True, NOW + timedelta(days=1), 10, 9, LinkState.ACTIVE),
        (False, NOW + timedelta(days=1), 10, 0, LinkState.INACTIVE),
        (True, NOW, None, 0, LinkState.EXPIRED),
        (True, NOW - timedelta(seconds=1), 10, 0, LinkState.EXPIRED),
        (True, None, 5, 5, LinkState.QUOTA_EXCEEDED),
        (True, None, 5, 6, LinkState.QUOTA_EXCEEDED),
    ],
)
def test_evaluate_link_state(
    is_active,
    expires_at,
    max_clicks,
    click_count,
    expected,
):
    assert (
        evaluate_link_state(
            is_active=is_active,
            expires_at=expires_at,
            max_clicks=max_clicks,
            click_count=click_count,
            now=NOW,
        )
        == expected
    )


def test_naive_expiry_is_treated_as_utc():
    assert (
        evaluate_link_state(
            is_active=True,
            expires_at=datetime(2025, 12, 31, 23, 59, 59),
            max_clicks=None,
            click_count=0,
            now=NOW,
        )
        == LinkState.EXPIRED
    )


def test_inactive_state_takes_precedence():
    assert (
        evaluate_link_state(
            is_active=False,
            expires_at=NOW - timedelta(days=1),
            max_clicks=1,
            click_count=5,
            now=NOW,
        )
        == LinkState.INACTIVE
    )
