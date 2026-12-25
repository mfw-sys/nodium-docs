# Topology, Maps & Racks

**nodium** provides three visual operational views for NOC teams: **Interactive Topology**, **Realtime Map Monitoring**, and **Rack Elevation View**.

## Interactive Topology

The Topology view renders live device health and link states on an interactive canvas:

- **Auto IP ↔ Gateway Links**: Any device with a configured **Gateway IP** matching another monitored device automatically gets a parent-child link on the canvas.
- **Manual Nodes & Links**: Add custom logical nodes (such as ISP clouds, IXPs, or external transit) and manual links between devices.
- **Edit Layout & Saved Coordinates**: Toggle **Edit Layout**, drag nodes into your preferred physical or logical hierarchy, and save coordinates persistently to SQLite.
- **Auto-Layout**: Instantly arrange large topologies into a clean hierarchical graph before fine-tuning manually.
- **Fullscreen Wallboard Mode**: Expand the topology canvas to a distraction-free fullscreen view ideal for 24/7 NOC wall monitors.

## Realtime Map Monitoring

![nodium Realtime Map Monitoring](/screenshot/Map.png)

For distributed branch offices, POPs, or outdoor wireless towers:

- Assign **Latitude / Longitude** coordinates to devices.
- Filter pins live by **Group** or **Health Status** (`UP`, `WARNING`, `DOWN`, `GATEWAY_DOWN`).
- Switch seamlessly between **Map (Street)** and **Satellite** tile layers.

## Rack View (Elevation Units)

Track physical data center or IDF closet placement with **Rack View**:

- Define racks (e.g., `DC1-Rack-A01`, `42U`) and assign devices to specific **U-positions** and **U-heights**.
- Filter rack elevations by health status to spot failed switches, firewalls, or PDUs at a glance.
- Click any rack unit to jump directly to its Device Detail page.

## Next Steps

- Build custom multi-series dashboards and public status pages in [Widgets & Status Pages](/guide/widgets-status-pages).
