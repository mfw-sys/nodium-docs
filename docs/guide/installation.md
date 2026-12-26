# Production Installation

This guide covers deploying **nodium** in production with persistent storage, `NET_RAW` capability, environment configuration, HTTPS reverse proxying (Caddy or Nginx), and UFW firewall hardening.

## System Requirements

| Resource | Minimum | Recommended (200+ Devices) |
| :--- | :--- | :--- |
| **OS** | Ubuntu 22.04 LTS / Debian 12 | Ubuntu 24.04 LTS |
| **Architecture** | `linux/amd64` or `linux/arm64` | `linux/amd64` or `linux/arm64` |
| **CPU** | 2 vCPU | 4 vCPU |
| **RAM** | 2 GB | 4 GB |
| **Disk** | 20 GB SSD | 40 GB NVMe SSD |
| **Runtime** | Docker Engine 24+ & Compose v2 | Docker Engine 26+ & Compose v2 |

### Why `CAP_NET_RAW` and `ping_group_range` are Required

Both ICMP ping workers and `mtr --report --json` open raw IPv4/IPv6 sockets. Granting `NET_RAW` in `cap_add` and setting `net.ipv4.ping_group_range: "0 2147483647"` gives the container only the specific Linux capability needed for raw packet probes without running in `privileged: true` mode.

---

## Option 1: Prebuilt GHCR Image (Recommended)

The official multi-arch container image on GitHub Container Registry (`ghcr.io/mfw-sys/nodium`) supports both **`linux/amd64`** and **`linux/arm64`** (Raspberry Pi, AWS Graviton, Oracle Ampere) out of the box.

### Available Image Tags

| Tag | Description |
| :--- | :--- |
| `ghcr.io/mfw-sys/nodium:latest` | Latest stable release from `main` |
| `ghcr.io/mfw-sys/nodium:1.0` | Latest `1.0.x` minor release |
| `ghcr.io/mfw-sys/nodium:1.0.0` | Pinned immutable patch release (recommended for change-controlled prod) |

### Production `docker-compose.yml`

Create a deployment directory (e.g., `/opt/nodium`) and save the following `docker-compose.yml`:

```yaml
services:
  nodium:
    image: ghcr.io/mfw-sys/nodium:latest
    container_name: nodium
    restart: unless-stopped
    ports:
      # Change to "127.0.0.1:8000:8000" when placing Caddy/Nginx on the same host
      - "8000:8000"
    volumes:
      # Persistent SQLite database, uploaded SVG logos, and backups
      - ./data:/app/data
    cap_add:
      # Required for ICMP ping and mtr --report --json
      - NET_RAW
    sysctls:
      net.ipv4.ping_group_range: "0 2147483647"
    env_file:
      - .env
    environment:
      DATA_DIR: /app/data
      TZ: UTC
      DEFAULT_ICMP_INTERVAL: 60
      DEFAULT_SNMP_INTERVAL: 60
      RETENTION_DAYS: 30
      LOG_LEVEL: INFO
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/api/branding"]
      interval: 30s
      timeout: 5s
      retries: 3
```

Create a `.env` file alongside `docker-compose.yml`:

```dotenv
SECRET_KEY=replace-with-openssl-rand-hex-32
SITE_ADDRESS=https://noc.example.com
CORS_ORIGINS=https://noc.example.com
```

Generate a strong `SECRET_KEY` and start the container:

```bash
sed -i "s/replace-with-openssl-rand-hex-32/$(openssl rand -hex 32)/" .env
docker compose up -d
```

### Quick `docker run` Alternative (Homelab Testing)

For rapid evaluation without a Compose file:

```bash
docker run -d \
  --name nodium \
  --restart unless-stopped \
  -p 8000:8000 \
  -v nodium_data:/app/data \
  --cap-add NET_RAW \
  --sysctl net.ipv4.ping_group_range="0 2147483647" \
  -e SECRET_KEY="$(openssl rand -hex 32)" \
  ghcr.io/mfw-sys/nodium:latest
```

---

## Option 2: Build from Source (`git clone`)

Use this option if you are customizing nodium locally or building from a pinned source commit:

```bash
git clone https://github.com/mfw-sys/nodium.git
cd nodium
echo "SECRET_KEY=$(openssl rand -hex 32)" > .env
docker compose up -d --build
```

---

## Verify `mtr` & Container Health

After starting the container (via Option 1 or Option 2), verify health and `mtr` execution:

```bash
docker logs -f --tail=50 nodium
docker exec nodium mtr --version
```

---

## Environment Variables Reference

| Variable | Default | Description |
| :--- | :--- | :--- |
| `DATA_DIR` | `/app/data` | Directory where the SQLite database and uploaded branding SVGs are stored |
| `TZ` | `UTC` | Container timezone for logs, schedules, and alert timestamps |
| `SECRET_KEY` | *(required)* | Cryptographic key used for session signing and TOTP/credential encryption |
| `SITE_ADDRESS` | `http://localhost:8000` | Public base URL used in alert links (`{{device_url}}`) and status pages |
| `CORS_ORIGINS` | `*` | Comma-separated allowed origins for browser requests (set to your HTTPS domain in prod) |
| `DEFAULT_ICMP_INTERVAL` | `60` | Default ICMP polling interval in seconds for newly added devices |
| `DEFAULT_SNMP_INTERVAL` | `60` | Default SNMP polling interval in seconds |
| `RETENTION_DAYS` | `30` | Default telemetry retention window in days |
| `LOG_LEVEL` | `INFO` | Backend logging verbosity (`DEBUG`, `INFO`, `WARNING`, `ERROR`) |

---

## Reverse Proxy HTTPS Setup

When placing Caddy or Nginx in front of the GHCR container on the same host, bind `ports` in `docker-compose.yml` to `"127.0.0.1:8000:8000"`.

### Option A: Caddy (Automatic Let's Encrypt)

Caddy automatically provisions and renews TLS certificates and handles SSE streams without extra buffering flags:

```caddyfile
noc.example.com {
    reverse_proxy 127.0.0.1:8000 {
        flush_interval -1
    }
}
```

### Option B: Nginx {#nginx-reverse-proxy}

::: warning Critical SSE Settings for Nginx
You **must** include `proxy_buffering off;`, `proxy_cache off;`, and `Connection ''` with HTTP/1.1. Without these directives, Nginx buffers the Server-Sent Events (SSE) stream and real-time UI updates will freeze.
:::

```nginx
server {
    listen 80;
    server_name noc.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name noc.example.com;

    ssl_certificate     /etc/letsencrypt/live/noc.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/noc.example.com/privkey.pem;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_http_version 1.1;

        # Preserve client IP for audit logs and rate limiting
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Required for SSE real-time updates
        proxy_set_header Connection '';
        proxy_buffering off;
        proxy_cache off;
        chunked_transfer_encoding off;
        proxy_read_timeout 86400s;
    }
}
```

## UFW Firewall Hardening

Restrict inbound traffic to SSH, HTTP (for ACME/redirect), and HTTPS:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose
```

## Next Steps

- Set up automated online SQLite backups and GHCR upgrades in [Backup & Upgrade](/guide/backup-upgrade).
- Configure your global polling intervals and branding in [Branding & Settings](/guide/branding-settings).
