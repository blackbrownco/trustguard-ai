#!/bin/bash

# TrustGuard AI - Database Setup Script

set -e

echo "🔧 Setting up TrustGuard AI database..."

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Copying from .env.example..."
    cp .env.example .env
    echo "✅ Created .env file. Please update it with your database configuration."
fi

# Source environment variables
source .env

# Function to setup SQLite database
setup_sqlite() {
    echo "📦 Setting up SQLite database..."
    
    # Create database directory if it doesn't exist
    mkdir -p "$(dirname "$DB_STORAGE")"
    
    # Execute schema
    sqlite3 "$DB_STORAGE" < database/schema.sql
    
    echo "✅ SQLite database setup complete!"
    echo "📁 Database location: $DB_STORAGE"
}

# Function to setup PostgreSQL database
setup_postgres() {
    echo "📦 Setting up PostgreSQL database..."
    
    # Check if psql is available
    if ! command -v psql &> /dev/null; then
        echo "❌ psql command not found. Please install PostgreSQL client tools."
        exit 1
    fi
    
    # Check if database exists
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
        echo "⚠️  Database $DB_NAME already exists. Skipping creation."
    else
        echo "_CREATING DATABASE $DB_NAME..."
        createdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME"
    fi
    
    # Execute schema
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f database/schema-postgres.sql
    
    echo "✅ PostgreSQL database setup complete!"
}

# Main execution
case "$DB_DIALECT" in
    sqlite)
        setup_sqlite
        ;;
    postgres)
        setup_postgres
        ;;
    *)
        echo "❌ Unsupported database dialect: $DB_DIALECT"
        echo "Supported dialects: sqlite, postgres"
        exit 1
        ;;
esac

echo "🚀 Database setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Run 'npm run dev' to start the development server"
echo "2. Visit http://localhost:3001/health to verify the API is running"
echo "3. Check the API documentation at http://localhost:3001/api-docs"