# Quick Start

Deploy a working **nodium** instance in under 5 minutes using the prebuilt multi-arch GHCR image (`linux/amd64` and `linux/arm64`).

::: info Prerequisites
- Linux host or VPS (minimum **2 vCPU / 2 GB RAM**, Ubuntu 22.04/24.04 LTS recommended)
- **Docker Engine 24+** and **Docker Compose v2** (`docker compose version`)
:::

## 1. Start the Container

::: code-group

```bash [GHCR (Recommended)]
mkdir -p nodium && cd nodium
cat << 'EOF' > docker-compose.yml
services:
  nodium:
    image: ghcr.io/mfw-sys/nodium:latest
    container_name: nodium
    restart: unless-stopped
    ports:
      - "8000:8000"
    volumes:
      - ./data:/app/data
    cap_add:
      - NET_RAW
    sysctls:
      net.ipv4.ping_group_range: "0 2147483647"
EOF

docker compose up -d
```

```bash [Build from Source]
git clone https://github.com/mfw-sys/nodium.git
cd nodium
docker compose up -d --build
```

:::

The prebuilt GHCR image starts in seconds with zero compilation overhead.

## 2. Verify Container Health

Confirm the `nodium` container is running and healthy:

```bash
docker compose ps
docker logs -f --tail=50 nodium
```

You should see FastAPI/Uvicorn listening on port `8000` with background polling loops initialized.

## 3. Verify `mtr` Capability Inside Docker

nodium uses `mtr --report --json` for automated path diagnostics and requires the `NET_RAW` Linux capability in the container. Verify `mtr` works inside the running container:

```bash
docker exec nodium mtr --version
```

Expected output:

```text
mtr 0.95
```

If you want to run a quick sanity probe from inside the container:

```bash
docker exec nodium mtr -n -c 2 --report 1.1.1.1
```

::: warning Permission Denied on `mtr`?
If `mtr` reports `Failure to open IPv4 sockets` or `Operation not permitted`, ensure `cap_add: [NET_RAW]` and `sysctls: net.ipv4.ping_group_range: "0 2147483647"` are present in your `docker-compose.yml` and recreate the container with `docker compose up -d --force-recreate`.
:::

## 4. First-Login Setup

![nodium Login Screen](/screenshot/login-screen.png)

1. Open your browser and navigate to `http://<your-server-ip>:8000`.
2. On a fresh SQLite database (`nodium` v1.0.0+), the **first user account created or signed into** is automatically provisioned and assigned the **Administrator** role with full `["*"]` permissions.
3. Immediately **change the default password** and enable **TOTP 2FA** under **Profile → Security** before exposing the instance.
4. Add your first device under **Devices → Add Device** to start ICMP polling right away.

## Next Steps

- Harden your deployment with TLS, `.env` variables, and UFW in [Production Installation](/guide/installation).
- Add your first routers, switches, and parent gateways in [Devices & ICMP Ping](/guide/devices-icmp).
