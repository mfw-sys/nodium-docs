# Architecture

nodium is engineered as a **single-container monolith** that pairs an asynchronous Python/FastAPI backend with an embedded SQLite database and a modern React/TypeScript frontend. This eliminates inter-service network hops, Redis/RabbitMQ maintenance, and multi-container orchestration overhead.

## Component Overview

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Web UI** | React + TypeScript + Vite | NOC Dashboard, Topology, Map, Racks, Device Detail tabs, Notification Center, RBAC UI |
| **API & Auth** | Python 3.11+ / FastAPI | REST API, session cookies, TOTP 2FA, 14-module RBAC enforcement, Audit logging |
| **Real-Time Push** | Server-Sent Events (SSE) | Pushes device status changes, alert badges, and MTR completions to connected browsers |
| **Storage** | SQLite (`WAL` mode) | Persistent state, telemetry history, 24h Team Cymru ASN cache, and delivery logs |
| **Pollers & Diagnostics** | Async Python Workers + `mtr` | ICMP ping, SNMPv2c/v3 walks, HTTP/TCP/SSL/DNS synthetic checks, and Auto-MTR |

## Why SQLite WAL?

nodium uses SQLite configured with:

- `PRAGMA journal_mode = WAL;` — Allows concurrent readers (API requests, dashboard widgets, public status pages) without blocking background poller writes.
- `PRAGMA synchronous = NORMAL;` — Balances durability with high write throughput on SSD-backed VPS volumes.
- `PRAGMA busy_timeout = 5000;` — Gracefully handles brief write contention during burst polling.

::: tip Safe Backups
Because `WAL` mode keeps recent transactions in `-wal` and `-shm` sidecar files, **never** copy the `.db` file with `cp` while nodium is running. Always use Python's `sqlite3.backup()` API as documented in [Backup & Upgrade](/guide/backup-upgrade).
:::

## Real-Time SSE Hub

Instead of polling the REST API every few seconds from every open browser tab, nodium maintains an in-memory **SSE Hub**:

1. Background workers emit state transitions (`DOWN`, `WARNING`, `RECOVERED`, `GATEWAY_DOWN`, `SERVICE_DOWN`, `SSL_EXPIRING`).
2. The SSE Hub broadcasts events to authenticated clients, filtered by each user's **Allowed Groups** RBAC scope.
3. The Topbar Notification Center and Dashboard KPIs update immediately.

::: warning Reverse Proxy Buffering
If you run Nginx or another reverse proxy in front of nodium, you **must** disable response buffering (`proxy_buffering off;`) for SSE endpoints; otherwise, real-time updates will stall until buffers fill. See [Production Installation](/guide/installation#nginx-reverse-proxy).
:::

## Outage Correlation & Anti-Storm Design

When an upstream gateway goes offline, nodium prevents cascading false alarms:

- **Gateway Dependency (`GATEWAY_DOWN`)**: Child devices linked to an unreachable gateway are marked `GATEWAY_DOWN` instead of `DOWN`, suppressing redundant downstream alerts.
- **Auto-MTR Anti-Storm Guard**: Limits concurrent MTR probes to **4**, enforces a **15-minute per-target cooldown**, and applies the **Gateway Skip Rule** (tracing the failed gateway once rather than every child device behind it).

## Next Steps

- Deploy nodium with HTTPS and firewall rules in [Production Installation](/guide/installation).
- Learn how backups and zero-downtime upgrades work in [Backup & Upgrade](/guide/backup-upgrade).
