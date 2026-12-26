# Backup & Upgrade

Because **nodium** stores its state in SQLite with **WAL (Write-Ahead Logging)** enabled, backing up the database requires using SQLite's online backup API rather than copying raw files while the container is writing.

## Why Raw `cp` is Unsafe in WAL Mode

When SQLite runs in `WAL` mode, active writes live in `<db>.db-wal` and `<db>.db-shm` before being checkpointed into the main `.db` file. Copying only the `.db` file with `cp` or `tar` while pollers are running can produce an inconsistent or corrupted snapshot.

## Safe Online SQLite Backup

Use Python's built-in `sqlite3.backup()` API inside the running `nodium` container to create a consistent, lock-safe point-in-time snapshot without stopping monitoring:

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

::: info Legacy `pinger.db` Deployments
If you upgraded an older deployment that still stores its database at `/app/data/pinger.db`, adjust the source path in the `sqlite3.connect(...)` call accordingly.
:::

::: tip Verify Backup Integrity
Always verify a backup with `PRAGMA integrity_check;` before relying on it for disaster recovery:
```bash
docker exec nodium python3 -c "import sqlite3; print(sqlite3.connect('/app/data/backups/latest.db').execute('PRAGMA integrity_check').fetchone())"
```
Expected output: `('ok',)`
:::

---

## Upgrading with GHCR (Recommended)

Always take an online SQLite backup first, then pull the updated prebuilt multi-arch image and recreate the container:

```bash
docker compose pull
docker compose up -d
```

Verify the upgraded container is healthy and inspect startup logs:

```bash
docker logs -f --tail=50 nodium
```

---

## Upgrading from Source

If you deployed by cloning the source repository (`git clone`):

```bash
cd /opt/nodium
git pull origin main
docker compose up -d --build
docker logs -f --tail=50 nodium
```

---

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

# 2. Decompress the backup into your mounted ./data directory
gunzip -c /opt/nodium/backups/nodium-20261225-020000.db.gz > /opt/nodium/data/nodium.db

# 3. Remove stale WAL/SHM sidecar files if present
rm -f /opt/nodium/data/nodium.db-wal /opt/nodium/data/nodium.db-shm

# 4. Start nodium
docker compose up -d
```

## Next Steps

- Start adding your monitored infrastructure in [Devices & ICMP Ping](/guide/devices-icmp).
