-- Create the photo_gallery database if it doesn't exist
-- Run this script with: psql -U postgres -f scripts/create-database.sql

-- Connect to the default postgres database
\c postgres

-- Create the database
CREATE DATABASE photo_gallery;

-- Connect to the new database
\c photo_gallery

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Grant privileges to postgres user
GRANT ALL PRIVILEGES ON DATABASE photo_gallery TO postgres;
