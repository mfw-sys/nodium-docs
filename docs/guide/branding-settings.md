# Branding & Settings

Customize global polling defaults, data retention, and white-label **Web Identity** from **Settings → General** (`/settings`).

## Global Polling & Retention Settings

| Setting | Description | Recommended |
| :--- | :--- | :--- |
| **Default ICMP Interval** | Default polling interval (seconds) for newly created devices | `60s` |
| **Default SNMP Interval** | Default SNMP sensor & table polling interval (seconds) | `60s` |
| **Telemetry Retention** | Days of historical ICMP, SNMP, and synthetic metrics kept in SQLite | `30` – `90` days |
| **MTR Cooldown** | Minimum minutes between automatic MTR runs for the same target | `15` minutes |

## Web Identity & White-Labeling

nodium lets you customize the UI branding without rebuilding the frontend container:

1. **Brand / Site Name**: Displayed in the login screen, sidebar header, and public status pages.
2. **Browser Tab Title**: Sets the HTML `<title>` across the web application.
3. **Footer Text**: Supports the `{year}` token (for example, `© {year} Acme NOC Operations`) which dynamically renders the current year.

### 5 SVG Logo & Favicon Slots

Upload crisp `.svg` assets directly under **Settings → General → Web Identity**:

| Slot | Where It Appears |
| :--- | :--- |
| **Sidebar Logo (Light)** | Top-left navigation bar in Light Mode |
| **Sidebar Logo (Dark)** | Top-left navigation bar in Dark Mode |
| **Login Logo (Light)** | Sign-in card in Light Mode |
| **Login Logo (Dark)** | Sign-in card in Dark Mode |
| **Browser Favicon** | Browser tab icon (`/api/branding` public metadata) |

Uploaded SVGs are persisted inside `DATA_DIR` (`/app/data`) so they survive container rebuilds and upgrades.

## Next Steps

- Explore programmatic automation in the [REST API Reference](/reference/rest-api).
