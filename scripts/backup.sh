#!/bin/bash
# Manual backup script for TrustGuard AI database

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="./backups"

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

# Backup database from Docker volume
docker run --rm \
  -v trustguard-ai-main_backend-data:/source:ro \
  -v $(pwd)/backups:/backup \
  alpine:latest \
  sh -c "cp /source/database.sqlite /backup/manual_backup_${TIMESTAMP}.sqlite"

if [ $? -eq 0 ]; then
  echo "✓ Backup successful: manual_backup_${TIMESTAMP}.sqlite"
  echo "Location: $BACKUP_DIR/manual_backup_${TIMESTAMP}.sqlite"
else
  echo "✗ Backup failed"
  exit 1
fi

# List all backups
echo ""
echo "Available backups:"
ls -lh $BACKUP_DIR/
