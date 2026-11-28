-- Runs once when the local Postgres data volume is first created.
-- Staging and production: enable the same extension once on the managed database
-- (for example from the cloud console or with `CREATE EXTENSION IF NOT EXISTS postgis;`).
CREATE EXTENSION IF NOT EXISTS postgis;
