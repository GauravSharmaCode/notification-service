-- PostgreSQL initialization script for notification service
-- This script will run when the PostgreSQL container starts for the first time

-- Create the notification schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS notification;

-- Set the default search path to include the notification schema
-- ALTER DATABASE notification_service SET search_path TO notification, public;

-- Grant necessary permissions (if needed)
-- GRANT ALL PRIVILEGES ON SCHEMA notification TO postgres;

-- Note: Prisma will handle table creation through migrations
-- This file is mainly for any initial setup that needs to happen before Prisma runs
