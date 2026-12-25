# nodium-docs

Official open-source documentation website for **nodium** — a lightweight, self-hosted, NOC-ready Network Monitoring System built with Python (FastAPI), SQLite, React/TypeScript, and Docker.

Built with [VitePress](https://vitepress.dev/) and styled with the **Prismatic Pay** design system.

## Local Development

Prerequisites: **Node.js 20+** and **npm**.

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server with hot reload
npm run docs:dev
```

The site will be available at `http://localhost:5173`.

## Production Build & Preview

```bash
# Build static site to docs/.vitepress/dist
npm run docs:build

# Preview the production build locally
npm run docs:preview

# Type-check VitePress configuration
npm run typecheck
```

## Customizing Repository URLs

All repository, organization, and Docker image constants are centralized in [`docs/.vitepress/siteConfig.ts`](docs/.vitepress/siteConfig.ts):

```ts
export const SITE_NAME = 'nodium'
export const GITHUB_ORG = 'your-username'
export const APP_REPO_URL = `https://github.com/${GITHUB_ORG}/nodium`
export const DOCS_REPO_URL = `https://github.com/${GITHUB_ORG}/nodium-docs`
export const DOCKER_IMAGE = `ghcr.io/${GITHUB_ORG}/nodium:latest`
export const LICENSE = 'MIT'
```

Update `GITHUB_ORG` (or the individual URLs) before publishing.

## Adding Your Real Logos & Screenshots

Static media is organized under `docs/public/`:

- **`docs/public/logo/`** — Served at `/logo/<filename>` (horizontal navbar lockups and light/dark adaptive favicons).
- **`docs/public/screenshot/`** — Served at `/screenshot/<filename>` (`.png` / `.webp` UI screenshots embedded in guide pages).

### 1. Logos & Favicon

The navbar lockups (`nodium-for-light-40x220px.svg`, `nodium-for-dark-40x220px.svg`) and adaptive favicons (`icon-nodium-logo-for-light.svg`, `icon-nodium-logo-for-dark.svg`) are configured in [`docs/.vitepress/config.ts`](docs/.vitepress/config.ts).

### 2. Screenshots

Place lowercase kebab-case `.png` or `.webp` screenshots in `docs/public/screenshot/` and embed them in Markdown guides:

```markdown
![nodium Monitoring Overview Dashboard](/screenshot/dashboard.png)
```

## Deploying to Netlify

This repository includes a pre-configured [`netlify.toml`](netlify.toml) at the project root:

- **Build command**: `npm run docs:build`
- **Publish directory**: `docs/.vitepress/dist`
- **Node version**: `20`
- **Security headers**: `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy`

Connect this repository in the Netlify dashboard and deploy—no extra configuration is required.

## License

Released under the **MIT License**.
