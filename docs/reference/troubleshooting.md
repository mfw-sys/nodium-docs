# Troubleshooting FAQ

Common operational issues and how to resolve them quickly.

## 1. `mtr` Permission Denied or Missing `NET_RAW` in Docker

**Symptom**: Auto-MTR or ICMP polling logs `Failure to open IPv4 sockets` or `Operation not permitted`.

**Fix**:

1. Ensure `cap_add: [NET_RAW]` is present under the `nodium` service in `docker-compose.yml`.
2. Recreate the container so Docker applies the Linux capability:

```bash
docker compose up -d --force-recreate
docker exec nodium mtr --version
```

## 2. SSE Real-Time Updates Not Updating Behind Nginx / Caddy

**Symptom**: Device status changes or Notification Center badges only appear after manually refreshing the browser.

**Fix**:

- **Nginx**: Add `proxy_buffering off;`, `proxy_cache off;`, `proxy_http_version 1.1;`, and `proxy_set_header Connection '';` to your `location /` block. See [Nginx Reverse Proxy](/guide/installation#nginx-reverse-proxy).
- **Caddy**: Ensure `flush_interval -1` is set inside `reverse_proxy`.
- **Cloudflare / CDN**: If proxying through a CDN, ensure response buffering is disabled for `/api/events` (SSE stream).

## 3. SNMP Timeouts or Empty Interface Discovery

**Symptom**: `Test SNMP` times out or `Auto-Discover UP Interfaces` returns zero interfaces.

**Checklist**:

1. Verify UDP port `161` is reachable from the nodium container and permitted by the target device's SNMP ACL:
   ```bash
   docker exec nodium snmpwalk -v2c -c YOUR_COMMUNITY 10.0.0.1 .1.3.6.1.2.1.1.1.0
   ```
2. For **SNMPv3**, double-check that the Auth Protocol (`SHA`/`SHA-256`) and Privacy Protocol (`AES`/`DES`) match the device configuration exactly.
3. Remember that **Auto-Discover UP Interfaces** intentionally filters for `ifOperStatus == 1 (up)`. Interfaces that are physically disconnected or administratively down are skipped.

## 4. Self-Signed HTTPS Monitor Failures

**Symptom**: An internal HTTPS web UI (switch, firewall, Proxmox, ESXi) fails synthetic HTTP checks with a TLS verification error.

**Fix**: Edit the synthetic monitor and enable **Ignore Self-Signed SSL**. nodium will still measure response time, status codes, and keywords while bypassing certificate chain trust errors for internal endpoints.

## 5. Locked Out Admin / SQLite Database Inspection

**Symptom**: All administrator accounts are locked out or 2FA needs to be reset after losing a phone.

**Inspection & Recovery**:

```bash
# Inspect users in SQLite (read-only check)
docker exec nodium python3 -c "
import sqlite3
conn = sqlite3.connect('/app/data/nodium.db')
print(conn.execute('SELECT id, username, is_active, totp_enabled FROM users').fetchall())
"
```

To disable TOTP 2FA for a specific user (e.g. `admin`) so they can log in and re-enroll:

```bash
docker exec nodium python3 -c "
import sqlite3
conn = sqlite3.connect('/app/data/nodium.db')
conn.execute(\"UPDATE users SET totp_enabled = 0, totp_secret = NULL WHERE username = 'admin'\")
conn.commit()
print('2FA reset for admin')
"
```

::: warning Back Up First
Always take an online `sqlite3.backup()` snapshot before running manual `UPDATE` statements against `nodium.db`.
:::
