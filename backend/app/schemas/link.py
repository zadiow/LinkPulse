from datetime import UTC, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.url_validation import (
    validate_custom_code,
    validate_destination_url,
)


def normalize_expiry(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    expiry = (
        value.replace(tzinfo=UTC)
        if value.tzinfo is None
        else value.astimezone(UTC)
    )
    if expiry <= datetime.now(UTC):
        raise ValueError("Expiration must be in the future.")
    return expiry


class ShortLinkCreate(BaseModel):
    destination_url: str = Field(min_length=1, max_length=2048)
    code: str | None = Field(default=None, max_length=32)
    expires_at: datetime | None = None
    max_clicks: int | None = Field(default=None, ge=1, le=1000000)

    @field_validator("destination_url")
    @classmethod
    def check_destination(cls, value: str) -> str:
        return validate_destination_url(value)

    @field_validator("code")
    @classmethod
    def check_code(cls, value: str | None) -> str | None:
        return validate_custom_code(value)

    @field_validator("expires_at")
    @classmethod
    def check_expiry(cls, value: datetime | None) -> datetime | None:
        return normalize_expiry(value)


class ShortLinkResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    code: str
    destination_url: str
    short_url: str
    expires_at: datetime | None
    max_clicks: int | None
    click_count: int
    is_active: bool
    created_at: datetime


class ShortLinkUpdate(BaseModel):
    destination_url: str | None = Field(
        default=None,
        min_length=1,
        max_length=2048,
    )
    expires_at: datetime | None = None
    max_clicks: int | None = Field(default=None, ge=1, le=1000000)
    is_active: bool | None = None

    @field_validator("destination_url")
    @classmethod
    def check_destination(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_destination_url(value)

    @field_validator("expires_at")
    @classmethod
    def check_expiry(cls, value: datetime | None) -> datetime | None:
        return normalize_expiry(value)


class LinkListResponse(BaseModel):
    items: list[ShortLinkResponse]
    total: int
    skip: int
    limit: int
