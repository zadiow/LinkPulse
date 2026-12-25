import pytest

from app.core.url_validation import (
    validate_custom_code,
    validate_destination_url,
)


@pytest.mark.parametrize(
    "value",
    [
        "https://example.com/campaign?utm=1",
        "http://example.org:8080/path#frag",
        "https://sub.domain.example/a/b",
    ],
)
def test_valid_destination_urls(value):
    assert validate_destination_url(value) == value


@pytest.mark.parametrize(
    "value",
    [
        "javascript:alert(1)",
        "ftp://example.com/file",
        "https://user:pass@example.com/",
        "http://localhost:8000/x",
        "http://127.0.0.1/",
        "http://192.168.1.10/",
        "http://169.254.169.254/latest/meta-data",
        "http://[::1]/",
        "http://example.com:abc/",
        "http://localhost:8000/",
        "not-a-url",
    ],
)
def test_malicious_or_local_destination_urls_are_rejected(value):
    with pytest.raises(ValueError):
        validate_destination_url(value)


@pytest.mark.parametrize("value", ["abc", "campagne_1", "A-b-9"])
def test_valid_custom_codes(value):
    assert validate_custom_code(value) == value


@pytest.mark.parametrize(
    "value",
    ["ab", "a" * 33, "with space", "bad/slash", "health", "Docs"],
)
def test_invalid_or_reserved_custom_codes_are_rejected(value):
    with pytest.raises(ValueError):
        validate_custom_code(value)


def test_none_custom_code_is_allowed():
    assert validate_custom_code(None) is None
