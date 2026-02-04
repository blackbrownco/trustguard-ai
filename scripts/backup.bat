@echo off
REM Manual backup script for TrustGuard AI database (Windows)

set TIMESTAMP=%date:~-4%%date:~-10,2%%date:~-7,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set TIMESTAMP=%TIMESTAMP: =0%
set BACKUP_DIR=.\backups

REM Create backup directory if it doesn't exist
if not exist %BACKUP_DIR% mkdir %BACKUP_DIR%

echo Backing up database...

REM Backup database from Docker volume
docker run --rm -v trustguard-ai-main_backend-data:/source:ro -v %cd%\backups:/backup alpine:latest sh -c "cp /source/database.sqlite /backup/manual_backup_%TIMESTAMP%.sqlite"

if %errorlevel% equ 0 (
  echo ✓ Backup successful: manual_backup_%TIMESTAMP%.sqlite
  echo Location: %BACKUP_DIR%\manual_backup_%TIMESTAMP%.sqlite
) else (
  echo ✗ Backup failed
  exit /b 1
)

echo.
echo Available backups:
dir /b %BACKUP_DIR%
