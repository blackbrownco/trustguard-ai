@echo off
REM Restore database from backup (Windows)

if "%1"=="" (
  echo Usage: restore.bat ^<backup_file^>
  echo.
  echo Available backups:
  dir /b .\backups\
  exit /b 1
)

set BACKUP_FILE=.\backups\%1

if not exist "%BACKUP_FILE%" (
  echo ✗ Backup file not found: %BACKUP_FILE%
  exit /b 1
)

echo ⚠️  WARNING: This will replace the current database!
set /p confirm="Are you sure you want to restore from %1? (yes/no): "

if not "%confirm%"=="yes" (
  echo Restore cancelled
  exit /b 0
)

REM Stop the backend service
echo Stopping backend service...
docker-compose stop backend

REM Restore the backup
echo Restoring database...
docker run --rm -v %cd%\backups:/backup:ro -v trustguard-ai-main_backend-data:/target alpine:latest sh -c "cp /backup/%1 /target/database.sqlite"

if %errorlevel% equ 0 (
  echo ✓ Database restored successfully
  echo Starting backend service...
  docker-compose start backend
) else (
  echo ✗ Restore failed
  exit /b 1
)
