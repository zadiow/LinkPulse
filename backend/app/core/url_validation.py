import re
from ipaddress import ip_address
from urllib.parse import urlsplit

from app.core.config import settings

ALLOWED_SCHEMES = {"http", "https"}
LOCAL_HOSTS = {"localhost", "localhost.localdomain", "0.0.0.0"}
LOCAL_SUFFIXES = (".localhost", ".local", ".internal")
RESERVED_CODES = {
    "api",
    "auth",
    "docs",
    "favicon.ico",
    "health",
    "links",
    "login",
    "openapi.json",
    "redoc",
    "register",
    "static",
}
CODE_PATTERN = re.compile(r"^[A-Za-z0-9_-]{3,32}$")


def validate_destination_url(value: str) -> str:
    candidate = value.strip()
    parsed = urlsplit(candidate)

    if parsed.scheme not in ALLOWED_SCHEMES:
        raise ValueError("Only http and https URLs are allowed.")
    if not parsed.hostname:
        raise ValueError("URL must contain a host.")
    if parsed.username or parsed.password:
        raise ValueError("URL credentials are not allowed.")
    try:
        port = parsed.port
    except ValueError as error:
        raise ValueError("URL has an invalid port.") from error
    if port is not None and not 1 <= port <= 65535:
        raise ValueError("URL has an invalid port.")

    host = parsed.hostname.lower().rstrip(".")
    if host in LOCAL_HOSTS or host.endswith(LOCAL_SUFFIXES):
        raise ValueError("Local hosts are not allowed.")
    try:
        address = ip_address(host)
    except ValueError:
        address = None
    if address is not None and (
        address.is_loopback
        or address.is_private
        or address.is_link_local
        or address.is_unspecified
        or address.is_multicast
        or address.is_reserved
    ):
        raise ValueError("Private or special IP addresses are not allowed.")

    own_host = urlsplit(settings.PUBLIC_BASE_URL).hostname
    if own_host and host == own_host.lower().rstrip("."):
        raise ValueError("Self-referencing URLs are not allowed.")

    return candidate


def validate_custom_code(value: str | None) -> str | None:
    if value is None:
        return None
    if not CODE_PATTERN.fullmatch(value):
        raise ValueError("Alias must contain 3 to 32 letters, digits, _ or -.")
    if value.lower() in RESERVED_CODES:
        raise ValueError("This alias is reserved.")
    return value
