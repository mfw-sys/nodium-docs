# Backup & Upgrade

Because **nodium** stores its state in SQLite with **WAL (Write-Ahead Logging)** enabled, backing up the database requires using SQLite's online backup API rather than copying raw files while the container is writing.

## Why Raw `cp` is Unsafe in WAL Mode

When SQLite runs in `WAL` mode, active writes live in `<db>.db-wal` and `<db>.db-shm` before being checkpointed into the main `.db` file. Copying only the `.db` file with `cp` or `tar` while pollers are running can produce an inconsistent or corrupted snapshot.

## Safe Online SQLite Backup

Use Python's built-in `sqlite3.backup()` API inside the running container to create a consistent, lock-safe point-in-time snapshot without stopping nodium:

```bash
docker exec nodium python3 -c "
import sqlite3, datetime
src = sqlite3.connect('/app/data/nodium.db')
dst = sqlite3.connect(f'/app/data/backups/nodium-{datetime.datetime.utcnow():%Y%m%d-%H%M%S}.db')
with dst:
    src.backup(dst)
dst.close()
src.close()
"
```

::: tip Verify Backup Integrity
Always verify a backup with `PRAGMA integrity_check;` before relying on it for disaster recovery:
```bash
docker exec nodium python3 -c "import sqlite3; print(sqlite3.connect('/app/data/backups/latest.db').execute('PRAGMA integrity_check').fetchone())"
```
Expected output: `('ok',)`
:::

## Scheduled Cron Backup Script

Create `/opt/nodium/backup.sh` on your Docker host:

```bash
#!/usr/bin/env bash
set -euo pipefail

BACKUP_HOST_DIR="/opt/nodium/backups"
mkdir -p "$BACKUP_HOST_DIR"
STAMP=$(date -u +"%Y%m%d-%H%M%S")
CONTAINER_TMP="/app/data/nodium-backup-${STAMP}.db"

docker exec nodium python3 -c "
import sqlite3
src = sqlite3.connect('/app/data/nodium.db')
dst = sqlite3.connect('${CONTAINER_TMP}')
with dst:
    src.backup(dst)
dst.close()
src.close()
"

docker cp "nodium:${CONTAINER_TMP}" "${BACKUP_HOST_DIR}/nodium-${STAMP}.db"
docker exec nodium rm -f "${CONTAINER_TMP}"
gzip -f "${BACKUP_HOST_DIR}/nodium-${STAMP}.db"

# Keep last 14 days of compressed backups
find "$BACKUP_HOST_DIR" -name "nodium-*.db.gz" -mtime +14 -delete
```

Make it executable and schedule a daily 02:00 UTC cron job:

```bash
chmod +x /opt/nodium/backup.sh
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/nodium/backup.sh >> /var/log/nodium-backup.log 2>&1") | crontab -
```

## Restore Procedure

To restore from a compressed backup:

```bash
# 1. Stop nodium cleanly
docker compose down

# 2. Decompress the backup
gunzip -c /opt/nodium/backups/nodium-20261225-020000.db.gz > /tmp/restore.db

# 3. Copy into the persistent volume (remove stale WAL/SHM files)
docker run --rm -v nodium_data:/data -v /tmp:/backup alpine sh -c "
  rm -f /data/nodium.db-wal /data/nodium.db-shm &&
  cp /backup/restore.db /data/nodium.db
"
rm -f /tmp/restore.db

# 4. Start nodium
docker compose up -d
```

## Zero-Downtime Upgrade Workflow

1. Take an on-demand online backup using the script above.
2. Pull the latest changes and rebuild the container:

```bash
cd /opt/nodium
git pull
docker compose up -d --build
```

3. Verify the upgraded container is healthy and check logs:

```bash
docker compose logs -f --tail=50 nodium
```

## Next Steps

- Start adding your monitored infrastructure in [Devices & ICMP Ping](/guide/devices-icmp).
