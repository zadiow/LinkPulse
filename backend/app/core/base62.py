import secrets
import string

ALPHABET = string.digits + string.ascii_uppercase + string.ascii_lowercase
BASE = len(ALPHABET)
_INDEX = {char: index for index, char in enumerate(ALPHABET)}


def encode(value: int) -> str:
    if value < 0:
        raise ValueError("Value must be non-negative.")
    if value == 0:
        return ALPHABET[0]
    chars = []
    while value:
        value, remainder = divmod(value, BASE)
        chars.append(ALPHABET[remainder])
    return "".join(reversed(chars))


def decode(code: str) -> int:
    if not code:
        raise ValueError("Code must not be empty.")
    value = 0
    for char in code:
        if char not in _INDEX:
            raise ValueError(f"Invalid Base62 character: {char!r}")
        value = value * BASE + _INDEX[char]
    return value


def generate_code(length: int) -> str:
    if length < 1:
        raise ValueError("Code length must be positive.")
    return "".join(secrets.choice(ALPHABET) for _ in range(length))
