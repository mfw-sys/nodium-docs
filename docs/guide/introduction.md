# Introduction

**nodium** is a lightweight, self-hosted, NOC-ready Network Monitoring System (NMS) built for infrastructure teams who need fast, actionable visibility without managing heavy Java/JVM stacks, external message brokers, or complex time-series clusters.

It combines ICMP reachability and latency polling, SNMPv2c/v3 sensor & reusable table monitoring, synthetic service checks (HTTP/HTTPS, TCP, SSL/TLS, DNS), automated MTR path diagnostics, interactive topology maps, and 14-module granular RBAC inside a **single Docker container**.

![nodium Monitoring Overview Dashboard](/screenshot/dashboard.png)

## Design Philosophy

- **Single Container Deployment**: Python (FastAPI) API, background polling workers, Server-Sent Events (SSE) hub, and the compiled React/TypeScript SPA run together in one lightweight container.
- **SQLite with WAL Mode**: Zero external database servers to maintain. SQLite runs in Write-Ahead Logging (`WAL`) mode for concurrent reads and reliable writes on modest hardware.
- **Low Resource Footprint**: Designed to run comfortably on a **2 vCPU / 2 GB RAM VPS**, leaving ample headroom for burst SNMP walks and concurrent MTR probes.
- **NOC-First Ergonomics**: Parent-gateway outage correlation (`GATEWAY_DOWN`), anti-storm MTR cooldowns, copyable plain-text escalation reports, and an always-live SSE Notification Center.

## Core Feature Matrix

| Capability | What nodium Provides |
| :--- | :--- |
| **ICMP & Gateway Dependency** | Sub-second RTT, packet loss, warning thresholds, and automatic parent-gateway outage suppression |
| **SNMP & Custom Tables** | SNMPv2c/v3, Auto-Discover UP Interfaces, scalar sensors, reusable OID table templates, Hardware Health, Front Panel, VLANs, Routing & VPN, Optical DDM |
| **Synthetic Service Checks** | HTTP/HTTPS (headers, status range, keyword, JSON dot-path), TCP connect, SSL/TLS expiry, and DNS record validation |
| **Auto-MTR Diagnostics** | Automatic `mtr --report --json` on outage/loss/latency spikes with rDNS & Team Cymru ASN/ISP enrichment (24h SQLite cache) |
| **Visualization & Status** | Auto-linked IP ↔ Gateway Topology, Wallboard Mode, Realtime Map, Rack Elevation, Shared/Personal Widgets, Public Status Pages |
| **Alerting & Webhooks** | Custom HTTP Webhooks (HMAC-SHA256 signed), SMTP email, 3x non-blocking retry, anti-flapping cooldown, Delivery Logs |
| **Security & RBAC** | 14-module granular RBAC, 4 preset roles, custom role cloning, group-scoped access, TOTP 2FA, and full Audit Logs |

## System Architecture

<div class="nd-screenshot">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 380" width="920" height="380" fill="none">
  <rect width="920" height="380" fill="#0A192F"/>
  <text x="28" y="34" font-family="Inter, sans-serif" font-size="14" font-weight="700" fill="#F0F4F8">nodium Single-Container Architecture</text>

  <!-- Browser / NOC Clients -->
  <rect x="28" y="64" width="210" height="120" rx="10" fill="#0F294A" stroke="#635BFF" stroke-width="1.5"/>
  <text x="46" y="92" font-family="Inter, sans-serif" font-size="13" font-weight="700" fill="#F0F4F8">React + TypeScript SPA</text>
  <text x="46" y="114" font-family="Fira Code, monospace" font-size="11" fill="#B8C7D9">• NOC Dashboard &amp; Widgets</text>
  <text x="46" y="134" font-family="Fira Code, monospace" font-size="11" fill="#B8C7D9">• Topology, Map &amp; Racks</text>
  <text x="46" y="154" font-family="Fira Code, monospace" font-size="11" fill="#B8C7D9">• Notification Center</text>

  <!-- FastAPI + SSE Hub -->
  <rect x="310" y="64" width="260" height="120" rx="10" fill="#0F294A" stroke="#1D3B5E" stroke-width="1.5"/>
  <text x="328" y="92" font-family="Inter, sans-serif" font-size="13" font-weight="700" fill="#F0F4F8">FastAPI Backend &amp; SSE Hub</text>
  <text x="328" y="114" font-family="Fira Code, monospace" font-size="11" fill="#5CD65C">• REST API (/api/*)</text>
  <text x="328" y="134" font-family="Fira Code, monospace" font-size="11" fill="#5CD65C">• 14-Module RBAC + 2FA</text>
  <text x="328" y="154" font-family="Fira Code, monospace" font-size="11" fill="#5CD65C">• Live SSE Event Stream</text>

  <!-- SQLite WAL -->
  <rect x="642" y="64" width="250" height="120" rx="10" fill="#0F294A" stroke="#1D3B5E" stroke-width="1.5"/>
  <text x="660" y="92" font-family="Inter, sans-serif" font-size="13" font-weight="700" fill="#F0F4F8">SQLite (WAL Mode)</text>
  <text x="660" y="114" font-family="Fira Code, monospace" font-size="11" fill="#B8C7D9">• Devices, SNMP &amp; Monitors</text>
  <text x="660" y="134" font-family="Fira Code, monospace" font-size="11" fill="#B8C7D9">• 24h Team Cymru ASN Cache</text>
  <text x="660" y="154" font-family="Fira Code, monospace" font-size="11" fill="#B8C7D9">• Roles, Users &amp; Audit Logs</text>

  <!-- Background Workers -->
  <rect x="310" y="232" width="582" height="118" rx="10" fill="#0F294A" stroke="#1D3B5E" stroke-width="1.5"/>
  <text x="328" y="260" font-family="Inter, sans-serif" font-size="13" font-weight="700" fill="#F0F4F8">Async Background Workers (CAP_NET_RAW)</text>
  <rect x="328" y="276" width="128" height="54" rx="6" fill="#0A192F" stroke="#1D3B5E"/>
  <text x="342" y="298" font-family="Fira Code, monospace" font-size="11" fill="#635BFF">ICMP Poller</text>
  <text x="342" y="316" font-family="Inter, sans-serif" font-size="10" fill="#8899AD">Gateway Corr.</text>

  <rect x="468" y="276" width="128" height="54" rx="6" fill="#0A192F" stroke="#1D3B5E"/>
  <text x="482" y="298" font-family="Fira Code, monospace" font-size="11" fill="#635BFF">SNMP Engine</text>
  <text x="482" y="316" font-family="Inter, sans-serif" font-size="10" fill="#8899AD">v2c / v3 Tables</text>

  <rect x="608" y="276" width="128" height="54" rx="6" fill="#0A192F" stroke="#1D3B5E"/>
  <text x="622" y="298" font-family="Fira Code, monospace" font-size="11" fill="#635BFF">Synthetic</text>
  <text x="622" y="316" font-family="Inter, sans-serif" font-size="10" fill="#8899AD">HTTP/TCP/SSL/DNS</text>

  <rect x="748" y="276" width="128" height="54" rx="6" fill="#0A192F" stroke="#1D3B5E"/>
  <text x="762" y="298" font-family="Fira Code, monospace" font-size="11" fill="#635BFF">Auto-MTR</text>
  <text x="762" y="316" font-family="Inter, sans-serif" font-size="10" fill="#8899AD">rDNS + ASN + Alerts</text>

  <!-- Connectors -->
  <line x1="238" y1="124" x2="310" y2="124" stroke="#635BFF" stroke-width="2"/>
  <line x1="570" y1="124" x2="642" y2="124" stroke="#30B130" stroke-width="2"/>
  <line x1="440" y1="184" x2="440" y2="232" stroke="#635BFF" stroke-width="2"/>
  <line x1="767" y1="184" x2="767" y2="232" stroke="#30B130" stroke-width="2"/>
</svg>
</div>

## Next Steps

- Ready to spin up a test instance in 5 minutes? Head to [Quick Start](/guide/quick-start).
- Want to understand internal data flows and SSE streaming? Read [Architecture](/guide/architecture).
- Deploying to production behind HTTPS? Jump to [Production Installation](/guide/installation).
