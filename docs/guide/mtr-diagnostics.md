# Auto-MTR Path Diagnostics

When a critical router or upstream link degrades, ping alone only tells you *that* it failed—not *where* along the path packets are being dropped. **nodium** integrates automated `mtr --report --json` path diagnostics under `/devices/:id/diagnostics`.

## Automatic & Manual Triggers

nodium triggers MTR probes automatically on key network events, and also allows on-demand manual probes:

- **Automatic Triggers**:
  - Device transitions to `DOWN`
  - Sustained packet loss or high latency (`WARNING`)
  - Parent gateway transitions to `GATEWAY_DOWN` (see the Gateway Skip Rule below)
- **Manual Probes**:
  - Run from **Device Detail → Diagnostics** using **ICMP**, **TCP**, or **UDP** probe modes.

## rDNS & Team Cymru ASN/ISP Enrichment

Raw MTR output only lists hop IP addresses. nodium enriches every hop with:

1. **Reverse DNS (rDNS)** hostnames to identify carrier POPs and interface names (e.g., `cr2.sg1.tier1.net`).
2. **Team Cymru IP-to-ASN Lookup** to resolve the **ASN** and **ISP/Organization name** (e.g., `AS64512 · Upstream IX`) for each public hop.
3. **24-Hour SQLite Cache**: ASN and ISP lookups are cached in SQLite for **24 hours** so repeated MTR runs stay fast and never rate-limit external DNS/whois lookups.

## Built-In VPS Anti-Storm Protections

Running unrestricted MTR probes across hundreds of devices during a major outage can saturate a 2 vCPU VPS. nodium enforces three safeguards automatically:

| Safeguard | Behavior |
| :--- | :--- |
| **Max 4 Concurrent Probes** | At most 4 `mtr` subprocesses run simultaneously; additional requests queue safely |
| **15-Minute Per-Target Cooldown** | Prevents repeated auto-MTR runs against the same flapping target within 15 minutes |
| **Gateway Skip Rule** | When a parent gateway fails, nodium traces the **gateway once** instead of launching probes for every child device behind it |

::: warning Linux Capability Requirement
Auto-MTR requires `cap_add: [NET_RAW]` in `docker-compose.yml`. Verify it with `docker exec nodium mtr --version`.
:::

## Exporting NOC Escalation Tickets

When escalating an upstream transit issue to an ISP or carrier:

1. Click **Copy Plain-Text Report** on any MTR run to copy a formatted hop table (Hop, IP, rDNS, ASN/ISP, Loss%, Avg/Worst RTT) to your clipboard.
2. Embed <code v-pre>{{mtr_summary}}</code> in your [Notification Templates](/guide/notifications#template-variables) so Slack, Discord, WhatsApp, and SMTP alerts include the path trace automatically.

## Next Steps

- Visualize gateway dependencies on the canvas in [Topology, Maps & Racks](/guide/topology-maps-racks).
- Add <code v-pre>{{mtr_summary}}</code> to your alert payloads in [Webhooks, SMTP & Inbox](/guide/notifications).
