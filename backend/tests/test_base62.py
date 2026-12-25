import pytest

from app.core import base62


def test_encode_known_values():
    assert base62.encode(0) == "0"
    assert base62.encode(61) == "z"
    assert base62.encode(62) == "10"
    assert base62.encode(3844) == "100"


def test_roundtrip_for_large_values():
    for value in (1, 62, 123456789, 2**64):
        assert base62.decode(base62.encode(value)) == value


def test_decode_rejects_invalid_characters():
    with pytest.raises(ValueError, match="Invalid Base62"):
        base62.decode("abc-1")
    with pytest.raises(ValueError, match="empty"):
        base62.decode("")


def test_generate_code_uses_expected_length_and_alphabet():
    for _ in range(20):
        code = base62.generate_code(7)
        assert len(code) == 7
        assert set(code).issubset(set(base62.ALPHABET))


def test_encode_rejects_negative_values():
    with pytest.raises(ValueError, match="non-negative"):
        base62.encode(-1)
