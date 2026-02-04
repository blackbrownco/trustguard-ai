@echo off
REM TrustGuard AI - Database Setup Script (Windows)

echo 🔧 Setting up TrustGuard AI database...

REM Check if .env file exists
if not exist ".env" (
    echo ⚠️  .env file not found. Copying from .env.example...
    copy .env.example .env
    echo ✅ Created .env file. Please update it with your database configuration.
)

REM Source environment variables (this won't work directly in batch, user needs to set manually)
echo Please make sure your .env file is configured with the correct database settings.

REM Function to setup SQLite database
:setup_sqlite
echo 📦 Setting up SQLite database...

REM Create database directory if it doesn't exist
for %%i in ("%DB_STORAGE%") do set "db_dir=%%~dpi"
if not exist "%db_dir%" mkdir "%db_dir%"

REM Execute schema
sqlite3 "%DB_STORAGE%" < database\schema.sql

echo ✅ SQLite database setup complete!
echo 📁 Database location: %DB_STORAGE%
goto :eof

REM Main execution
echo.
echo Please run one of the following based on your database choice:
echo.
echo For SQLite (development):
echo   1. Make sure DB_DIALECT=sqlite in your .env file
echo   2. Run: scripts\setup-db.bat sqlite
echo.
echo For PostgreSQL (production):
echo   1. Make sure DB_DIALECT=postgres in your .env file
echo   2. Ensure PostgreSQL is installed and running
echo   3. Run: scripts\setup-db.bat postgres
echo.

if "%1"=="sqlite" goto :setup_sqlite
if "%1"=="postgres" (
    echo 📦 Setting up PostgreSQL database...
    echo Please make sure PostgreSQL is installed and your .env is configured correctly.
    echo Then run the PostgreSQL setup manually using the schema-postgres.sql file.
    goto :eof
)

echo ❌ Please specify database type: sqlite or postgres
exit /b 1