from collections.abc import Hashable
from threading import Lock
from time import monotonic
from typing import Any


class TTLCache:
    def __init__(
        self,
        ttl_seconds: float = 3600,
        max_size: int = 512,
    ) -> None:
        self._ttl = ttl_seconds
        self._max_size = max_size
        self._entries: dict[Hashable, tuple[float, Any]] = {}
        self._lock = Lock()

    def get(self, key: Hashable) -> Any | None:
        with self._lock:
            entry = self._entries.get(key)
            if entry is None:
                return None
            expires_at, value = entry
            if expires_at <= monotonic():
                del self._entries[key]
                return None
            return value

    def set(self, key: Hashable, value: Any) -> None:
        with self._lock:
            if (
                len(self._entries) >= self._max_size
                and key not in self._entries
                and self._entries
            ):
                del self._entries[next(iter(self._entries))]
            self._entries[key] = (monotonic() + self._ttl, value)
