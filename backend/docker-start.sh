#!/bin/bash

# Wait for database to be ready
echo "Waiting for database to be ready..."
until pg_isready -h postgres -p 5432 -U saving_manager; do
  echo "Database is unavailable - sleeping"
  sleep 2
done

echo "Database is ready!"

# Run database migrations
echo "Running database migrations..."
pnpm exec prisma migrate deploy

# Generate Prisma client
echo "Generating Prisma client..."
pnpm exec prisma generate

# Start the application
echo "Starting the application..."
pnpm run dev