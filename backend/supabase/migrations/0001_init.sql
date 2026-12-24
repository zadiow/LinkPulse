-- LinkPulse initial database schema (Supabase / PostgreSQL)
-- Matches docs/uml/class.puml, state.puml, sequence.puml, and activity.puml

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');
CREATE TYPE link_status AS ENUM ('ACTIVE', 'DISABLED', 'DELETED');
CREATE TYPE device_type AS ENUM ('DESKTOP', 'MOBILE', 'TABLET', 'BOT', 'UNKNOWN');
CREATE TYPE geo_source AS ENUM ('API', 'LOCAL_DB', 'UNKNOWN');

-- ---------------------------------------------------------------------------
-- Users (custom auth stored in Supabase Postgres)
-- ---------------------------------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'USER',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Case-insensitive unique email
CREATE UNIQUE INDEX idx_users_email ON users (lower(email));

-- ---------------------------------------------------------------------------
-- Short links
-- ---------------------------------------------------------------------------
CREATE TABLE short_links (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(32) NOT NULL,
    original_url TEXT NOT NULL,
    owner_id UUID NOT NULL REFERENCES users(id),
    status link_status NOT NULL DEFAULT 'ACTIVE',
    is_custom_alias BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMPTZ NULL,
    max_clicks INTEGER NULL,
    click_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ NULL,

    CONSTRAINT chk_short_links_url_length CHECK (char_length(original_url) < 2048),
    CONSTRAINT chk_short_links_click_count_non_negative CHECK (click_count >= 0),
    CONSTRAINT chk_short_links_max_clicks_positive CHECK (max_clicks IS NULL OR max_clicks > 0),
    CONSTRAINT chk_short_links_quota_not_exceeded CHECK (max_clicks IS NULL OR click_count <= max_clicks)
);

-- Globally unique forever (never reused after soft delete) + redirect hot path
CREATE UNIQUE INDEX idx_short_links_code ON short_links (code);

-- Owner dashboard lookups
CREATE INDEX idx_short_links_owner_id ON short_links (owner_id);

-- Partial index for active links
CREATE INDEX idx_short_links_active
    ON short_links (code)
    WHERE status = 'ACTIVE' AND deleted_at IS NULL;

-- Auto-update updated_at on row modifications
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_short_links_updated_at
    BEFORE UPDATE ON short_links
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------------
-- Click events (analytics)
-- ---------------------------------------------------------------------------
CREATE TABLE click_events (
    id BIGSERIAL PRIMARY KEY,
    link_id BIGINT NOT NULL REFERENCES short_links(id) ON DELETE CASCADE,
    clicked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ip_hash TEXT NOT NULL,
    browser TEXT NOT NULL DEFAULT 'Unknown',
    os TEXT NOT NULL DEFAULT 'Unknown',
    device_type device_type NOT NULL DEFAULT 'UNKNOWN',
    country_code CHAR(2) NULL,
    city TEXT NULL,
    referrer TEXT NULL,
    geo_source geo_source NOT NULL DEFAULT 'UNKNOWN'
);

-- Time-series GROUP BY queries per link
CREATE INDEX idx_click_events_link_time ON click_events (link_id, clicked_at DESC);

-- ---------------------------------------------------------------------------
-- Row Level Security (block direct anon-key access; FastAPI uses DATABASE_URL)
-- ---------------------------------------------------------------------------
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE short_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE click_events ENABLE ROW LEVEL SECURITY;
