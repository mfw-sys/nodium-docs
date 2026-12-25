# Quick Start

Deploy a working **nodium** instance in under 5 minutes using Docker Compose.

::: info Prerequisites
- Linux host or VPS (minimum **2 vCPU / 2 GB RAM**, Ubuntu 22.04/24.04 LTS recommended)
- **Docker Engine 24+** and **Docker Compose v2** (`docker compose version`)
- `git` installed
:::

## 1. Clone and Start the Container

Clone the repository and start nodium in detached mode:

```bash
git clone https://github.com/your-username/nodium.git
cd nodium
docker compose up -d --build
```

The first build compiles the React/TypeScript frontend and installs Python + `mtr` dependencies inside the container. Subsequent restarts take only a few seconds.

## 2. Verify Container Health

Confirm the container is running and healthy:

```bash
docker compose ps
docker compose logs -f --tail=50 nodium
```

You should see FastAPI/Uvicorn listening on port `8000` (or your mapped host port) with background polling loops initialized.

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
If `mtr` reports `Failure to open IPv4 sockets` or `Operation not permitted`, ensure `cap_add: [NET_RAW]` is present in your `docker-compose.yml` and recreate the container with `docker compose up -d --force-recreate`.
:::

## 4. First-Login Setup

![nodium Login Screen](/screenshot/login-screen.png)

1. Open your browser and navigate to `http://<your-server-ip>:8000`.
2. On first launch, create your initial **Administrator** account (or sign in with the bootstrap credentials printed in the container startup logs if configured).
3. Immediately enable **TOTP 2FA** under **Profile → Security** and change any default `SECRET_KEY` in your `.env` before exposing the instance.
4. Add your first device under **Devices → Add Device** to start ICMP polling right away.

## Next Steps

- Harden your deployment with TLS and UFW in [Production Installation](/guide/installation).
- Add your first routers, switches, and parent gateways in [Devices & ICMP Ping](/guide/devices-icmp).
