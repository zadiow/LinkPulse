from enum import StrEnum


class Role(StrEnum):
    USER = "USER"
    ADMIN = "ADMIN"


class LinkStatus(StrEnum):
    ACTIVE = "ACTIVE"
    DISABLED = "DISABLED"
    DELETED = "DELETED"


class EffectiveStatus(StrEnum):
    ACTIVE = "ACTIVE"
    EXPIRED_BY_DATE = "EXPIRED_BY_DATE"
    QUOTA_REACHED = "QUOTA_REACHED"
    DISABLED = "DISABLED"
    DELETED = "DELETED"


class DeviceType(StrEnum):
    DESKTOP = "DESKTOP"
    MOBILE = "MOBILE"
    TABLET = "TABLET"
    BOT = "BOT"
    UNKNOWN = "UNKNOWN"


class GeoSource(StrEnum):
    API = "API"
    LOCAL_DB = "LOCAL_DB"
    UNKNOWN = "UNKNOWN"
