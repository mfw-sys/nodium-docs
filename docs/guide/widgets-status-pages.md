# Widgets & Status Pages

Combine ICMP, SNMP, and Synthetic Monitor telemetry into custom NOC dashboards and shareable external status pages.

## Shared NOC Widgets vs. My Widgets

nodium supports two widget scopes on the dashboard:

- **Shared NOC Widgets**: Created by users with `widgets:manage` permission and visible to all NOC team members (respecting each user's RBAC group scope). Ideal for core backbone latency, ISP uplink throughput, and critical service response times.
- **My Widgets**: Personal charts created by individual operators for their own shift focus or troubleshooting.

### Supported Data Series

A single widget can overlay multiple time-series metrics:

- **ICMP**: Latency (ms) and Packet Loss (%)
- **SNMP**: Scalar sensor values (CPU %, Memory %) and Interface In/Out bitrates
- **Synthetic Monitors**: HTTP/TCP/DNS response latency (ms)

## Public Status Pages (`/status/:token`)

Share real-time infrastructure and application availability with stakeholders or customers without granting login access:

1. Navigate to **Status Pages → Create Status Page**.
2. Give the page a title and select which **Devices** and **Synthetic Monitors** to include.
3. nodium generates a unique, unguessable **access token** URL: `/status/<token>`.
4. Anyone with the link can view current operational status, uptime indicators, and incident state without authenticating.

::: tip Token Rotation
If a public status page URL is shared outside its intended audience, regenerate its token from **Status Pages** to immediately invalidate the previous link.
:::

## Next Steps

- Configure external alert delivery and in-app notifications in [Webhooks, SMTP & Inbox](/guide/notifications).
