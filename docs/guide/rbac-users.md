# Users, 2FA & 14-Module RBAC

**nodium** includes a fine-grained **Role-Based Access Control (RBAC)** engine spanning **14 operational modules**, **group-scoped data isolation**, **TOTP Two-Factor Authentication (2FA)**, and full **Audit Logging**.

## 4 System Preset Roles

Out of the box, nodium ships with four built-in roles:

| Role | Typical Persona | Default Capabilities |
| :--- | :--- | :--- |
| **Administrator** | Platform Owner / Lead | Full `View`, `Operate`, and `Manage` across all 14 modules and all groups |
| **NOC Engineer** | L2/L3 Network Engineer | Manage devices, SNMP, synthetic monitors, topology, racks, diagnostics, and notifications; read-only on IAM/Audit |
| **NOC Operator** | L1 Shift Operator | View dashboards/devices/maps, run manual polls & MTR probes, dismiss personal notifications |
| **Viewer** | Stakeholder / Client | Read-only access to dashboards, devices, status, and shared widgets within assigned groups |

::: tip Cloning Roles for Custom Policies
System preset roles cannot be deleted, but you can **Clone** any preset role to create custom policies (e.g., `Branch-Admin` or `ReadOnly-Client-A`) and toggle individual module permissions.
:::

## 14-Module Permission Catalog

Every module supports up to three permission levels: **View** (read), **Operate / Run** (trigger polls, probes, or acknowledgments), and **Manage / CRUD** (create, edit, delete).

| # | Module | View Key | Operate / Run Key | Manage / CRUD Key |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Dashboard** | `dashboard:view` | — | `dashboard:manage` |
| 2 | **Devices** | `devices:view` | `devices:operate` (Poll Now) | `devices:manage` |
| 3 | **Groups** | `groups:view` | — | `groups:manage` |
| 4 | **SNMP & Tables** | `snmp:view` | `snmp:operate` (Test/Discover) | `snmp:manage` |
| 5 | **Synthetic Services** | `services:view` | `services:operate` (Run Check) | `services:manage` |
| 6 | **MTR Diagnostics** | `diagnostics:view` | `diagnostics:operate` (Run MTR) | `diagnostics:manage` |
| 7 | **Topology** | `topology:view` | — | `topology:manage` |
| 8 | **Racks** | `racks:view` | — | `racks:manage` |
| 9 | **Widgets** | `widgets:view` | — | `widgets:manage` (Shared) |
| 10 | **Status Pages** | `status_pages:view` | — | `status_pages:manage` |
| 11 | **Notifications** | `notifications:view` | `notifications:operate` (Test) | `notifications:manage` |
| 12 | **Settings & Branding** | `settings:view` | — | `settings:manage` |
| 13 | **IAM (Users & Roles)** | `iam:view` | — | `iam:manage` |
| 14 | **Audit Logs** | `audit:view` | — | — |

## Group-Scoped Access Control

For multi-team or MSP environments, you can restrict which device groups a user can see:

1. **Role-Level Allowed Groups**: Set default `Allowed Groups` on a custom role (e.g., `Client-Alpha`).
2. **Per-User Override**: Override `Allowed Groups` on an individual user account when needed.
3. Users with scoped groups only see devices, alerts, topology links, and SSE events belonging to their permitted groups.

## Google Authenticator TOTP 2FA

1. Go to **Profile → Security → Enable Two-Factor Authentication**.
2. Scan the QR code with **Google Authenticator**, **1Password**, or **Authy**.
3. Enter the 6-digit verification code to bind TOTP 2FA to your account.

Administrators can see each user's 2FA enrollment status in **IAM → Users**.

## Audit Logs

Every sensitive action—login attempts, 2FA changes, role edits, device additions/deletions, and settings updates—is recorded in **Audit Logs** with the actor username, action key, target resource, source IP (`X-Forwarded-For` aware), and UTC timestamp.

## Next Steps

- Customize your NOC branding, SVG logos, and global polling intervals in [Branding & Settings](/guide/branding-settings).
