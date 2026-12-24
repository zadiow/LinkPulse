import uuid
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base
from app.domain.enums import DeviceType, GeoSource, LinkStatus, Role


class User(Base):
    __tablename__ = "users"
    __table_args__ = (Index("idx_users_email", func.lower(text("email")), unique=True),)

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = mapped_column(Text, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    role: Mapped[Role] = mapped_column(
        Enum(Role, name="user_role", create_type=False),
        nullable=False,
        default=Role.USER,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    links: Mapped[list["ShortLink"]] = relationship(back_populates="owner")


class ShortLink(Base):
    __tablename__ = "short_links"
    __table_args__ = (
        CheckConstraint("char_length(original_url) < 2048", name="chk_short_links_url_length"),
        CheckConstraint("click_count >= 0", name="chk_short_links_click_count_non_negative"),
        CheckConstraint(
            "max_clicks IS NULL OR max_clicks > 0", name="chk_short_links_max_clicks_positive"
        ),
        CheckConstraint(
            "max_clicks IS NULL OR click_count <= max_clicks",
            name="chk_short_links_quota_not_exceeded",
        ),
        Index("idx_short_links_code", "code", unique=True),
        Index("idx_short_links_owner_id", "owner_id"),
        Index(
            "idx_short_links_active",
            "code",
            postgresql_where=text("status = 'ACTIVE' AND deleted_at IS NULL"),
        ),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(32), nullable=False)
    original_url: Mapped[str] = mapped_column(Text, nullable=False)
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False
    )
    status: Mapped[LinkStatus] = mapped_column(
        Enum(LinkStatus, name="link_status", create_type=False),
        nullable=False,
        default=LinkStatus.ACTIVE,
    )
    is_custom_alias: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    max_clicks: Mapped[int | None] = mapped_column(Integer, nullable=True)
    click_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now()
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    owner: Mapped[User] = relationship(back_populates="links")
    click_events: Mapped[list["ClickEvent"]] = relationship(
        back_populates="link", cascade="all, delete-orphan"
    )


class ClickEvent(Base):
    __tablename__ = "click_events"
    __table_args__ = (Index("idx_click_events_link_time", "link_id", text("clicked_at DESC")),)

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    link_id: Mapped[int] = mapped_column(
        BigInteger, ForeignKey("short_links.id", ondelete="CASCADE"), nullable=False
    )
    clicked_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    ip_hash: Mapped[str] = mapped_column(Text, nullable=False)
    browser: Mapped[str] = mapped_column(Text, nullable=False, default="Unknown")
    os: Mapped[str] = mapped_column(Text, nullable=False, default="Unknown")
    device_type: Mapped[DeviceType] = mapped_column(
        Enum(DeviceType, name="device_type", create_type=False),
        nullable=False,
        default=DeviceType.UNKNOWN,
    )
    country_code: Mapped[str | None] = mapped_column(String(2), nullable=True)
    city: Mapped[str | None] = mapped_column(Text, nullable=True)
    referrer: Mapped[str | None] = mapped_column(Text, nullable=True)
    geo_source: Mapped[GeoSource] = mapped_column(
        Enum(GeoSource, name="geo_source", create_type=False),
        nullable=False,
        default=GeoSource.UNKNOWN,
    )

    link: Mapped[ShortLink] = relationship(back_populates="click_events")
