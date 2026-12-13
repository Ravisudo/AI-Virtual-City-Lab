-- AI Virtual City Lab — PostgreSQL Database Schema
-- Version: 1.0.0

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role        VARCHAR(50) DEFAULT 'user'
                CHECK (role IN ('guest','user','researcher','government','admin')),
    plan        VARCHAR(50) DEFAULT 'free',
    org         VARCHAR(200),
    is_active   BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMPTZ DEFAULT NOW(),
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users (email);


-- ============================================================
-- CITIES
-- ============================================================
CREATE TABLE cities (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(200) NOT NULL,
    created_by      UUID REFERENCES users(id) ON DELETE SET NULL,
    population      BIGINT NOT NULL DEFAULT 1000000,
    land_area_km2   FLOAT NOT NULL DEFAULT 500,
    density         VARCHAR(20) DEFAULT 'medium',
    climate         VARCHAR(50) DEFAULT 'temperate',
    geography       VARCHAR(50) DEFAULT 'flatlands',
    economy_level   VARCHAR(50) DEFAULT 'mixed',
    transport_model VARCHAR(50) DEFAULT 'multi',
    health_score    INT DEFAULT 0 CHECK (health_score BETWEEN 0 AND 100),
    status          VARCHAR(30) DEFAULT 'generating',
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_cities_user ON cities (created_by);
CREATE INDEX idx_cities_status ON cities (status);


-- ============================================================
-- DISTRICTS
-- ============================================================
CREATE TABLE districts (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city_id     UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    name        VARCHAR(200) NOT NULL,
    type        VARCHAR(50) NOT NULL,   -- residential, commercial, industrial, civic, etc.
    area_km2    FLOAT NOT NULL,
    population  BIGINT DEFAULT 0,
    density     VARCHAR(20),
    grid_x      INT,
    grid_y      INT,
    width       INT,
    height      INT,
    health_score INT DEFAULT 80,
    geometry    JSONB,                  -- GeoJSON polygon
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_districts_city ON districts (city_id);


-- ============================================================
-- ROADS
-- ============================================================
CREATE TABLE roads (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city_id     UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    from_district UUID REFERENCES districts(id),
    to_district   UUID REFERENCES districts(id),
    road_type   VARCHAR(50) DEFAULT 'local',   -- arterial, local, highway, pedestrian
    lanes       INT DEFAULT 2,
    length_km   FLOAT,
    speed_limit_kmh INT DEFAULT 50,
    has_bus_lane BOOLEAN DEFAULT FALSE,
    geometry    JSONB,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_roads_city ON roads (city_id);


-- ============================================================
-- BUILDINGS
-- ============================================================
CREATE TABLE buildings (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    district_id UUID NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
    type        VARCHAR(50),   -- residential, commercial, hospital, school, fire_station
    floors      INT DEFAULT 5,
    footprint_m2 FLOAT,
    year_built  INT,
    geometry    JSONB,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_buildings_district ON buildings (district_id);


-- ============================================================
-- TRANSPORT NODES
-- ============================================================
CREATE TABLE transport_nodes (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city_id     UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    node_type   VARCHAR(50),   -- metro_station, bus_stop, cycle_hub, ev_charger
    name        VARCHAR(200),
    line_name   VARCHAR(100),
    daily_ridership BIGINT DEFAULT 0,
    location    JSONB,         -- {x, y}
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_transport_city ON transport_nodes (city_id);


-- ============================================================
-- ENERGY GRIDS
-- ============================================================
CREATE TABLE energy_grids (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city_id         UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    source_type     VARCHAR(50) NOT NULL,  -- solar, wind, nuclear, coal, hydro
    capacity_mw     FLOAT NOT NULL,
    current_output_mw FLOAT DEFAULT 0,
    location        JSONB,
    is_online       BOOLEAN DEFAULT TRUE,
    co2_grams_per_kwh FLOAT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_energy_city ON energy_grids (city_id);


-- ============================================================
-- SIMULATIONS
-- ============================================================
CREATE TABLE simulations (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city_id     UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    created_by  UUID REFERENCES users(id),
    sim_type    VARCHAR(50) NOT NULL,   -- transport, energy, disaster, urban
    parameters  JSONB DEFAULT '{}',
    status      VARCHAR(30) DEFAULT 'queued',  -- queued, running, completed, failed, cancelled
    progress    INT DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    started_at  TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sims_city ON simulations (city_id);
CREATE INDEX idx_sims_type ON simulations (sim_type);
CREATE INDEX idx_sims_status ON simulations (status);


-- ============================================================
-- SIMULATION RESULTS
-- ============================================================
CREATE TABLE simulation_results (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    simulation_id   UUID NOT NULL REFERENCES simulations(id) ON DELETE CASCADE,
    result_data     JSONB NOT NULL,
    summary         TEXT,
    score           FLOAT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_results_sim ON simulation_results (simulation_id);


-- ============================================================
-- POLICIES (Adopted)
-- ============================================================
CREATE TABLE adopted_policies (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    city_id     UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    adopted_by  UUID REFERENCES users(id),
    policy_id   VARCHAR(50) NOT NULL,
    policy_title VARCHAR(500),
    notes       TEXT,
    adopted_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_policies_city ON adopted_policies (city_id);


-- ============================================================
-- AUDIT LOG
-- ============================================================
CREATE TABLE audit_log (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID REFERENCES users(id),
    action      VARCHAR(200) NOT NULL,
    entity_type VARCHAR(100),
    entity_id   UUID,
    metadata    JSONB DEFAULT '{}',
    ip_address  INET,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_log (user_id);
CREATE INDEX idx_audit_time ON audit_log (created_at DESC);


-- ============================================================
-- SEED DATA
-- ============================================================
INSERT INTO users (name, email, password_hash, role, plan) VALUES
  ('Admin', 'admin@aivirtualcitylab.com', '$2b$12$placeholder_hash', 'admin', 'enterprise'),
  ('Demo Researcher', 'demo@aivirtualcitylab.com', '$2b$12$placeholder_hash', 'researcher', 'researcher_pro');
