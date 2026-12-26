---
layout: page
title: Lightweight, Self-Hosted NOC Network Monitoring
---

<script setup>
import { APP_REPO_URL } from './.vitepress/siteConfig'
</script>

<div class="nd-landing">

  <!-- Hero Section -->
  <section class="nd-hero">
    <div class="nd-eyebrow">Open Source · MIT License · Docker Ready</div>
    <h1 class="nd-hero-title">nodium</h1>
    <p class="nd-hero-tagline">Lightweight, Self-Hosted NOC Network Monitoring</p>
    <p class="nd-hero-desc">
      Monitor ICMP latency, SNMP interfaces &amp; custom OID tables, synthetic HTTP/TCP/SSL/DNS services,
      and automated MTR path diagnostics — all in a single Docker container.
    </p>
    <div class="nd-hero-actions">
      <a class="nd-btn nd-btn--primary" href="/guide/quick-start">Get Started →</a>
      <a class="nd-btn nd-btn--secondary" href="/guide/architecture">View Architecture</a>
      <a class="nd-btn nd-btn--secondary" :href="APP_REPO_URL" target="_blank" rel="noreferrer">GitHub ↗</a>
    </div>
  </section>

  <!-- Quick Start Docker Preview Card -->
  <section class="nd-quickstart-card">
    <div class="nd-quickstart-header">
      <span class="nd-quickstart-title">Launch in seconds</span>
      <span class="nd-quickstart-spec">Multi-arch (amd64 / arm64) · 2 vCPU · 2 GB RAM</span>
    </div>

::: code-group

```bash [GHCR (Recommended)]
curl -fsSL https://raw.githubusercontent.com/mfw-sys/nodium/main/docker-compose.yml -o docker-compose.yml
# Uses image: ghcr.io/mfw-sys/nodium:latest
docker compose up -d
docker exec nodium mtr --version
```

```bash [Build from Source]
git clone https://github.com/mfw-sys/nodium.git && cd nodium
docker compose up -d --build
docker exec nodium mtr --version
```

:::

  </section>

  <ScreenshotShowcase />

  <!-- 6-Card Core Capabilities Grid -->
  <section>
    <div class="nd-section-header">
      <h2>Built for real-world NOC operations</h2>
      <p>Single-container FastAPI + SQLite WAL + React architecture with zero external broker overhead.</p>
    </div>

    <div class="nd-grid">
      <div class="nd-card">
        <div class="nd-card-icon">01</div>
        <h3>ICMP &amp; Gateway Dependency</h3>
        <p>Real-time ping monitoring with automatic parent-gateway outage correlation to eliminate downstream alert storms.</p>
        <a class="nd-card-link" href="/guide/devices-icmp">Explore ICMP Monitoring →</a>
      </div>

      <div class="nd-card">
        <div class="nd-card-icon">02</div>
        <h3>SNMP &amp; Reusable Custom Tables</h3>
        <p>Auto-discover UP interfaces, hardware health, VLANs, BGP/IPsec, optical DDM, and reusable OID table templates.</p>
        <a class="nd-card-link" href="/guide/snmp-sensors">Explore SNMP Sensors →</a>
      </div>

      <div class="nd-card">
        <div class="nd-card-icon">03</div>
        <h3>Synthetic Service Checks</h3>
        <p>End-to-end HTTP/HTTPS (headers, status, keyword, JSON path), TCP port, TLS/SSL expiry, and DNS validation.</p>
        <a class="nd-card-link" href="/guide/synthetic-monitoring">Explore Synthetic Checks →</a>
      </div>

      <div class="nd-card">
        <div class="nd-card-icon">04</div>
        <h3>Auto-MTR Path Diagnostics</h3>
        <p>Automatic <code>mtr --report --json</code> triggered on outage/loss/latency spikes with rDNS &amp; Team Cymru ASN/ISP enrichment.</p>
        <a class="nd-card-link" href="/guide/mtr-diagnostics">Explore Auto-MTR →</a>
      </div>

      <div class="nd-card">
        <div class="nd-card-icon">05</div>
        <h3>Webhooks, SMTP &amp; Notification Center</h3>
        <p>Dynamic templates, HMAC-SHA256 signatures, 3x retry, anti-flapping cooldown, and clearable in-app DOWN / RECOVERED inbox.</p>
        <a class="nd-card-link" href="/guide/notifications">Explore Alerting →</a>
      </div>

      <div class="nd-card">
        <div class="nd-card-icon">06</div>
        <h3>14-Module Granular RBAC</h3>
        <p>4 built-in NOC roles, group-scoped access control, TOTP 2FA, and full audit logging across every operational action.</p>
        <a class="nd-card-link" href="/guide/rbac-users">Explore RBAC &amp; Security →</a>
      </div>
    </div>
  </section>

  <SupportSection />

</div>
