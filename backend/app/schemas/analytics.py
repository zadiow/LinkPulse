from uuid import UUID

from pydantic import BaseModel


class DailyClick(BaseModel):
    date: str
    clicks: int


class DimensionCount(BaseModel):
    name: str
    count: int


class LinkStatsResponse(BaseModel):
    link_id: UUID
    code: str
    total_clicks: int
    recorded_clicks: int
    daily: list[DailyClick]
    browsers: list[DimensionCount]
    operating_systems: list[DimensionCount]
    devices: list[DimensionCount]
    countries: list[DimensionCount]
