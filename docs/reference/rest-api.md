# REST API Reference

**nodium** exposes a RESTful JSON API under `/api/*` backed by FastAPI. Every protected endpoint enforces **14-module RBAC permissions** and **Allowed Groups** scoping.

## Authentication Flow

nodium uses HTTP-only session cookies issued upon login.

```bash
# 1. Authenticate and store session cookie
curl -i -c cookies.txt -X POST https://noc.example.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "your-password"}'

# 2. Verify current user & resolved RBAC permissions
curl -s -b cookies.txt https://noc.example.com/api/auth/me | jq
```

If TOTP 2FA is enabled on the account, include `"totp_code": "123456"` in the login payload.

## Devices & ICMP

| Method | Path | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/devices` | `devices:view` | List devices (filtered by user's Allowed Groups) |
| `POST` | `/api/devices` | `devices:manage` | Create a new monitored device |
| `GET` | `/api/devices/{id}` | `devices:view` | Get device details and current status |
| `PUT` | `/api/devices/{id}` | `devices:manage` | Update device IP, gateway, or thresholds |
| `DELETE` | `/api/devices/{id}` | `devices:manage` | Delete device and associated telemetry |
| `POST` | `/api/devices/{id}/poll` | `devices:operate` | Trigger an immediate manual ICMP poll |

```bash
curl -s -b cookies.txt -X POST https://noc.example.com/api/devices \
  -H "Content-Type: application/json" \
  -d '{
    "name": "fw-dc1-primary",
    "ip_address": "10.0.0.1",
    "gateway_ip": "10.0.0.254",
    "group_id": 1,
    "poll_interval": 60
  }'
```

## SNMP Sensors & Templates

| Method | Path | Permission | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/devices/{id}/snmp/test` | `snmp:operate` | Test SNMPv2c/v3 credentials against device |
| `POST` | `/api/devices/{id}/snmp/discover` | `snmp:operate` | Auto-discover `UP` interfaces (`ifOperStatus == 1`) |
| `GET` | `/api/devices/{id}/snmp/sensors` | `snmp:view` | List scalar sensors and custom tables |
| `POST` | `/api/devices/{id}/snmp/sensors` | `snmp:manage` | Add a scalar OID sensor |
| `GET` | `/api/snmp/templates` | `snmp:view` | List reusable SNMP table templates |
| `POST` | `/api/snmp/templates` | `snmp:manage` | Save a reusable SNMP table template |

## Synthetic Monitors

| Method | Path | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/monitors` | `services:view` | List HTTP/TCP/SSL/DNS synthetic monitors |
| `POST` | `/api/monitors` | `services:manage` | Create a synthetic service monitor |
| `POST` | `/api/monitors/{id}/run` | `services:operate` | Execute an immediate synthetic check |
| `DELETE` | `/api/monitors/{id}` | `services:manage` | Delete a synthetic monitor |

```bash
curl -s -b cookies.txt -X POST https://noc.example.com/api/monitors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "API Health Endpoint",
    "check_type": "http",
    "target": "https://api.example.com/health",
    "interval_seconds": 60,
    "expected_status": "200-299",
    "consecutive_failures": 3
  }'
```

## MTR Diagnostics

| Method | Path | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/devices/{id}/diagnostics` | `diagnostics:view` | List historical Auto-MTR and manual runs |
| `POST` | `/api/devices/{id}/diagnostics/run` | `diagnostics:operate` | Trigger manual MTR (`icmp`, `tcp`, or `udp`) |

## Notifications & Logs

| Method | Path | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications/channels` | `notifications:view` | List webhook and SMTP channels |
| `POST` | `/api/notifications/channels` | `notifications:manage` | Create a notification channel |
| `POST` | `/api/notifications/channels/{id}/test` | `notifications:operate` | Send a test notification |
| `GET` | `/api/notifications/logs` | `notifications:view` | Inspect delivery logs & retry status |
| `GET` | `/api/inbox` | *(authenticated)* | Fetch user's Topbar Notification Center items |
| `POST` | `/api/inbox/{id}/dismiss` | *(authenticated)* | Dismiss a notification for the current user |

## Roles & Permission Catalog

| Method | Path | Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/iam/permissions` | `iam:view` | Fetch the 14-module permission catalog |
| `GET` | `/api/iam/roles` | `iam:view` | List system preset and custom roles |
| `POST` | `/api/iam/roles` | `iam:manage` | Create or clone a custom role |
| `PUT` | `/api/iam/roles/{id}` | `iam:manage` | Update role permissions and Allowed Groups |

## Public Endpoints (No Auth Required)

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/branding` | Public site name, tab title, footer text, and SVG logo URLs |
| `GET` | `/api/status/{token}` | Public Status Page JSON payload for a valid share token |
