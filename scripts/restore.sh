#!/bin/bash
# Restore database from backup

if [ -z "$1" ]; then
  echo "Usage: ./restore.sh <backup_file>"
  echo ""
  echo "Available backups:"
  ls -1 ./backups/
  exit 1
fi

BACKUP_FILE="./backups/$1"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "✗ Backup file not found: $BACKUP_FILE"
  exit 1
fi

echo "⚠️  WARNING: This will replace the current database!"
read -p "Are you sure you want to restore from $1? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
  echo "Restore cancelled"
  exit 0
fi

# Stop the backend service
echo "Stopping backend service..."
docker-compose stop backend

# Restore the backup
echo "Restoring database..."
docker run --rm \
  -v $(pwd)/backups:/backup:ro \
  -v trustguard-ai-main_backend-data:/target \
  alpine:latest \
  sh -c "cp /backup/$1 /target/database.sqlite"

if [ $? -eq 0 ]; then
  echo "✓ Database restored successfully"
  echo "Starting backend service..."
  docker-compose start backend
else
  echo "✗ Restore failed"
  exit 1
fi
