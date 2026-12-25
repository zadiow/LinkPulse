"""create LinkPulse feature tables

Revision ID: b7c9d41e5a30
Revises:
Create Date: 2026-12-24 12:00:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "b7c9d41e5a30"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "lp_users",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("username", sa.String(length=50), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_lp_users_email"),
        "lp_users",
        ["email"],
        unique=True,
    )
    op.create_index(
        op.f("ix_lp_users_username"),
        "lp_users",
        ["username"],
        unique=True,
    )
    op.create_table(
        "lp_short_links",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("code", sa.String(length=32), nullable=False),
        sa.Column("destination_url", sa.Text(), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("max_clicks", sa.Integer(), nullable=True),
        sa.Column("click_count", sa.Integer(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "click_count >= 0",
            name="check_click_count_nonnegative",
        ),
        sa.CheckConstraint(
            "max_clicks IS NULL OR max_clicks > 0",
            name="check_max_clicks_positive",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["lp_users.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("code"),
    )
    op.create_index(
        "ix_short_links_user_created",
        "lp_short_links",
        ["user_id", "created_at"],
        unique=False,
    )
    op.create_table(
        "lp_clicks",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("link_id", sa.Uuid(), nullable=False),
        sa.Column(
            "clicked_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("browser", sa.String(length=100), nullable=True),
        sa.Column("os", sa.String(length=100), nullable=True),
        sa.Column("device_type", sa.String(length=50), nullable=True),
        sa.Column("country", sa.String(length=100), nullable=True),
        sa.Column("city", sa.String(length=100), nullable=True),
        sa.Column("referrer", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(
            ["link_id"],
            ["lp_short_links.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_clicks_link_clicked_at",
        "lp_clicks",
        ["link_id", "clicked_at"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_clicks_link_clicked_at", table_name="lp_clicks")
    op.drop_table("lp_clicks")
    op.drop_index(
        "ix_short_links_user_created",
        table_name="lp_short_links",
    )
    op.drop_table("lp_short_links")
    op.drop_index(op.f("ix_lp_users_username"), table_name="lp_users")
    op.drop_index(op.f("ix_lp_users_email"), table_name="lp_users")
    op.drop_table("lp_users")
