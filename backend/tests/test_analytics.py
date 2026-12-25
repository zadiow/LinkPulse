from app.core.cache import TTLCache
from app.core.qr import generate_png
from app.services import analytics

CHROME = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)
FIREFOX = (
    "Mozilla/5.0 (X11; Linux x86_64; rv:121.0) " "Gecko/20100101 Firefox/121.0"
)
IPHONE = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
    "AppleWebKit/605.1.15 (KHTML, like Gecko) "
    "Version/17.0 Mobile/15E148 Safari/604.1"
)


def test_parse_desktop_user_agent():
    assert analytics.parse_user_agent(CHROME) == (
        "Chrome",
        "Windows",
        "desktop",
    )
    assert analytics.parse_user_agent(FIREFOX)[0] == "Firefox"


def test_parse_mobile_user_agent():
    browser, operating_system, device = analytics.parse_user_agent(IPHONE)
    assert browser == "Mobile Safari"
    assert operating_system == "iOS"
    assert device == "mobile"


def test_parse_missing_user_agent():
    assert analytics.parse_user_agent(None) == (None, None, None)
    assert analytics.parse_user_agent("") == (None, None, None)


def test_geolocate_skips_invalid_or_missing_ip():
    calls = []
    cache = TTLCache()
    assert analytics.geolocate(
        None, fetcher=lambda ip: calls.append(ip), cache=cache
    ) == (None, None)
    assert analytics.geolocate(
        "testclient", fetcher=lambda ip: calls.append(ip), cache=cache
    ) == (None, None)
    assert calls == []


def test_geolocate_caches_results():
    calls = []

    def fetcher(ip):
        calls.append(ip)
        return {"country": "France", "city": "Paris"}

    cache = TTLCache()
    assert analytics.geolocate("8.8.8.8", fetcher=fetcher, cache=cache) == (
        "France",
        "Paris",
    )
    assert analytics.geolocate("8.8.8.8", fetcher=fetcher, cache=cache) == (
        "France",
        "Paris",
    )
    assert calls == ["8.8.8.8"]


def test_geolocate_falls_back_on_failure():
    def fetcher(ip):
        raise TimeoutError("geo API unavailable")

    assert analytics.geolocate(
        "8.8.8.8", fetcher=fetcher, cache=TTLCache()
    ) == (None, None)


def test_ttl_cache_expires_entries():
    cache = TTLCache(ttl_seconds=0)
    cache.set("key", "value")
    assert cache.get("key") is None


def test_qr_png_generation():
    png = generate_png("https://example.com/abc")
    assert png.startswith(b"\x89PNG\r\n\x1a\n")
    assert len(png) > 100
