# PostgreSQL Database Setup for AbangKriptoAI

This document outlines the process for setting up and configuring a PostgreSQL database for the AbangKriptoAI agent.

## Prerequisites

- PostgreSQL installed and running on your system
- `pgvector` extension for PostgreSQL (for vector embeddings support)
- Database administration privileges

## Setup Steps

### 1. Create Database and User

```bash
# Connect to PostgreSQL as the postgres superuser
sudo -u postgres psql

# Create a database for the application
CREATE DATABASE eliza;

# Create a dedicated user for the application
CREATE USER elizauser WITH PASSWORD 'elizapass';

# Grant privileges to the user on the database
GRANT ALL PRIVILEGES ON DATABASE eliza TO elizauser;

# Connect to the eliza database
\c eliza

# Install the pgvector extension for vector embeddings
CREATE EXTENSION IF NOT EXISTS vector;
```

Alternatively, you can run these commands directly from the terminal:

```bash
sudo -u postgres psql -c "CREATE DATABASE eliza;"
sudo -u postgres psql -c "CREATE USER elizauser WITH PASSWORD 'elizapass';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE eliza TO elizauser;"
sudo -u postgres psql -c "CREATE EXTENSION IF NOT EXISTS vector;" eliza
```

### 2. Configure Environment Variables

Update your `.env` file with the PostgreSQL connection string:

```
# PostgreSQL Configuration
# Using dedicated database user for the application
POSTGRES_URL=postgresql://elizauser:elizapass@localhost:5432/eliza
```

If you're using the default PostgreSQL configuration with the postgres user, you can use:

```
POSTGRES_URL=postgresql://postgres:postgres@localhost:5432/eliza
```

### 3. Database Migrations

The ElizaOS framework automatically handles database migrations for the `@elizaos/plugin-sql` plugin. When you start the application, it will:

1. Connect to the database using the provided connection string
2. Discover and register plugin schemas
3. Run all necessary migrations to create required tables

You can verify successful migration by checking the server logs for messages like:

```
Running migrations for plugin: @elizaos/plugin-sql
Successfully migrated plugin: @elizaos/plugin-sql
```

## Troubleshooting

### Common Issues

1. **Password Authentication Failed**
   - Verify the password in your connection string matches the user's password
   - Check PostgreSQL's authentication method in `pg_hba.conf`

2. **Vector Extension Missing**
   - Error: `type "vector" does not exist`
   - Solution: Install the pgvector extension with `CREATE EXTENSION vector;`

3. **Connection Refused**
   - Ensure PostgreSQL is running (`pg_isready -h localhost`)
   - Check if PostgreSQL is listening on the expected port (`netstat -tuln | grep 5432`)

## Database Schema

The `@elizaos/plugin-sql` plugin creates several tables for conversation history, user preferences, and vector embeddings. The schema is managed automatically by the ElizaOS framework.

## Using Docker

If you prefer to use Docker for PostgreSQL, the project includes a `docker-compose.yaml` file with a preconfigured PostgreSQL service using the `ankane/pgvector` image, which includes the required vector extension.

```bash
# Start PostgreSQL with Docker
docker-compose up -d postgres
```

Then configure your `.env` file to connect to the Docker container:

```
POSTGRES_URL=postgresql://postgres:postgres@localhost:5432/eliza
```