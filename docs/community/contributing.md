# Contributing

We welcome contributions to **nodium** — bug fixes, SNMP table templates, synthetic check enhancements, UI improvements, and documentation updates.

## Repository Structure

```text
nodium/
├── backend/            # Python 3.11+ / FastAPI / SQLite WAL / Async Workers
│   ├── app/
│   │   ├── api/        # REST endpoints & SSE Hub
│   │   ├── core/       # Config, security, RBAC, TOTP
│   │   ├── services/   # ICMP, SNMP, Synthetic, Auto-MTR, Notifications
│   │   └── db/         # SQLite connection & schema migrations
│   └── requirements.txt
├── frontend/           # React + TypeScript + Vite + Prismatic Pay UI
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── api/
│   └── package.json
├── Dockerfile
└── docker-compose.yml
```

## Running Locally for Development

### 1. Backend (FastAPI + Uvicorn)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

export DATA_DIR=./dev_data
export SECRET_KEY=dev-secret-change-me
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

::: info ICMP & MTR on Local Dev
Running ICMP/MTR locally without Docker may require `sudo` or granting `cap_net_raw` to your Python/mtr binaries (`sudo setcap cap_net_raw+ep $(which mtr-packet)`).
:::

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Vite's dev server proxies `/api/*` requests to `http://localhost:8000`.

## Coding Standards & PR Checklist

- **Backend**: Follow PEP 8, use type annotations on all FastAPI routes and service functions, and enforce RBAC permissions on every new endpoint.
- **Frontend**: Keep TypeScript strict (`npm run build` with zero type errors) and follow the Prismatic Pay design tokens.
- **PR Checklist**:
  - [ ] Changes tested locally (or inside `docker compose up -d --build`)
  - [ ] New API endpoints documented in `docs/reference/rest-api.md`
  - [ ] No hardcoded secrets, tokens, or personal IPs committed

## Security Vulnerability Reporting

If you discover a security vulnerability (such as an RBAC bypass, SSRF in synthetic checks, or XSS), please **do not** open a public GitHub issue. Report it privately to the maintainers via GitHub Security Advisories on the main repository so it can be patched before public disclosure.

## Support & Sponsor

If **nodium** helps your team monitor infrastructure reliably, you can support ongoing development:

- [Buy Me a Coffee](https://buymeacoffee.com/mauree)
- [Saweria](https://saweria.co/remindo)

## License

nodium and its documentation are released under the **MIT License**.
