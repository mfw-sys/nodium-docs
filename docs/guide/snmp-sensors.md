# SNMP & Custom Tables

**nodium** supports **SNMPv2c** and **SNMPv3** (`authPriv`) for polling interface bandwidth, hardware health, VLANs, BGP/IPsec sessions, optical DDM transceivers, scalar OIDs, and reusable multi-column custom OID tables.

## 1. Preparing Target Devices

### SNMPv2c (Internal / Management VLANs)

- Restrict SNMP read-only (`RO`) access to your nodium server's IP address using an ACL.
- Avoid default community strings like `public` or `private` in production.

### SNMPv3 `authPriv` (Recommended)

Configure an SNMPv3 user with both authentication and privacy encryption:

- **Security Level**: `authPriv`
- **Auth Protocol**: `SHA-256` or `SHA`
- **Privacy Protocol**: `AES-128` (or `AES`)

## 2. Test SNMP & Auto-Discover UP Interfaces

1. Open **Device Detail → SNMP Sensors** (or edit the device's SNMP credentials).
2. Enter the SNMPv2c community or SNMPv3 `authPriv` credentials and click **Test SNMP**.
3. Once connectivity succeeds, click **Auto-Discover UP Interfaces**.
4. nodium walks `ifTable` / `ifXTable`, filters for interfaces with `ifOperStatus == 1 (up)`, and creates high-capacity 64-bit inbound/outbound rate sensors automatically.

::: info Why Filter for UP Interfaces?
Switches with 48+ ports often have dozens of unused `down` access ports. Auto-discovering only `UP` interfaces keeps your SQLite database lean and your sensor charts focused on active uplinks and trunks.
:::

## 3. Scalar Sensors vs. Reusable Custom SNMP Tables

- **Scalar Sensors**: Poll a single OID instance (for example, CPU %, Memory %, or Active Sessions `.0`) and plot it as a time-series metric with optional warning/critical thresholds.
- **Custom SNMP Tables**: Walk a base table OID and render all rows in a structured table on the device page (for example, processor cores, hardware fans/PSU sensors, or VPN tunnels).
- **Reusable SNMP Table Templates**: Save any Custom SNMP Table definition (table OID, column OIDs, labels, units) as a **Template** so you can attach it to other devices of the same vendor/model in one click.

## 4. Practical Copy-Paste OID Examples

### Standard MIB-II (Vendor-Neutral)

| Metric / Table | OID | Type | Notes |
| :--- | :--- | :--- | :--- |
| `sysUpTime` | `.1.3.6.1.2.1.1.3.0` | Scalar | System uptime in timeticks (1/100s) |
| `ifTable` | `.1.3.6.1.2.1.2.2` | Table | Standard 32-bit interface table |
| `ifXTable` | `.1.3.6.1.2.1.31.1.1` | Table | 64-bit counters (`ifHCInOctets`, `ifHCOutOctets`, `ifAlias`) |
| `ifOperStatus` | `.1.3.6.1.2.1.2.2.1.8` | Column | `1 = up`, `2 = down`, `3 = testing` |

### Enterprise Firewall / Router Examples (FortiGate)

| Metric / Table | OID | Type | Notes |
| :--- | :--- | :--- | :--- |
| `fgSysCpuUsage` | `.1.3.6.1.4.1.12356.101.4.1.3.0` | Scalar | Global CPU usage (%) |
| `fgSysMemUsage` | `.1.3.6.1.4.1.12356.101.4.1.4.0` | Scalar | Global memory usage (%) |
| `fgSysSesCount` | `.1.3.6.1.4.1.12356.101.4.1.8.0` | Scalar | Active firewall sessions |
| `fgProcessorTable` | `.1.3.6.1.4.1.12356.101.4.4.2` | Table | Per-core CPU utilization |
| `fgHwSensorTable` | `.1.3.6.1.4.1.12356.101.4.3.2` | Table | Fan RPM, temperature, and PSU voltage sensors |
| `fgVpnTunTable` | `.1.3.6.1.4.1.12356.101.12.2.2` | Table | IPsec Phase 2 tunnel status & traffic |
| `fgHaStatsTable` | `.1.3.6.1.4.1.12356.101.13.2.1` | Table | High-Availability cluster member health |

## 5. Testing OIDs from the Container CLI

Before creating a custom table or scalar sensor, you can verify OID responses directly from inside the nodium container using `snmpwalk` or `snmptable`:

```bash
# Walk MIB-II interface names (SNMPv2c)
docker exec nodium snmpwalk -v2c -c YOUR_COMMUNITY 10.0.0.1 .1.3.6.1.2.1.31.1.1.1.1

# Inspect FortiGate hardware sensors table (SNMPv3 authPriv)
docker exec nodium snmptable -v3 -l authPriv -u nodium_ro -a SHA -A AUTH_PASS -x AES -X PRIV_PASS 10.0.0.1 .1.3.6.1.4.1.12356.101.4.3.2
```

## 6. Device Detail SNMP Tabs

Once SNMP is enabled on a device, nodium populates specialized operational tabs under `/devices/:id`:

- **Hardware Health**: Fan speeds, chassis temperatures, and power supply states.
- **Front Panel**: Visual port-by-port operational status grid (`UP` / `DOWN` / `ADMIN DOWN`).
- **VLANs**: Configured VLAN IDs and port memberships.
- **Routing & VPN**: BGP neighbor states and IPsec tunnel status.
- **Optical DDM**: SFP/SFP+ transceiver TX/RX optical power (dBm), bias current, and module temperature.

## Next Steps

- Monitor application endpoints and TLS certificates in [Synthetic Service Checks](/guide/synthetic-monitoring).
- Plot SNMP interface rates on shared NOC dashboards in [Widgets & Status Pages](/guide/widgets-status-pages).
