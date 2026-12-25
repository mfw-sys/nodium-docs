# Webhooks, SMTP & Notification Center

**nodium** routes alerts through **Custom HTTP Webhooks** and **SMTP Email** channels (`/notifications/channels` & `/settings`), while keeping operators informed in real time via the **Topbar Notification Center**.

## Channel Routing & Event Types

Each notification channel can be scoped to specific **Device Groups** (or all groups) and subscribed to any combination of event types:

| Event Type | Trigger Condition |
| :--- | :--- |
| `DOWN` | Device fails ICMP polling (not suppressed by parent gateway) |
| `WARNING` | Device exceeds ICMP latency or packet loss warning threshold |
| `RECOVERED` | Device returns to `UP` state after `DOWN` or `WARNING` |
| `GATEWAY_DOWN` | Device is unreachable because its parent `Gateway IP` is `DOWN` |
| `SNMP_ALERT` | SNMP scalar sensor or table metric breaches configured threshold |
| `SERVICE_DOWN` | Synthetic HTTP/TCP/SSL/DNS monitor exceeds consecutive failure threshold |
| `SERVICE_RECOVERED` | Synthetic monitor returns to healthy state |
| `SSL_EXPIRING` | TLS certificate falls below warning (`< 30d`) or critical (`< 7d`) threshold |

## Anti-Flapping Cooldown & 3x Retry

- **Anti-Flapping Cooldown**: Configure a per-channel cooldown window (in seconds) so flapping links do not spam your on-call team.
- **3x Non-Blocking Retry**: Failed webhook or SMTP deliveries are retried automatically in the background at **5s**, **20s**, and **60s** intervals without blocking polling workers.
- **Delivery Logs (`/notifications/logs`)**: Inspect every delivery attempt, HTTP status code, latency, retry count, and error response.

## Ready-to-Use Payload Presets

nodium includes built-in payload presets that you can customize with dynamic template variables:

### Generic JSON

```json
{
  "event": "{{event_type}}",
  "status": "{{status}}",
  "device": "{{device_name}}",
  "ip": "{{ip_address}}",
  "group": "{{group_name}}",
  "cause": "{{outage_cause}}",
  "mtr": "{{mtr_summary}}",
  "url": "{{device_url}}",
  "timestamp": "{{timestamp}}"
}
```

### Slack Incoming Webhook

```json
{
  "text": "*[{{event_type}}]* {{device_name}} ({{ip_address}}) is *{{status}}*\nGroup: {{group_name}} | Cause: {{outage_cause}}\n<{{device_url}}|Open in nodium>"
}
```

### Discord Webhook

```json
{
  "content": "**[{{event_type}}]** `{{device_name}}` (`{{ip_address}}`) — **{{status}}**\nGroup: {{group_name}} | Cause: {{outage_cause}}\n{{device_url}}"
}
```

### WhatsApp REST Gateway

```json
{
  "to": "6281234567890",
  "message": "[nodium {{event_type}}] {{device_name}} ({{ip_address}}) -> {{status}}\nGroup: {{group_name}}\nCause: {{outage_cause}}\n\n{{mtr_summary}}"
}
```

## Template Variables Reference {#template-variables}

| Variable | Description |
| :--- | :--- |
| <code v-pre>{{device_name}}</code> | Device or synthetic monitor name |
| <code v-pre>{{ip_address}}</code> | Target IP address or hostname |
| <code v-pre>{{gateway_ip}}</code> | Configured parent gateway IP (if set) |
| <code v-pre>{{group_name}}</code> | Assigned device group name |
| <code v-pre>{{status}}</code> | Current state (`UP`, `WARNING`, `DOWN`, `GATEWAY_DOWN`) |
| <code v-pre>{{event_type}}</code> | Event identifier (`DOWN`, `RECOVERED`, `SSL_EXPIRING`, etc.) |
| <code v-pre>{{sensor_name}}</code> | SNMP sensor or synthetic monitor name (when applicable) |
| <code v-pre>{{metric_value}}</code> | Current metric value or response time |
| <code v-pre>{{outage_cause}}</code> | Human-readable failure reason (timeout, HTTP 502, gateway down) |
| <code v-pre>{{mtr_summary}}</code> | Formatted Auto-MTR hop path summary (when available) |
| <code v-pre>{{timestamp}}</code> | ISO-8601 UTC event timestamp |
| <code v-pre>{{device_url}}</code> | Direct link to the device or monitor detail page |

## Topbar Notification Center

The bell icon in the top navigation bar provides an always-live in-app inbox powered by SSE:

- **Real-Time SSE Badge**: Increments immediately when new events arrive.
- **DOWN & RECOVERED Tabs**: Separates active outages from recent recoveries.
- **Per-User Persistent Clear / Dismiss**: Each operator can dismiss or clear items in their own inbox without affecting other NOC users.

## Next Steps

- Verify incoming webhooks cryptographically using HMAC-SHA256 in [Webhook Security (HMAC)](/guide/webhook-security).
