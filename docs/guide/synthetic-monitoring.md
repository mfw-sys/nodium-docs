# Synthetic Service Checks

Beyond ICMP ping and SNMP, **nodium** runs active **Synthetic Service Monitors** from `/monitors` (and the **Services** tab on any Device Detail page) to verify that applications, ports, TLS certificates, and DNS records are healthy end-to-end.

![nodium Synthetic Service Monitoring](/screenshot/Service.png)

## Supported Check Types

### 1. TCP Port Checks

Verifies that a TCP service accepts connections within the configured timeout and measures connect latency in milliseconds.

- **Target**: Hostname or IP + Port (e.g., `10.0.4.20:5432`, `mail.example.com:587`)
- **Metrics**: Reachability (`UP`/`DOWN`) and TCP handshake latency (ms)

### 2. HTTP / HTTPS Checks

Performs full HTTP/HTTPS requests with rich response validation:

| Option | Description |
| :--- | :--- |
| **HTTP Method** | `GET`, `HEAD`, `POST`, `PUT`, `DELETE`, `OPTIONS` |
| **Custom Headers** | JSON key-value headers (e.g., `Authorization`, `X-API-Key`, `Host`) |
| **Expected Status Range** | Default `200-299` (configurable, e.g. `200-399` or exact `204`) |
| **Body Keyword** | Assert that a substring is **present** or **absent** in the response body |
| **JSON Dot-Path Assertion** | Validate nested JSON fields (e.g., `status == "ok"` or `data.healthy == true`) |
| **Follow Redirects** | Toggle `3xx` redirect following |
| **Ignore Self-Signed SSL** | Bypass certificate chain validation for internal admin GUIs, switches, or hypervisors |

::: info 256 KB Response Body Cap
For memory safety, HTTP response bodies are capped at **256 KB** during keyword and JSON dot-path evaluation. Place health check assertions in lightweight `/health` or `/ready` endpoints whenever possible.
:::

### 3. SSL / TLS Certificate Expiry

nodium inspects TLS certificates in two ways:

1. **Automatic on HTTPS Monitors**: Every `https://` synthetic monitor automatically tracks certificate expiry, Common Name (CN), Subject Alternative Names (SANs), and Issuer.
2. **Standalone TLS Port Checks**: Check non-HTTP TLS services such as LDAPS (`636`), SMTPS (`465`), or custom APIs (`8443`).

Default alerting thresholds:

- **Warning**: Certificate expires in **&lt; 30 days** (`SSL_EXPIRING`)
- **Critical**: Certificate expires in **&lt; 7 days** (`SSL_EXPIRING`)

### 4. DNS Resolution Checks

Queries a specified nameserver (or the container's default resolver) and validates the returned records:

- **Record Types**: `A`, `AAAA`, `CNAME`, `MX`, `TXT`, `NS`
- **Custom Nameserver**: Test internal Split-DNS servers (`10.0.0.53`) or public resolvers (`1.1.1.1`, `8.8.8.8`)
- **Expected Answer**: Optional substring/IP match against the resolved record set

## Intervals & Anti-False-Positive Thresholds

- **Flexible Intervals**: Configure check intervals from **30 seconds** up to **12 hours** (`30s` – `12h`).
- **Consecutive Failures**: Set how many consecutive failed checks (e.g., `3`) are required before transitioning to `SERVICE_DOWN` and firing notifications. This prevents transient micro-glitches from waking up on-call engineers.

## Linking Monitors to Devices, Status Pages & Widgets

Every synthetic monitor can be:

- **Linked to a Device**: Appears directly under the device's **Services** tab so NOC engineers see both infrastructure health and service health together.
- **Published on Status Pages**: Combine devices and synthetic monitors on token-based [Public Status Pages](/guide/widgets-status-pages).
- **Charted in Widgets**: Plot HTTP/TCP/DNS response times on Shared NOC Widgets or My Widgets.

## Next Steps

- Learn how nodium automatically traces network paths during outages in [Auto-MTR Diagnostics](/guide/mtr-diagnostics).
- Configure `SERVICE_DOWN`, `SERVICE_RECOVERED`, and `SSL_EXPIRING` alerts in [Webhooks, SMTP & Inbox](/guide/notifications).
