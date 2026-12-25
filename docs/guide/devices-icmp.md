# Devices & ICMP Ping

Devices are the core inventory unit in **nodium**. Every device is continuously monitored via ICMP echo requests, organized into logical **Groups**, and optionally linked to an upstream **Gateway IP** for automatic outage correlation.

## Organizing Devices & Groups

Groups let you structure your infrastructure by site, customer, or network tier (for example: `Core Backbone`, `DC1 Edge`, `Branch Jakarta`, `Customer-Alpha`).

Groups serve three purposes across nodium:

1. **Dashboard & Map Filtering**: Filter device tables, topology views, and rack elevations by group.
2. **Notification Routing**: Route alerts from specific groups to dedicated Slack, Discord, WhatsApp, or SMTP channels.
3. **RBAC Group Scoping**: Restrict NOC Operators or client viewers to only their assigned groups (`Allowed Groups`).

## Adding a Device

![nodium Device Management](/screenshot/device-management.png)

Navigate to **Devices → Add Device** and configure:

| Field | Description | Example |
| :--- | :--- | :--- |
| **Device Name** | Human-readable hostname or label | `fw-dc1-primary` |
| **IP Address / Hostname** | Target IPv4/IPv6 address or FQDN | `10.0.0.1` |
| **Group** | Logical group for routing and RBAC | `Core Backbone` |
| **Gateway IP** | Parent upstream router/switch IP for outage correlation | `10.0.0.254` |
| **Polling Interval** | Seconds between ICMP probes | `60` |
| **Timeout (ms)** | Maximum wait per ICMP echo reply | `2000` |
| **Payload Size (bytes)** | ICMP packet payload size | `56` |
| **Warning Latency (ms)** | RTT threshold that triggers a `WARNING` state | `120` |
| **Warning Loss (%)** | Packet loss percentage threshold for `WARNING` | `20` |

## Parent-Gateway Outage Correlation

When a distribution switch or site router (`10.0.0.254`) goes down, every access switch, access point, and server behind it also becomes unreachable. Without correlation, a single fiber cut can generate dozens of false `DOWN` alerts.

When you set the **Gateway IP** field on child devices:

1. If `10.0.0.254` is `DOWN` and child device `10.0.1.25` stops responding, nodium classifies `10.0.1.25` as **`GATEWAY_DOWN`** instead of **`DOWN`**.
2. Alert channels can subscribe exclusively to root `DOWN` events while suppressing or tagging `GATEWAY_DOWN` events.
3. **Auto-MTR** applies the **Gateway Skip Rule**: it traces the failed gateway once rather than flooding MTR probes toward every unreachable child device.

::: tip Best Practice
Set **Gateway IP** to match the exact IP address of the upstream monitored device in nodium. That way, nodium automatically draws parent ↔ child links on the [Interactive Topology](/guide/topology-maps-racks) canvas.
:::

## Manual Polling & Device Detail ICMP Tab

From any device's detail page (`/devices/:id`), open the **ICMP** tab to inspect:

- **Live Status Badge**: `UP`, `WARNING`, `DOWN`, or `GATEWAY_DOWN`.
- **Latency & Loss Time-Series**: Min / Avg / Max RTT and packet loss percentage over time.
- **Poll Now**: Trigger an immediate out-of-band ICMP probe without waiting for the next scheduled interval.

## Next Steps

- Enable SNMPv2c/v3 interface and hardware telemetry in [SNMP & Custom Tables](/guide/snmp-sensors).
- Configure automated path traces on outages in [Auto-MTR Diagnostics](/guide/mtr-diagnostics).
